import * as THREE from 'three';
import gsap from 'gsap';
import {
  aquariumBackdropVertexShader,
  aquariumBackdropFragmentShader,
  aquariumBubbleVertexShader,
  aquariumBubbleFragmentShader,
  waterSurfaceVertexShader,
  waterSurfaceFragmentShader,
} from '../shaders/museumWaterShaders.js';
import { AquariumFishManager } from './AquariumFishManager.js';
import { buildAceOfSpadesCard } from '../geometry/AceCardBuilder.js';
import { loadLiveDeveloperStats } from '../services/LiveStatsService.js';
import { attachContextLossHandlers, createSafeWebGLRenderer } from '../core/WebGLRecovery.js';

/**
 * Persistent Full-Screen Three.js & GLSL Aquarium Scene for About Me:
 * - Preloads all 8 tropical fish GLB models and pre-compiles GLSL shaders
 * - Orchestrates the synchronized 3.00-second Aquarium Flood + Camera Dive transition
 * - Steady-state: 10 swimming 3D fish, 3D bubbles, underwater lighting, caustics,
 *   and pour-scroll water distortion (cursor ripples disabled)
 * - Supports full reverse navigation back to Interface 03 homepage
 */
export class AboutMuseumScene {
  constructor(
    interface03,
    aboutSection,
    { scene03 = null, scrollLock = null, reducedMotion = false } = {}
  ) {
    this.interface03 = interface03;
    this.aboutSection = aboutSection;
    this.scene03 = scene03;
    this.scrollLock = scrollLock;
    this.reducedMotion = reducedMotion;

    this.scrollLayer = document.getElementById('pond-scroll-layer') || aboutSection;
    this.pondContainer = aboutSection.querySelector('.pond-container');
    this.expertiseSection = document.getElementById('expertise');
    this.waterCanvas = document.getElementById('museum-water-canvas');
    this.backHeroBtn = document.getElementById('museum-back-hero');
    this.pourItems = Array.from(aboutSection.querySelectorAll('[data-pour-item]'));
    this.floatItems = Array.from(aboutSection.querySelectorAll('[data-float-depth]')).map((el) => ({
      el,
      depth: parseFloat(el.dataset.floatDepth) || 1.0,
    }));
    this.githubStatEl = document.getElementById('stat-github-commits');
    this.leetcodeStatEl = document.getElementById('stat-leetcode-solved');

    this.isActive = false;
    this._isTransitioning = false;
    this._rafId = null;
    this._lastTime = performance.now();
    this._elapsed = 0;
    this._timeline = null;

    // Adaptive DPR tracking
    this._baseDpr = Math.min(window.devicePixelRatio || 1, 2);
    this._currentDpr = Math.min(this._baseDpr, 1.75);
    this._avgFrameMs = 16.6;

    // Scroll & pour-scroll liquid distortion state
    this._targetScroll = 0;
    this._currentScroll = 0;
    this._lastScrollTop = 0;
    this._scrollVelocity = 0;

    // Animated 3D dive camera & transition state
    this._diveState = {
      cameraZ: 0,
      cameraY: 0,
      cameraPitch: 0,
      cameraFov: 45,
      diveDepth: 0,
      fishSpeedBoost: 1.0,
      diveBubbleAlpha: 0,
      diveBubbleSpeed: 0,
    };

    this._touchStartY = 0;

    // Three.js resources
    this.renderer = null;
    this.aquariumTarget = null;
    this.aquariumScene = null;
    this.aquariumCamera = null;
    this.backdropUniforms = null;
    this.bubblesPoints = null;
    this.bubbleData = null;
    this.diveBubblesPoints = null;
    this.diveBubbleData = null;
    this.fishManager = null;
    this.aceCard = null;
    this.aceDropletsPoints = null;
    this.aceDropletData = null;

    this._isExpertiseActive = false;
    this._isJournalActive = false;
    this._isCodingCityActive = false;
    this._contextLost = false;
    this._aceState = {
      active: false,
      pressurePush: 0,
      bubblePush: 0,
      dropletAlpha: 0,
      dropletBurst: 0,
    };

    this.postScene = null;
    this.postCamera = null;
    this.postUniforms = null;

    this.expertiseScene = null;
    this.journalScene = null;
    this.codingCityScene = null;
    this.popUpBookTransition = null;
    this._runJournalToCodingCity = null;

    this._initWebGL();
    this._initAceAssets();
    this._bindEvents();
    this._initLiveStats();
  }

  async _ensureExpertiseScene() {
    if (this.expertiseScene) return this.expertiseScene;
    if (!this._expertisePromise) {
      this._expertisePromise = import('./ExpertiseCardsScene.js').then(({ ExpertiseCardsScene }) => {
        if (!this.expertiseScene) {
          this.expertiseScene = new ExpertiseCardsScene({
            onReturnToAbout: () => this.returnFromExpertise(),
            onReturnHome: () => this.exitToHero(),
            onEnterJournal: () => this.enterJournalFromExpertise(),
            onReadyToPreload: () => {
              this._ensureJournalScene().then((j) => j?.preload());
            },
            reducedMotion: this.reducedMotion,
          });
        }
        return this.expertiseScene;
      });
    }
    return this._expertisePromise;
  }

  async _ensureJournalScene() {
    if (this.journalScene) return this.journalScene;
    if (!this._journalPromise) {
      this._journalPromise = import('./ProjectJournalScene.js').then(({ ProjectJournalScene }) => {
        if (!this.journalScene) {
          this.journalScene = new ProjectJournalScene({
            onReturnToExpertise: () => this.returnFromJournal(),
            onReturnHome: () => this.exitToHero(),
            onSkipToNextSection: () => this.enterCodingCityFromJournal(),
            scrollLock: this.scrollLock,
            reducedMotion: this.reducedMotion,
          });
        }
        return this.journalScene;
      });
    }
    return this._journalPromise;
  }

  async _ensureCodingCityStage() {
    if (!this._cityStagePromise) {
      this._cityStagePromise = Promise.all([
        import('./CodingCityScene.js'),
        import('./PopUpBookTransition.js'),
      ]).then(([{ CodingCityScene }, { PopUpBookTransition, runJournalToCodingCityTransition }]) => {
        if (!this.codingCityScene) {
          this.codingCityScene = new CodingCityScene({
            onReturnToJournal: () => this.returnFromCodingCity(),
            onAdvanceToAchievementFloor: () => this.enterAchievementFloorFromCity(),
            onReturnHome: () => this.exitToHero(),
            scrollLock: this.scrollLock,
            reducedMotion: this.reducedMotion,
          });
        }
        if (!this.popUpBookTransition) {
          this.popUpBookTransition = new PopUpBookTransition();
        }
        this._runJournalToCodingCity = runJournalToCodingCityTransition;
        return {
          codingCityScene: this.codingCityScene,
          popUpBookTransition: this.popUpBookTransition,
          runJournalToCodingCityTransition,
        };
      });
    }
    return this._cityStagePromise;
  }

  async _ensureAchievementFloorStage() {
    if (!this._achievementFloorPromise) {
      this._achievementFloorPromise = Promise.all([
        import('./AchievementFloorScene.js'),
        import('./ElevatorTransition.js'),
      ]).then(([{ AchievementFloorScene }, { ElevatorTransition }]) => {
        if (!this.achievementFloorScene) {
          this.achievementFloorScene = new AchievementFloorScene({
            onReturnToCity: () => this.returnFromAchievementFloor(),
            onReturnHome: () => this.exitToHero(),
            scrollLock: this.scrollLock,
            reducedMotion: this.reducedMotion,
          });
        }
        if (!this.elevatorTransition) {
          this.elevatorTransition = new ElevatorTransition();
        }
        return {
          achievementScene: this.achievementFloorScene,
          elevatorTransition: this.elevatorTransition,
        };
      });
    }
    return this._achievementFloorPromise;
  }

  _initWebGL() {
    if (!this.waterCanvas) return;

    try {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);

      this.renderer = createSafeWebGLRenderer(THREE, this.waterCanvas, {
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(this._currentDpr);
      this.renderer.setSize(w, h, false);
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;

      this.aquariumTarget = new THREE.WebGLRenderTarget(
        Math.floor(w * this._currentDpr),
        Math.floor(h * this._currentDpr),
        {
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          format: THREE.RGBAFormat,
        }
      );

      // PASS 1: 3D Underwater Aquarium Scene
      this.aquariumScene = new THREE.Scene();
      this.aquariumScene.fog = new THREE.FogExp2(0x003d35, 0.045);

      this.aquariumCamera = new THREE.PerspectiveCamera(45, w / h, 0.1, 65);
      this.aquariumCamera.position.set(0, 0, 0);

      this.backdropUniforms = {
        uTime: { value: 0 },
        uAspect: { value: w / h },
        uScrollProgress: { value: 0 },
        uDiveDepth: { value: 0 },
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

      // Realistic underwater lighting for 3D tropical fish
      const hemiLight = new THREE.HemisphereLight(0xebfaf6, 0x063d34, 1.85);
      this.aquariumScene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xf2f7f5, 2.6);
      sunLight.position.set(2.5, 9.0, 5.0);
      this.aquariumScene.add(sunLight);

      const frontFillLight = new THREE.DirectionalLight(0xcff2ea, 1.05);
      frontFillLight.position.set(-1.5, 1.0, 6.0);
      this.aquariumScene.add(frontFillLight);

      const bounceLight = new THREE.DirectionalLight(0x00594c, 0.85);
      bounceLight.position.set(-4.0, -6.0, 2.0);
      this.aquariumScene.add(bounceLight);

      this._initBubbles();
      this._initDiveBubbles();

      this.fishManager = new AquariumFishManager(this.aquariumScene, {
        isMobile: window.innerWidth <= 768,
        onAssetLoaded: () => {
          if (this.reducedMotion && this.isActive) {
            this._renderFrame(0);
          }
        },
      });

      this._detachContextLoss = attachContextLossHandlers(this.waterCanvas, {
        onLost: () => {
          this._contextLost = true;
          this._stopRenderLoop();
        },
        onRestored: () => {
          this._contextLost = false;
          if (this.isActive && !this._isExpertiseActive && !this._isJournalActive && !this._isCodingCityActive) {
            this._startRenderLoop();
          }
        },
      });

      // PASS 2: Full-Screen Water Flood, Dive Refraction, Droplets, Motion Blur & Pour-Scroll
      this.postScene = new THREE.Scene();
      this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      this.postUniforms = {
        uAquariumTex: { value: this.aquariumTarget.texture },
        uTime: { value: 0 },
        uAspect: { value: w / h },
        uScrollProgress: { value: 0 },
        uScrollVelocity: { value: 0 },
        uTransitionActive: { value: 0 },
        uCornerFlood: { value: 0 },
        uFloodHeight: { value: 0 },
        uSubmerge: { value: 0 },
        uDiveCrossing: { value: 0 },
        uMotionBlur: { value: 0 },
        uDroplets: { value: 0 },
        uAceActive: { value: 0 },
        uPressureWave: { value: 0 },
        uBlueCover: { value: 0 },
      };

      const postMat = new THREE.ShaderMaterial({
        vertexShader: waterSurfaceVertexShader,
        fragmentShader: waterSurfaceFragmentShader,
        uniforms: this.postUniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      const postMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
      this.postScene.add(postMesh);
    } catch {
      this.renderer = null;
    }
  }

  /**
   * Preloads all fish GLB models and pre-compiles Three.js shaders before the transition starts.
   */
  async preload() {
    if (this.renderer && this.aquariumScene && this.postScene) {
      try {
        this.renderer.compile(this.aquariumScene, this.aquariumCamera);
        this.renderer.compile(this.postScene, this.postCamera);
      } catch {
        // Ignore shader compile pre-warm errors
      }
    }
    if (this.fishManager?.readyPromise) {
      await this.fishManager.readyPromise;
    }
    if (this.aceCard?.group && this.renderer && this.aquariumScene && this.aquariumCamera) {
      const prevAceVis = this.aceCard.group.visible;
      const prevDropVis = this.aceDropletsPoints?.visible ?? false;
      this.aceCard.group.visible = true;
      if (this.aceDropletsPoints) this.aceDropletsPoints.visible = true;
      this.renderer.compile(this.aquariumScene, this.aquariumCamera);
      if (this.postScene && this.postCamera) {
        this.renderer.compile(this.postScene, this.postCamera);
      }
      this.aceCard.group.visible = prevAceVis;
      if (this.aceDropletsPoints) this.aceDropletsPoints.visible = prevDropVis;
    }
    // Do not block or blow mobile VRAM by preloading downstream Journal/CodingCity 3D scenes here;
    // they lazy-load smoothly right as the user progresses downstream.
  }

  _initLiveStats() {
    loadLiveDeveloperStats({
      onGitHub: (count) => {
        if (!this.githubStatEl) return;
        this.githubStatEl.textContent = typeof count === 'number' ? `${count}+` : '—';
      },
      onLeetCode: (count) => {
        if (!this.leetcodeStatEl) return;
        this.leetcodeStatEl.textContent = typeof count === 'number' ? `${count}` : '—';
      },
    });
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

  _initDiveBubbles() {
    const count = 260;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const alphas = new Float32Array(count);
    const baseAlphas = new Float32Array(count);
    const meta = [];

    for (let i = 0; i < count; i++) {
      const z = -14.0 + Math.random() * 16.0;
      const angle = Math.random() * Math.PI * 2;
      const radial = 0.35 + Math.random() * 4.8;

      positions[i * 3] = Math.cos(angle) * radial * 1.4;
      positions[i * 3 + 1] = Math.sin(angle) * radial * 0.9;
      positions[i * 3 + 2] = z;

      scales[i] = 0.22 + Math.random() * 0.72;
      baseAlphas[i] = 0.35 + Math.random() * 0.55;
      alphas[i] = 0;

      meta.push({
        speedMul: 0.65 + Math.random() * 0.95,
        riseMul: 0.2 + Math.random() * 0.6,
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

    this.diveBubblesPoints = new THREE.Points(geom, mat);
    this.diveBubblesPoints.visible = false;
    this.diveBubbleData = { positions, alphas, baseAlphas, meta, count };
    this.aquariumScene.add(this.diveBubblesPoints);
  }

  /**
   * Builds the 3D Ace of Spades transition card and GPU scatter droplets.
   */
  _initAceAssets() {
    if (!this.renderer || !this.aquariumScene) return;

    this.aceCard = buildAceOfSpadesCard(this.renderer);
    this.aceCard.group.visible = false;
    this.aquariumScene.add(this.aceCard.group);

    const count = 180;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const alphas = new Float32Array(count);
    const baseAlphas = new Float32Array(count);
    const meta = [];

    for (let i = 0; i < count; i++) {
      scales[i] = 0.16 + Math.random() * 0.56;
      baseAlphas[i] = 0.35 + Math.random() * 0.55;
      alphas[i] = 0;

      const angle = Math.random() * Math.PI * 2;
      const zSpread = (Math.random() - 0.35) * 0.7;
      meta.push({
        ox: (Math.random() - 0.5) * 0.95,
        oy: (Math.random() - 0.5) * 1.38,
        oz: (Math.random() - 0.5) * 0.08,
        dx: Math.cos(angle),
        dy: Math.sin(angle) + 0.15,
        dz: zSpread,
        speed: 1.1 + Math.random() * 2.4,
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

    this.aceDropletsPoints = new THREE.Points(geom, mat);
    this.aceDropletsPoints.visible = false;
    this.aceDropletData = { positions, alphas, baseAlphas, meta, count };
    this.aquariumScene.add(this.aceDropletsPoints);
  }

  _resetAceDroplets() {
    if (!this.aceDropletData || !this.aceDropletsPoints) return;
    const { alphas, count } = this.aceDropletData;
    for (let i = 0; i < count; i++) alphas[i] = 0;
    this.aceDropletsPoints.visible = false;
    this.aceDropletsPoints.geometry.attributes.aAlpha.needsUpdate = true;
  }

  _updateBubbles(dt, elapsed) {
    if (this.bubbleData && this.bubblesPoints) {
      const { positions, meta, count } = this.bubbleData;
      const bPush = this._aceState?.bubblePush || 0;
      for (let i = 0; i < count; i++) {
        const m = meta[i];
        if (!this.reducedMotion) {
          positions[i * 3 + 1] += m.speedY * dt;
          if (positions[i * 3 + 1] > m.boundY) {
            positions[i * 3 + 1] = -m.boundY;
          }
          let bx = m.baseX + Math.sin(elapsed * 0.9 + m.phase) * m.sway;
          if (bPush > 0.001) {
            const by = positions[i * 3 + 1];
            const len = Math.hypot(bx, by) || 1;
            bx += (bx / len) * bPush * 3.6;
            positions[i * 3 + 1] = by + (by / len) * bPush * dt * 5.2;
          }
          positions[i * 3] = bx;
        }
      }
      this.bubblesPoints.geometry.attributes.position.needsUpdate = true;
    }

    if (this.diveBubbleData && this.diveBubblesPoints) {
      const { diveBubbleAlpha, diveBubbleSpeed, cameraZ } = this._diveState;
      this.diveBubblesPoints.visible = diveBubbleAlpha > 0.01;
      if (this.diveBubblesPoints.visible) {
        const { positions, alphas, baseAlphas, meta, count } = this.diveBubbleData;
        for (let i = 0; i < count; i++) {
          const m = meta[i];
          positions[i * 3 + 2] += diveBubbleSpeed * m.speedMul * dt;
          positions[i * 3 + 1] += m.riseMul * dt;
          if (positions[i * 3 + 2] > cameraZ + 0.5) {
            positions[i * 3 + 2] = cameraZ - 13.0 - Math.random() * 3.0;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 6.0;
          }
          alphas[i] = baseAlphas[i] * diveBubbleAlpha;
        }
        this.diveBubblesPoints.geometry.attributes.position.needsUpdate = true;
        this.diveBubblesPoints.geometry.attributes.aAlpha.needsUpdate = true;
      }
    }

    if (this.aceDropletData && this.aceDropletsPoints && this.aceCard) {
      const { dropletAlpha, dropletBurst } = this._aceState;
      this.aceDropletsPoints.visible = dropletAlpha > 0.01;
      if (this.aceDropletsPoints.visible) {
        const { positions, alphas, baseAlphas, meta, count } = this.aceDropletData;
        const cardPos = this.aceCard.group.position;
        for (let i = 0; i < count; i++) {
          const m = meta[i];
          const spread = dropletBurst * m.speed;
          positions[i * 3] = cardPos.x + m.ox + m.dx * spread;
          positions[i * 3 + 1] =
            cardPos.y + m.oy + m.dy * spread - 0.65 * dropletBurst * dropletBurst;
          positions[i * 3 + 2] = cardPos.z + m.oz + m.dz * spread;
          alphas[i] = baseAlphas[i] * dropletAlpha;
        }
        this.aceDropletsPoints.geometry.attributes.position.needsUpdate = true;
        this.aceDropletsPoints.geometry.attributes.aAlpha.needsUpdate = true;
      }
    }
  }

  _bindEvents() {
    this._onWheel = this._handleWheel.bind(this);
    this._onTouchStart = this._handleTouchStart.bind(this);
    this._onTouchMove = this._handleTouchMove.bind(this);
    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onAboutScroll = this._handleAboutScroll.bind(this);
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

    if (this.backHeroBtn) {
      this.backHeroBtn.addEventListener('click', this._onBackClick);
    }

    this._navAboutLink = this.interface03?.querySelector('a[href="#about"]');
    if (this._navAboutLink) {
      this._navAboutLink.addEventListener('click', this._onNavAboutClick);
    }

    this.diveCueBtn = this.aboutSection.querySelector('.pond-dive-cue');
    this._onDiveCueClick = () => this.triggerAceEffect();
    if (this.diveCueBtn) {
      this.diveCueBtn.style.cursor = 'pointer';
      this.diveCueBtn.addEventListener('click', this._onDiveCueClick);
    }

    this.i3ScrollHintBtn = this.interface03?.querySelector('.i3-scroll-hint');
    this._onI3HintClick = () => {
      if (this._canEnterFromHero()) this.enterFromHero();
    };
    this.i3ScrollHintBtn?.addEventListener('click', this._onI3HintClick);
  }

  _handleResize() {
    if (!this.renderer) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);

    this.renderer.setPixelRatio(this._currentDpr);
    this.renderer.setSize(w, h, false);

    if (this.aquariumTarget) {
      this.aquariumTarget.setSize(
        Math.floor(w * this._currentDpr),
        Math.floor(h * this._currentDpr)
      );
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

    this.expertiseScene?.refresh();
  }

  _adaptResolution(dtMs) {
    this._avgFrameMs = this._avgFrameMs * 0.9 + dtMs * 0.1;
    if (this._avgFrameMs > 28 && this._currentDpr > 1.0) {
      this._currentDpr = Math.max(1.0, this._currentDpr - 0.25);
      this._handleResize();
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

  _canEnterExpertise() {
    if (!this.isActive || this._isExpertiseActive || this._isTransitioning) return false;
    if (!this.scrollLayer) return false;
    const maxScroll = this.scrollLayer.scrollHeight - this.scrollLayer.clientHeight;
    return maxScroll <= 2 || this.scrollLayer.scrollTop >= maxScroll - 8;
  }

  _handleWheel(e) {
    if (this._isTransitioning || this._isJournalActive) return;
    if (!this.isActive && !this._isExpertiseActive && e.deltaY > 18 && this._canEnterFromHero()) {
      this.enterFromHero();
    } else if (
      this.isActive &&
      !this._isExpertiseActive &&
      e.deltaY < -35 &&
      this.scrollLayer.scrollTop <= 2
    ) {
      this.exitToHero();
    } else if (
      this.isActive &&
      !this._isExpertiseActive &&
      e.deltaY > 18 &&
      this._canEnterExpertise()
    ) {
      this.triggerAceEffect();
    }
  }

  _handleTouchStart(e) {
    this._touchStartY = e.touches[0]?.clientY || 0;
  }

  _handleTouchMove(e) {
    if (this._isTransitioning || this._isJournalActive) return;
    const currentY = e.touches[0]?.clientY || 0;
    const delta = this._touchStartY - currentY;
    if (!this.isActive && !this._isExpertiseActive && delta > 32 && this._canEnterFromHero()) {
      this.enterFromHero();
    } else if (
      this.isActive &&
      !this._isExpertiseActive &&
      delta < -45 &&
      this.scrollLayer.scrollTop <= 2
    ) {
      this.exitToHero();
    } else if (
      this.isActive &&
      !this._isExpertiseActive &&
      delta > 32 &&
      this._canEnterExpertise()
    ) {
      this.triggerAceEffect();
    }
  }

  _handleKeyDown(e) {
    if (this._isTransitioning || this._isJournalActive) return;
    if (
      !this.isActive &&
      !this._isExpertiseActive &&
      ['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)
    ) {
      if (this._canEnterFromHero()) {
        this.enterFromHero();
      }
    } else if (
      this.isActive &&
      !this._isExpertiseActive &&
      ['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)
    ) {
      if (this._canEnterExpertise()) {
        this.triggerAceEffect();
      }
    } else if (this.isActive && !this._isExpertiseActive && e.key === 'Escape') {
      this.exitToHero();
    }
  }

  async enterFromHero() {
    if (this.isActive || this._isTransitioning) return;
    this._isTransitioning = true;
    this.isActive = true;
    this.scrollLock?.lock();

    // Ensure fish GLBs & shaders are ready before starting the 3.00s dive
    if (this.fishManager && !this.fishManager.isReady) {
      await Promise.race([
        this.fishManager.readyPromise,
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
    }

    this._timeline?.kill();
    this.scrollLayer.scrollTop = 0;
    this._lastScrollTop = 0;
    this._targetScroll = 0;
    this._currentScroll = 0;
    this._scrollVelocity = 0;

    this.pourItems.forEach((el) => el.classList.remove('is-poured'));

    this.aboutSection.classList.remove('is-hidden', 'is-settled', 'is-ui-visible');
    this.aboutSection.classList.add('is-active', 'is-transitioning');
    this._handleResize();

    if (this.reducedMotion) {
      this.postUniforms.uTransitionActive.value = 0;
      this.interface03.style.display = 'none';
      this.interface03.classList.remove('is-active');
      this._isExpertiseActive = false;
      this.expertiseScene?.hideForAquarium();
      this.aboutSection.classList.remove('is-transitioning');
      this.aboutSection.classList.add('is-settled', 'is-ui-visible');
      this._revealVisibleItems(0.1);
      this._renderFrame(0);
      this._isTransitioning = false;
      this.scrollLock?.unlock();
      return;
    }

    // Initialize 0.00s start uniforms & dive camera pose
    const u = this.postUniforms;
    const d = this._diveState;
    u.uTransitionActive.value = 1;
    u.uCornerFlood.value = 0;
    u.uFloodHeight.value = 0;
    u.uSubmerge.value = 0;
    u.uDiveCrossing.value = 0;
    u.uMotionBlur.value = 0;
    u.uDroplets.value = 0;

    d.cameraZ = 1.6;
    d.cameraY = 0.55;
    d.cameraPitch = 0.12;
    d.cameraFov = 45;
    d.diveDepth = 0;
    d.fishSpeedBoost = 1.0;
    d.diveBubbleAlpha = 0;
    d.diveBubbleSpeed = 0;

    this._startRenderLoop();

    // Synchronized 3.00-second Aquarium Flood + Dive Through the Screen timeline
    const tl = gsap.timeline({
      onComplete: () => {
        u.uTransitionActive.value = 0;
        u.uMotionBlur.value = 0;
        u.uDroplets.value = 0;
        d.cameraZ = 0;
        d.cameraY = 0;
        d.cameraPitch = 0;
        d.cameraFov = 45;
        d.diveDepth = 0;
        d.fishSpeedBoost = 1.0;
        d.diveBubbleAlpha = 0;

        this._isExpertiseActive = false;
        this.expertiseScene?.hideForAquarium();
        this.aboutSection.classList.remove('is-transitioning');
        this.aboutSection.classList.add('is-settled', 'is-ui-visible');
        this._isTransitioning = false;
        this.scrollLock?.unlock();
        if (!this.reducedMotion) {
          const scheduleIdle =
            window.requestIdleCallback || ((cb) => setTimeout(cb, 320));
          scheduleIdle(() => this._ensureExpertiseScene());
        }
      },
    });
    this._timeline = tl;

    // 0.00–0.60s: Turbulent emerald water rushes inward from both bottom corners
    tl.to(u.uCornerFlood, { value: 1, duration: 0.65, ease: 'power2.out' }, 0.0)
      .to(u.uFloodHeight, { value: 0.34, duration: 0.6, ease: 'power1.in' }, 0.0)
      .to(u.uSubmerge, { value: 0.32, duration: 0.6, ease: 'none' }, 0.0);

    // 0.60–1.20s: Water rapidly rises, PORTFOLIO letters detach & float, particles dissolve into bubbles
    tl.call(() => this.scene03?.triggerAquariumDissolve(), null, 0.58)
      .to(u.uFloodHeight, { value: 1.28, duration: 0.62, ease: 'power2.inOut' }, 0.6)
      .to(u.uSubmerge, { value: 0.88, duration: 0.6, ease: 'power1.inOut' }, 0.6)
      .to(d, { diveBubbleAlpha: 1, diveBubbleSpeed: 4.5, duration: 0.55, ease: 'power1.in' }, 0.65);

    // 1.20–1.80s: Camera tilts forward & physically dives through the water surface
    tl.to(u.uSubmerge, { value: 1.0, duration: 0.28, ease: 'power1.out' }, 1.2)
      .to(u.uDiveCrossing, { value: 1.0, duration: 0.62, ease: 'sine.inOut' }, 1.2)
      .to(u.uDroplets, { value: 1.0, duration: 0.32, ease: 'power2.out' }, 1.18)
      .to(u.uMotionBlur, { value: 1.0, duration: 0.36, ease: 'power2.in' }, 1.22)
      .to(
        d,
        {
          cameraPitch: -0.22,
          cameraY: -0.18,
          cameraZ: -2.5,
          cameraFov: 62,
          diveDepth: 1.0,
          diveBubbleSpeed: 12.0,
          duration: 0.6,
          ease: 'power2.inOut',
        },
        1.2
      )
      .call(
        () => {
          // Ensure zero homepage elements remain visible & pause Interface 03 RAF once submerged
          if (this.interface03) {
            this.interface03.style.display = 'none';
            this.interface03.classList.remove('is-active');
          }
          this.scene03?.pause();
        },
        null,
        1.62
      );

    // 1.80–2.40s: Camera travels deep into aquarium as 3D fish swim past at different depths
    tl.to(d, { fishSpeedBoost: 2.0, duration: 0.32, ease: 'power1.out' }, 1.75)
      .to(
        d,
        {
          cameraZ: -0.7,
          cameraY: 0.0,
          cameraPitch: 0.03,
          cameraFov: 48,
          diveDepth: 0.25,
          duration: 0.6,
          ease: 'power2.out',
        },
        1.8
      )
      .to(u.uMotionBlur, { value: 0, duration: 0.55, ease: 'power2.out' }, 1.85)
      .to(u.uDroplets, { value: 0, duration: 0.65, ease: 'power2.out' }, 1.78)
      .to(d, { fishSpeedBoost: 1.0, duration: 0.55, ease: 'power2.out' }, 2.25);

    // 2.40–3.00s: Stabilize camera & elegantly reveal About Me typography + floating glass cards
    tl.call(
      () => {
        this.aboutSection.classList.add('is-ui-visible');
        this._revealVisibleItems(0);
      },
      null,
      2.4
    )
      .to(
        d,
        {
          cameraZ: 0,
          cameraY: 0,
          cameraPitch: 0,
          cameraFov: 45,
          diveDepth: 0,
          diveBubbleAlpha: 0,
          duration: 0.58,
          ease: 'power3.out',
        },
        2.4
      )
      .to(u.uTransitionActive, { value: 0, duration: 0.3, ease: 'none' }, 2.7);
  }

  async enterJournalFromExpertise() {
    if (this._isTransitioning || !this._isExpertiseActive) return;
    this._isTransitioning = true;
    this._isExpertiseActive = false;
    this._isJournalActive = true;
    this.scrollLock?.lock();

    const journal = await this._ensureJournalScene();
    journal?.playTransitionFromExpertise({
      expertiseScene: this.expertiseScene,
      onCoverTakeover: () => this.expertiseScene?.pauseForJournal(),
      onComplete: () => {
        this._isTransitioning = false;
        // Preload Coding City silently once settled in Journal
        this._ensureCodingCityStage().then(({ codingCityScene }) => codingCityScene?.preload());
      },
    });
  }

  returnFromJournal() {
    if (this._isTransitioning || !this._isJournalActive) return;
    this._isJournalActive = false;
    this._isExpertiseActive = true;
    this.expertiseScene?.restoreFromJournal();
  }

  async enterCodingCityFromJournal() {
    if (this._isTransitioning || !this._isJournalActive) return;
    this._isTransitioning = true;
    this._isJournalActive = false;
    this._isCodingCityActive = true;
    this.scrollLock?.lock();

    try {
      const { codingCityScene, popUpBookTransition, runJournalToCodingCityTransition } =
        await this._ensureCodingCityStage();

      runJournalToCodingCityTransition({
        journalScene: this.journalScene,
        codingCityScene,
        popUpTransition: popUpBookTransition,
        scrollLock: this.scrollLock,
        reducedMotion: this.reducedMotion,
        onComplete: () => {
          this._isTransitioning = false;
          this._ensureAchievementFloorStage().then(({ achievementScene }) => achievementScene?.preload());
        },
      });
    } catch {
      this._isTransitioning = false;
      this.scrollLock?.unlock();
    }
  }

  returnFromCodingCity() {
    if (this._isTransitioning || !this._isCodingCityActive) return;
    this._isTransitioning = true;
    this._isCodingCityActive = false;
    this._isJournalActive = true;
    this.popUpBookTransition?.reset();
    this.codingCityScene?.hide();
    this.journalScene?.restoreFromNextSection();
    this._isTransitioning = false;
    this.scrollLock?.unlock();
  }

  async enterAchievementFloorFromCity() {
    if (this._isTransitioning || !this._isCodingCityActive) return;
    this._isTransitioning = true;
    this._isCodingCityActive = false;
    this._isAchievementActive = true;
    this.scrollLock?.lock();

    try {
      const { achievementScene, elevatorTransition } = await this._ensureAchievementFloorStage();
      elevatorTransition.playTransition({
        direction: 'forward',
        codingCityScene: this.codingCityScene,
        achievementScene,
        scrollLock: this.scrollLock,
        reducedMotion: this.reducedMotion,
        onComplete: () => {
          this._isTransitioning = false;
        },
      });
    } catch {
      this._isTransitioning = false;
      this.scrollLock?.unlock();
    }
  }

  async returnFromAchievementFloor() {
    if (this._isTransitioning || !this._isAchievementActive) return;
    this._isTransitioning = true;
    this._isAchievementActive = false;
    this._isCodingCityActive = true;
    this.scrollLock?.lock();

    try {
      const { achievementScene, elevatorTransition } = await this._ensureAchievementFloorStage();
      elevatorTransition.playTransition({
        direction: 'reverse',
        codingCityScene: this.codingCityScene,
        achievementScene,
        scrollLock: this.scrollLock,
        reducedMotion: this.reducedMotion,
        onComplete: () => {
          this._isTransitioning = false;
        },
      });
    } catch {
      this._isTransitioning = false;
      this.scrollLock?.unlock();
    }
  }

  showAboutOnly() {
    this.expertiseScene?.hideForAquarium?.();
    this.journalScene?.section?.classList.add('is-hidden');
    if (this.journalScene) this.journalScene.isActive = false;
    this.codingCityScene?.hide?.({ immediate: true });
    this.achievementFloorScene?.hide?.({ immediate: true });
    this._isExpertiseActive = false;
    this._isJournalActive = false;
    this._isCodingCityActive = false;
    this._isAchievementActive = false;
    if (!this.isActive) {
      this.enterFromHero();
    } else {
      this.aboutSection?.classList.remove('is-hidden');
      this.aboutSection?.classList.add('is-active', 'is-settled', 'is-ui-visible');
      this._startRenderLoop?.();
    }
  }

  async jumpToExpertise() {
    this.journalScene?.section?.classList.add('is-hidden');
    if (this.journalScene) this.journalScene.isActive = false;
    this.codingCityScene?.hide?.({ immediate: true });
    this.achievementFloorScene?.hide?.({ immediate: true });
    this.aboutSection?.classList.add('is-hidden');
    this.isActive = false;
    this._isJournalActive = false;
    this._isCodingCityActive = false;
    this._isAchievementActive = false;
    this._isExpertiseActive = true;
    const exp = await this._ensureExpertiseScene?.();
    if (exp?.section) {
      exp.section.classList.remove('is-hidden', 'is-entering');
      exp.isActive = true;
      exp.activate();
    }
  }

  async jumpToProjects() {
    this.expertiseScene?.hideForAquarium?.();
    this.codingCityScene?.hide?.({ immediate: true });
    this.achievementFloorScene?.hide?.({ immediate: true });
    this.aboutSection?.classList.add('is-hidden');
    this.isActive = false;
    this._isExpertiseActive = false;
    this._isCodingCityActive = false;
    this._isAchievementActive = false;
    this._isJournalActive = true;
    const journal = await this._ensureJournalScene();
    if (journal) {
      journal.restoreFromNextSection?.();
      journal.currentStep = 0;
      journal._applyImmediateStep?.();
    }
  }

  async jumpToCodingCity() {
    this.expertiseScene?.hideForAquarium?.();
    this.journalScene?.section?.classList.add('is-hidden');
    if (this.journalScene) this.journalScene.isActive = false;
    this.achievementFloorScene?.hide?.({ immediate: true });
    this.aboutSection?.classList.add('is-hidden');
    this.isActive = false;
    this._isExpertiseActive = false;
    this._isJournalActive = false;
    this._isAchievementActive = false;
    this._isCodingCityActive = true;
    const { codingCityScene } = await this._ensureCodingCityStage();
    codingCityScene?.show?.({ immediate: true });
  }

  async jumpToAchievementFloor() {
    this.expertiseScene?.hideForAquarium?.();
    this.journalScene?.section?.classList.add('is-hidden');
    if (this.journalScene) this.journalScene.isActive = false;
    this.codingCityScene?.hide?.({ immediate: true });
    this.aboutSection?.classList.add('is-hidden');
    this.isActive = false;
    this._isExpertiseActive = false;
    this._isJournalActive = false;
    this._isCodingCityActive = false;
    this._isAchievementActive = true;
    const { achievementScene } = await this._ensureAchievementFloorStage();
    achievementScene?.show?.({ immediate: false, fromElevator: false });
  }

  exitToHero() {
    if ((!this.isActive && !this._isExpertiseActive && !this._isJournalActive && !this._isCodingCityActive && !this._isAchievementActive) || this._isTransitioning) {
      return;
    }
    const wasInUpperSection = this._isExpertiseActive || this._isJournalActive || this._isCodingCityActive || this._isAchievementActive;
    this._isTransitioning = true;
    this.isActive = false;
    this._isExpertiseActive = false;
    this._isJournalActive = false;
    this._isCodingCityActive = false;
    this._isAchievementActive = false;
    this.scrollLock?.lock();
    this._timeline?.kill();

    if (wasInUpperSection) {
      this._finalizeAquariumExitForExpertise();
      this._isExpertiseActive = false;
      this.elevatorTransition?.reset();
      this.achievementFloorScene?.hide({ immediate: true });
      this.popUpBookTransition?.reset();
      this.codingCityScene?.hide();
      this.journalScene?.hideForOutside();
      this.expertiseScene?.hideForAquarium();
    }

    // Restore Interface 03 cleanly underneath
    if (this.interface03) {
      this.interface03.style.display = 'flex';
      requestAnimationFrame(() => this.interface03.classList.add('is-active'));
    }
    this.scene03?.resume();
    this.scene03?.restoreFromAquarium();

    if (wasInUpperSection) {
      this._isTransitioning = false;
      this.scrollLock?.unlock();
      return;
    }

    this.aboutSection.classList.remove('is-ui-visible', 'is-settled');
    this.aboutSection.classList.add('is-transitioning');

    const u = this.postUniforms;
    u.uTransitionActive.value = 1;
    u.uSubmerge.value = 0.85;
    u.uFloodHeight.value = 1.15;
    u.uCornerFlood.value = 1.0;

    this._timeline = gsap.timeline({
      onComplete: () => {
        this._stopRenderLoop();
        u.uTransitionActive.value = 0;
        this.aboutSection.classList.remove('is-active', 'is-transitioning');
        this.aboutSection.classList.add('is-hidden');
        this._isTransitioning = false;
        this.scrollLock?.unlock();
      },
    });

    this._timeline
      .to(u.uFloodHeight, { value: 0, duration: 0.72, ease: 'power2.inOut' }, 0)
      .to(u.uCornerFlood, { value: 0, duration: 0.65, ease: 'power2.in' }, 0.22)
      .to(u.uSubmerge, { value: 0, duration: 0.75, ease: 'power2.out' }, 0.1);
  }

  /**
   * Synchronized 3.00-second "THE ACE EFFECT" transition from Aquarium About Me
   * into the Electric-Blue Area of Expertise deck.
   */
  async triggerAceEffect() {
    if (!this.isActive || this._isExpertiseActive || this._isTransitioning) return;
    this._isTransitioning = true;
    this.scrollLock?.lock();
    this._timeline?.kill();

    const expPromise = this._ensureExpertiseScene();

    if (this.reducedMotion || !this.aceCard) {
      const exp = await expPromise;
      this._finalizeAquariumExitForExpertise();
      exp?.playEntryFromAce(() => {
        this._isTransitioning = false;
        this._isExpertiseActive = true;
        this.scrollLock?.unlock();
      });
      return;
    }

    const u = this.postUniforms;
    const d = this._diveState;
    const ace = this.aceCard;
    const cardPos = ace.group.position;
    const cardRot = ace.group.rotation;
    const cardScale = ace.group.scale;

    ace.group.visible = true;
    ace.uUnlitBlueMix.value = 0;
    cardPos.set(0, -3.2, -3.5);
    cardRot.set(0.24, -0.18, -0.14);
    cardScale.setScalar(1.0);

    this._resetAceDroplets();
    this._aceState.active = true;
    this._aceState.pressurePush = 0;
    this._aceState.bubblePush = 0;
    this._aceState.dropletAlpha = 0;
    this._aceState.dropletBurst = 0;

    u.uTransitionActive.value = 1;
    u.uCornerFlood.value = 1;
    u.uFloodHeight.value = 1.28;
    u.uSubmerge.value = 1;
    u.uDiveCrossing.value = 0;
    u.uMotionBlur.value = 0;
    u.uDroplets.value = 0;
    u.uAceActive.value = 1;
    u.uPressureWave.value = 0;
    u.uBlueCover.value = 0;

    d.cameraZ = 0;
    d.cameraY = 0;
    d.cameraPitch = 0;
    d.cameraFov = 45;
    d.diveDepth = 0.15;
    d.fishSpeedBoost = 1.0;
    d.diveBubbleAlpha = 0;

    this.aboutSection.classList.add('is-transitioning');
    this.aboutSection.classList.remove('is-ui-visible');
    this._startRenderLoop();

    const tl = gsap.timeline();
    this._timeline = tl;

    // 0.00–0.60s: White Ace of Spades rises from the bottom; About Me UI fades away
    tl.to(cardPos, { x: 0, y: -0.18, z: -2.85, duration: 0.6, ease: 'power2.out' }, 0.0)
      .to(cardRot, { x: 0.14, y: 0.12, z: -0.06, duration: 0.6, ease: 'sine.out' }, 0.0)
      .to(d, { diveDepth: 0.45, duration: 0.6, ease: 'sine.inOut' }, 0.0);

    // 0.60–1.20s: Ace rotates in 3D, accelerates forward & fires underwater pressure wave
    tl.to(cardPos, { x: 0, y: 0.02, z: -1.85, duration: 0.6, ease: 'power2.in' }, 0.6)
      .to(cardRot, { x: -0.06, y: 0.48, z: 0.08, duration: 0.6, ease: 'sine.inOut' }, 0.6)
      .to(u.uPressureWave, { value: 1.0, duration: 0.6, ease: 'power2.out' }, 0.62)
      .to(
        this._aceState,
        { pressurePush: 1.0, bubblePush: 1.0, duration: 0.56, ease: 'power2.out' },
        0.64
      )
      .to(d, { fishSpeedBoost: 2.2, duration: 0.45, ease: 'power2.out' }, 0.65);

    // 1.20–1.80s: Smooth 180-deg Y-flip reveals electric-blue AY back; droplets scatter
    tl.to(cardPos, { x: 0, y: 0.0, z: -1.35, duration: 0.6, ease: 'power1.inOut' }, 1.2)
      .to(cardRot, { x: 0, y: Math.PI, z: 0, duration: 0.6, ease: 'power2.inOut' }, 1.2)
      .to(this._aceState, { dropletAlpha: 1.0, duration: 0.18, ease: 'power2.out' }, 1.24)
      .to(this._aceState, { dropletBurst: 1.0, duration: 0.68, ease: 'power2.out' }, 1.24)
      .to(u.uDroplets, { value: 0.9, duration: 0.42, ease: 'power2.out' }, 1.28)
      .to(
        this._aceState,
        { pressurePush: 0.25, bubblePush: 0.15, duration: 0.55, ease: 'power2.out' },
        1.25
      );

    // 1.80–2.40s: Card rushes into viewport & seamless-fills with #2028F5 electric blue
    tl.to(cardPos, { x: 0, y: 0, z: -0.34, duration: 0.58, ease: 'power3.in' }, 1.8)
      .to(u.uMotionBlur, { value: 1.0, duration: 0.28, ease: 'power2.in' }, 1.8)
      .to(u.uMotionBlur, { value: 0.0, duration: 0.28, ease: 'power2.out' }, 2.1)
      .to(u.uDroplets, { value: 0.0, duration: 0.35, ease: 'power2.out' }, 1.95)
      .to(this._aceState, { dropletAlpha: 0.0, duration: 0.3, ease: 'power2.out' }, 1.95)
      .to(ace.uUnlitBlueMix, { value: 1.0, duration: 0.34, ease: 'power2.inOut' }, 1.98)
      .to(u.uBlueCover, { value: 1.0, duration: 0.28, ease: 'power2.inOut' }, 2.1)
      // 2.40–3.00s: Remove all aquarium elements & deal remaining deck cards in Expertise
      .call(
        async () => {
          this._finalizeAquariumExitForExpertise();
          const exp = await expPromise;
          exp?.playEntryFromAce(() => {
            this._isTransitioning = false;
            this._isExpertiseActive = true;
            this.scrollLock?.unlock();
          });
        },
        null,
        2.4
      );
  }

  _finalizeAquariumExitForExpertise() {
    this._stopRenderLoop();
    this.isActive = false;
    this._isExpertiseActive = true;

    if (this.aceCard?.group) {
      this.aceCard.group.visible = false;
      this.aceCard.uUnlitBlueMix.value = 0;
    }
    if (this.aceDropletsPoints) {
      this.aceDropletsPoints.visible = false;
    }
    this._aceState.active = false;
    this._aceState.pressurePush = 0;
    this._aceState.bubblePush = 0;
    this._aceState.dropletAlpha = 0;
    this._aceState.dropletBurst = 0;

    const u = this.postUniforms;
    if (u) {
      u.uAceActive.value = 0;
      u.uPressureWave.value = 0;
      u.uBlueCover.value = 0;
      u.uMotionBlur.value = 0;
      u.uDroplets.value = 0;
      u.uTransitionActive.value = 0;
    }

    this.aboutSection.classList.remove('is-active', 'is-transitioning', 'is-settled', 'is-ui-visible');
    this.aboutSection.classList.add('is-hidden');
  }

  /**
   * Reverse navigation from Electric-Blue Expertise section back to Aquarium About Me.
   */
  returnFromExpertise() {
    if (this._isTransitioning || !this._isExpertiseActive) return;
    this._isTransitioning = true;
    this._isExpertiseActive = false;
    this.scrollLock?.lock();
    this._timeline?.kill();

    const maxScroll = Math.max(0, this.scrollLayer.scrollHeight - this.scrollLayer.clientHeight);
    this.scrollLayer.scrollTop = Math.round(maxScroll * 0.65);
    this._lastScrollTop = this.scrollLayer.scrollTop;

    this.aboutSection.classList.remove('is-hidden', 'is-ui-visible');
    this.aboutSection.classList.add('is-active', 'is-settled', 'is-transitioning');
    this.isActive = true;

    if (this.reducedMotion || !this.aceCard) {
      this.expertiseScene?.hideForAquarium();
      this.aboutSection.classList.remove('is-transitioning');
      this.aboutSection.classList.add('is-ui-visible');
      this._renderFrame(0);
      this._isTransitioning = false;
      this.scrollLock?.unlock();
      return;
    }

    const u = this.postUniforms;
    const d = this._diveState;
    const ace = this.aceCard;
    ace.group.visible = true;
    ace.group.position.set(0, 0, -0.36);
    ace.group.rotation.set(0, Math.PI, 0);
    ace.uUnlitBlueMix.value = 1.0;

    u.uTransitionActive.value = 1;
    u.uAceActive.value = 1;
    u.uBlueCover.value = 1.0;
    u.uPressureWave.value = 0;
    u.uMotionBlur.value = 0;
    u.uDroplets.value = 0;

    d.cameraZ = 0;
    d.cameraY = 0;
    d.cameraPitch = 0;
    d.cameraFov = 45;
    d.diveDepth = 0;
    d.fishSpeedBoost = 1.0;

    this._renderFrame(0);
    this._startRenderLoop();
    this.expertiseScene?.hideForAquarium();

    this._timeline = gsap.timeline({
      onComplete: () => {
        ace.group.visible = false;
        ace.uUnlitBlueMix.value = 0;
        u.uAceActive.value = 0;
        u.uBlueCover.value = 0;
        u.uTransitionActive.value = 0;
        this._aceState.active = false;
        this.aboutSection.classList.remove('is-transitioning');
        this.aboutSection.classList.add('is-ui-visible');
        this._revealVisibleItems(0.65);
        this._isTransitioning = false;
        this.scrollLock?.unlock();
      },
    });

    this._timeline
      .to(u.uBlueCover, { value: 0, duration: 0.45, ease: 'power2.out' }, 0)
      .to(ace.uUnlitBlueMix, { value: 0, duration: 0.4, ease: 'power2.out' }, 0.05)
      .to(ace.group.position, { y: -3.2, z: -3.2, duration: 0.72, ease: 'power2.in' }, 0)
      .to(ace.group.rotation, { y: 0, x: 0.25, duration: 0.65, ease: 'power2.inOut' }, 0.05)
      .call(() => this.aboutSection.classList.add('is-ui-visible'), null, 0.38);
  }

  _handleAboutScroll() {
    if (!this.isActive || this._isTransitioning || this._isExpertiseActive) return;
    const scrollTop = this.scrollLayer.scrollTop;
    const aboutMaxScroll = Math.max(
      1,
      this.scrollLayer.scrollHeight - this.scrollLayer.clientHeight
    );
    const progress = Math.min(1, Math.max(0, scrollTop / aboutMaxScroll));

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
        el.style.transitionDelay = `${Math.min(idx * 35, 240)}ms`;
        el.classList.add('is-poured');
      }
    });
  }

  _startRenderLoop() {
    if (this._rafId) return;
    this._lastTime = performance.now();

    const tick = (now) => {
      if (!this.isActive && !this._isTransitioning) return;

      const rawDtMs = now - this._lastTime;
      const dt = Math.min(0.05, rawDtMs / 1000);
      this._lastTime = now;
      this._elapsed += dt;

      if (this._isTransitioning) {
        this._adaptResolution(rawDtMs);
      }

      const scrollLerp = 1 - Math.exp(-dt * 6.0);
      this._currentScroll += (this._targetScroll - this._currentScroll) * scrollLerp;
      this._scrollVelocity *= Math.exp(-dt * 3.6);

      if (!this._isExpertiseActive) {
        this._renderFrame(dt);
      }

      if (!this.reducedMotion) {
        this._rafId = requestAnimationFrame(tick);
      }
    };

    this._rafId = requestAnimationFrame(tick);
  }

  _renderFrame(dt) {
    if (!this.renderer || !this.aquariumTarget || !this.aquariumScene || !this.postScene) return;
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const d = this._diveState;

    // Apply live animated 3D dive camera pose
    if (this.aquariumCamera) {
      this.aquariumCamera.position.set(0, d.cameraY, d.cameraZ);
      this.aquariumCamera.rotation.x = d.cameraPitch;
      if (Math.abs(this.aquariumCamera.fov - d.cameraFov) > 0.05) {
        this.aquariumCamera.fov = d.cameraFov;
        this.aquariumCamera.updateProjectionMatrix();
      }
    }

    this.backdropUniforms.uTime.value = this._elapsed;
    this.backdropUniforms.uScrollProgress.value = this._currentScroll;
    this.backdropUniforms.uDiveDepth.value = d.diveDepth;

    this._updateBubbles(dt, this._elapsed);
    this.fishManager?.update(
      dt,
      this._elapsed,
      aspect,
      this._currentScroll,
      d.fishSpeedBoost,
      d.cameraZ,
      this._aceState.pressurePush
    );

    this.renderer.setRenderTarget(this.aquariumTarget);
    this.renderer.render(this.aquariumScene, this.aquariumCamera);

    this.postUniforms.uTime.value = this._elapsed;
    this.postUniforms.uScrollProgress.value = this._currentScroll;
    this.postUniforms.uScrollVelocity.value = this._scrollVelocity;

    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCamera);

    // Subtle scroll parallax across suspended underwater stats cards
    if (!this.reducedMotion && this.floatItems.length > 0) {
      for (let i = 0; i < this.floatItems.length; i++) {
        const { el, depth } = this.floatItems[i];
        const shift = (depth - 1.0) * this._currentScroll * -36;
        el.style.setProperty('--scroll-shift', `${shift.toFixed(2)}px`);
      }
    }
  }

  _stopRenderLoop() {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  dispose() {
    this._timeline?.kill();
    this._stopRenderLoop();
    window.removeEventListener('wheel', this._onWheel);
    window.removeEventListener('touchstart', this._onTouchStart);
    window.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('resize', this._onResize);

    this.scrollLayer.removeEventListener('scroll', this._onAboutScroll);

    if (this.backHeroBtn) {
      this.backHeroBtn.removeEventListener('click', this._onBackClick);
    }
    if (this._navAboutLink) {
      this._navAboutLink.removeEventListener('click', this._onNavAboutClick);
    }
    if (this.diveCueBtn && this._onDiveCueClick) {
      this.diveCueBtn.removeEventListener('click', this._onDiveCueClick);
    }
    if (this.i3ScrollHintBtn && this._onI3HintClick) {
      this.i3ScrollHintBtn.removeEventListener('click', this._onI3HintClick);
    }

    this._detachContextLoss?.();
    this.popUpBookTransition?.dispose();
    this.codingCityScene?.dispose();
    this.journalScene?.dispose();
    this.expertiseScene?.dispose();
    this.aceCard?.dispose();
    this.fishManager?.dispose();
    this.bubblesPoints?.geometry?.dispose();
    this.bubblesPoints?.material?.dispose();
    this.diveBubblesPoints?.geometry?.dispose();
    this.diveBubblesPoints?.material?.dispose();
    this.aceDropletsPoints?.geometry?.dispose();
    this.aceDropletsPoints?.material?.dispose();
    this.aquariumTarget?.dispose();
    this.renderer?.dispose();
  }
}
