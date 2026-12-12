import * as THREE from 'three';
import gsap from 'gsap';

const VERTEX_SHADER = /* glsl */ `
  uniform vec2 uSize;
  uniform float uVelocity;
  uniform float uBendAmp;
  uniform float uStretchAmp;
  uniform float uHover;
  uniform float uStagger;
  uniform float uTime;

  varying vec2 vUv;
  varying float vCurve;

  void main() {
    vUv = uv;

    // Convert normalized [-0.5 .. 0.5] quad into exact CSS-pixel coordinates first
    vec3 pos = vec3(position.x * uSize.x, position.y * uSize.y, 0.0);

    float cx = uv.x - 0.5;
    float cy = uv.y - 0.5;
    float vel = clamp(uVelocity, -1.0, 1.0);
    float absVel = abs(vel);

    // Horizontal arc factor: 1.0 in center, 0.0 at left/right edges
    float hDome = cos(cx * 3.14159265);
    float vDome = cos(cy * 3.14159265);

    // Genuine curved jelly bow along exact pixel units (strictly clamped to prevent overlap)
    float bow = hDome * vel * uBendAmp;
    float wave = sin(cx * 3.14159265 + 1.5707963) * cy * vel * (uBendAmp * 0.18);
    pos.y += bow + wave;

    // Subtle clamped elastic vertical stretch proportional to scroll speed
    pos.y *= 1.0 + absVel * uStretchAmp;

    // Subtle inward lateral flexure along horizontal midline during fast scroll
    pos.x *= 1.0 - absVel * 0.016 * (1.0 - abs(cy) * 0.65);

    // Subtle 3D normal bulge + hover dome depth
    float zCurve = (hDome * vDome) * (absVel * 22.0 + uHover * 14.0);
    float microBreath = hDome * sin(uTime * 1.3 + uStagger) * 0.9;
    pos.z += zCurve + microBreath;

    vCurve = vel * hDome;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform vec2 uSize;
  uniform float uVelocity;
  uniform float uHover;
  uniform float uTime;
  uniform float uStagger;
  uniform float uOpacity;
  uniform vec3 uAccent;
  uniform vec3 uMatteColor;
  uniform vec3 uSpotlightColor;
  uniform float uClipTop;
  uniform float uDpr;

  varying vec2 vUv;
  varying float vCurve;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    float screenY = (gl_FragCoord.y / max(uDpr, 1.0));
    if (screenY > uClipTop) discard;

    vec2 px = (vUv - 0.5) * uSize;
    float radius = min(14.0, min(uSize.x, uSize.y) * 0.045);
    float outerDist = sdRoundedBox(px, uSize * 0.5 - vec2(1.0), radius);
    float outerAlpha = 1.0 - smoothstep(-1.2, 1.0, outerDist);

    if (outerAlpha < 0.005) discard;

    // Frame trim & museum matboard border (~10px on desktop, min 6px on mobile)
    float bezel = clamp(min(uSize.x, uSize.y) * 0.032, 5.5, 11.0);
    vec2 innerHalf = uSize * 0.5 - vec2(bezel);
    vec2 texUv = (px / max(innerHalf * 2.0, vec2(1.0))) + 0.5;
    float innerDist = sdRoundedBox(px, innerHalf, max(2.0, radius - 4.0));
    float inArt = 1.0 - smoothstep(-1.0, 0.8, innerDist);

    // Matboard cream fill + hairline brass/floor trim around artwork
    float trimDist = abs(innerDist) - 1.25;
    float trimMask = 1.0 - smoothstep(0.0, 1.2, trimDist);
    vec3 matColor = uMatteColor;
    vec3 borderColor = mix(vec3(0.84, 0.81, 0.76), uAccent, 0.55 + uHover * 0.45);

    vec3 artColor = matColor;
    if (uHasTexture > 0.5 && texUv.x >= 0.0 && texUv.x <= 1.0 && texUv.y >= 0.0 && texUv.y <= 1.0) {
      artColor = texture2D(uTexture, texUv).rgb;
    }

    vec3 col = mix(matColor, artColor, inArt);
    col = mix(col, borderColor, trimMask * 0.72);

    // Outer frame bevel stroke
    float frameRim = 1.0 - smoothstep(0.0, 1.8, abs(outerDist + 1.0));
    col = mix(col, mix(vec3(0.78), uAccent, 0.35 + uHover * 0.55), frameRim * 0.82);

    // Animated gallery ceiling spotlight sweeping softly over the curved surface
    float sweep = 0.5 + 0.34 * sin(uTime * 0.65 + uStagger * 0.9);
    float spotDist = length(vec2((vUv.x - sweep) * 0.9, (vUv.y - 0.84) * 1.4));
    float spotGlow = exp(-spotDist * spotDist * 3.8) * (0.09 + uHover * 0.09);
    float curveHighlight = abs(vCurve) * 0.14;
    col += uSpotlightColor * (spotGlow + curveHighlight);

    gl_FragColor = vec4(col, outerAlpha * uOpacity);
  }
`;

export class JellyScrollRenderer {
  constructor({ canvas, scrollEl, reducedMotion = false }) {
    this.canvas = canvas;
    this.scrollEl = scrollEl;
    this.reducedMotion = reducedMotion;

    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.texLoader = new THREE.TextureLoader();
    this.textureCache = new Map();
    this.cards = [];
    this.isActive = false;
    this.isPaused = false;
    this.isHealthy = false;
    this.contextLost = false;
    this._needsRender = true;
    this._idleAccum = 0;
    this._slowFrames = 0;
    this._lastTickTime = performance.now();

    // Clamped spring velocity state driven by GSAP ticker
    this.scrollVel = 0;
    this.springPos = 0;
    this.springVel = 0;
    this.lastScrollTop = 0;
    this.accentColor = new THREE.Color('#C47F17');
    this.matteColor = new THREE.Color('#FAF3E4');
    this.spotlightColor = new THREE.Color('#F4C666');

    this.viewportW = 1;
    this.viewportH = 1;
    this._startTime = performance.now();

    this._onTickBound = () => this._tick();
    this._onResizeBound = () => this.resize();
    this._onScrollBound = () => this._handleScroll();
    this._onWheelBound = (e) => {
      if (!this.isActive || this.reducedMotion) return;
      const impulse = Math.max(-180, Math.min(180, e.deltaY)) * 0.011;
      this.springVel = Math.max(-1.6, Math.min(1.6, this.springVel + impulse));
    };

    this._init();
  }

  _init() {
    if (!this.canvas || this.reducedMotion) return;

    try {
      const isMobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(dpr);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.setClearColor(0x000000, 0);

      this.scene = new THREE.Scene();
      this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -400, 400);
      this.camera.position.z = 220;

      this.canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.contextLost = true;
        this.isHealthy = false;
        this._syncFallbackVisibility();
      });
      this.canvas.addEventListener('webglcontextrestored', () => {
        this.contextLost = false;
        this.isHealthy = true;
        this._syncFallbackVisibility();
      });

      this.isHealthy = true;
      this.resize();
    } catch {
      this.isHealthy = false;
      this.renderer = null;
    }
  }

  setFloorTheme(theme) {
    if (!theme) return;
    try {
      this.accentColor.set(theme.accent || '#C47F17');
      this.matteColor.set(theme.frameMatte || '#FAF3E4');
      this.spotlightColor.set(theme.accent || '#F4C666');
    } catch {
      // ignore invalid CSS string
    }
    for (const item of this.cards) {
      item.material.uniforms.uAccent.value.copy(this.accentColor);
      item.material.uniforms.uMatteColor.value.copy(this.matteColor);
      item.material.uniforms.uSpotlightColor.value.copy(this.spotlightColor);
    }
  }

  preloadTextures(items = []) {
    items.forEach((item) => {
      if (item?.previewImg) {
        this._getTexture(item.previewImg);
      }
    });
  }

  _getTexture(url) {
    if (this.textureCache.has(url)) {
      return this.textureCache.get(url);
    }
    const entry = { texture: null, loaded: false };
    this.textureCache.set(url, entry);

    this.texLoader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        if (this.renderer) {
          tex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
        }
        entry.texture = tex;
        entry.loaded = true;
        this.cards.forEach((c) => {
          if (c.imgUrl === url) {
            c.material.uniforms.uTexture.value = tex;
            c.material.uniforms.uHasTexture.value = 1;
            c.slotEl?.classList.add('is-webgl-ready');
          }
        });
        this._needsRender = true;
      },
      undefined,
      () => {
        entry.loaded = false;
      }
    );
    return entry;
  }

  /**
   * Bind current floor DOM `.af-frame-slot` cards to curved WebGL shader meshes.
   */
  bindCards(cardElements = []) {
    this._clearMeshes();
    if (!this.isHealthy || !this.scene) {
      this._syncFallbackVisibility();
      return;
    }

    const isMobile = window.innerWidth < 768;
    const bendAmp = isMobile ? 12.5 : 19.5;
    const stretchAmp = isMobile ? 0.042 : 0.062;
    const segX = isMobile ? 12 : 20;
    const segY = isMobile ? 8 : 14;

    cardElements.forEach((cardEl, idx) => {
      const slotEl = cardEl.querySelector('.af-frame-slot');
      const imgUrl = cardEl.dataset.previewImg;
      if (!slotEl || !imgUrl) return;

      const texEntry = this._getTexture(imgUrl);
      const geometry = new THREE.PlaneGeometry(1, 1, segX, segY);
      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthTest: false,
        uniforms: {
          uTexture: { value: texEntry.texture },
          uHasTexture: { value: texEntry.loaded ? 1 : 0 },
          uSize: { value: new THREE.Vector2(300, 210) },
          uVelocity: { value: 0 },
          uBendAmp: { value: bendAmp },
          uStretchAmp: { value: stretchAmp },
          uHover: { value: 0 },
          uStagger: { value: idx * 0.72 },
          uTime: { value: 0 },
          uOpacity: { value: 1 },
          uAccent: { value: this.accentColor.clone() },
          uMatteColor: { value: this.matteColor.clone() },
          uSpotlightColor: { value: this.spotlightColor.clone() },
          uClipTop: { value: 9000 },
          uDpr: { value: this.renderer ? this.renderer.getPixelRatio() : 1 },
        },
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      this.scene.add(mesh);

      if (texEntry.loaded) {
        slotEl.classList.add('is-webgl-ready');
      }

      const item = {
        cardEl,
        slotEl,
        imgUrl,
        mesh,
        geometry,
        material,
        hoverTarget: 0,
        hoverCurrent: 0,
      };

      const onEnter = () => {
        item.hoverTarget = 1;
        this._needsRender = true;
      };
      const onLeave = () => {
        item.hoverTarget = 0;
        this._needsRender = true;
      };
      cardEl.addEventListener('pointerenter', onEnter);
      cardEl.addEventListener('pointerleave', onLeave);
      item._cleanupListeners = () => {
        cardEl.removeEventListener('pointerenter', onEnter);
        cardEl.removeEventListener('pointerleave', onLeave);
      };

      this.cards.push(item);
    });

    this.springPos = 0;
    this.springVel = 0;
    this._needsRender = true;
    this.lastScrollTop = this.scrollEl ? this.scrollEl.scrollTop : 0;
    this._syncFallbackVisibility();
  }

  setPaused(paused) {
    this.isPaused = Boolean(paused);
    if (!this.isPaused) {
      this._needsRender = true;
      this._lastTickTime = performance.now();
    }
  }

  _syncFallbackVisibility() {
    const useWebgl = this.isHealthy && !this.contextLost && !this.reducedMotion && this.isActive;
    document.getElementById('achievement-floor')?.classList.toggle('is-jelly-webgl', useWebgl);
  }

  start() {
    if (this.isActive) return;
    this.isActive = true;
    this.resize();
    this.lastScrollTop = this.scrollEl ? this.scrollEl.scrollTop : 0;

    window.addEventListener('resize', this._onResizeBound, { passive: true });
    this.scrollEl?.addEventListener('scroll', this._onScrollBound, { passive: true });
    this.scrollEl?.addEventListener('wheel', this._onWheelBound, { passive: true });

    if (this.isHealthy && !this.reducedMotion) {
      gsap.ticker.add(this._onTickBound);
    }
    this._syncFallbackVisibility();
  }

  stop() {
    if (!this.isActive) return;
    this.isActive = false;
    window.removeEventListener('resize', this._onResizeBound);
    this.scrollEl?.removeEventListener('scroll', this._onScrollBound);
    this.scrollEl?.removeEventListener('wheel', this._onWheelBound);
    gsap.ticker.remove(this._onTickBound);
    this._syncFallbackVisibility();
  }

  _handleScroll() {
    if (!this.scrollEl || this.reducedMotion) return;
    const current = this.scrollEl.scrollTop;
    const delta = current - this.lastScrollTop;
    this.lastScrollTop = current;

    // Positive delta (scrolling down -> cards move up) drives jelly bend smoothly & clamps strictly
    const impulse = Math.max(-72, Math.min(72, delta)) * 0.028;
    this.springVel = Math.max(-1.8, Math.min(1.8, this.springVel + impulse));
    this._needsRender = true;
  }

  resize() {
    if (!this.renderer || !this.camera || !this.canvas) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.viewportW = w;
    this.viewportH = h;

    this.renderer.setSize(w, h, false);
    this.camera.left = -w / 2;
    this.camera.right = w / 2;
    this.camera.top = h / 2;
    this.camera.bottom = -h / 2;
    this.camera.updateProjectionMatrix();

    const isMobile = w < 768;
    const bendAmp = isMobile ? 12.5 : 19.5;
    const stretchAmp = isMobile ? 0.042 : 0.062;
    this.cards.forEach((c) => {
      c.material.uniforms.uBendAmp.value = bendAmp;
      c.material.uniforms.uStretchAmp.value = stretchAmp;
    });
  }

  _tick() {
    if (!this.isActive || this.isPaused || !this.isHealthy || this.contextLost || !this.renderer) return;

    const now = performance.now();
    const frameDelta = now - this._lastTickTime;
    this._lastTickTime = now;

    // Adaptive fallback for software WebGL / constrained mobile GPUs
    if (frameDelta > 95 && this.renderer.getPixelRatio() > 1) {
      this._slowFrames += 1;
      if (this._slowFrames >= 3) {
        this.renderer.setPixelRatio(1);
      }
    }

    // Harmonic spring physics (crisp jelly bend during scroll, snappy elastic return on stop)
    const stiffness = 0.25;
    const damping = 0.68;
    const force = -stiffness * this.springPos;
    this.springVel = (this.springVel + force) * damping;
    this.springPos += this.springVel;
    const isSpringSettled =
      Math.abs(this.springPos) < 0.008 && Math.abs(this.springVel) < 0.008;
    if (isSpringSettled) {
      this.springPos = 0;
      this.springVel = 0;
    }

    let hoverActive = false;
    for (let i = 0; i < this.cards.length; i += 1) {
      if (
        this.cards[i].hoverTarget > 0.01 ||
        Math.abs(this.cards[i].hoverTarget - this.cards[i].hoverCurrent) > 0.01
      ) {
        hoverActive = true;
        break;
      }
    }

    // When settled at rest, render idle spotlight shimmer at gentle ~8fps instead of burning 60fps CPU
    if (isSpringSettled && !hoverActive && !this._needsRender) {
      this._idleAccum += frameDelta;
      if (this._idleAccum < 120) return;
      this._idleAccum = 0;
    } else {
      this._idleAccum = 0;
      this._needsRender = false;
    }

    // Clamped velocity factor in [-1, 1] combining velocity & elastic sagitta
    const normalizedVel = Math.tanh((this.springPos + this.springVel * 0.75) * 0.9);
    const elapsed = (now - this._startTime) * 0.001;

    const topClip = this.scrollEl ? this.scrollEl.getBoundingClientRect().top : 0;
    const maxGlCssY = this.viewportH - topClip;
    const dpr = this.renderer.getPixelRatio();

    for (let i = 0; i < this.cards.length; i += 1) {
      const item = this.cards[i];
      const rect = item.slotEl.getBoundingClientRect();
      const cardStyle = getComputedStyle(item.cardEl);
      const cardOpacity = parseFloat(cardStyle.opacity || '1');

      const outOfView =
        rect.bottom < topClip - 80 ||
        rect.top > this.viewportH + 80 ||
        rect.width < 10 ||
        rect.height < 10 ||
        cardOpacity < 0.02;

      item.mesh.visible = !outOfView;
      if (outOfView) continue;

      item.hoverCurrent += (item.hoverTarget - item.hoverCurrent) * 0.16;

      const worldX = rect.left + rect.width * 0.5 - this.viewportW * 0.5;
      const worldY = this.viewportH * 0.5 - (rect.top + rect.height * 0.5);

      // Keep mesh scale at (1, 1, 1); vertex shader scales cleanly in CSS pixel coordinates
      item.mesh.position.set(worldX, worldY, 0);
      item.mesh.scale.set(1, 1, 1);

      const u = item.material.uniforms;
      u.uSize.value.set(rect.width, rect.height);
      // Slight subtle phase lag per row index so staggered cards ripple smoothly together
      u.uVelocity.value = Math.max(-1, Math.min(1, normalizedVel * (1 + (i % 3) * 0.06)));
      u.uHover.value = item.hoverCurrent;
      u.uTime.value = elapsed;
      u.uOpacity.value = cardOpacity;
      u.uClipTop.value = maxGlCssY;
      u.uDpr.value = dpr;
    }

    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Injects a controlled test or floor-reveal elastic bounce pulse.
   */
  pulseSpring(amount = 0.55) {
    if (this.reducedMotion) return;
    this.springVel = Math.max(-1.6, Math.min(1.6, this.springVel + amount));
    this._needsRender = true;
  }

  _clearMeshes() {
    this.cards.forEach((item) => {
      item._cleanupListeners?.();
      this.scene?.remove(item.mesh);
      item.geometry.dispose();
      item.material.dispose();
    });
    this.cards = [];
  }

  dispose() {
    this.stop();
    this._clearMeshes();
    this.textureCache.forEach((entry) => entry.texture?.dispose?.());
    this.textureCache.clear();
    this.renderer?.dispose();
    this.renderer = null;
  }
}
