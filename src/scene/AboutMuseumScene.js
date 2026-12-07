import * as THREE from 'three';
import {
  aquariumBackdropVertexShader,
  aquariumBackdropFragmentShader,
  aquariumBubbleVertexShader,
  aquariumBubbleFragmentShader,
  waterSurfaceVertexShader,
  waterSurfaceFragmentShader,
} from '../shaders/museumWaterShaders.js';
import { AquariumDolphinManager } from './AquariumDolphinManager.js';

/**
 * Persistent Full-Screen Three.js & GLSL Aquarium Scene for About Me:
 * - Pass 1: 3D underwater scene rendered to a WebGLRenderTarget
 *   (deep emerald pond backdrop, organic sunlight diffusion, caustics,
 *    3D floating bubbles, and animated 3D bottlenose dolphin GLB school)
 * - Pass 2: Full-screen water surface refraction post-shader
 *   (concentric cursor pond ripples & scroll-driven liquid distortion)
 * - Scroll container (#pond-scroll-layer) scrolls independently above the fixed aquarium
 */
export class AboutMuseumScene {
  constructor(interface03, aboutSection, reducedMotion = false) {
    this.interface03 = interface03;
    this.aboutSection = aboutSection;
    this.scrollLayer = document.getElementById('pond-scroll-layer') || aboutSection;
    this.reducedMotion = reducedMotion;

    this.waterCanvas = document.getElementById('museum-water-canvas');
    this.exhibitWindow = document.getElementById('exhibit-frame');
    this.statusLabel = document.getElementById('pond-aquarium-status');
    this.backHeroBtn = document.getElementById('museum-back-hero');
    this.pourItems = Array.from(aboutSection.querySelectorAll('[data-pour-item]'));

    this.isActive = false;
    this._isTransitioning = false;
    this._rafId = null;
    this._lastTime = performance.now();
    this._elapsed = 0;

    // Independent scroll & liquid distortion state
    this._targetScroll = 0;
    this._currentScroll = 0;
    this._lastScrollTop = 0;
    this._scrollVelocity = 0;

    // Cursor parallax state
    this._targetParallaxX = 0;
    this._targetParallaxY = 0;
    this._parallaxX = 0;
    this._parallaxY = 0;

    // 24-slot cursor pond ripple ring buffer
    this._rippleIndex = 0;
    this._lastRippleAt = 0;
    this._lastPointerX = -1;
    this._lastPointerY = -1;
    this._nextAmbientRipple = 1.8;
    this._ripples = Array.from({ length: 24 }, () => new THREE.Vector4(0.5, 0.5, -10, 0));

    this._touchStartY = 0;

    // Three.js resources
    this.renderer = null;
    this.aquariumTarget = null;
    this.aquariumScene = null;
    this.aquariumCamera = null;
    this.backdropUniforms = null;
    this.bubblesPoints = null;
    this.bubbleData = null;
    this.dolphinManager = null;

    this.postScene = null;
    this.postCamera = null;
    this.postUniforms = null;

    this._initWebGL();
    this._bindEvents();
  }

  _initWebGL() {
    if (!this.waterCanvas) return;

    try {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.waterCanvas,
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w, h, false);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;

      this.aquariumTarget = new THREE.WebGLRenderTarget(
        Math.floor(w * dpr),
        Math.floor(h * dpr),
        {
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          format: THREE.RGBAFormat,
        }
      );

      // PASS 1: 3D Underwater Aquarium Scene
      this.aquariumScene = new THREE.Scene();
      this.aquariumScene.fog = new THREE.FogExp2(0x003d35, 0.045);

      this.aquariumCamera = new THREE.PerspectiveCamera(45, w / h, 0.1, 60);
      this.aquariumCamera.position.set(0, 0, 0);

      // Underwater backdrop shader quad (always renders behind 3D dolphins & bubbles)
      this.backdropUniforms = {
        uTime: { value: 0 },
        uAspect: { value: w / h },
        uScrollProgress: { value: 0 },
        uParallax: { value: new THREE.Vector2(0, 0) },
      };

      const backdropMat = new THREE.ShaderMaterial({
        vertexShader: aquariumBackdropVertexShader,
        fragmentShader: aquariumBackdropFragmentShader,
        uniforms: this.backdropUniforms,
        depthTest: false,
        depthWrite: false,
      });
      const backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backdropMat);
      backdropMesh.frustumCulled = false;
      backdropMesh.renderOrder = -10;
      this.aquariumScene.add(backdropMesh);

      // Realistic underwater lighting for 3D dolphins
      const hemiLight = new THREE.HemisphereLight(0xd9efea, 0x002923, 1.45);
      this.aquariumScene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xf2f7f5, 2.25);
      sunLight.position.set(2.5, 9.0, 4.0);
      this.aquariumScene.add(sunLight);

      const bounceLight = new THREE.DirectionalLight(0x00594c, 0.85);
      bounceLight.position.set(-4.0, -6.0, 2.0);
      this.aquariumScene.add(bounceLight);

      // 3D Floating Bubbles
      this._initBubbles();

      // 3D Animated GLB Dolphins (strictly uses /assets/dolphin.glb; reports if missing)
      this.dolphinManager = new AquariumDolphinManager(this.aquariumScene, {
        onAssetLoaded: () => {
          if (this.statusLabel) {
            this.statusLabel.textContent = 'AQUARIUM · 4 DOLPHINS ACTIVE';
          }
          if (this.reducedMotion && this.isActive) {
            this._renderFrame(0);
          }
        },
        onAssetMissing: (missing) => {
          if (this.statusLabel) {
            this.statusLabel.textContent = `ASSET REQUIRED: ${missing[0]}`;
          }
        },
      });

      // PASS 2: Full-Screen Water Refraction & Pond Ripple Post-Shader
      this.postScene = new THREE.Scene();
      this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      this.postUniforms = {
        uAquariumTex: { value: this.aquariumTarget.texture },
        uTime: { value: 0 },
        uAspect: { value: w / h },
        uScrollProgress: { value: 0 },
        uScrollVelocity: { value: 0 },
        uRipples: { value: this._ripples },
      };

      const postMat = new THREE.ShaderMaterial({
        vertexShader: waterSurfaceVertexShader,
        fragmentShader: waterSurfaceFragmentShader,
        uniforms: this.postUniforms,
        depthTest: false,
        depthWrite: false,
      });
      const postMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
      this.postScene.add(postMesh);
    } catch {
      this.renderer = null;
    }
  }

  _initBubbles() {
    const count = 130;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const alphas = new Float32Array(count);
    const meta = [];

    for (let i = 0; i < count; i++) {
      const z = -2.5 - Math.random() * 14.5;
      const spreadX = Math.abs(z) * 1.1;
      const spreadY = Math.abs(z) * 0.65;

      positions[i * 3] = (Math.random() * 2 - 1) * spreadX;
      positions[i * 3 + 1] = (Math.random() * 2 - 1) * spreadY;
      positions[i * 3 + 2] = z;

      scales[i] = 0.28 + Math.random() * 0.85;
      alphas[i] = 0.28 + Math.random() * 0.55;

      meta.push({
        baseX: positions[i * 3],
        speedY: 0.32 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        sway: 0.08 + Math.random() * 0.16,
        boundY: spreadY + 1.2,
      });
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geom.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: aquariumBubbleVertexShader,
      fragmentShader: aquariumBubbleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    this.bubblesPoints = new THREE.Points(geom, mat);
    this.bubbleData = { positions, meta, count };
    this.aquariumScene.add(this.bubblesPoints);
  }

  _updateBubbles(dt, elapsed) {
    if (!this.bubbleData || !this.bubblesPoints) return;
    const { positions, meta, count } = this.bubbleData;

    for (let i = 0; i < count; i++) {
      const m = meta[i];
      if (!this.reducedMotion) {
        positions[i * 3 + 1] += m.speedY * dt;
        if (positions[i * 3 + 1] > m.boundY) {
          positions[i * 3 + 1] = -m.boundY;
        }
        positions[i * 3] = m.baseX + Math.sin(elapsed * 0.9 + m.phase) * m.sway;
      }
    }

    this.bubblesPoints.geometry.attributes.position.needsUpdate = true;
  }

  _bindEvents() {
    this._onWheel = this._handleWheel.bind(this);
    this._onTouchStart = this._handleTouchStart.bind(this);
    this._onTouchMove = this._handleTouchMove.bind(this);
    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onAboutScroll = this._handleAboutScroll.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onResize = this._handleResize.bind(this);
    this._onBackClick = () => this.exitToHero();
    this._onNavAboutClick = (e) => {
      e.preventDefault();
      this.enterFromHero();
    };

    window.addEventListener('wheel', this._onWheel, { passive: true });
    window.addEventListener('touchstart', this._onTouchStart, { passive: true });
    window.addEventListener('touchmove', this._onTouchMove, { passive: true });
    window.addEventListener('keydown', this._onKeyDown, { passive: true });
    window.addEventListener('resize', this._onResize);

    this.scrollLayer.addEventListener('scroll', this._onAboutScroll, { passive: true });
    this.aboutSection.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this.aboutSection.addEventListener('pointerdown', this._onPointerDown, { passive: true });

    if (this.backHeroBtn) {
      this.backHeroBtn.addEventListener('click', this._onBackClick);
    }

    this._navAboutLink = this.interface03?.querySelector('a[href="#about"]');
    if (this._navAboutLink) {
      this._navAboutLink.addEventListener('click', this._onNavAboutClick);
    }
  }

  _handleResize() {
    if (!this.renderer) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);

    if (this.aquariumTarget) {
      this.aquariumTarget.setSize(Math.floor(w * dpr), Math.floor(h * dpr));
    }

    if (this.aquariumCamera) {
      this.aquariumCamera.aspect = w / h;
      this.aquariumCamera.updateProjectionMatrix();
    }

    if (this.backdropUniforms) {
      this.backdropUniforms.uAspect.value = w / h;
    }
    if (this.postUniforms) {
      this.postUniforms.uAspect.value = w / h;
    }
  }

  _canEnterFromHero() {
    if (this.isActive || this._isTransitioning || !this.interface03) return false;
    const chrome = this.interface03.querySelector('#i3-chrome');
    return (
      this.interface03.classList.contains('is-active') &&
      chrome &&
      chrome.classList.contains('is-visible')
    );
  }

  _handleWheel(e) {
    if (!this.isActive && e.deltaY > 18 && this._canEnterFromHero()) {
      this.enterFromHero();
    } else if (this.isActive && e.deltaY < -35 && this.scrollLayer.scrollTop <= 2) {
      this.exitToHero();
    }
  }

  _handleTouchStart(e) {
    this._touchStartY = e.touches[0]?.clientY || 0;
  }

  _handleTouchMove(e) {
    const currentY = e.touches[0]?.clientY || 0;
    const delta = this._touchStartY - currentY;
    if (!this.isActive && delta > 32 && this._canEnterFromHero()) {
      this.enterFromHero();
    } else if (this.isActive && delta < -45 && this.scrollLayer.scrollTop <= 2) {
      this.exitToHero();
    }
  }

  _handleKeyDown(e) {
    if (!this.isActive && ['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)) {
      if (this._canEnterFromHero()) {
        this.enterFromHero();
      }
    } else if (this.isActive && e.key === 'Escape') {
      this.exitToHero();
    }
  }

  enterFromHero() {
    if (this.isActive || this._isTransitioning) return;
    this._isTransitioning = true;
    this.isActive = true;

    this.interface03.classList.add('is-archiving');
    this.aboutSection.classList.remove('is-hidden');
    this.scrollLayer.scrollTop = 0;
    this._lastScrollTop = 0;
    this._targetScroll = 0;
    this._currentScroll = 0;
    this._scrollVelocity = 0.35;

    requestAnimationFrame(() => {
      this.aboutSection.classList.add('is-active');
      this._handleResize();
      this._revealVisibleItems(0.1);
      this._startRenderLoop();

      if (!this.reducedMotion) {
        setTimeout(() => {
          if (this.isActive) this._spawnRipple(0.3, 0.54, 1.05);
        }, 300);
        setTimeout(() => {
          if (this.isActive) this._spawnRipple(0.24, 0.42, 0.85);
        }, 620);
      }
    });

    setTimeout(() => {
      this._isTransitioning = false;
    }, 900);
  }

  exitToHero() {
    if (!this.isActive || this._isTransitioning) return;
    this._isTransitioning = true;
    this.isActive = false;

    this._stopRenderLoop();
    this.aboutSection.classList.remove('is-active');
    this.interface03.classList.remove('is-archiving');

    setTimeout(() => {
      this.aboutSection.classList.add('is-hidden');
      this._isTransitioning = false;
    }, 900);
  }

  _handleAboutScroll() {
    if (!this.isActive) return;
    const scrollTop = this.scrollLayer.scrollTop;
    const maxScroll = Math.max(1, this.scrollLayer.scrollHeight - this.scrollLayer.clientHeight);
    const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));

    const delta = scrollTop - this._lastScrollTop;
    this._lastScrollTop = scrollTop;
    this._targetScroll = progress;

    if (!this.reducedMotion) {
      this._scrollVelocity = Math.min(1.65, this._scrollVelocity + Math.abs(delta) * 0.013);
    }

    this._revealVisibleItems(progress);
  }

  _revealVisibleItems(scrollProgress) {
    if (this.reducedMotion) {
      this.pourItems.forEach((el) => el.classList.add('is-poured'));
      return;
    }

    const viewHeight = this.scrollLayer.clientHeight;
    this.pourItems.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewHeight * 0.96 || scrollProgress > 0.65) {
        el.style.transitionDelay = `${Math.min(idx * 45, 260)}ms`;
        el.classList.add('is-poured');
      }
    });
  }

  _handlePointerMove(e) {
    if (!this.isActive || this.reducedMotion) return;

    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);

    this._targetParallaxX = (e.clientX / w - 0.5) * 2;
    this._targetParallaxY = (e.clientY / h - 0.5) * -2;

    if (this.exhibitWindow) {
      const nx = e.clientX / w - 0.5;
      const ny = e.clientY / h - 0.5;
      this.exhibitWindow.style.transform = `perspective(1100px) rotateX(${(-ny * 3.2).toFixed(
        2
      )}deg) rotateY(${(nx * 3.6).toFixed(2)}deg)`;
    }

    const now = performance.now();
    const dx = e.clientX - this._lastPointerX;
    const dy = e.clientY - this._lastPointerY;
    const movedDist = Math.hypot(dx, dy);

    if (now - this._lastRippleAt > 45 && movedDist > 12) {
      this._lastRippleAt = now;
      this._lastPointerX = e.clientX;
      this._lastPointerY = e.clientY;
      this._spawnRipple(e.clientX / w, 1 - e.clientY / h, 0.9);
    }
  }

  _handlePointerDown(e) {
    if (!this.isActive || this.reducedMotion) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this._spawnRipple(e.clientX / w, 1 - e.clientY / h, 1.4);
  }

  _spawnRipple(uvX, uvY, strength = 0.95) {
    const slot = this._ripples[this._rippleIndex];
    slot.set(uvX, uvY, this._elapsed, strength);
    this._rippleIndex = (this._rippleIndex + 1) % this._ripples.length;
  }

  _startRenderLoop() {
    if (this._rafId) return;
    this._lastTime = performance.now();

    const tick = (now) => {
      if (!this.isActive) return;

      const dt = Math.min(0.05, (now - this._lastTime) / 1000);
      this._lastTime = now;
      this._elapsed += dt;

      const scrollLerp = 1 - Math.exp(-dt * 6.0);
      this._currentScroll += (this._targetScroll - this._currentScroll) * scrollLerp;
      this._scrollVelocity *= Math.exp(-dt * 3.6);

      const pLerp = 1 - Math.exp(-dt * 4.5);
      this._parallaxX += (this._targetParallaxX - this._parallaxX) * pLerp;
      this._parallaxY += (this._targetParallaxY - this._parallaxY) * pLerp;

      if (!this.reducedMotion && this._elapsed > this._nextAmbientRipple) {
        this._nextAmbientRipple = this._elapsed + 2.2 + Math.random() * 1.8;
        this._spawnRipple(0.12 + Math.random() * 0.45, 0.25 + Math.random() * 0.55, 0.65);
      }

      this._renderFrame(dt);

      if (!this.reducedMotion) {
        this._rafId = requestAnimationFrame(tick);
      }
    };

    this._rafId = requestAnimationFrame(tick);
  }

  _renderFrame(dt) {
    if (!this.renderer || !this.aquariumTarget || !this.aquariumScene || !this.postScene) return;
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);

    this.backdropUniforms.uTime.value = this._elapsed;
    this.backdropUniforms.uScrollProgress.value = this._currentScroll;
    this.backdropUniforms.uParallax.value.set(this._parallaxX, this._parallaxY);

    this._updateBubbles(dt, this._elapsed);
    this.dolphinManager?.update(
      dt,
      this._elapsed,
      aspect,
      this._currentScroll,
      this._parallaxX,
      this._parallaxY
    );

    this.renderer.setRenderTarget(this.aquariumTarget);
    this.renderer.render(this.aquariumScene, this.aquariumCamera);

    this.postUniforms.uTime.value = this._elapsed;
    this.postUniforms.uScrollProgress.value = this._currentScroll;
    this.postUniforms.uScrollVelocity.value = this._scrollVelocity;

    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCamera);
  }

  _stopRenderLoop() {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  dispose() {
    this._stopRenderLoop();
    window.removeEventListener('wheel', this._onWheel);
    window.removeEventListener('touchstart', this._onTouchStart);
    window.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('resize', this._onResize);

    this.scrollLayer.removeEventListener('scroll', this._onAboutScroll);
    this.aboutSection.removeEventListener('pointermove', this._onPointerMove);
    this.aboutSection.removeEventListener('pointerdown', this._onPointerDown);

    if (this.backHeroBtn) {
      this.backHeroBtn.removeEventListener('click', this._onBackClick);
    }
    if (this._navAboutLink) {
      this._navAboutLink.removeEventListener('click', this._onNavAboutClick);
    }

    this.dolphinManager?.dispose();
    this.bubblesPoints?.geometry?.dispose();
    this.bubblesPoints?.material?.dispose();
    this.aquariumTarget?.dispose();
    this.renderer?.dispose();
  }
}
