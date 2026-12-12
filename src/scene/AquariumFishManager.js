import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

/**
 * 10-fish aquarium composition using all 8 realistic 3D tropical/marine GLB models
 * found in public/assets/:
 * - 2 large, 3 medium, 5 small
 * - Natural vibrant colors across orange, yellow, blue, white, black, red, turquoise, purple accents
 * - Staggered initial X/Y/Z depths & speeds so all 10 fish swim across both columns
 */
const AQUARIUM_FISH_ROSTER = [
  // 2 Large centerpiece fish
  {
    file: '/assets/yellowfin-tuna.glb',
    sizeTier: 'large',
    scale: 1.52,
    z: -5.8,
    yBase: 0.52,
    xStart: -0.45,
    speed: 0.052,
    direction: 1,
    bobAmp: 0.22,
    bobFreq: 0.82,
    swimFreq: 5.4,
    swimAmp: 0.085,
    phase: 0.3,
    tint: null,
    tintStrength: 0.0,
  },
  {
    file: '/assets/oarfish.glb',
    sizeTier: 'large',
    scale: 1.68,
    z: -8.0,
    yBase: -0.62,
    xStart: 0.38,
    speed: 0.038,
    direction: -1,
    bobAmp: 0.26,
    bobFreq: 0.65,
    swimFreq: 4.2,
    swimAmp: 0.115,
    phase: 2.2,
    tint: null,
    tintStrength: 0.0,
  },

  // 3 Medium fish
  {
    file: '/assets/koi-fish.glb',
    sizeTier: 'medium',
    scale: 1.04,
    z: -4.4,
    yBase: 1.12,
    xStart: 0.15,
    speed: 0.058,
    direction: -1,
    bobAmp: 0.18,
    bobFreq: 1.05,
    swimFreq: 5.6,
    swimAmp: 0.09,
    phase: 1.4,
    tint: null,
    tintStrength: 0.0,
  },
  {
    file: '/assets/lionfish.glb',
    sizeTier: 'medium',
    scale: 1.0,
    z: -6.5,
    yBase: 0.04,
    xStart: -0.22,
    speed: 0.044,
    direction: 1,
    bobAmp: 0.19,
    bobFreq: 0.9,
    swimFreq: 4.6,
    swimAmp: 0.068,
    phase: 3.5,
    tint: null,
    tintStrength: 0.0,
  },
  {
    file: '/assets/opah-moonfish.glb',
    sizeTier: 'medium',
    scale: 0.96,
    z: -9.2,
    yBase: -1.08,
    xStart: 0.72,
    speed: 0.049,
    direction: -1,
    bobAmp: 0.21,
    bobFreq: 0.95,
    swimFreq: 5.0,
    swimAmp: 0.075,
    phase: 4.8,
    tint: null,
    tintStrength: 0.0,
  },

  // 5 Small reef & ornamental fish
  {
    file: '/assets/parrotfish.glb',
    sizeTier: 'small',
    scale: 0.66,
    z: -3.6,
    yBase: -0.22,
    xStart: -0.76,
    speed: 0.072,
    direction: 1,
    bobAmp: 0.14,
    bobFreq: 1.4,
    swimFreq: 6.4,
    swimAmp: 0.085,
    phase: 0.9,
    tint: null,
    tintStrength: 0.0,
  },
  {
    file: '/assets/red-snapper.glb',
    sizeTier: 'small',
    scale: 0.64,
    z: -5.1,
    yBase: 1.42,
    xStart: -0.34,
    speed: 0.066,
    direction: -1,
    bobAmp: 0.15,
    bobFreq: 1.3,
    swimFreq: 6.1,
    swimAmp: 0.08,
    phase: 2.7,
    tint: null,
    tintStrength: 0.0,
  },
  {
    file: '/assets/goldfish.glb',
    sizeTier: 'small',
    scale: 0.58,
    z: -3.9,
    yBase: 0.78,
    xStart: 0.55,
    speed: 0.069,
    direction: 1,
    bobAmp: 0.13,
    bobFreq: 1.48,
    swimFreq: 6.6,
    swimAmp: 0.092,
    phase: 5.2,
    tint: null,
    tintStrength: 0.0,
  },
  {
    file: '/assets/parrotfish.glb',
    sizeTier: 'small',
    scale: 0.55,
    z: -10.5,
    yBase: -0.74,
    xStart: -0.05,
    speed: 0.063,
    direction: -1,
    bobAmp: 0.16,
    bobFreq: 1.25,
    swimFreq: 6.2,
    swimAmp: 0.085,
    phase: 1.9,
    tint: '#7E4CE8', // Purple-turquoise reef companion accent
    tintStrength: 0.28,
  },
  {
    file: '/assets/goldfish.glb',
    sizeTier: 'small',
    scale: 0.52,
    z: -11.8,
    yBase: 0.28,
    xStart: 0.86,
    speed: 0.075,
    direction: 1,
    bobAmp: 0.14,
    bobFreq: 1.56,
    swimFreq: 6.8,
    swimAmp: 0.095,
    phase: 4.1,
    tint: '#FFD12E', // Golden-yellow companion accent
    tintStrength: 0.3,
  },
];

/**
 * Loads all realistic 3D tropical & marine fish GLB models from public/assets/
 * and animates 10 independent fish (2 large, 3 medium, 5 small) swimming across
 * the entire aquarium background with natural tail-fin undulation.
 */
export class AquariumFishManager {
  constructor(aquariumScene, { onAssetMissing, onAssetLoaded, isMobile = false } = {}) {
    this.scene = aquariumScene;
    this.onAssetMissing = onAssetMissing;
    this.onAssetLoaded = onAssetLoaded;
    this.isMobile = isMobile;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const isTablet = !isMobile && vw <= 1023;
    this.activeRoster = isMobile
      ? AQUARIUM_FISH_ROSTER.filter((_, idx) => [0, 2, 5, 6].includes(idx))
      : isTablet
        ? AQUARIUM_FISH_ROSTER.filter((_, idx) => [0, 1, 2, 3, 5, 6].includes(idx))
        : AQUARIUM_FISH_ROSTER;

    this.instances = [];
    this.mixers = [];
    this.swimUniforms = [];
    this.missingAssets = [];
    this.isReady = false;
    this._disposed = false;

    this.readyPromise = this._loadAllSpecies();
  }

  async _loadAllSpecies() {
    const loader = new GLTFLoader();
    const uniqueFiles = Array.from(new Set(this.activeRoster.map((item) => item.file)));
    const loadedCache = new Map();
    const missing = [];

    await Promise.all(
      uniqueFiles.map(async (filePath) => {
        try {
          const gltf = await loader.loadAsync(filePath);
          loadedCache.set(filePath, gltf);
        } catch {
          missing.push(filePath);
        }
      })
    );

    if (this._disposed) return;

    if (loadedCache.size === 0) {
      this.isReady = true;
      this._reportMissing(missing);
      return;
    }

    if (missing.length > 0) {
      this.missingAssets = missing;
      console.warn('[AquariumFishManager] Some fish models failed to load:', missing);
    }

    this._spawnSchool(loadedCache);
    this.isReady = true;
    this.onAssetLoaded?.(this.instances.length);
  }

  _reportMissing(paths) {
    this.missingAssets = paths;
    console.warn('[AquariumFishManager] No fish GLB assets loaded:', paths);
    this.onAssetMissing?.(paths);
  }

  _spawnSchool(loadedCache) {
    const availableEntries = Array.from(loadedCache.values());

    this.activeRoster.forEach((spec, idx) => {
      const gltf = loadedCache.get(spec.file) || availableEntries[idx % availableEntries.length];
      if (!gltf) return;

      const template = gltf.scene;
      const box = new THREE.Box3().setFromObject(template);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);

      // Normalize base fish length to ~1.35 world units at scale 1.0
      const normScale = 1.35 / maxDim;

      const root = cloneSkinned(template);
      root.position.set(0, 0, 0);

      // Center pivot cleanly before applying wrapper orientation
      const clonedBox = new THREE.Box3().setFromObject(root);
      const center = new THREE.Vector3();
      clonedBox.getCenter(center);
      root.position.sub(center);

      // All 8 GLBs face +Z (nose at +Z, tail at -Z); rotate +90deg around Y so nose faces +X
      const innerAlign = new THREE.Group();
      innerAlign.add(root);
      innerAlign.rotation.y = Math.PI * 0.5;
      innerAlign.scale.setScalar(normScale * spec.scale);

      const wrapper = new THREE.Group();
      wrapper.add(innerAlign);

      const hasClips = Array.isArray(gltf.animations) && gltf.animations.length > 0;
      this._enhanceFishMaterials(root, spec, hasClips, idx);

      if (hasClips) {
        const mixer = new THREE.AnimationMixer(root);
        const swimClip =
          gltf.animations.find((c) => /swim|idle|move|fish/i.test(c.name)) || gltf.animations[0];
        const action = mixer.clipAction(swimClip);
        action.timeScale = 0.9 + (spec.speed / 0.06) * 0.3;
        action.time = idx * 0.5;
        action.play();
        this.mixers.push(mixer);
      }

      this.scene.add(wrapper);
      this.instances.push({
        group: wrapper,
        spec,
        tNorm: spec.xStart,
      });
    });
  }

  _enhanceFishMaterials(root, spec, hasClips, idx) {
    const hasTint = Boolean(spec.tint && spec.tintStrength > 0.001);
    const tintColor = new THREE.Color(spec.tint || '#ffffff');

    root.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      child.castShadow = false;
      child.receiveShadow = false;

      const srcMats = Array.isArray(child.material) ? child.material : [child.material];
      const nextMats = srcMats.map((src) => {
        const mat = src.clone();

        // Preserve photorealistic PBR maps while enhancing underwater glossy wet scale sheen
        if (mat.roughness !== undefined) mat.roughness = Math.min(mat.roughness, 0.36);
        if (mat.metalness !== undefined) mat.metalness = Math.min(mat.metalness, 0.18);
        mat.fog = true;

        const uSwimTime = { value: idx * 1.3 };
        this.swimUniforms.push({
          uniform: uSwimTime,
          freq: spec.swimFreq,
          phase: spec.phase,
        });

        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uSwimTime = uSwimTime;
          shader.uniforms.uSwimAmp = { value: spec.swimAmp };
          shader.uniforms.uFishTint = { value: tintColor };
          shader.uniforms.uTintBlend = { value: hasTint ? spec.tintStrength : 0.0 };

          shader.vertexShader = shader.vertexShader.replace(
            '#include <common>',
            `#include <common>
             uniform float uSwimTime;
             uniform float uSwimAmp;`
          );

          // In native GLB space: +Z is nose, -Z is tail, X is lateral sway
          if (!hasClips) {
            shader.vertexShader = shader.vertexShader.replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
               float tailWeight = smoothstep(0.32, -0.95, transformed.z);
               float wave = sin(uSwimTime - transformed.z * 3.8) * uSwimAmp;
               transformed.x += wave * tailWeight;`
            );
          }

          if (hasTint) {
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <common>',
              `#include <common>
               uniform vec3 uFishTint;
               uniform float uTintBlend;`
            );
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              `#include <map_fragment>
               float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
               vec3 tinted = uFishTint * (0.45 + lum * 1.15);
               diffuseColor.rgb = mix(diffuseColor.rgb, tinted, uTintBlend);`
            );
          }

          // Encode PBR fish output to sRGB when rendering into the offscreen aquarium target
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <colorspace_fragment>',
            `gl_FragColor = sRGBTransferOETF( gl_FragColor );`
          );
        };

        return mat;
      });

      child.material = Array.isArray(child.material) ? nextMats : nextMats[0];
    });
  }

  update(dt, elapsed, aspect, scrollProgress, speedBoost = 1.0, cameraZ = 0, pressurePush = 0) {
    if (this._disposed) return;

    for (let i = 0; i < this.mixers.length; i++) {
      this.mixers[i].update(dt * speedBoost);
    }
    for (let i = 0; i < this.swimUniforms.length; i++) {
      const entry = this.swimUniforms[i];
      entry.uniform.value = elapsed * entry.freq + entry.phase;
    }

    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(22.5));

    for (let i = 0; i < this.instances.length; i++) {
      const inst = this.instances[i];
      const { spec } = inst;

      // Continuous left-to-right & right-to-left looping across the full screen
      inst.tNorm += spec.direction * spec.speed * speedBoost * dt;
      if (spec.direction > 0 && inst.tNorm > 1.14) inst.tNorm = -1.14;
      if (spec.direction < 0 && inst.tNorm < -1.14) inst.tNorm = 1.14;

      const depthDist = Math.max(2.0, Math.abs(spec.z - cameraZ));
      const halfH = depthDist * tanHalfFov;
      const halfW = halfH * aspect;

      let x = inst.tNorm * (halfW * 1.06);
      const swimPhase = elapsed * spec.bobFreq + spec.phase;
      let y =
        spec.yBase +
        Math.sin(swimPhase) * spec.bobAmp +
        Math.sin(inst.tNorm * Math.PI + spec.phase) * 0.18 +
        scrollProgress * 0.42;

      // Underwater Ace pressure wave pushes nearby fish radially away
      if (pressurePush > 0.001) {
        const dist = Math.hypot(x, y) || 0.2;
        const pushScale = pressurePush * Math.max(0.25, 1.4 - dist * 0.25);
        x += (x / dist) * pushScale * 1.65;
        y += (y / dist) * pushScale * 1.15;
      }

      inst.group.position.set(x, y, spec.z);

      // Smooth heading, pitch & natural underwater roll
      const dyDt = Math.cos(swimPhase) * spec.bobAmp * spec.bobFreq;
      inst.group.rotation.y = spec.direction > 0 ? 0 : Math.PI;
      inst.group.rotation.z = THREE.MathUtils.clamp(dyDt * 0.26 * spec.direction, -0.22, 0.22);
      inst.group.rotation.x = Math.sin(elapsed * 0.85 + spec.phase) * 0.08;
    }
  }

  dispose() {
    this._disposed = true;
    this.mixers.forEach((m) => m.stopAllAction());
    this.instances.forEach((inst) => {
      inst.group.traverse((child) => {
        if (child.isMesh) {
          child.geometry?.dispose();
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => m?.dispose());
        }
      });
      this.scene.remove(inst.group);
    });
    this.instances = [];
    this.mixers = [];
    this.swimUniforms = [];
  }
}
