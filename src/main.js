import './styles/interface02.css';
import './styles/interface03.css';
import './styles/aboutMuseum.css';
import './styles/expertise.css';
import './styles/projectJournal.css';
import './styles/codingCity.css';
import './styles/achievementFloor.css';
import { AnimationStates, AnimationStateManager } from './core/AnimationState.js';
import { ScrollLockController } from './core/ScrollLockController.js';
import { PortfolioNavigator } from './utils/PortfolioNavigator.js';
import { getResponsiveConfig } from './core/ResponsiveConfig.js';
import { loadPortraitAssets, MissingAssetsError } from './assets/PortraitAssetLoader.js';
import { CursorTracker } from './controls/CursorTracker.js';

const canvas = document.getElementById('webgl-canvas');
const preloaderUI = document.getElementById('preloader-ui');
const preloaderPercent = document.getElementById('preloader-percent');
const bgTypography = document.getElementById('bg-typography');
const revealBtn = document.getElementById('reveal-btn');
const revealBtnLabel = revealBtn?.querySelector('.reveal-btn-label');
const skipIntroBtn = document.getElementById('skip-intro-btn');
const fallbackOverlay = document.getElementById('fallback-overlay');
const fallbackTitle = document.getElementById('fallback-title');
const fallbackMessage = document.getElementById('fallback-message');
const fallbackEnterBtn = document.getElementById('fallback-enter-btn');

const stateManager = new AnimationStateManager();
const scrollLock = new ScrollLockController();
const config = getResponsiveConfig();
const cursorTracker = new CursorTracker();

// Expose lifecycle for scroll-triggered sections
window.__IDENTITY_LIFECYCLE__ = {
  stateManager,
  scrollLock,
  onRevealComplete: (cb) => stateManager.onRevealComplete(cb),
};

function showFallback(title, message) {
  scrollLock.unlock();
  preloaderUI?.classList.add('is-hidden');
  if (fallbackTitle) fallbackTitle.textContent = title;
  if (fallbackMessage) fallbackMessage.textContent = message;
  fallbackOverlay?.classList.remove('is-hidden');
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const previewSection = new URLSearchParams(window.location.search).get('section');
const isDeepLinkCodingCity =
  window.location.hash === '#coding-city' || previewSection === 'coding-city';
const isDeepLinkAchievementFloor =
  window.location.hash === '#achievement-floor' || previewSection === 'achievement-floor';
const isDeepLinkProjectJournal =
  window.location.hash === '#project-journal' || previewSection === 'project-journal';

async function launchInterface03Direct({
  stage01,
  interface02,
  stopIntroLoop,
} = {}) {
  try {
    stopIntroLoop?.();
    if (stage01) stage01.style.display = 'none';
    if (interface02) {
      interface02.classList.remove('is-active');
      interface02.style.display = 'none';
    }
    fallbackOverlay?.classList.add('is-hidden');
    skipIntroBtn?.classList.add('is-hidden');
    scrollLock.unlock();

    const interface03 = document.getElementById('interface-03');
    const starCanvas = document.getElementById('i3-starfield-canvas');
    const wordEl = document.getElementById('i3-kinetic-word');
    if (!interface03) return;

    interface03.classList.remove('is-hidden');
    requestAnimationFrame(() => interface03.classList.add('is-active'));

    const [{ Interface03Scene }, { AboutMuseumScene }] = await Promise.all([
      import('./scene/Interface03Scene.js'),
      import('./scene/AboutMuseumScene.js'),
    ]);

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
      window.__portfolioNav = new PortfolioNavigator({
        interface03: scene03,
        aboutMuseum: aboutScene,
        scrollLock,
      });
    }
  } catch (err) {
    scrollLock.unlock();
    showFallback(
      'PORTFOLIO NOTICE',
      err?.message || 'Unable to initialize interactive 3D stage. Use the links below to browse.'
    );
  }
}

async function bootstrap() {
  if (isDeepLinkCodingCity || isDeepLinkProjectJournal || isDeepLinkAchievementFloor) {
    return;
  }

  const stage01 = document.getElementById('identity-stage');
  const interface02 = document.getElementById('interface-02');

  let scene = null;
  let introRafId = 0;
  let introStopped = false;
  let loaderTickRafId = 0;
  let introSkipped = false;

  const stopIntroLoop = () => {
    if (introStopped) return;
    introStopped = true;
    if (introRafId) {
      cancelAnimationFrame(introRafId);
      introRafId = 0;
    }
    if (loaderTickRafId) {
      cancelAnimationFrame(loaderTickRafId);
      loaderTickRafId = 0;
    }
    scene?.dispose();
    scene = null;
  };

  const handleSkipIntro = () => {
    if (introSkipped) return;
    introSkipped = true;
    scrollLock.unlock();
    launchInterface03Direct({ stage01, interface02, stopIntroLoop });
  };

  skipIntroBtn?.addEventListener('click', handleSkipIntro);
  fallbackEnterBtn?.addEventListener('click', handleSkipIntro);

  let IdentityScene;
  let isWebGLAvailable;
  try {
    ({ IdentityScene, isWebGLAvailable } = await import('./scene/IdentityScene.js'));
  } catch (err) {
    stopIntroLoop();
    showFallback('INITIALIZATION ERROR', err?.message || 'Failed to load WebGL scene module.');
    return;
  }

  if (introSkipped) return;

  if (!isWebGLAvailable()) {
    stopIntroLoop();
    showFallback(
      'WEBGL UNAVAILABLE',
      'Your browser or device does not support WebGL.\nYou can continue directly into the accessible portfolio below.'
    );
    return;
  }

  try {
    scene = new IdentityScene(canvas, config, {
      onContextLost: () => {
        if (!introSkipped) {
          stopIntroLoop();
          scrollLock.unlock();
          showFallback(
            'GRAPHICS CONTEXT LOST',
            'Your browser suspended WebGL resources. Continue directly to the portfolio below.'
          );
        }
      },
    });
  } catch (err) {
    stopIntroLoop();
    showFallback(
      'WEBGL INITIALIZATION FAILED',
      err?.message || 'Unable to create WebGL renderer on this device.'
    );
    return;
  }

  if (!config.isMobile && !config.reducedMotion) {
    scrollLock.lock();
  }

  let lastTime = performance.now();
  let formingElapsed = 0;
  let scanElapsed = -1;
  let revealElapsed = 0;

  function animate(now) {
    if (introStopped || !scene) return;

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
        revealBtn?.classList.remove('is-hidden');
        scanElapsed = 0;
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
      if (cursorTracker.scatterStrength > 0.02) {
        scene.update(dt, cursorTracker, now);
        introRafId = requestAnimationFrame(animate);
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
        if (revealBtn) revealBtn.disabled = false;
        if (revealBtnLabel) revealBtnLabel.textContent = 'BACK TO DOTS';
        revealBtn?.setAttribute('aria-label', 'Return to interactive particle sculpture');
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
        if (revealBtn) revealBtn.disabled = false;
        if (revealBtnLabel) revealBtnLabel.textContent = 'REVEAL';
        revealBtn?.setAttribute('aria-label', 'Reveal portrait');
      }
    }

    scene.update(dt, cursorTracker, now);
    introRafId = requestAnimationFrame(animate);
  }

  introRafId = requestAnimationFrame(animate);

  try {
    const loadStart = performance.now();
    const minLoadMs = config.reducedMotion ? 250 : config.isMobile ? 900 : 1800;
    let actualPct = 0;

    const assetsPromise = loadPortraitAssets(
      (pct) => {
        actualPct = pct;
      },
      { timeoutMs: 12000 }
    );

    const minDelayPromise = new Promise((resolve) => {
      function tickLoader() {
        if (introStopped || introSkipped) {
          resolve();
          return;
        }
        const elapsed = performance.now() - loadStart;
        const timePct = Math.min(100, (elapsed / minLoadMs) * 100);
        const displayPct = Math.floor(Math.min(actualPct, timePct));
        if (preloaderPercent) preloaderPercent.textContent = `${displayPct}%`;

        if (elapsed >= minLoadMs && actualPct >= 100) {
          if (preloaderPercent) preloaderPercent.textContent = '100%';
          resolve();
        } else {
          loaderTickRafId = requestAnimationFrame(tickLoader);
        }
      }
      loaderTickRafId = requestAnimationFrame(tickLoader);
    });

    // Wait for asset completion FIRST (never hang forever waiting on actualPct === 100 if rejected)
    const [assets] = await Promise.all([assetsPromise, minDelayPromise]);
    if (introSkipped || introStopped || !scene) return;

    scene.initPortrait(assets);
    scene.hidePreloaderRing();
    preloaderUI?.classList.add('is-hidden');
    bgTypography?.classList.add('is-visible');
    stateManager.setState(AnimationStates.FORMING);

    // Preload Phase 02 transition modules right after portrait settles
    initPhase02(stopIntroLoop);
  } catch (err) {
    if (introSkipped) return;
    stopIntroLoop();
    scrollLock.unlock();
    if (err instanceof MissingAssetsError) {
      showFallback(
        'MISSING PORTRAIT ASSETS',
        `Unable to load:\n\n• ${err.missingFiles.join('\n• ')}`
      );
    } else {
      showFallback('INITIALIZATION ERROR', err?.message || 'Unable to load portrait assets.');
    }
    return;
  }

  revealBtn?.addEventListener('click', () => {
    const state = stateManager.state;
    if (state === AnimationStates.INTERACTIVE) {
      cursorTracker.disableAndRestore();
      revealBtn.disabled = true;
      revealElapsed = 0;
      bgTypography?.classList.add('is-crimson');
      stateManager.setState(AnimationStates.REVEALING);
    } else if (state === AnimationStates.REVEALED) {
      if (!config.isMobile && !config.reducedMotion) scrollLock.lock();
      revealBtn.disabled = true;
      revealElapsed = 0;
      bgTypography?.classList.remove('is-crimson');
      stateManager.setState(AnimationStates.REVERSING);
    }
  });
}

// PHASE 02: Lazy-loaded Scroll-triggered Glass Shatter Transition & Spider-Man Entrance
function initPhase02(stopIntroLoop) {
  const stage01 = document.getElementById('identity-stage');
  const interface02 = document.getElementById('interface-02');
  const shatterCanvas = document.getElementById('shatter-canvas');
  const beamCanvas = document.getElementById('energy-beam-canvas');
  const handImg = document.getElementById('i2-hand-img');
  const handWrap = document.getElementById('i2-hand-wrap');

  handImg?.addEventListener('load', () => handImg.classList.remove('is-hidden'));

  let transitionStarted = false;
  let touchStartY = 0;

  async function triggerShatter() {
    if (transitionStarted || stateManager.state !== AnimationStates.REVEALED) return;
    transitionStarted = true;
    scrollLock.lock();

    try {
      const [{ GlassShatterTransition }, { EnergyBeamScene }] = await Promise.all([
        import('./transitions/GlassShatterTransition.js'),
        import('./scene/EnergyBeamScene.js'),
      ]);

      interface02?.classList.remove('is-hidden');
      interface02?.classList.add('is-active');
      skipIntroBtn?.classList.add('is-hidden');

      const beamScene = new EnergyBeamScene(beamCanvas);
      if (beamCanvas) beamCanvas.style.opacity = '0';
      const shatter = new GlassShatterTransition(shatterCanvas, config.isMobile);

      const syncBeamOrigin = () => {
        const rect = handWrap?.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
          const wristX = (rect.left + rect.width * 0.4) / window.innerWidth;
          const wristY = 1.0 - (rect.top + rect.height * 0.66) / window.innerHeight;
          beamScene.setOrigin(wristX, wristY);
        }
      };

      await shatter.play(canvas, () => {
        stopIntroLoop?.();
        if (stage01) stage01.style.display = 'none';
        interface02?.classList.add('is-entered');
        syncBeamOrigin();
        if (handImg?.complete && handImg.naturalWidth > 0) {
          beamScene.start();
        } else {
          handImg?.addEventListener(
            'load',
            () => {
              syncBeamOrigin();
              beamScene.start();
            },
            { once: true }
          );
        }
        const entranceStart = performance.now();
        const trackEntrance = () => {
          if (!beamScene._running && performance.now() - entranceStart > 200) return;
          syncBeamOrigin();
          if (performance.now() - entranceStart < 1250) {
            requestAnimationFrame(trackEntrance);
          }
        };
        requestAnimationFrame(trackEntrance);
      });

      stopIntroLoop?.();
      scrollLock.unlock();
      const cleanupParallax = enableInterface02Parallax(handWrap, syncBeamOrigin);
      initPhase03Trigger(interface02, beamScene, cleanupParallax);
    } catch {
      scrollLock.unlock();
      await launchInterface03Direct({ stage01, interface02, stopIntroLoop });
    }
  }

  stateManager.onRevealComplete(() => {
    const onWheel = (e) => {
      if (e.deltaY > 12) {
        cleanup();
        triggerShatter();
      }
    };
    const onTouchStart = (e) => {
      touchStartY = e.touches[0]?.clientY || 0;
    };
    const onTouchMove = (e) => {
      const dy = touchStartY - (e.touches[0]?.clientY || 0);
      if (dy > 24) {
        cleanup();
        triggerShatter();
      }
    };
    const onKeyDown = (e) => {
      if (['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)) {
        cleanup();
        triggerShatter();
      }
    };
    const cleanup = () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
  });
}

function enableInterface02Parallax(handWrap, syncBeamOrigin) {
  syncBeamOrigin();
  const onPointerMove = (e) => {
    if (!handWrap || config.isMobile) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    handWrap.style.transform = `translate(${nx * 14}px, ${ny * 10}px)`;
    syncBeamOrigin();
  };

  window.addEventListener('resize', syncBeamOrigin);
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      if (config.isMobile) return;
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.2;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });

  return () => {
    window.removeEventListener('resize', syncBeamOrigin);
    window.removeEventListener('pointermove', onPointerMove);
  };
}

// PHASE 03: Lazy-loaded Gravity Collapse & Kinetic Portfolio Entrance
function initPhase03Trigger(interface02, beamScene, cleanupParallax) {
  const triggerEl = interface02?.querySelector('.i2-bottom-right');
  const interface03 = document.getElementById('interface-03');
  const starCanvas = document.getElementById('i3-starfield-canvas');
  const wordEl = document.getElementById('i3-kinetic-word');

  if (!triggerEl || !interface03) return;

  let gravityActive = false;
  let canEnterPhase03 = false;
  let phase03Started = false;
  let gravity = null;

  const activateGravity = async () => {
    if (gravityActive) return;
    gravityActive = true;
    try {
      const { GravityCollapse } = await import('./physics/GravityCollapse.js');
      gravity = new GravityCollapse(interface02);
      gravity.activate();
    } catch {
      // Allow advancing directly even if Matter fails
    }
    setTimeout(() => {
      canEnterPhase03 = true;
    }, config.isMobile ? 750 : 1200);
  };

  const enterPhase03 = async () => {
    if (!gravityActive || !canEnterPhase03 || phase03Started) return;
    phase03Started = true;
    cleanupListeners();
    cleanupParallax?.();

    interface03.classList.remove('is-hidden');
    requestAnimationFrame(() => interface03.classList.add('is-active'));

    try {
      const [{ Interface03Scene }, { AboutMuseumScene }] = await Promise.all([
        import('./scene/Interface03Scene.js'),
        import('./scene/AboutMuseumScene.js'),
      ]);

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
        window.__portfolioNav = new PortfolioNavigator({
          interface03: scene03,
          aboutMuseum: aboutScene,
          scrollLock,
        });
      }
    } finally {
      scrollLock.unlock();
    }

    setTimeout(() => {
      gravity?.dispose();
      beamScene?.dispose();
      if (interface02) {
        interface02.classList.remove('is-active');
        interface02.style.display = 'none';
      }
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
  const onWheel = (e) => { if (e.deltaY > 12) handleDownwardScroll(); };
  const onTouchStart = (e) => { touchY = e.touches[0]?.clientY || 0; };
  const onTouchMove = (e) => {
    if (touchY - (e.touches[0]?.clientY || 0) > 24) handleDownwardScroll();
  };
  const onKeyDown = (e) => {
    if (['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)) handleDownwardScroll();
  };
  const cleanupListeners = () => {
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('keydown', onKeyDown);
  };

  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('keydown', onKeyDown, { passive: true });
  triggerEl.addEventListener('click', handleDownwardScroll);
}

// Optional direct deep-link previews when explicitly navigated via hash/query
async function initDeepLinks() {
  if (isDeepLinkAchievementFloor || isDeepLinkCodingCity) {
    skipIntroBtn?.classList.add('is-hidden');
    const stage01 = document.getElementById('identity-stage');
    if (stage01) stage01.style.display = 'none';
    const [
      { CodingCityScene },
      { AchievementFloorScene },
      { ElevatorTransition },
    ] = await Promise.all([
      import('./scene/CodingCityScene.js'),
      import('./scene/AchievementFloorScene.js'),
      import('./scene/ElevatorTransition.js'),
    ]);
    let isTransitioning = false;
    let previewCity = null;
    let previewFloor = null;
    const elevator = new ElevatorTransition();

    const triggerElevator = (direction) => {
      if (isTransitioning) return;
      isTransitioning = true;
      if (direction === 'reverse') previewCity.preload();
      elevator.playTransition({
        direction,
        codingCityScene: previewCity,
        achievementScene: previewFloor,
        scrollLock,
        reducedMotion: config.reducedMotion,
        onComplete: () => {
          isTransitioning = false;
        },
      });
    };

    previewCity = new CodingCityScene({
      onReturnToJournal: () => {
        if (isDeepLinkAchievementFloor) {
          window.location.href = '/?section=project-journal';
        } else {
          previewCity.hide();
          window.location.href = '/';
        }
      },
      onAdvanceToAchievementFloor: () => triggerElevator('forward'),
      onReturnHome: () => {
        previewCity.hide();
        window.location.href = '/';
      },
      scrollLock,
      reducedMotion: config.reducedMotion,
    });

    previewFloor = new AchievementFloorScene({
      onReturnToCity: () => triggerElevator('reverse'),
      onReturnHome: () => {
        window.location.href = '/';
      },
      scrollLock,
      reducedMotion: config.reducedMotion,
    });

    if (isDeepLinkAchievementFloor) {
      previewFloor.show({ immediate: true });
    } else {
      previewCity.show({ immediate: true });
      previewFloor.preload();
    }
    scrollLock.unlock();
  } else if (isDeepLinkProjectJournal) {
    skipIntroBtn?.classList.add('is-hidden');
    const stage01 = document.getElementById('identity-stage');
    if (stage01) stage01.style.display = 'none';
    const [
      { CodingCityScene },
      { ProjectJournalScene },
      { PopUpBookTransition, runJournalToCodingCityTransition },
      { AchievementFloorScene },
      { ElevatorTransition },
    ] = await Promise.all([
      import('./scene/CodingCityScene.js'),
      import('./scene/ProjectJournalScene.js'),
      import('./scene/PopUpBookTransition.js'),
      import('./scene/AchievementFloorScene.js'),
      import('./scene/ElevatorTransition.js'),
    ]);

    const previewPopUp = new PopUpBookTransition();
    const elevator = new ElevatorTransition();
    let previewCity = null;
    let previewJournal = null;
    let previewFloor = null;
    let isTransitioning = false;

    const triggerElevator = (direction) => {
      if (isTransitioning) return;
      isTransitioning = true;
      if (direction === 'reverse') previewCity.preload();
      elevator.playTransition({
        direction,
        codingCityScene: previewCity,
        achievementScene: previewFloor,
        scrollLock,
        reducedMotion: config.reducedMotion,
        onComplete: () => {
          isTransitioning = false;
        },
      });
    };

    previewCity = new CodingCityScene({
      onReturnToJournal: () => {
        if (isTransitioning) return;
        previewPopUp.reset();
        previewCity.hide();
        previewJournal?.restoreFromNextSection();
      },
      onAdvanceToAchievementFloor: () => triggerElevator('forward'),
      onReturnHome: () => {
        window.location.href = '/';
      },
      scrollLock,
      reducedMotion: config.reducedMotion,
    });

    previewFloor = new AchievementFloorScene({
      onReturnToCity: () => triggerElevator('reverse'),
      onReturnHome: () => {
        window.location.href = '/';
      },
      scrollLock,
      reducedMotion: config.reducedMotion,
    });

    previewJournal = new ProjectJournalScene({
      onReturnToExpertise: () => {
        window.location.href = '/';
      },
      onReturnHome: () => {
        window.location.href = '/';
      },
      onSkipToNextSection: () => {
        if (isTransitioning) return;
        isTransitioning = true;
        runJournalToCodingCityTransition({
          journalScene: previewJournal,
          codingCityScene: previewCity,
          popUpTransition: previewPopUp,
          scrollLock,
          reducedMotion: config.reducedMotion,
          onComplete: () => {
            isTransitioning = false;
          },
        });
      },
      scrollLock,
      reducedMotion: config.reducedMotion,
    });

    previewCity.preload();
    previewJournal.enterFromExpertise({ startStep: 0 });
  } else {
    bootstrap();
  }
}

initDeepLinks();
