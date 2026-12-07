import * as THREE from 'three';
import gsap from 'gsap';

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
  uniform float uPixelRatio;

  varying float vShade;
  varying float vAlpha;

  mat2 rot2d(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    vShade = aShade;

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

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = mix(1.2, 2.3, aRandom);
    gl_PointSize = size * uPixelRatio * (6.0 / max(1.0, -mvPosition.z));
  }
`;

const i3ParticleFragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying float vShade;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float soft = smoothstep(0.5, 0.08, dist);
    // White, silver, and steel-grey monochrome palette
    vec3 col = mix(vec3(0.32, 0.34, 0.38), vec3(0.98, 0.99, 1.0), vShade);
    gl_FragColor = vec4(col, soft * vAlpha * uOpacity);
  }
`;

/**
 * Orchestrates Interface 03:
 * - White ball drop + kinetic typography (AKASH -> YADAV -> PORTFOLIO)
 * - Explosive burst of 96,000 tiny white/silver/grey particles
 * - Curved, swirling convergence into the stationary monochrome portrait behind PORTFOLIO
 */
export class Interface03Scene {
  constructor(container, canvas, whiteDotEl, wordEl, reducedMotion = false) {
    this.container = container;
    this.canvas = canvas;
    this.whiteDotEl = whiteDotEl;
    this.wordEl = wordEl;
    this.reducedMotion = reducedMotion;

    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 120);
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
      uOpacity: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    };
    this.rafId = null;

    this._initVortexAndShockwave();

    this._onResize = () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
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
    const tryLoad = (src) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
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
    const img = await this._loadPortraitImage();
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

    const totalCount = 96000;
    const ambientCount = 2400;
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

    // 1. Glowing white ball falls from top and bounces naturally
    await new Promise((resolve) => {
      gsap.set(this.whiteDotEl, { opacity: 1, x: '0vw', y: '-55vh', scale: 1 });
      gsap.to(this.whiteDotEl, {
        y: '0vh',
        duration: 0.95,
        ease: 'bounce.out',
        onComplete: resolve,
      });
    });

    // 2. Ball moves left shooting out A K A S H, then right shooting out Y A D A V
    await this._ballShootAkashYadav();

    // 3. Ball falls naturally below the screen and disappears permanently
    await new Promise((resolve) => {
      gsap.to(this.whiteDotEl, {
        y: '65vh',
        opacity: 0,
        duration: 0.65,
        ease: 'power2.in',
        onComplete: () => {
          this.whiteDotEl.style.display = 'none';
          resolve();
        },
      });
    });

    // 4. 3D cube-style twisting (A-Z only) -> PORTFOLIO
    await this._cubeTwistToPortfolio();

    await portraitReady;

    // 3. Move PORTFOLIO to lower viewport + trigger particle explosion -> swirl into portrait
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

  async _ballShootAkashYadav() {
    const fullText = 'AKASH YADAV';
    this.wordEl.innerHTML = '';
    const letterSpans = [];

    for (const ch of fullText) {
      if (ch === ' ') {
        const sp = document.createElement('span');
        sp.className = 'i3-letter-space';
        this.wordEl.appendChild(sp);
      } else {
        const span = document.createElement('span');
        span.className = 'i3-letter';
        span.textContent = ch;
        gsap.set(span, { opacity: 0, scale: 0.1 });
        this.wordEl.appendChild(span);
        letterSpans.push(span);
      }
    }

    // Measure final centered positions, then shoot each letter from the moving ball
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const ballStartX = vw * 0.5;
    const ballStartY = vh * 0.5;

    for (let i = 0; i < letterSpans.length; i++) {
      const span = letterSpans[i];
      const rect = span.getBoundingClientRect();
      const targetCenterX = rect.left + rect.width * 0.5;
      const targetCenterY = rect.top + rect.height * 0.5;

      // Move ball toward the letter's side (left for AKASH, right for YADAV)
      const ballX = targetCenterX - ballStartX;
      const ballY = (i < 5 ? -40 : -35) + (Math.random() - 0.5) * 20;

      await new Promise((resolve) => {
        gsap.to(this.whiteDotEl, {
          x: ballX,
          y: ballY,
          duration: 0.14,
          ease: 'power2.out',
          onComplete: () => {
            const dx = (ballStartX + ballX) - targetCenterX;
            const dy = (ballStartY + ballY) - targetCenterY;
            gsap.fromTo(
              span,
              { x: dx, y: dy, scale: 0.15, opacity: 1, rotation: (Math.random() - 0.5) * 35 },
              { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.36, ease: 'back.out(1.6)' }
            );
            setTimeout(resolve, 110);
          },
        });
      });
    }

    await new Promise((r) => setTimeout(r, 450));
  }

  _cubeTwistToPortfolio() {
    const target = 'PORTFOLIO';
    const spans = this._renderWord(target, false);
    return new Promise((resolve) => {
      let step = 0;
      const maxSteps = 14;
      const interval = setInterval(() => {
        step++;
        spans.forEach((span, idx) => {
          if (step >= maxSteps - 2 && idx < step - (maxSteps - 2) + 7) {
            span.textContent = target[idx];
          } else {
            span.textContent = ALPHA_ONLY[(Math.random() * ALPHA_ONLY.length) | 0];
          }
          gsap.to(span, {
            rotationX: step < maxSteps ? (step % 2 === 0 ? 180 : -180) : 0,
            rotationY: step < maxSteps ? (Math.random() - 0.5) * 90 : 0,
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
    const start = performance.now();
    const tick = (now) => {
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

  dispose() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
