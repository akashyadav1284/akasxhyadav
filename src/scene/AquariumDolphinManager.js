import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

export const REQUIRED_DOLPHIN_ASSET = '/assets/dolphin.glb';

/**
 * Loads an animated 3D bottlenose dolphin GLB model (/assets/dolphin.glb)
 * and animates 4 independent dolphins swimming across the full 3D aquarium.
 *
 * Strictly avoids procedural/cartoon fallback shapes: if /assets/dolphin.glb
 * is missing, reports the required asset path instead.
 */
export class AquariumDolphinManager {
  constructor(aquariumScene, { onAssetMissing, onAssetLoaded } = {}) {
    this.scene = aquariumScene;
    this.onAssetMissing = onAssetMissing;
    this.onAssetLoaded = onAssetLoaded;

    this.instances = [];
    this.mixers = [];
    this.swimUniforms = [];
    this.missingAssets = [];
    this._disposed = false;

    this._loadModel();
  }

  async _loadModel() {
    const loader = new GLTFLoader();

    try {
      // Preflight check so missing 404 returns cleanly before GLTF parse
      const headRes = await fetch(REQUIRED_DOLPHIN_ASSET, { method: 'HEAD', cache: 'no-cache' });
      if (!headRes.ok) {
        this._reportMissing(REQUIRED_DOLPHIN_ASSET);
        return;
      }

      const gltf = await loader.loadAsync(REQUIRED_DOLPHIN_ASSET);
      if (this._disposed) return;

      this._spawnSchool(gltf);
      this.onAssetLoaded?.();
    } catch {
      if (!this._disposed) {
        this._reportMissing(REQUIRED_DOLPHIN_ASSET);
      }
    }
  }

  _reportMissing(assetPath) {
    this.missingAssets = [assetPath];
    console.warn(
      `[AquariumDolphinManager] Realistic 3D dolphin GLB asset not found at "${assetPath}". ` +
        'Place a textured animated bottlenose dolphin model at public/assets/dolphin.glb.'
    );
    this.onAssetMissing?.(this.missingAssets);
  }

  _spawnSchool(gltf) {
    // Normalize base model bounding box to ~2.4 world units long
    const template = gltf.scene;
    const box = new THREE.Box3().setFromObject(template);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const baseScale = 2.4 / maxDim;

    // Orient along +X if the model's longest axis is Z
    const orientAlongZ = size.z > size.x;

    // 4 independent dolphins spanning the entire viewport width & depth
    const configs = [
      {
        z: -4.2,
        yBase: 0.35,
        xStart: -0.65,
        speed: 0.055,
        direction: 1,
        scale: 1.08,
        arcAmp: 0.45,
        arcFreq: 1.2,
        phase: 0.2,
      },
      {
        z: -7.4,
        yBase: 1.25,
        xStart: 0.72,
        speed: 0.044,
        direction: -1,
        scale: 0.92,
        arcAmp: 0.52,
        arcFreq: 1.05,
        phase: 2.0,
      },
      {
        z: -10.8,
        yBase: -0.95,
        xStart: -0.22,
        speed: 0.036,
        direction: 1,
        scale: 0.82,
        arcAmp: 0.38,
        arcFreq: 0.95,
        phase: 3.7,
      },
      {
        z: -14.2,
        yBase: 0.65,
        xStart: 0.25,
        speed: 0.029,
        direction: -1,
        scale: 0.72,
        arcAmp: 0.42,
        arcFreq: 0.85,
        phase: 5.1,
      },
    ];

    const hasClips = Array.isArray(gltf.animations) && gltf.animations.length > 0;

    configs.forEach((cfg, idx) => {
      const root = cloneSkinned(template);
      const wrapper = new THREE.Group();
      wrapper.add(root);

      const s = baseScale * cfg.scale;
      root.scale.setScalar(s);
      if (orientAlongZ) {
        root.rotation.y = Math.PI * 0.5;
      }

      this._enhanceMaterials(root, hasClips, idx);

      if (hasClips) {
        const mixer = new THREE.AnimationMixer(root);
        const swimClip =
          gltf.animations.find((c) => /swim|idle|move/i.test(c.name)) || gltf.animations[0];
        const action = mixer.clipAction(swimClip);
        action.timeScale = 0.88 + idx * 0.1;
        action.time = idx * 0.65;
        action.play();
        this.mixers.push(mixer);
      }

      this.scene.add(wrapper);
      this.instances.push({
        group: wrapper,
        cfg,
        tNorm: cfg.xStart,
        phase: cfg.phase,
      });
    });
  }

  _enhanceMaterials(root, hasClips, idx) {
    root.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = false;
      child.receiveShadow = false;

      const srcMat = child.material;
      if (!srcMat) return;

      const mat = srcMat.clone();
      // Preserve loaded textures; apply natural Dolphin Silver Grey (#A6B0B8) fallback if untextured
      if (!mat.map) {
        mat.color = new THREE.Color('#A6B0B8');
      }
      if (mat.roughness !== undefined) mat.roughness = Math.min(mat.roughness, 0.36);
      if (mat.metalness !== undefined) mat.metalness = Math.min(mat.metalness, 0.12);
      mat.fog = true;

      // Fallback smooth vertex body undulation if GLB lacks embedded animation clips
      if (!hasClips) {
        const uTime = { value: idx * 1.4 };
        this.swimUniforms.push(uTime);
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uSwimTime = uTime;
          shader.vertexShader = shader.vertexShader.replace(
            '#include <common>',
            `#include <common>
             uniform float uSwimTime;`
          );
          shader.vertexShader = shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             float tailFactor = smoothstep(-0.3, 1.4, -transformed.x);
             transformed.y += sin(uSwimTime * 3.4 - transformed.x * 2.8) * 0.14 * tailFactor;`
          );
        };
      }

      child.material = mat;
    });
  }

  update(dt, elapsed, aspect, scrollProgress, parallaxX, parallaxY) {
    if (this._disposed) return;

    for (let i = 0; i < this.mixers.length; i++) {
      this.mixers[i].update(dt);
    }
    for (let i = 0; i < this.swimUniforms.length; i++) {
      this.swimUniforms[i].value = elapsed;
    }

    // Half-span at perspective camera FOV 45 deg
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(22.5));

    for (let i = 0; i < this.instances.length; i++) {
      const inst = this.instances[i];
      const { cfg } = inst;

      inst.tNorm += cfg.direction * cfg.speed * dt;
      if (cfg.direction > 0 && inst.tNorm > 1.28) inst.tNorm = -1.28;
      if (cfg.direction < 0 && inst.tNorm < -1.28) inst.tNorm = 1.28;

      const depthDist = Math.abs(cfg.z);
      const halfH = depthDist * tanHalfFov;
      const halfW = halfH * aspect;

      const x = inst.tNorm * (halfW * 1.15) + parallaxX * 0.45;
      const arcPhase = inst.tNorm * Math.PI * cfg.arcFreq + cfg.phase;
      const y =
        cfg.yBase +
        Math.sin(arcPhase) * cfg.arcAmp +
        scrollProgress * 0.65 +
        parallaxY * 0.35;

      inst.group.position.set(x, y, cfg.z);

      // Natural heading & gentle banking roll along the curved swimming trajectory
      const slope = Math.cos(arcPhase) * cfg.arcAmp * 0.32;
      inst.group.rotation.y = cfg.direction > 0 ? 0 : Math.PI;
      inst.group.rotation.z = slope * cfg.direction;
      inst.group.rotation.x = Math.sin(elapsed * 0.8 + cfg.phase) * 0.08;
    }
  }

  dispose() {
    this._disposed = true;
    this.mixers.forEach((m) => m.stopAllAction());
    this.instances.forEach((inst) => {
      inst.group.traverse((child) => {
        if (child.isMesh) {
          child.geometry?.dispose();
          child.material?.dispose();
        }
      });
      this.scene.remove(inst.group);
    });
    this.instances = [];
    this.mixers = [];
    this.swimUniforms = [];
  }
}
