import * as THREE from 'three';
import { createSafeWebGLRenderer } from '../core/WebGLRecovery.js';

const beamVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const beamFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  uniform vec2 uOrigin;
  varying vec2 vUv;

  void main() {
    if (uActive < 0.01) discard;

    // Only render to the right of the wrist-mounted web-shooter origin
    float dx = vUv.x - uOrigin.x;
    if (dx < 0.0) discard;

    float fadeIn = smoothstep(0.0, 0.04, dx);
    float fadeOut = 1.0 - smoothstep(0.62, 0.98, vUv.x);

    float totalGlow = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float freq = 8.0 + fi * 3.5;
      float speed = 3.2 + fi * 0.9;
      float amp = (0.0045 + fi * 0.0025) * smoothstep(0.0, 0.22, dx);
      float waveY = uOrigin.y + sin(dx * freq - uTime * speed + fi * 1.4) * amp;
      float dist = abs(vUv.y - waveY);

      float strand = exp(-dist * (380.0 - fi * 45.0));
      float pulse = 0.65 + 0.35 * sin(dx * 16.0 - uTime * (6.0 + fi));
      totalGlow += strand * pulse;
    }

    vec3 ivory = vec3(0.96, 0.90, 0.81);
    vec3 crimsonReflect = vec3(0.65, 0.11, 0.18);
    vec3 col = mix(crimsonReflect, ivory, clamp(totalGlow, 0.0, 1.0));

    float alpha = clamp(totalGlow * 0.85, 0.0, 1.0) * fadeIn * fadeOut * uActive;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * GPU-accelerated GLSL animated warm ivory energy beam for Interface 02.
 */
export class EnergyBeamScene {
  constructor(canvas) {
    this.canvas = canvas;
    try {
      this.renderer = createSafeWebGLRenderer(THREE, canvas, {
        alpha: true,
        antialias: false,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    } catch {
      this.renderer = null;
      return;
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.uniforms = {
      uTime: { value: 0 },
      uActive: { value: 0 },
      uOrigin: { value: new THREE.Vector2(0.36, 0.44) },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: beamVertexShader,
      fragmentShader: beamFragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    this.scene.add(this.mesh);

    this._raf = null;
    this._running = false;
    this._onResize = () => {
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', this._onResize);
  }

  setOrigin(u, v) {
    this.uniforms.uOrigin.value.set(u, v);
  }

  start() {
    if (!this.renderer || this._running) return;
    this._running = true;
    this.canvas.style.opacity = '1';
    const start = performance.now();
    const tick = (now) => {
      if (!this._running) return;
      const t = (now - start) / 1000;
      this.uniforms.uTime.value = t;
      this.uniforms.uActive.value = Math.min(1, t / 0.8);
      this.renderer.render(this.scene, this.camera);
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  dispose() {
    this._running = false;
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    this.mesh?.geometry?.dispose();
    this.mesh?.material?.dispose();
    this.renderer?.dispose();
  }
}
