import * as THREE from 'three';
import gsap from 'gsap';
import { getResponsiveConfig } from '../core/ResponsiveConfig.js';
import {
  attachContextLossHandlers,
  createAdaptiveDprController,
  createSafeWebGLRenderer,
} from '../core/WebGLRecovery.js';

const ALPHA_ONLY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const i3ParticleVertexShader = /* glsl */ `
  attribute vec3 aBurstDir;
  attribute vec3 aTargetPos;
  attribute float aShade;
  attribute float aRandom;
  attribute float aIsAmbient;

  uniform float uTime;
  uniform float uBurst;    // 0 -> 1 outward explosion
  uniform float uConverge; // 0 -> 1 curved swirling convergence into portrait
  uniform vec2 uCursorWorld;
  uniform vec2 uCursorVel;
  uniform float uVortexStrength;
  uniform vec2 uShockOrigin;
  uniform float uShockProgress; // 0 = idle, 0..1 = expanding shockwave
  uniform float uDissolve;      // 0 = solid portrait, 1 = dissolving into rising bubbles
  uniform float uPixelRatio;

  varying float vShade;
  varying float vAlpha;
  varying float vDissolve;

  mat2 rot2d(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    vShade = aShade;
    vDissolve = uDissolve;

    // 1. Explosive burst position
    vec3 burstPos = aBurstDir * (uBurst * (4.5 + aRandom * 10.5));

    // 2. Curved, swirling path into the stationary portrait
    float swirlAngle = (1.0 - uConverge) * (3.2 + aRandom * 2.5) * (aRandom > 0.5 ? 1.0 : -1.0);
    vec3 swirledTarget = aTargetPos;
    swirledTarget.xz = rot2d(swirlAngle * (1.0 - uConverge)) * swirledTarget.xz;
    swirledTarget.xy = rot2d(swirlAngle * 0.35 * (1.0 - uConverge)) * swirledTarget.xy;

    vec3 pos = mix(burstPos, swirledTarget, smoothstep(0.0, 1.0, uConverge));

    // Subtle ambient float once assembled (stationary sculpture, no rotation)
    if (aIsAmbient > 0.5) {
      pos.x += sin(uTime * 0.45 + aRandom * 6.2831) * 0.18;
      pos.y += cos(uTime * 0.38 + aRandom * 6.2831) * 0.18;
      vAlpha = 0.45;
    } else {
      pos.z += sin(uTime * 1.1 + aRandom * 6.2831) * 0.012 * uConverge;
      vAlpha = 0.92;
    }

    // 3. Gravitational Vortex around cursor + velocity trails
    if (uVortexStrength > 0.001 && uConverge > 0.85) {
      vec2 diff = pos.xy - uCursorWorld;
      float dist = length(diff);
      float vortexRadius = 0.85;
      if (dist < vortexRadius) {
        float falloff = pow(1.0 - smoothstep(0.0, vortexRadius, dist), 1.8);
        float orbitAngle = (1.6 + aRandom * 1.4) * falloff * uVortexStrength;
        vec2 orbited = rot2d(orbitAngle) * diff;
        // Slight inward gravitational pull + velocity trail
        pos.xy = uCursorWorld + orbited * (1.0 - 0.18 * falloff) + uCursorVel * (0.28 * falloff * (0.5 + aRandom));
        pos.z += sin(orbitAngle * 2.0) * 0.18 * falloff;
      }
    }

    // 4. Click Shockwave: temporarily disintegrates portrait before reconstructing
    if (uShockProgress > 0.001 && uShockProgress < 0.999 && uConverge > 0.85) {
      vec2 sDiff = pos.xy - uShockOrigin;
      float sDist = length(sDiff);
      float waveRadius = uShockProgress * 4.5;
      float ring = exp(-pow((sDist - waveRadius) * 2.4, 2.0)) * sin(uShockProgress * 3.14159);
      vec2 sDir = sDist > 0.001 ? sDiff / sDist : vec2(cos(aRandom * 6.2831), sin(aRandom * 6.2831));
      pos.xy += sDir * ring * (0.85 + aRandom * 0.65);
      pos.z += ring * (0.6 * (aRandom - 0.3));
    }

    // 5. Aquarium flood dissolve: portrait particles detach & rise into glowing bubbles
    float localDissolve = smoothstep(0.0, 1.0, clamp((uDissolve * 1.35) - aRandom * 0.35, 0.0, 1.0));
    if (localDissolve > 0.001) {
      float rise = pow(localDissolve, 1.35) * (1.6 + aRandom * 3.8);
      float wobbleX = sin(uTime * 4.5 + aRandom * 24.0 + pos.y * 3.0) * 0.24 * localDissolve;
      float wobbleZ = cos(uTime * 3.8 + aRandom * 19.0) * 0.3 * localDissolve;
      pos.x += wobbleX;
      pos.y += rise;
      pos.z += wobbleZ + localDissolve * (0.45 + aRandom * 0.85);
      vAlpha *= (1.0 - smoothstep(0.55, 1.0, localDissolve));
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = mix(1.2, 2.3, aRandom) * (1.0 + localDissolve * 2.2);
    gl_PointSize = size * uPixelRatio * (6.0 / max(1.0, -mvPosition.z));
  }
`;

const i3ParticleFragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying float vShade;
  varying float vAlpha;
  varying float vDissolve;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float soft = smoothstep(0.5, 0.08, dist);
    // Hollow glossy bubble rim when dissolving into rising aquarium water
    float bubbleRim = smoothstep(0.18, 0.44, dist) * (1.0 - smoothstep(0.45, 0.5, dist));
    float bubbleSpec = exp(-length(uv - vec2(-0.16, 0.16)) * 12.0);
    float bubbleAlpha = bubbleRim * 0.85 + bubbleSpec * 0.95 + 0.08;
    float finalShape = mix(soft, bubbleAlpha, smoothstep(0.05, 0.55, vDissolve));

    // Monochrome white/silver shifting to luminous emerald-pearl bubble highlights
    vec3 monoCol = mix(vec3(0.32, 0.34, 0.38), vec3(0.98, 0.99, 1.0), vShade);
    vec3 bubbleCol = mix(vec3(0.45, 0.92, 0.82), vec3(0.95, 0.99, 0.98), bubbleSpec);
    vec3 col = mix(monoCol, bubbleCol, smoothstep(0.05, 0.6, vDissolve));

    gl_FragColor = vec4(col, finalShape * vAlpha * uOpacity);
  }
`;

/**
 * Orchestrates Interface 03:
 * - 3D twisting kinetic characters resolving into PORTFOLIO
 * - Explosive burst of 96,000 tiny white/silver/grey particles
 * - Curved, swirling convergence into the stationary monochrome portrait behind PORTFOLIO
 */
export class Interface03Scene {
  constructor(container, canvas, wordEl, reducedMotion = false) {
    this.container = container;
    this.canvas = canvas;
    this.wordEl = wordEl;
    this.reducedMotion = reducedMotion;
    this._deviceConfig = getResponsiveConfig();
    this._contextLost = false;
    this._paused = false;

    this.renderer = null;
    try {
      this.renderer = createSafeWebGLRenderer(THREE, canvas, {
        alpha: true,
        antialias: false,
      });
      this._dprCtrl = createAdaptiveDprController(this.renderer, { maxDpr: this._deviceConfig.dpr, minDpr: 1.0 });
      this.renderer.setPixelRatio(this._dprCtrl.dpr);
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    } catch {
      this.renderer = null;
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight), 0.1, 120);
    this.camera.position.z = 6.2;

    this.particles = null;
    this.uniforms = {
      uTime: { value: 0 },
      uBurst: { value: 0 },
      uConverge: { value: 0 },
      uCursorWorld: { value: new THREE.Vector2(0, 0) },
      uCursorVel: { value: new THREE.Vector2(0, 0) },
      uVortexStrength: { value: 0 },
      uShockOrigin: { value: new THREE.Vector2(0, 0) },
      uShockProgress: { value: 0 },
      uDissolve: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: this._dprCtrl ? this._dprCtrl.dpr : 1 },
    };
    this.rafId = null;

    this._initVortexAndShockwave();

    this._detachContextLoss = attachContextLossHandlers(canvas, {
      onLost: () => {
        this._contextLost = true;
        this.pause();
      },
      onRestored: () => {
        this._contextLost = false;
        this._dprCtrl?.resetClock();
        if (!this._paused) this._startRenderLoop();
      },
    });

    this._onResize = () => {
      this.camera.aspect = Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight);
      this.camera.updateProjectionMatrix();
      this._dprCtrl?.refreshMax();
      this.renderer?.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', this._onResize);
  }

  _initVortexAndShockwave() {
    this._targetCursor = new THREE.Vector2(0, 0);
    this._prevCursor = new THREE.Vector2(0, 0);
    this._pointerInside = false;

    const toWorld = (clientX, clientY) => {
      const ndcX = (clientX / window.innerWidth) * 2 - 1;
      const ndcY = -((clientY / window.innerHeight) * 2 - 1);
      const halfH = Math.tan((50 * Math.PI) / 360) * this.camera.position.z;
      const halfW = halfH * this.camera.aspect;
      return { x: ndcX * halfW, y: ndcY * halfH };
    };

    this._onPointerMove = (e) => {
      this._pointerInside = true;
      const w = toWorld(e.clientX, e.clientY);
      this._targetCursor.set(w.x, w.y);
    };

    this._onPointerLeave = () => {
      this._pointerInside = false;
    };

    this._onClick = (e) => {
      if (this.uniforms.uConverge.value < 0.85) return;
      const w = toWorld(e.clientX, e.clientY);
      this.uniforms.uShockOrigin.value.set(w.x, w.y);
      gsap.killTweensOf(this.uniforms.uShockProgress);
      this.uniforms.uShockProgress.value = 0;
      gsap.to(this.uniforms.uShockProgress, {
        value: 1,
        duration: 1.5,
        ease: 'power2.out',
        onComplete: () => {
          this.uniforms.uShockProgress.value = 0;
        },
      });
    };

    this.container.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this.container.addEventListener('pointerleave', this._onPointerLeave, { passive: true });
    this.container.addEventListener('click', this._onClick);
  }

  async _loadPortraitImage() {
    const tryLoad = (src, timeoutMs = 9000) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        const timer = setTimeout(() => reject(new Error(`Timeout loading ${src}`)), timeoutMs);
        img.onload = () => {
          clearTimeout(timer);
          resolve(img);
        };
        img.onerror = (err) => {
          clearTimeout(timer);
          reject(err);
        };
        img.src = src;
      });

    try {
      return await tryLoad('/assets/akashphoto.jpeg');
    } catch {
      // Fallback to photo.png if akashphoto.jpeg is not yet placed
      return await tryLoad('/assets/photo.png');
    }
  }

  async _buildPortraitParticles() {
    if (!this.renderer) return;
    let img;
    try {
      img = await this._loadPortraitImage();
    } catch {
      return;
    }
    const size = 512;
    const aspect = img.width / img.height;

    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const scale = Math.min(size / img.width, size / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (size - dw) * 0.5, (size - dh) * 0.5, dw, dh);
    const pixels = ctx.getImageData(0, 0, size, size).data;

    const totalCount = this._deviceConfig?.i3Particles || 64000;
    const ambientCount = this._deviceConfig?.isMobile ? 600 : 1800;
    const portraitCount = totalCount - ambientCount;

    const positions = new Float32Array(totalCount * 3);
    const burstDirs = new Float32Array(totalCount * 3);
    const targetPos = new Float32Array(totalCount * 3);
    const shades = new Float32Array(totalCount);
    const randoms = new Float32Array(totalCount);
    const isAmbient = new Float32Array(totalCount);

    const worldH = 3.6;
    const worldW = worldH * aspect;

    // Sample portrait pixels (excluding background)
    let filled = 0;
    let attempts = 0;
    while (filled < portraitCount && attempts < portraitCount * 16) {
      attempts++;
      const x = Math.random() * (size - 1);
      const y = Math.random() * (size - 1);
      const ix = x | 0;
      const iy = y | 0;
      const idx = (iy * size + ix) * 4;

      const alpha = pixels[idx + 3];
      const lum = (0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2]) / 255;
      if (alpha < 24 || lum < 0.05) continue;

      const i3 = filled * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      burstDirs[i3] = Math.sin(phi) * Math.cos(theta);
      burstDirs[i3 + 1] = Math.sin(phi) * Math.sin(theta);
      burstDirs[i3 + 2] = Math.cos(phi);

      const u = x / size - 0.5;
      const v = 0.5 - y / size;
      targetPos[i3] = u * worldW;
      targetPos[i3 + 1] = v * worldH + 0.18;
      targetPos[i3 + 2] = lum * 0.42;

      shades[filled] = Math.min(1.0, lum * 1.15);
      randoms[filled] = Math.random();
      isAmbient[filled] = 0;
      filled++;
    }

    // Ambient floating particles around the sculpture
    for (let i = filled; i < totalCount; i++) {
      const i3 = i * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      burstDirs[i3] = Math.sin(phi) * Math.cos(theta);
      burstDirs[i3 + 1] = Math.sin(phi) * Math.sin(theta);
      burstDirs[i3 + 2] = Math.cos(phi);

      targetPos[i3] = (Math.random() - 0.5) * 7.5;
      targetPos[i3 + 1] = (Math.random() - 0.5) * 5.0;
      targetPos[i3 + 2] = (Math.random() - 0.5) * 3.0;

      shades[i] = 0.5 + Math.random() * 0.5;
      randoms[i] = Math.random();
      isAmbient[i] = 1;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aBurstDir', new THREE.BufferAttribute(burstDirs, 3));
    geo.setAttribute('aTargetPos', new THREE.BufferAttribute(targetPos, 3));
    geo.setAttribute('aShade', new THREE.BufferAttribute(shades, 1));
    geo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));
    geo.setAttribute('aIsAmbient', new THREE.BufferAttribute(isAmbient, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: i3ParticleVertexShader,
      fragmentShader: i3ParticleFragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  async start() {
    this._startRenderLoop();
    const portraitReady = this._buildPortraitParticles();

    if (this.reducedMotion) {
      await portraitReady;
      this._renderWord('PORTFOLIO', false);
      gsap.set(this.wordEl, { y: '24vh' });
      this.uniforms.uOpacity.value = 1;
      this.uniforms.uBurst.value = 1;
      this.uniforms.uConverge.value = 1;
      document.getElementById('i3-chrome')?.classList.add('is-visible');
      return;
    }

    // 1. 3D cube-style twisting characters (A-Z) resolving into PORTFOLIO
    await this._cubeTwistToPortfolio();

    await portraitReady;

    // 2. Move PORTFOLIO to lower viewport + trigger particle explosion -> swirl into portrait
    gsap.to(this.wordEl, {
      y: '24vh',
      duration: 1.4,
      ease: 'power3.inOut',
    });

    this.uniforms.uOpacity.value = 1;
    gsap.to(this.uniforms.uBurst, {
      value: 1,
      duration: 1.1,
      ease: 'power2.out',
      onComplete: () => {
        gsap.to(this.uniforms.uConverge, {
          value: 1,
          duration: 2.6,
          ease: 'power3.inOut',
          onComplete: () => {
            document.getElementById('i3-chrome')?.classList.add('is-visible');
          },
        });
      },
    });
  }

  _renderWord(word, hidden = true) {
    this.wordEl.innerHTML = '';
    const spans = [];
    for (const ch of word) {
      const span = document.createElement('span');
      span.className = 'i3-letter';
      span.textContent = ch;
      if (hidden) {
        gsap.set(span, { scale: 0, x: 0, y: 0, rotation: (Math.random() - 0.5) * 90, opacity: 0 });
      }
      this.wordEl.appendChild(span);
      spans.push(span);
    }
    return spans;
  }

  _cubeTwistToPortfolio() {
    const target = 'PORTFOLIO';
    const spans = this._renderWord(target, false);
    gsap.fromTo(
      spans,
      { opacity: 0, scale: 0.85 },
      { opacity: 1, scale: 1, duration: 0.35, stagger: 0.03, ease: 'power2.out' }
    );

    return new Promise((resolve) => {
      let step = 0;
      const maxSteps = 16;
      const interval = setInterval(() => {
        step++;
        spans.forEach((span, idx) => {
          const lockedCount = Math.max(0, step - (maxSteps - target.length));
          if (idx < lockedCount) {
            span.textContent = target[idx];
          } else {
            span.textContent = ALPHA_ONLY[(Math.random() * ALPHA_ONLY.length) | 0];
          }
          gsap.to(span, {
            rotationX: idx < lockedCount ? 0 : (step % 2 === 0 ? 180 : -180),
            rotationY: idx < lockedCount ? 0 : (Math.random() - 0.5) * 90,
            duration: 0.08,
            ease: 'power1.inOut',
          });
        });

        if (step >= maxSteps) {
          clearInterval(interval);
          spans.forEach((span, idx) => {
            span.textContent = target[idx];
          });
          gsap.to(spans, {
            rotationX: 0,
            rotationY: 0,
            duration: 0.4,
            ease: 'back.out(1.5)',
            onComplete: () => setTimeout(resolve, 250),
          });
        }
      }, 75);
    });
  }

  _startRenderLoop() {
    if (!this.renderer || this.rafId || this._paused || this._contextLost) return;
    this._dprCtrl?.resetClock();
    const start = performance.now();
    const tick = (now) => {
      if (this._paused || this._contextLost) {
        this.rafId = null;
        return;
      }
      this._dprCtrl?.sample(now);
      this.uniforms.uTime.value = (now - start) / 1000;

      // Smooth cursor & velocity for gravitational vortex
      this._prevCursor.copy(this.uniforms.uCursorWorld.value);
      this.uniforms.uCursorWorld.value.lerp(this._targetCursor, 0.16);
      this.uniforms.uCursorVel.value
        .subVectors(this.uniforms.uCursorWorld.value, this._prevCursor)
        .multiplyScalar(12.0);
      const targetVortex = this._pointerInside ? 1.0 : 0.0;
      this.uniforms.uVortexStrength.value += (targetVortex - this.uniforms.uVortexStrength.value) * 0.08;

      this.renderer.render(this.scene, this.camera);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  pause() {
    this._paused = true;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  resume() {
    this._paused = false;
    this._startRenderLoop();
  }

  /**
   * Triggers buoyant detachment of PORTFOLIO letters and dissolves the
   * particle sculpture upward into rising bubbles (0.60s - 1.25s phase).
   */
  triggerAquariumDissolve() {
    const letters = Array.from(this.wordEl?.querySelectorAll('.i3-letter') || []);
    const chrome = document.getElementById('i3-chrome');

    gsap.killTweensOf(this.uniforms.uDissolve);
    gsap.killTweensOf(letters);
    if (chrome) gsap.killTweensOf(chrome);

    // Dissolve particle sculpture into rising micro-bubbles
    gsap.to(this.uniforms.uDissolve, {
      value: 1,
      duration: 0.95,
      ease: 'power2.inOut',
    });

    // PORTFOLIO letters detach, float upward, and tilt with natural underwater buoyancy
    letters.forEach((span, idx) => {
      const driftX = (idx - (letters.length - 1) * 0.5) * 14 + (Math.random() - 0.5) * 28;
      const driftY = -90 - Math.random() * 110;
      const tiltZ = (Math.random() - 0.5) * 32;
      const tiltX = (Math.random() - 0.5) * 40;
      gsap.to(span, {
        x: driftX,
        y: driftY,
        rotationZ: tiltZ,
        rotationX: tiltX,
        scale: 0.92 + Math.random() * 0.16,
        opacity: 0,
        duration: 0.85 + Math.random() * 0.25,
        delay: idx * 0.025,
        ease: 'power2.inOut',
      });
    });

    if (chrome) {
      gsap.to(chrome, { opacity: 0, duration: 0.55, ease: 'power2.out' });
    }
  }

  /**
   * Restores PORTFOLIO letters, particle portrait, and chrome for reverse navigation.
   */
  restoreFromAquarium() {
    const letters = Array.from(this.wordEl?.querySelectorAll('.i3-letter') || []);
    const chrome = document.getElementById('i3-chrome');

    gsap.killTweensOf(this.uniforms.uDissolve);
    gsap.killTweensOf(letters);

    gsap.to(this.uniforms.uDissolve, {
      value: 0,
      duration: 0.75,
      ease: 'power3.out',
    });

    gsap.to(letters, {
      x: 0,
      y: 0,
      rotationZ: 0,
      rotationX: 0,
      scale: 1,
      opacity: 1,
      duration: 0.75,
      stagger: 0.02,
      ease: 'power3.out',
    });

    if (chrome) {
      gsap.killTweensOf(chrome);
      gsap.to(chrome, { opacity: 1, duration: 0.65, delay: 0.2, ease: 'power2.out' });
    }
  }

  dispose() {
    this.pause();
    this._detachContextLoss?.();
    this.container?.removeEventListener('pointermove', this._onPointerMove);
    this.container?.removeEventListener('pointerleave', this._onPointerLeave);
    this.container?.removeEventListener('click', this._onClick);
    window.removeEventListener('resize', this._onResize);
    if (this.particles) {
      this.particles.geometry?.dispose();
      this.particles.material?.dispose();
    }
    this.renderer?.dispose();
  }
}
