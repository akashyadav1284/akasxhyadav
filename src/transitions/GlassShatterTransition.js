import * as THREE from 'three';
import { createSafeWebGLRenderer } from '../core/WebGLRecovery.js';

/**
 * Captures Interface 01 into a composited texture and shatters it into
 * ~240 irregular 3D glass fragments over a 2.0-second cinematic timeline.
 */
export class GlassShatterTransition {
  constructor(shatterCanvas, isMobile) {
    this.canvas = shatterCanvas;
    this.isMobile = isMobile;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.fragments = [];
    this.texture = null;
  }

  captureInterface01(webglCanvas) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const comp = document.createElement('canvas');
    comp.width = w;
    comp.height = h;
    const ctx = comp.getContext('2d');

    // Background void
    ctx.fillStyle = '#060608';
    ctx.fillRect(0, 0, w, h);

    // Composite DEVELOPER crimson typography
    ctx.save();
    ctx.font = `900 ${Math.min(Math.max(88, w * 0.205), 384)}px Anton, Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const grad = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.78);
    grad.addColorStop(0, 'rgba(235, 36, 48, 0.92)');
    grad.addColorStop(0.55, 'rgba(175, 20, 28, 0.56)');
    grad.addColorStop(1, 'rgba(8, 6, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillText('DEVELOPER', w * 0.5, h * 0.5);
    ctx.restore();

    // Composite WebGL portrait canvas
    ctx.drawImage(webglCanvas, 0, 0, w, h);

    const tex = new THREE.CanvasTexture(comp);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  async play(webglCanvas, onMidpoint) {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const aspect = w / h;

    try {
      this.canvas.classList.remove('is-hidden');
      this.renderer = createSafeWebGLRenderer(THREE, this.canvas, {
        antialias: !this.isMobile,
        alpha: true,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
      this.renderer.setSize(w, h);
      this.renderer.setClearColor(0x000000, 0);
    } catch {
      this.canvas.classList.add('is-hidden');
      onMidpoint?.();
      return;
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 50);
    this.camera.position.z = 2.5;

    this.texture = this.captureInterface01(webglCanvas);

    // Build irregular Voronoi-like radial/grid shard mesh (~240 desktop, ~120 mobile)
    const cols = this.isMobile ? 11 : 16;
    const rows = this.isMobile ? 11 : 15;
    const viewH = 2 * Math.tan((45 * Math.PI) / 360) * 2.5;
    const viewW = viewH * aspect;

    // Jittered grid vertices for irregular polygon shards
    const pts = [];
    for (let r = 0; r <= rows; r++) {
      pts[r] = [];
      for (let c = 0; c <= cols; c++) {
        const edgeX = c === 0 || c === cols;
        const edgeY = r === 0 || r === rows;
        const jx = edgeX ? 0 : (Math.random() - 0.5) * (0.65 / cols);
        const jy = edgeY ? 0 : (Math.random() - 0.5) * (0.65 / rows);
        pts[r][c] = {
          u: c / cols + jx,
          v: 1 - (r / rows + jy),
        };
      }
    }

    const material = new THREE.MeshBasicMaterial({
      map: this.texture,
      side: THREE.DoubleSide,
      transparent: true,
    });

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p00 = pts[r][c];
        const p10 = pts[r][c + 1];
        const p01 = pts[r + 1][c];
        const p11 = pts[r + 1][c + 1];

        // Split each irregular quad into 2 irregular triangular glass shards
        const tris = [
          [p00, p01, p11],
          [p00, p11, p10],
        ];

        for (const tri of tris) {
          const cx = (tri[0].u + tri[1].u + tri[2].u) / 3 - 0.5;
          const cy = (tri[0].v + tri[1].v + tri[2].v) / 3 - 0.5;

          const geo = new THREE.BufferGeometry();
          const verts = new Float32Array(9);
          const uvs = new Float32Array(6);

          for (let k = 0; k < 3; k++) {
            verts[k * 3] = (tri[k].u - 0.5 - cx) * viewW;
            verts[k * 3 + 1] = (tri[k].v - 0.5 - cy) * viewH;
            verts[k * 3 + 2] = 0;
            uvs[k * 2] = tri[k].u;
            uvs[k * 2 + 1] = tri[k].v;
          }

          geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
          geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

          const mesh = new THREE.Mesh(geo, material);
          mesh.position.set(cx * viewW, cy * viewH, 0);

          const dist = Math.hypot(cx, cy);
          const dirX = dist > 0.001 ? cx / dist : Math.random() - 0.5;
          const dirY = dist > 0.001 ? cy / dist : Math.random() - 0.5;

          this.fragments.push({
            mesh,
            delay: dist * 0.28, // Central impact propagates outward (0-400ms)
            vx: dirX * (0.9 + Math.random() * 1.4),
            vy: dirY * (0.8 + Math.random() * 1.2) + 0.35,
            vz: 1.2 + Math.random() * 2.2,
            rx: (Math.random() - 0.5) * 7.5,
            ry: (Math.random() - 0.5) * 7.5,
            rz: (Math.random() - 0.5) * 5.0,
          });
          this.scene.add(mesh);
        }
      }
    }

    let midpointFired = false;
    const start = performance.now();
    const totalMs = 2000;

    return new Promise((resolve) => {
      const tick = (now) => {
        const elapsedSec = (now - start) / 1000;
        const progress = Math.min(1, (now - start) / totalMs);

        if (!midpointFired && progress >= 0.25) {
          midpointFired = true;
          onMidpoint?.();
        }

        for (const f of this.fragments) {
          const t = Math.max(0, elapsedSec - 0.15 - f.delay);
          if (t > 0) {
            f.mesh.position.x += f.vx * 0.016;
            f.mesh.position.y += (f.vy - 3.6 * t) * 0.016;
            f.mesh.position.z += f.vz * 0.016;
            f.mesh.rotation.x += f.rx * 0.016;
            f.mesh.rotation.y += f.ry * 0.016;
            f.mesh.rotation.z += f.rz * 0.016;
          }
        }

        if (progress > 0.65) {
          material.opacity = Math.max(0, 1 - (progress - 0.65) / 0.35);
        }

        this.renderer.render(this.scene, this.camera);

        if (progress < 1) {
          this._rafId = requestAnimationFrame(tick);
        } else {
          this.dispose();
          resolve();
        }
      };
      this._rafId = requestAnimationFrame(tick);
    });
  }

  dispose() {
    cancelAnimationFrame(this._rafId);
    for (const f of this.fragments) {
      f.mesh.geometry.dispose();
      f.mesh.material?.dispose?.();
    }
    this.fragments = [];
    this.texture?.dispose();
    this.renderer?.dispose();
    this.canvas?.classList.add('is-hidden');
  }
}
