import './styles/interface02.css';
import './styles/interface03.css';
import './styles/aboutMuseum.css';
import './styles/expertise.css';
import './styles/projectJournal.css';
import { AnimationStates, AnimationStateManager } from './core/AnimationState.js';
import { ScrollLockController } from './core/ScrollLockController.js';
import { getResponsiveConfig } from './core/ResponsiveConfig.js';
import { loadPortraitAssets, MissingAssetsError } from './assets/PortraitAssetLoader.js';
import { CursorTracker } from './controls/CursorTracker.js';
import { IdentityScene, isWebGLAvailable } from './scene/IdentityScene.js';
import { GlassShatterTransition } from './transitions/GlassShatterTransition.js';
import { EnergyBeamScene } from './scene/EnergyBeamScene.js';
import { GravityCollapse } from './physics/GravityCollapse.js';
import { Interface03Scene } from './scene/Interface03Scene.js';
import { AboutMuseumScene } from './scene/AboutMuseumScene.js';

const canvas = document.getElementById('webgl-canvas');
const preloaderUI = document.getElementById('preloader-ui');
const preloaderPercent = document.getElementById('preloader-percent');
const bgTypography = document.getElementById('bg-typography');
const revealBtn = document.getElementById('reveal-btn');
const revealBtnLabel = revealBtn.querySelector('.reveal-btn-label');
const fallbackOverlay = document.getElementById('fallback-overlay');
const fallbackTitle = document.getElementById('fallback-title');
const fallbackMessage = document.getElementById('fallback-message');

const stateManager = new AnimationStateManager();
const scrollLock = new ScrollLockController();
const config = getResponsiveConfig();
const cursorTracker = new CursorTracker();

// Expose lifecycle for future scroll-triggered sections
window.__IDENTITY_LIFECYCLE__ = {
  stateManager,
  scrollLock,
  onRevealComplete: (cb) => stateManager.onRevealComplete(cb),
};

function showFallback(title, message) {
  preloaderUI.classList.add('is-hidden');
  fallbackTitle.textContent = title;
  fallbackMessage.textContent = message;
  fallbackOverlay.classList.remove('is-hidden');
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

async function bootstrap() {
  if (!isWebGLAvailable()) {
    showFallback(
      'WEBGL UNAVAILABLE',
      'Your browser or device does not support WebGL.\nPlease enable hardware acceleration or use a modern browser to view this experience.'
    );
    return;
  }

  const scene = new IdentityScene(canvas, config);
  let lastTime = performance.now();

  let formingElapsed = 0;
  let scanElapsed = -1;
  let revealElapsed = 0;

  function animate(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    cursorTracker.update(dt);

    const currentState = stateManager.state;

    if (currentState === AnimationStates.FORMING && scene.particleUniforms) {
      formingElapsed += dt;
      const t = Math.min(1, formingElapsed / config.formingDurationSec);
      scene.particleUniforms.uFormation.value = easeInOutCubic(t);

      if (t >= 1) {
        stateManager.setState(AnimationStates.INTERACTIVE);
        cursorTracker.enabled = true;
        revealBtn.classList.remove('is-hidden');
        scanElapsed = 0; // Trigger subtle scanning light pass
      }
    }

    if (scanElapsed >= 0 && scene.particleUniforms) {
      scanElapsed += dt;
      const scanT = scanElapsed / 1.4;
      if (scanT <= 1) {
        scene.particleUniforms.uScanY.value = 1.3 - scanT * 2.6;
        scene.particleUniforms.uScanIntensity.value = Math.sin(scanT * Math.PI);
      } else {
        scene.particleUniforms.uScanIntensity.value = 0;
        scanElapsed = -1;
      }
    }

    if (currentState === AnimationStates.REVEALING && scene.particleUniforms) {
      // Wait until displaced particles smoothly restore to their resting positions
      if (cursorTracker.scatterStrength > 0.02) {
        scene.update(dt, cursorTracker);
        requestAnimationFrame(animate);
        return;
      }
      revealElapsed += dt;
      const t = Math.min(1, revealElapsed / config.revealDurationSec);
      const eased = easeInOutCubic(t);
      scene.particleUniforms.uRevealProgress.value = eased;
      scene.photoUniforms.uRevealProgress.value = eased;

      if (t >= 1) {
        stateManager.setState(AnimationStates.REVEALED);
        scrollLock.unlock();
        revealBtn.disabled = false;
        revealBtnLabel.textContent = 'BACK TO DOTS';
        revealBtn.setAttribute('aria-label', 'Return to interactive particle sculpture');
      }
    }

    if (currentState === AnimationStates.REVERSING && scene.particleUniforms) {
      revealElapsed += dt;
      const t = Math.min(1, revealElapsed / (config.revealDurationSec * 0.75));
      const eased = 1 - easeInOutCubic(t);
      scene.particleUniforms.uRevealProgress.value = eased;
      scene.photoUniforms.uRevealProgress.value = eased;

      if (t >= 1) {
        stateManager.setState(AnimationStates.INTERACTIVE);
        cursorTracker.enabled = true;
        revealBtn.disabled = false;
        revealBtnLabel.textContent = 'REVEAL';
        revealBtn.setAttribute('aria-label', 'Reveal portrait');
      }
    }

    scene.update(dt, cursorTracker);
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);

  try {
    const loadStart = performance.now();
    const minLoadMs = config.reducedMotion ? 300 : 2000;
    let actualPct = 0;

    const assetsPromise = loadPortraitAssets((pct) => {
      actualPct = pct;
    });

    // Smoothly animate percentage toward min(actualPct, timePct) for at least 2 seconds
    await new Promise((resolve) => {
      function tickLoader() {
        const elapsed = performance.now() - loadStart;
        const timePct = Math.min(100, (elapsed / minLoadMs) * 100);
        const displayPct = Math.floor(Math.min(actualPct, timePct));
        preloaderPercent.textContent = `${displayPct}%`;

        if (elapsed >= minLoadMs && actualPct >= 100) {
          preloaderPercent.textContent = '100%';
          resolve();
        } else {
          requestAnimationFrame(tickLoader);
        }
      }
      requestAnimationFrame(tickLoader);
    });

    const assets = await assetsPromise;

    scene.initPortrait(assets);
    scene.hidePreloaderRing();
    preloaderUI.classList.add('is-hidden');
    bgTypography.classList.add('is-visible');
    stateManager.setState(AnimationStates.FORMING);
  } catch (err) {
    if (err instanceof MissingAssetsError) {
      showFallback(
        'MISSING PORTRAIT ASSETS',
        `Place the following required files in public/assets/:\n\n• ${err.missingFiles.join('\n• ')}`
      );
    } else {
      showFallback('INITIALIZATION ERROR', err.message || 'Unable to load portrait assets.');
    }
  }

  revealBtn.addEventListener('click', () => {
    const state = stateManager.state;
    if (state === AnimationStates.INTERACTIVE) {
      cursorTracker.disableAndRestore();
      revealBtn.disabled = true;
      revealElapsed = 0;
      bgTypography.classList.add('is-crimson');
      stateManager.setState(AnimationStates.REVEALING);
    } else if (state === AnimationStates.REVEALED) {
      scrollLock.lock();
      revealBtn.disabled = true;
      revealElapsed = 0;
      bgTypography.classList.remove('is-crimson');
      stateManager.setState(AnimationStates.REVERSING);
    }
  });
}

bootstrap();

// PHASE 02: Scroll-triggered Glass Shatter Transition & Spider-Man Entrance
function initPhase02() {
  const stage01 = document.getElementById('identity-stage');
  const interface02 = document.getElementById('interface-02');
  const shatterCanvas = document.getElementById('shatter-canvas');
  const beamCanvas = document.getElementById('energy-beam-canvas');
  const handImg = document.getElementById('i2-hand-img');
  const handWrap = document.getElementById('i2-hand-wrap');

  // Check if spiderman-hand.png exists
  handImg.addEventListener('load', () => handImg.classList.remove('is-hidden'));

  let transitionStarted = false;
  let touchStartY = 0;

  async function triggerShatter() {
    if (transitionStarted || stateManager.state !== AnimationStates.REVEALED) return;
    transitionStarted = true;
    scrollLock.lock();

    interface02.classList.remove('is-hidden');
    interface02.classList.add('is-active');

    const beamScene = new EnergyBeamScene(beamCanvas);
    beamCanvas.style.opacity = '0';
    const shatter = new GlassShatterTransition(shatterCanvas, config.isMobile);

    const syncBeamOrigin = () => {
      const rect = handWrap.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const wristX = (rect.left + rect.width * 0.40) / window.innerWidth;
        const wristY = 1.0 - (rect.top + rect.height * 0.66) / window.innerHeight;
        beamScene.setOrigin(wristX, wristY);
      }
    };

    await shatter.play(canvas, () => {
      stage01.style.display = 'none';
      interface02.classList.add('is-entered');
      syncBeamOrigin();
      if (handImg.complete && handImg.naturalWidth > 0) {
        beamScene.start();
      } else {
        handImg.addEventListener('load', () => {
          syncBeamOrigin();
          beamScene.start();
        }, { once: true });
      }
      // Track wrist continuously during the 1.2s hand entrance animation
      const entranceStart = performance.now();
      const trackEntrance = () => {
        syncBeamOrigin();
        if (performance.now() - entranceStart < 1250) {
          requestAnimationFrame(trackEntrance);
        }
      };
      requestAnimationFrame(trackEntrance);
    });

    scrollLock.unlock();
    enableInterface02Parallax(handWrap, beamScene, syncBeamOrigin);
    initPhase03Trigger(interface02, beamScene);
  }

  stateManager.onRevealComplete(() => {
    const onWheel = (e) => {
      if (e.deltaY > 12) {
        window.removeEventListener('wheel', onWheel);
        triggerShatter();
      }
    };
    const onTouchStart = (e) => {
      touchStartY = e.touches[0]?.clientY || 0;
    };
    const onTouchMove = (e) => {
      const dy = touchStartY - (e.touches[0]?.clientY || 0);
      if (dy > 24) {
        window.removeEventListener('touchstart', onTouchStart);
        window.removeEventListener('touchmove', onTouchMove);
        triggerShatter();
      }
    };
    const onKeyDown = (e) => {
      if (['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)) {
        window.removeEventListener('keydown', onKeyDown);
        triggerShatter();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
  });
}

function enableInterface02Parallax(handWrap, beamScene, syncBeamOrigin) {
  syncBeamOrigin();
  window.addEventListener('resize', syncBeamOrigin);

  window.addEventListener(
    'pointermove',
    (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      handWrap.style.transform = `translate(${nx * 14}px, ${ny * 10}px)`;
      syncBeamOrigin();
    },
    { passive: true }
  );

  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.2;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}

initPhase02();

// PHASE 03: Gravity Collapse & Kinetic Portfolio Entrance
function initPhase03Trigger(interface02, beamScene) {
  const triggerEl = interface02.querySelector('.i2-bottom-right');
  const interface03 = document.getElementById('interface-03');
  const starCanvas = document.getElementById('i3-starfield-canvas');
  const wordEl = document.getElementById('i3-kinetic-word');

  if (!triggerEl || !interface03) return;

  let gravityActive = false;
  let canEnterPhase03 = false;
  let phase03Started = false;
  let gravity = null;

  const activateGravity = () => {
    if (gravityActive) return;
    gravityActive = true;
    gravity = new GravityCollapse(interface02);
    gravity.activate();
    // Cooldown prevents a single continuous scroll gesture from triggering both phases
    setTimeout(() => {
      canEnterPhase03 = true;
    }, 1200);
  };

  const enterPhase03 = () => {
    if (!gravityActive || !canEnterPhase03 || phase03Started) return;
    phase03Started = true;
    interface03.classList.remove('is-hidden');
    requestAnimationFrame(() => interface03.classList.add('is-active'));

    const scene03 = new Interface03Scene(
      interface03,
      starCanvas,
      wordEl,
      config.reducedMotion
    );
    scene03.start();

    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      const aboutScene = new AboutMuseumScene(interface03, aboutSection, {
        scene03,
        scrollLock,
        reducedMotion: config.reducedMotion,
      });
      aboutScene.preload();
    }

    setTimeout(() => {
      gravity?.dispose();
      beamScene?.dispose();
      interface02.classList.remove('is-active');
      interface02.style.display = 'none';
    }, 600);
  };

  const handleDownwardScroll = () => {
    if (!gravityActive) {
      activateGravity();
    } else if (canEnterPhase03 && !phase03Started) {
      enterPhase03();
    }
  };

  let touchY = 0;
  window.addEventListener('wheel', (e) => { if (e.deltaY > 12) handleDownwardScroll(); }, { passive: true });
  window.addEventListener('touchstart', (e) => { touchY = e.touches[0]?.clientY || 0; }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (touchY - (e.touches[0]?.clientY || 0) > 24) handleDownwardScroll();
  }, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)) handleDownwardScroll();
  }, { passive: true });
}
