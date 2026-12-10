import * as THREE from 'three';
import { particleVertexShader, particleFragmentShader } from '../shaders/particleShaders.js';
import { photoRevealVertexShader, photoRevealFragmentShader } from '../shaders/photoRevealShaders.js';
import { buildParticleSculptureGeometry } from '../geometry/ParticleSculptureBuilder.js';
import {
  attachContextLossHandlers,
  createAdaptiveDprController,
  createSafeWebGLRenderer,
} from '../core/WebGLRecovery.js';

/**
 * Checks if WebGL is available in the current browser.
 */
export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export class IdentityScene {
  constructor(canvas, config, { onContextLost, onContextRestored } = {}) {
    this.canvas = canvas;
    this.config = config;
    this._contextLost = false;
    this._disposed = false;

    this.renderer = createSafeWebGLRenderer(THREE, canvas, {
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this._dprCtrl = createAdaptiveDprController(this.renderer, { maxDpr: config.dpr, minDpr: 1.0 });
    this.renderer.setPixelRatio(this._dprCtrl.dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    this.camera.position.set(0, 0, config.isMobile ? 4.4 : 3.5);

    this.clock = new THREE.Clock();
    this.sculpturePoints = null;
    this.occlusionMesh = null;
    this.photoMesh = null;
    this.photoTexture = null;
    this.dustPoints = null;
    this.preloaderRing = null;

    this._createPreloaderRing();
    this._createAtmosphericDust();
    this._onResize = this.handleResize.bind(this);
    window.addEventListener('resize', this._onResize);
    this._detachContextLoss = attachContextLossHandlers(canvas, {
      onLost: () => {
        this._contextLost = true;
        onContextLost?.();
      },
      onRestored: () => {
        this._contextLost = false;
        this._dprCtrl.resetClock();
        onContextRestored?.();
      },
    });
  }

  _createPreloaderRing() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 0.24 + (Math.random() - 0.5) * 0.025;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = Math.sin(a) * r;
      positions[i * 3 + 2] = 0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xff3b1f,
      size: 0.018,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.preloaderRing = new THREE.Points(geo, mat);
    this.scene.add(this.preloaderRing);
  }

  _createAtmosphericDust() {
    const count = this.config.dustParticles;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xff5a36,
      size: 0.014,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
  }

  /**
   * Builds the 3D particle sculpture and stationary photo reveal plane
   * once `photo.png`, `clay-front.png`, and `clay-side.png` are loaded.
   */
  initPortrait(assets) {
    // 1. Particle sculpture + 360-degree occlusion mesh
    const { geometry, occlusionGeometry, worldW, worldH } = buildParticleSculptureGeometry(
      assets,
      this.config.targetParticles
    );
    this.particleUniforms = {
      uTime: { value: 0 },
      uFormation: { value: 0 },
      uRevealProgress: { value: 0 },
      uCursorWorld: { value: new THREE.Vector2(0, 0) },
      uScatterStrength: { value: 0 },
      uPixelRatio: { value: this.config.dpr },
      uScanY: { value: 1.5 },
      uScanIntensity: { value: 0 },
    };

    const particleMat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: this.particleUniforms,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // Depth-writing occlusion mesh (stationary) so DEVELOPER typography and rear particles are occluded
    const occlusionMat = new THREE.ShaderMaterial({
      uniforms: this.particleUniforms,
      vertexShader: /* glsl */ `
        void main() {
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position * 0.985, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uFormation;
        uniform float uRevealProgress;
        void main() {
          float alpha = smoothstep(0.45, 0.95, uFormation) * (1.0 - smoothstep(0.0, 0.25, uRevealProgress));
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(0.024, 0.024, 0.032, alpha);
        }
      `,
      transparent: true,
      depthTest: true,
      depthWrite: true,
    });

    this.occlusionMesh = new THREE.Mesh(occlusionGeometry, occlusionMat);
    this.occlusionMesh.renderOrder = 1;
    this.scene.add(this.occlusionMesh);

    this.sculpturePoints = new THREE.Points(geometry, particleMat);
    this.sculpturePoints.renderOrder = 2;
    this.scene.add(this.sculpturePoints);

    // 2. Stationary photo reveal plane
    this.photoTexture = new THREE.Texture(assets.photoImg);
    this.photoTexture.needsUpdate = true;
    this.photoTexture.colorSpace = THREE.SRGBColorSpace;

    this.photoUniforms = {
      uPhotoTexture: { value: this.photoTexture },
      uRevealProgress: { value: 0 },
    };

    const planeGeo = new THREE.PlaneGeometry(worldW, worldH);
    const planeMat = new THREE.ShaderMaterial({
      vertexShader: photoRevealVertexShader,
      fragmentShader: photoRevealFragmentShader,
      uniforms: this.photoUniforms,
      transparent: true,
      depthWrite: false,
    });

    this.photoMesh = new THREE.Mesh(planeGeo, planeMat);
    this.photoMesh.position.z = -0.01;
    this.scene.add(this.photoMesh);
  }

  hidePreloaderRing() {
    if (this.preloaderRing) {
      this.preloaderRing.visible = false;
    }
  }

  update(dt, cursorTracker, now = performance.now()) {
    if (this._disposed || this._contextLost) return;
    this._dprCtrl?.sample(now);
    const elapsed = this.clock.getElapsedTime();

    if (this.preloaderRing && this.preloaderRing.visible) {
      this.preloaderRing.rotation.z = elapsed * 0.65;
    }

    if (this.dustPoints) {
      this.dustPoints.rotation.y = elapsed * 0.015;
    }

    if (this.particleUniforms) {
      this.particleUniforms.uTime.value = elapsed;
      const halfH = Math.tan((42 * Math.PI) / 360) * this.camera.position.z;
      const halfW = halfH * this.camera.aspect;
      this.particleUniforms.uCursorWorld.value.set(
        cursorTracker.currentX * halfW,
        cursorTracker.currentY * halfH
      );
      this.particleUniforms.uScatterStrength.value = cursorTracker.scatterStrength;
    }

    this.renderer.render(this.scene, this.camera);
  }

  handleResize() {
    if (this._disposed) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this._dprCtrl?.refreshMax();
    this.renderer.setSize(w, h);
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    window.removeEventListener('resize', this._onResize);
    this._detachContextLoss?.();
    [this.preloaderRing, this.dustPoints, this.sculpturePoints, this.occlusionMesh, this.photoMesh].forEach(
      (obj) => {
        if (!obj) return;
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m?.dispose());
        else obj.material?.dispose();
      }
    );
    this.photoTexture?.dispose();
    this.renderer?.dispose();
  }
}
