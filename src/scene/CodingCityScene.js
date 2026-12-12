import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import gsap from 'gsap';
import {
  CODING_CITY_PROFILE,
  CITY_DISTRICTS_META,
  createEmptyCodingCityState,
} from '../data/codingCityData.js';
import { loadCodingCityStats } from '../services/LiveStatsService.js';
import {
  attachContextLossHandlers,
  createAdaptiveDprController,
  createSafeWebGLRenderer,
} from '../core/WebGLRecovery.js';

const RING_CIRCUMFERENCE = 2 * Math.PI * 41;

const CAMERA_PRESETS = {
  overview: { x: 0.4, y: 9.9, z: 15.8, lookX: 0, lookY: 0.55, lookZ: 0.3 },
  github: { x: -4.2, y: 6.2, z: 9.8, lookX: -3.65, lookY: 0.72, lookZ: 0.2 },
  leetcode: { x: 4.2, y: 6.2, z: 9.8, lookX: 3.65, lookY: 0.72, lookZ: 0.2 },
};

// Vibrant botanical heatmap palette for GitHub Contribution Plaza (0..4)
const PARK_CONTRIB_HEX = [0xd6e2cf, 0x94cfa5, 0x4db37b, 0x188c58, 0x0b5d3b];

function createBuildingColormapTexture(wallHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  const base = new THREE.Color(wallHex);
  const paintCell = (col, row, hexOrRgb, shadeFactor = 1) => {
    const colObj = Array.isArray(hexOrRgb)
      ? new THREE.Color(hexOrRgb[0] / 255, hexOrRgb[1] / 255, hexOrRgb[2] / 255)
      : hexOrRgb instanceof THREE.Color
        ? hexOrRgb.clone()
        : new THREE.Color(hexOrRgb);
    colObj.multiplyScalar(shadeFactor);
    const r = Math.min(255, Math.max(0, Math.round(colObj.r * 255)));
    const g = Math.min(255, Math.max(0, Math.round(colObj.g * 255)));
    const b = Math.min(255, Math.max(0, Math.round(colObj.b * 255)));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(col * 16, row * 16, 16, 16);
  };

  // Fill all 16x16 palette defaults cleanly (neutral architectural stone)
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 16; col++) {
      if (col === 1) {
        // Primary facade walls (rows 4..11): gentle top-to-bottom architectural shading
        const shade = Math.max(0.86, 1.0 - Math.max(0, row - 4) * 0.018);
        paintCell(col, row, base, shade);
      } else if (col === 3) {
        // Window mullions, door frames & entrance trims (charcoal slate)
        paintCell(col, row, [58, 66, 77]);
      } else if (col === 7) {
        // Realistic blue-tinted reflective glass windows
        const t = Math.max(0, Math.min(3, row - 8));
        paintCell(col, row, [42 + t * 14, 110 + t * 16, 174 + t * 15]);
      } else if (col === 11) {
        // Roof cornices & brushed steel trims
        paintCell(col, row, [204, 211, 219]);
      } else {
        paintCell(col, row, [232, 226, 215]);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

function createBlueGlassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#286299');
  grad.addColorStop(0.5, '#468AC7');
  grad.addColorStop(1, '#205285');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle architectural glass mullions & sky reflection bands
  ctx.fillStyle = 'rgba(220, 240, 255, 0.22)';
  for (let y = 0; y < 128; y += 16) {
    ctx.fillRect(0, y, 128, 2);
  }
  ctx.fillStyle = 'rgba(18, 42, 72, 0.35)';
  for (let x = 0; x < 128; x += 16) {
    ctx.fillRect(x, 0, 2, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  return tex;
}

function createAsphaltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#3B414A';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const x = (i * 73) % 128;
    const y = (i * 137) % 128;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,18,22,0.16)';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 5);
  return tex;
}

function createTurquoiseWaterMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float w1 = sin(vUv.y * 38.0 - uTime * 1.6 + sin(vUv.x * 12.0 + uTime * 0.9) * 1.4);
        float w2 = cos(vUv.y * 62.0 + uTime * 1.2 + vUv.x * 18.0);
        float ripple = w1 * 0.5 + w2 * 0.5;

        float edgeDist = abs(vUv.x - 0.5) * 2.0;
        vec3 deepTeal = vec3(0.055, 0.54, 0.64);
        vec3 brightTurq = vec3(0.16, 0.78, 0.84);
        vec3 foamShore = vec3(0.76, 0.95, 0.96);

        vec3 col = mix(deepTeal, brightTurq, 0.52 + ripple * 0.18 + edgeDist * 0.2);
        float glint = smoothstep(0.68, 0.98, ripple);
        col = mix(col, vec3(0.88, 0.98, 1.0), glint * 0.28);
        float shoreLine = smoothstep(0.86, 1.0, edgeDist);
        col = mix(col, foamShore, shoreLine * 0.45);

        gl_FragColor = vec4(col, 0.94);
      }
    `,
    transparent: true,
  });
}

export class CodingCityScene {
  constructor({
    onReturnToJournal,
    onAdvanceToAchievementFloor,
    onReturnHome,
    scrollLock,
    reducedMotion = false,
  } = {}) {
    this.onReturnToJournal = onReturnToJournal;
    this.onAdvanceToAchievementFloor = onAdvanceToAchievementFloor;
    this.onReturnHome = onReturnHome;
    this.scrollLock = scrollLock;
    this.reducedMotion = reducedMotion;

    this.section = document.getElementById('coding-city');
    this.canvas = document.getElementById('cc-canvas');
    this.tooltipEl = document.getElementById('cc-tooltip');
    this.tooltipDistrictEl = document.getElementById('cc-tooltip-district');
    this.tooltipTitleEl = document.getElementById('cc-tooltip-title');
    this.tooltipValueEl = document.getElementById('cc-tooltip-value');

    this.pinGhEl = document.getElementById('cc-pin-github');
    this.pinLcEl = document.getElementById('cc-pin-leetcode');
    this.pinGhStatEl = document.getElementById('cc-pin-gh-stat');
    this.pinLcStatEl = document.getElementById('cc-pin-lc-stat');
    this.dockGhChipEl = document.getElementById('cc-dock-gh-chip');
    this.dockLcChipEl = document.getElementById('cc-dock-lc-chip');

    this.compactGhCard = document.getElementById('cc-compact-gh');
    this.compactLcCard = document.getElementById('cc-compact-lc');
    this.syncedStampEl = document.getElementById('cc-last-synced');

    this.brandBtn = document.getElementById('cc-brand');
    this.backJournalBtn = document.getElementById('cc-to-journal');
    this.nextAchievementBtn = document.getElementById('cc-to-achievement');
    this.liveBadgeEl = document.getElementById('cc-live-badge');
    this.heroProfileNameEl = document.getElementById('cc-hero-profile-name');
    this.expandBtn = document.getElementById('cc-expand-btn');

    this.drawerBackdrop = document.getElementById('cc-drawer-backdrop');
    this.drawerEl = document.getElementById('cc-drawer');
    this.drawerEyebrowEl = document.getElementById('cc-drawer-eyebrow');
    this.drawerTitleEl = document.getElementById('cc-drawer-title');
    this.drawerProfileLinkEl = document.getElementById('cc-drawer-profile-link');
    this.drawerCloseBtn = document.getElementById('cc-drawer-close');
    this.drawerBodyEl = document.getElementById('cc-drawer-body');

    this.expandModalEl = document.getElementById('cc-expand-modal');
    this.expandCloseBtn = document.getElementById('cc-expand-close');
    this.expandGridEl = document.getElementById('cc-expand-grid');
    this.dataSourceNoteEl = document.getElementById('cc-data-source-note');

    this.data = createEmptyCodingCityState();
    this.selectedYear = null;
    this.activeDistrict = 'overview';
    this.isActive = false;
    this._drawerOpen = null;
    this._expandOpen = false;
    this._enteredAt = 0;
    this._lastWheelMs = 0;
    this._hasHydratedOnce = false;

    // 3D state
    this.loader = new GLTFLoader();
    this._gltfCache = new Map();
    this._buildingAtlasCache = new Map();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.cityRoot = null;
    this.interactiveMeshes = [];
    this.risingGroups = [];
    this.vehicles = [];
    this.parkHeatmapCells = [];
    this.langBuildingEntries = [];
    this.ghContribTower = null;
    this.lcSegmentedTiers = {};
    this.canalWaterMesh = null;
    this.canalWaterUniforms = null;
    this.swayingTrees = [];
    this._proceduralTextures = [];

    this._raycaster = new THREE.Raycaster();
    this._pointerNdc = new THREE.Vector2(-10, -10);
    this._hoveredMeta = null;
    this._hoveredGroup = null;
    this._pointerParallax = { x: 0, y: 0, curX: 0, curY: 0 };
    this._dragOrbit = { active: false, moved: false, startX: 0, targetYaw: 0, curYaw: 0 };
    this._camState = this._getResponsiveCameraPreset('overview');
    this._anchorGh = new THREE.Vector3(-3.8, 3.35, -1.2);
    this._anchorLc = new THREE.Vector3(3.8, 3.45, -1.1);
    this._tmpProj = new THREE.Vector3();

    this._rafId = null;
    this._elapsed = 0;
    this._lastFrameMs = 0;
    this._camTween = null;
    this._assetsBuilt = false;
    this._assetsPromise = null;
    this._statsPromise = null;
    this._contextLost = false;
    this._isCompactGpu = window.innerWidth <= 768 || (navigator.hardwareConcurrency || 4) <= 4;

    this._bindEvents();
  }

  preload() {
    if (!this.renderer) {
      this._initWebGL();
    }
    this._buildExhibitionModelAssets();
    this._hydrateLiveStats();
  }

  _hydrateLiveStats() {
    if (this._statsPromise) return this._statsPromise;
    this._statsPromise = loadCodingCityStats()
      .then((fresh) => {
        this.data = fresh;
        const years = fresh.github.heatmapsByYear
          ? Object.keys(fresh.github.heatmapsByYear).sort((a, b) => b.localeCompare(a))
          : [];
        if (years.length > 0 && !this.selectedYear) {
          this.selectedYear = years[0];
        }
        this._hasHydratedOnce = true;
        this._syncHudData({ animateCounters: this.isActive });
        this._applyRealDataToArchitecture();
        if (this._drawerOpen) this._renderDrawerContent(this._drawerOpen);
        if (this._expandOpen) this._renderExpandedContent();
      })
      .catch(() => {});
    return this._statsPromise;
  }

  _initWebGL() {
    if (!this.canvas || this.renderer) return;

    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const isMobile = window.innerWidth <= 768;

    try {
      this.renderer = createSafeWebGLRenderer(THREE, this.canvas, {
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance',
      });
    } catch {
      this.renderer = null;
      return;
    }

    this._dprCtrl = createAdaptiveDprController(this.renderer, {
      maxDpr: isMobile ? 1.35 : 1.75,
      minDpr: 1.0,
    });
    this.renderer.setPixelRatio(this._dprCtrl.dpr);
    this.renderer.setSize(w, h, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this._detachContextLoss = attachContextLossHandlers(this.canvas, {
      onLost: () => {
        this._contextLost = true;
        this._stopRenderLoop();
      },
      onRestored: () => {
        this._contextLost = false;
        this._dprCtrl?.resetClock();
        if (this.isActive) this._startRenderLoop();
      },
    });

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xe4dac8, 0.0085);

    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 120);
    this.camera.position.set(this._camState.x, this._camState.y, this._camState.z);
    this.camera.lookAt(this._camState.lookX, this._camState.lookY, this._camState.lookZ);

    // Balanced neutral-warm architectural daylight + azure sky fill
    const hemi = new THREE.HemisphereLight(0xdcecfb, 0x8e806d, 1.04);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff6e8, 1.92);
    sun.position.set(12, 18, 9);
    sun.castShadow = true;
    const shadowSize = isMobile ? 1024 : 2048;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 42;
    sun.shadow.camera.left = -10.5;
    sun.shadow.camera.right = 10.5;
    sun.shadow.camera.top = 10.5;
    sun.shadow.camera.bottom = -10.5;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.025;
    this.scene.add(sun);

    const skyFill = new THREE.DirectionalLight(0xb8d7f4, 0.56);
    skyFill.position.set(-10, 9, -8);
    this.scene.add(skyFill);

    this._blueGlassTex = createBlueGlassTexture();
    this._asphaltTex = createAsphaltTexture();
    this._proceduralTextures.push(this._blueGlassTex, this._asphaltTex);

    this.cityRoot = new THREE.Group();
    this.scene.add(this.cityRoot);

    this._buildExhibitionTable();
    this._buildSegmentedLeetCodeTower();
  }

  _buildExhibitionTable() {
    const tableGroup = new THREE.Group();
    this.cityRoot.add(tableGroup);

    // Ground AO contact shadow + sculpted travertine & oak exhibition plinth
    const aoShadowPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(16.8, 10.8),
      new THREE.MeshBasicMaterial({ color: 0x6f614f, transparent: true, opacity: 0.24 })
    );
    aoShadowPlate.rotation.x = -Math.PI * 0.5;
    aoShadowPlate.position.y = -0.78;
    tableGroup.add(aoShadowPlate);

    const plinthTop = new THREE.Mesh(
      new THREE.BoxGeometry(14.8, 0.36, 8.8),
      new THREE.MeshStandardMaterial({ color: 0xd9cebc, roughness: 0.85, metalness: 0.04 })
    );
    plinthTop.position.y = -0.18;
    plinthTop.receiveShadow = true;
    tableGroup.add(plinthTop);

    const trimLine = new THREE.Mesh(
      new THREE.BoxGeometry(14.92, 0.045, 8.92),
      new THREE.MeshStandardMaterial({ color: 0xc5a87a, roughness: 0.52, metalness: 0.22 })
    );
    trimLine.position.y = -0.35;
    tableGroup.add(trimLine);

    const oakSubFrame = new THREE.Mesh(
      new THREE.BoxGeometry(15.05, 0.42, 9.05),
      new THREE.MeshStandardMaterial({ color: 0xa6855f, roughness: 0.68, metalness: 0.06 })
    );
    oakSubFrame.position.y = -0.57;
    oakSubFrame.receiveShadow = true;
    tableGroup.add(oakSubFrame);

    // Colourful architectural sidewalk/plaza base slabs (West warm cream-sandstone, East terracotta-blush sandstone)
    const westPlate = new THREE.Mesh(
      new THREE.BoxGeometry(6.05, 0.025, 7.6),
      new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: 0.88 })
    );
    westPlate.position.set(-3.7, 0.012, 0.05);
    westPlate.receiveShadow = true;

    const eastPlate = new THREE.Mesh(
      new THREE.BoxGeometry(6.05, 0.025, 7.6),
      new THREE.MeshStandardMaterial({ color: 0xdfd0be, roughness: 0.88 })
    );
    eastPlate.position.set(3.7, 0.012, 0.05);
    eastPlate.receiveShadow = true;

    // Colourful waterfront promenades (terracotta brick on West bank, warm mustard sandstone on East bank)
    const westPromenade = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.029, 7.6),
      new THREE.MeshStandardMaterial({ color: 0xc77d63, roughness: 0.84 })
    );
    westPromenade.position.set(-0.96, 0.015, 0.05);
    westPromenade.receiveShadow = true;

    const eastPromenade = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.029, 7.6),
      new THREE.MeshStandardMaterial({ color: 0xd2a86e, roughness: 0.84 })
    );
    eastPromenade.position.set(0.96, 0.015, 0.05);
    eastPromenade.receiveShadow = true;

    // Vibrant Asphalt Avenues under road corridors + painted lane stripes & crosswalks
    const asphaltMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this._asphaltTex,
      roughness: 0.86,
      metalness: 0.06,
    });
    const roadEW = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.027, 0.86), asphaltMat);
    roadEW.position.set(0, 0.016, 0.05);
    roadEW.receiveShadow = true;

    const roadWNS = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.027, 5.2), asphaltMat);
    roadWNS.position.set(-2.9, 0.016, -0.55);
    roadWNS.receiveShadow = true;

    const roadENS = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.027, 5.2), asphaltMat);
    roadENS.position.set(2.9, 0.016, -0.55);
    roadENS.receiveShadow = true;

    tableGroup.add(westPromenade, eastPromenade, roadEW, roadWNS, roadENS);

    // Crisp white painted road dashes & zebra pedestrian crossings
    const paintMat = new THREE.MeshBasicMaterial({ color: 0xf6f3eb });
    for (let x = -5.4; x <= 5.4; x += 0.65) {
      if (Math.abs(x) < 0.85 || Math.abs(Math.abs(x) - 2.9) < 0.55) continue;
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.04), paintMat);
      dash.rotation.x = -Math.PI * 0.5;
      dash.position.set(x, 0.032, 0.05);
      tableGroup.add(dash);
    }
    [
      [-2.18, 0.05, 0],
      [-3.62, 0.05, 0],
      [2.18, 0.05, 0],
      [3.62, 0.05, 0],
    ].forEach(([cx, cz]) => {
      for (let s = -2; s <= 2; s++) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.07), paintMat);
        stripe.rotation.x = -Math.PI * 0.5;
        stripe.position.set(cx, 0.033, cz + s * 0.14);
        tableGroup.add(stripe);
      }
    });

    // Vibrant Turquoise Center Canal with animated water reflections shader
    const canalBasin = new THREE.Mesh(
      new THREE.BoxGeometry(1.26, 0.015, 7.82),
      new THREE.MeshStandardMaterial({ color: 0x0e6b7c, roughness: 0.75 })
    );
    canalBasin.position.set(0, 0.004, 0.05);

    const waterMat = createTurquoiseWaterMaterial();
    this.canalWaterUniforms = waterMat.uniforms;
    this.canalWaterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 7.78), waterMat);
    this.canalWaterMesh.rotation.x = -Math.PI * 0.5;
    this.canalWaterMesh.position.set(0, 0.026, 0.05);

    // Pale carved seawalls + silver railings + brass/gold bridgehead bollards
    const stoneWallMat = new THREE.MeshStandardMaterial({ color: 0xe2dbcd, roughness: 0.78 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xc2cbd2, roughness: 0.26, metalness: 0.78 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd1a74d, roughness: 0.28, metalness: 0.82 });

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 7.8), stoneWallMat);
    leftWall.position.set(-0.63, 0.028, 0.05);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 7.8), stoneWallMat);
    rightWall.position.set(0.63, 0.028, 0.05);

    const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.03, 7.75), silverMat);
    railLeft.position.set(-0.62, 0.068, 0.05);
    const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.03, 7.75), silverMat);
    railRight.position.set(0.62, 0.068, 0.05);

    const bollardGeo = new THREE.CylinderGeometry(0.034, 0.04, 0.12, 12);
    [
      [-0.78, -0.58],
      [-0.78, 0.68],
      [0.78, -0.58],
      [0.78, 0.68],
      [-0.78, -2.55],
      [0.78, -2.55],
    ].forEach(([bx, bz]) => {
      const b = new THREE.Mesh(bollardGeo, brassMat);
      b.position.set(bx, 0.088, bz);
      b.castShadow = true;
      tableGroup.add(b);
    });

    tableGroup.add(westPlate, eastPlate, canalBasin, this.canalWaterMesh, leftWall, rightWall, railLeft, railRight);

    // Vibrant Green Parks & Landscaped Gardens (West Contribution Park + East Algorithmic Courtyard Lawn)
    const eastLawn = new THREE.Mesh(
      new THREE.BoxGeometry(2.85, 0.03, 1.95),
      new THREE.MeshStandardMaterial({ color: 0x5d9d57, roughness: 0.9 })
    );
    eastLawn.position.set(4.15, 0.02, 2.35);
    eastLawn.receiveShadow = true;
    tableGroup.add(eastLawn);

    const plazaBorder = new THREE.Mesh(
      new THREE.BoxGeometry(3.65, 0.035, 2.25),
      new THREE.MeshStandardMaterial({ color: 0x4c8747, roughness: 0.88 })
    );
    plazaBorder.position.set(-4.1, 0.02, 2.15);
    plazaBorder.receiveShadow = true;
    tableGroup.add(plazaBorder);

    const parkBed = new THREE.Mesh(
      new THREE.BoxGeometry(3.38, 0.026, 1.98),
      new THREE.MeshStandardMaterial({ color: 0x67a760, roughness: 0.9 })
    );
    parkBed.position.set(-4.1, 0.032, 2.15);
    parkBed.receiveShadow = true;
    tableGroup.add(parkBed);

    // Colourful landscaped miniature flower beds along park borders
    const flowerColors = [0xe45448, 0xf2b62c, 0xe87ea4, 0x8b5fd1];
    const bloomGeo = new THREE.SphereGeometry(0.036, 7, 7);
    const flowerCoords = [
      [-5.78, 3.05], [-5.42, 3.12], [-3.15, 3.05], [-2.75, 3.08],
      [-5.72, 1.15], [-2.55, 1.18],
      [2.95, 3.15], [3.55, 3.18], [4.95, 3.12], [5.42, 2.95],
      [3.15, 1.55], [4.85, 1.62],
    ];
    flowerCoords.forEach(([fx, fz], idx) => {
      for (let k = 0; k < 3; k++) {
        const flMat = new THREE.MeshStandardMaterial({
          color: flowerColors[(idx + k) % flowerColors.length],
          roughness: 0.65,
        });
        const fl = new THREE.Mesh(bloomGeo, flMat);
        fl.position.set(fx + (k - 1) * 0.065, 0.062, fz + (k % 2) * 0.04);
        fl.castShadow = true;
        tableGroup.add(fl);
      }
    });

    const tileGeo = new THREE.BoxGeometry(0.175, 1, 0.175);
    tileGeo.translate(0, 0.5, 0);
    for (let col = 0; col < 14; col++) {
      for (let row = 0; row < 7; row++) {
        const mat = new THREE.MeshStandardMaterial({
          color: PARK_CONTRIB_HEX[0],
          roughness: 0.72,
          metalness: 0.05,
        });
        const tile = new THREE.Mesh(tileGeo, mat);
        tile.position.set(-5.38 + col * 0.196, 0.046, 1.54 + row * 0.205);
        tile.scale.y = 0.05;
        tile.castShadow = true;
        tile.receiveShadow = true;
        tableGroup.add(tile);

        const meta = {
          zone: 'github',
          title: 'Contribution Plaza',
          value: 'Live sync pending',
        };
        tile.userData.cityMeta = meta;
        this.interactiveMeshes.push(tile);
        this.parkHeatmapCells.push({ mesh: tile, mat, meta, targetH: 0.05 });
      }
    }
  }

  _buildSegmentedLeetCodeTower() {
    // Sculpted Architectural Difficulty Landmark Tower (Easy Green / Medium Amber / Hard Red)
    const towerGroup = new THREE.Group();
    towerGroup.position.set(2.9, 0.028, -1.62);
    this.cityRoot.add(towerGroup);

    // Off-white limestone podium base
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.64, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0xf1ece2, roughness: 0.72, metalness: 0.05 })
    );
    podium.position.y = 0.17;
    podium.castShadow = true;
    podium.receiveShadow = true;
    towerGroup.add(podium);

    const bronzeRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.57, 0.57, 0.04, 8),
      new THREE.MeshStandardMaterial({ color: 0xc6a253, roughness: 0.32, metalness: 0.72 })
    );
    bronzeRing.position.y = 0.35;
    towerGroup.add(bronzeRing);

    const makeTier = (key, label, radiusBottom, radiusTop, colorHex, yBase) => {
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.42,
        metalness: 0.16,
      });
      const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, 1, 8);
      geo.translate(0, 0.5, 0);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = yBase;
      mesh.scale.y = 0.55;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const meta = {
        zone: 'leetcode',
        title: `Difficulty Landmark · ${label}`,
        value: () => {
          const item = this.data.leetcode[key];
          if (typeof item?.solved === 'number') {
            return typeof item.total === 'number'
              ? `${item.solved} / ${item.total} Solved`
              : `${item.solved} Solved`;
          }
          return 'Temporarily unavailable';
        },
      };
      mesh.userData.cityMeta = meta;
      mesh.userData.cityGroup = towerGroup;
      this.interactiveMeshes.push(mesh);
      towerGroup.add(mesh);
      return mesh;
    };

    const easyMesh = makeTier('easy', 'Easy Tier', 0.44, 0.42, 0x22a06b, 0.37);
    const medMesh = makeTier('medium', 'Medium Tier', 0.36, 0.34, 0xe2a014, 1.02);
    const hardMesh = makeTier('hard', 'Hard Crown', 0.28, 0.24, 0xd94832, 1.62);

    // Ivory stone spire cap above the segmented tiers
    const capMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.42, 8),
      new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.55, metalness: 0.12 })
    );
    capMesh.position.y = 2.15;
    capMesh.castShadow = true;
    towerGroup.add(capMesh);

    this.lcSegmentedTiers = { easy: easyMesh, medium: medMesh, hard: hardMesh, cap: capMesh };
    this.risingGroups.push({ group: towerGroup, targetYScale: 1 });
  }

  async _loadGlbTemplate(relativePath) {
    if (this._gltfCache.has(relativePath)) {
      return this._gltfCache.get(relativePath);
    }
    const url = `/assets/coding-city/${relativePath}`;
    const gltf = await this.loader.loadAsync(url);
    gltf.scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if (typeof m.roughness === 'number') m.roughness = Math.max(0.36, m.roughness);
            if (typeof m.metalness === 'number') m.metalness = Math.min(0.45, m.metalness);
          });
        }
      }
    });
    this._gltfCache.set(relativePath, gltf.scene);
    return gltf.scene;
  }

  _getBuildingAtlasTexture(wallHex) {
    if (!this._buildingAtlasCache.has(wallHex)) {
      const tex = createBuildingColormapTexture(wallHex);
      this._buildingAtlasCache.set(wallHex, tex);
    }
    return this._buildingAtlasCache.get(wallHex);
  }

  _normalizeAndPlace(
    template,
    {
      x = 0,
      y = 0.025,
      z = 0,
      rotY = 0,
      targetHeight = null,
      targetWidth = null,
      tintHex = null,
      tintStrength = 0.16,
      facadePalette = null,
      trimAccentHex = null,
      foliageOnly = false,
      vehicleBodyTintHex = null,
      interactiveMeta = null,
      riseOnEnter = false,
    } = {}
  ) {
    const wrapper = new THREE.Group();
    const model = template.clone(true);

    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    let scaleFactor = 1;
    if (targetHeight && size.y > 0.001) {
      scaleFactor = targetHeight / size.y;
    } else if (targetWidth && Math.max(size.x, size.z) > 0.001) {
      scaleFactor = targetWidth / Math.max(size.x, size.z);
    }

    model.scale.setScalar(scaleFactor);
    model.position.set(-center.x * scaleFactor, -box.min.y * scaleFactor, -center.z * scaleFactor);

    const wallCol = facadePalette?.wallHex
      ? new THREE.Color(facadePalette.wallHex)
      : tintHex !== null
        ? new THREE.Color(tintHex)
        : null;
    const wallStr = facadePalette?.wallStrength ?? tintStrength;
    const vehCol = vehicleBodyTintHex !== null ? new THREE.Color(vehicleBodyTintHex) : null;

    // Always clone every mesh's material(s) so instances never share mutable material state
    model.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const cloned = Array.isArray(child.material)
        ? child.material.map((m) => m.clone())
        : child.material.clone();
      child.material = cloned;

      const mats = Array.isArray(cloned) ? cloned : [cloned];
      const meshName = (child.name || '').toLowerCase();

      mats.forEach((mat) => {
        const matName = (mat.name || '').toLowerCase();
        const isKenneyColormap = matName === 'colormap';
        const isGlassMat = /glass|window/.test(matName);
        const isBarkMat = /bark|wood|trunk/.test(matName);
        const isLeafMat = /leaf|leaves|bush|shrub|fern/.test(matName);

        if (facadePalette?.preserveEmbedded && !isKenneyColormap) {
          // Preserve original GLB architectural textures/materials; refine window glass subtly
          if (isGlassMat) {
            mat.color.lerp(new THREE.Color(facadePalette.glassHex || 0x2d6ea6), 0.35);
            mat.metalness = Math.max(mat.metalness ?? 0.3, 0.55);
            mat.roughness = Math.min(mat.roughness ?? 0.3, 0.22);
            mat.needsUpdate = true;
          }
        } else if (facadePalette?.wallHex && isKenneyColormap) {
          // Kenney commercial buildings: per-building architectural palette map with crisp blue glass
          mat.map = this._getBuildingAtlasTexture(facadePalette.wallHex);
          mat.color.setHex(0xffffff);
          mat.roughness = 0.62;
          mat.metalness = 0.08;
          mat.needsUpdate = true;
        } else if (vehCol && !meshName.includes('wheel')) {
          if (mat.color) mat.color.lerp(vehCol, 0.38);
          mat.roughness = 0.42;
          mat.metalness = 0.2;
          mat.needsUpdate = true;
        } else if (wallCol && mat.color && !isKenneyColormap) {
          if (!foliageOnly || isLeafMat || (!isBarkMat && isLeafMat === false && !matName)) {
            mat.color.lerp(wallCol, wallStr);
            mat.needsUpdate = true;
          }
        } else if (wallCol && mat.color && isKenneyColormap && (!foliageOnly || !isBarkMat)) {
          mat.color.lerp(wallCol, wallStr);
          mat.needsUpdate = true;
        }

        mat.userData.baseColorHex = mat.color ? mat.color.getHex() : null;
        mat.userData.baseEmissiveHex = mat.emissive ? mat.emissive.getHex() : 0x000000;
        mat.userData.baseEmissiveIntensity =
          typeof mat.emissiveIntensity === 'number' ? mat.emissiveIntensity : 0;
      });
    });

    wrapper.add(model);

    if (trimAccentHex !== null && targetHeight) {
      const trimW = Math.max(0.28, size.x * scaleFactor * 0.74);
      const trimD = Math.max(0.28, size.z * scaleFactor * 0.74);
      const trimBand = new THREE.Mesh(
        new THREE.BoxGeometry(trimW, 0.055, trimD),
        new THREE.MeshStandardMaterial({ color: trimAccentHex, roughness: 0.38, metalness: 0.32 })
      );
      trimBand.position.y = targetHeight * 0.94;
      trimBand.castShadow = true;
      wrapper.add(trimBand);
    }

    wrapper.position.set(x, y, z);
    wrapper.rotation.y = rotY;
    this.cityRoot.add(wrapper);

    if (interactiveMeta) {
      wrapper.traverse((child) => {
        if (child.isMesh) {
          child.userData.cityMeta = interactiveMeta;
          child.userData.cityGroup = wrapper;
          this.interactiveMeshes.push(child);
        }
      });
    }

    if (riseOnEnter) {
      this.risingGroups.push({ group: wrapper, targetYScale: 1 });
    }

    return wrapper;
  }

  async _buildExhibitionModelAssets() {
    if (this._assetsBuilt || this._assetsPromise) return this._assetsPromise;

    this._assetsPromise = (async () => {
      const mobileLight = window.innerWidth <= 768;
      const paths = [
        // User-supplied high-detail architectural showpieces + Kenney commercial towers
        'buildings/modern-mixed-towers.glb',
        'buildings/circular-pavilion.glb',
        'buildings/apartment-building-cutaway.glb',
        'buildings/building-skyscraper-a.glb',
        'buildings/building-skyscraper-b.glb',
        'buildings/building-skyscraper-c.glb',
        'buildings/building-skyscraper-d.glb',
        'buildings/building-skyscraper-e.glb',
        'buildings/building-a.glb',
        'buildings/building-b.glb',
        'buildings/building-d.glb',
        'buildings/building-h.glb',
        'buildings/building-j.glb',
        'buildings/building-m.glb',
        'buildings/detail-parasol-a.glb',
        // Infrastructure (Roads, Bridge & Brass/Silver Accents; skip 6.5MB footbridge on mobile)
        ...(mobileLight ? [] : ['infrastructure/pedestrian-footbridge.glb']),
        'infrastructure/road-bridge.glb',
        'infrastructure/bridge-pillar-wide.glb',
        'infrastructure/road-straight.glb',
        'infrastructure/road-bend.glb',
        'infrastructure/road-intersection.glb',
        'infrastructure/road-roundabout.glb',
        'infrastructure/road-crossing.glb',
        'infrastructure/light-curved.glb',
        'infrastructure/light-curved-double.glb',
        'infrastructure/traffic-light.glb',
        // Vehicles
        'vehicles/sedan.glb',
        'vehicles/sedan-sports.glb',
        'vehicles/suv.glb',
        ...(mobileLight ? [] : ['vehicles/suv-luxury.glb', 'vehicles/van.glb', 'vehicles/hatchback-sports.glb']),
        'vehicles/taxi.glb',
        // Landscape (Muted greens + autumn orange/red accent trees; lean set on mobile)
        'landscape/birch-tree-1.glb',
        'landscape/maple-tree-1.glb',
        ...(mobileLight
          ? []
          : [
              'landscape/birch-tree-3.glb',
              'landscape/maple-tree-4.glb',
              'landscape/park-bush.glb',
              'landscape/park-bush-flowers.glb',
              'landscape/park-bench.glb',
              'landscape/shrub-realistic.glb',
              'landscape/fern-realistic.glb',
            ]),
      ];

      const loaded = await Promise.all(
        paths.map(async (p) => [p, await this._loadGlbTemplate(p).catch(() => null)])
      );
      const map = Object.fromEntries(loaded);

      // 1. Central Warm Concrete & Brushed Steel Bridges spanning the turquoise canal
      const TILE = 1.45;
      const roadY = 0.028;

      if (map['infrastructure/road-bridge.glb']) {
        this._normalizeAndPlace(map['infrastructure/road-bridge.glb'], {
          x: 0,
          y: 0.032,
          z: 0.05,
          rotY: Math.PI * 0.5,
          targetWidth: 1.54,
          interactiveMeta: {
            zone: 'bridge',
            title: 'Central Stone & Steel Bridge',
            value: () => `Connecting GitHub & LeetCode · @${CODING_CITY_PROFILE.username}`,
          },
        });
      }
      if (map['infrastructure/pedestrian-footbridge.glb']) {
        this._normalizeAndPlace(map['infrastructure/pedestrian-footbridge.glb'], {
          x: 0,
          y: 0.03,
          z: -2.05,
          rotY: Math.PI * 0.5,
          targetWidth: 1.72,
          facadePalette: { preserveEmbedded: true },
          interactiveMeta: {
            zone: 'bridge',
            title: 'Architectural Pedestrian Footbridge',
            value: 'North Canal Promenade · Warm Concrete & Brushed Steel',
          },
        });
      }
      if (map['infrastructure/bridge-pillar-wide.glb']) {
        this._normalizeAndPlace(map['infrastructure/bridge-pillar-wide.glb'], {
          x: 0,
          y: 0.014,
          z: 0.05,
          rotY: Math.PI * 0.5,
          targetWidth: 0.85,
        });
      }

      // Roads: charcoal asphalt with crisp white road markings & zebra crosswalks (no red/solid overrides)
      const straight = map['infrastructure/road-straight.glb'];
      const bend = map['infrastructure/road-bend.glb'];
      const inter = map['infrastructure/road-intersection.glb'];
      const roundabout = map['infrastructure/road-roundabout.glb'];
      const crossing = map['infrastructure/road-crossing.glb'];

      if (straight) {
        [
          [-1.45, 0.05, Math.PI * 0.5],
          [1.45, 0.05, Math.PI * 0.5],
          [-4.35, 0.05, Math.PI * 0.5],
          [4.35, 0.05, Math.PI * 0.5],
          [-2.9, -1.4, 0],
          [-2.9, 1.5, 0],
          [2.9, -1.4, 0],
          [2.9, 1.5, 0],
        ].forEach(([rx, rz, rot]) =>
          this._normalizeAndPlace(straight, { x: rx, y: roadY, z: rz, rotY: rot, targetWidth: TILE })
        );
      }
      if (crossing) {
        [
          [-2.18, 0.05, Math.PI * 0.5],
          [2.18, 0.05, Math.PI * 0.5],
        ].forEach(([rx, rz, rot]) =>
          this._normalizeAndPlace(crossing, { x: rx, y: roadY + 0.002, z: rz, rotY: rot, targetWidth: TILE * 0.85 })
        );
      }
      if (inter) {
        [
          [-2.9, 0.05, 0],
          [5.8, 0.05, Math.PI],
        ].forEach(([rx, rz, rot]) =>
          this._normalizeAndPlace(inter, { x: rx, y: roadY, z: rz, rotY: rot, targetWidth: TILE })
        );
      }
      if (roundabout) {
        this._normalizeAndPlace(roundabout, { x: 2.9, y: roadY, z: 0.05, rotY: 0, targetWidth: TILE * 1.15 });
      }
      if (bend) {
        [
          [-2.9, -2.85, Math.PI],
          [2.9, -2.85, -Math.PI * 0.5],
        ].forEach(([rx, rz, rot]) =>
          this._normalizeAndPlace(bend, { x: rx, y: roadY, z: rz, rotY: rot, targetWidth: TILE })
        );
      }

      const lamp = map['infrastructure/light-curved.glb'];
      const doubleLamp = map['infrastructure/light-curved-double.glb'];
      if (lamp) {
        [
          [-2.1, -0.58, 0],
          [-2.1, 0.72, Math.PI],
          [2.1, -0.58, 0],
          [2.1, 0.72, Math.PI],
        ].forEach(([lx, lz, rot]) =>
          this._normalizeAndPlace(lamp, { x: lx, y: roadY, z: lz, rotY: rot, targetHeight: 0.52 })
        );
      }
      if (doubleLamp) {
        [
          [-0.85, 0.05, 0],
          [0.85, 0.05, 0],
        ].forEach(([lx, lz, rot]) =>
          this._normalizeAndPlace(doubleLamp, { x: lx, y: roadY + 0.015, z: lz, rotY: rot, targetHeight: 0.56 })
        );
      }
      if (map['infrastructure/traffic-light.glb']) {
        [
          [-2.35, -0.55, 0],
          [2.35, 0.65, Math.PI],
        ].forEach(([tx, tz, rot]) =>
          this._normalizeAndPlace(map['infrastructure/traffic-light.glb'], { x: tx, y: roadY, z: tz, rotY: rot, targetHeight: 0.56 })
        );
      }

      // 2. GITHUB DISTRICT — Sky Blue, Ivory, Emerald Green, Mustard Yellow, Terracotta + Embedded Showpieces
      if (map['buildings/modern-mixed-towers.glb']) {
        this._normalizeAndPlace(map['buildings/modern-mixed-towers.glb'], {
          x: -4.85,
          y: 0.028,
          z: -1.55,
          rotY: Math.PI * 0.25,
          targetHeight: 2.35,
          facadePalette: { preserveEmbedded: true, glassHex: 0x3478b5 },
          interactiveMeta: {
            zone: 'github',
            title: 'Mixed-Use Architectural Cluster',
            value: () =>
              typeof this.data.github.repositories === 'number'
                ? `${this.data.github.repositories} Public Repositories`
                : 'Temporarily unavailable',
          },
          riseOnEnter: true,
        });
      }

      if (map['buildings/circular-pavilion.glb']) {
        this._normalizeAndPlace(map['buildings/circular-pavilion.glb'], {
          x: -1.82,
          y: 0.028,
          z: -1.55,
          rotY: 0,
          targetWidth: 1.38,
          facadePalette: { preserveEmbedded: true, glassHex: 0x2e6ea6 },
          interactiveMeta: {
            zone: 'github',
            title: 'Oculus Community Pavilion',
            value: () => {
              const g = this.data.github;
              if (typeof g.followers === 'number') {
                return `${g.followers} Followers · ${g.following ?? '—'} Following`;
              }
              return 'Temporarily unavailable';
            },
          },
          riseOnEnter: true,
        });
      }

      if (map['buildings/building-skyscraper-a.glb']) {
        this.ghContribTower = this._normalizeAndPlace(map['buildings/building-skyscraper-a.glb'], {
          x: -3.72,
          y: 0.028,
          z: -2.25,
          rotY: 0,
          targetHeight: 2.95,
          facadePalette: { wallHex: 0x2a996a }, // Emerald Green + Blue Glass Windows
          trimAccentHex: 0xefe9da,
          interactiveMeta: {
            zone: 'github',
            title: 'Contributions Flagship Tower',
            value: () =>
              typeof this.data.github.totalContributions === 'number'
                ? `${this.data.github.totalContributions} Contributions`
                : 'Temporarily unavailable',
          },
          riseOnEnter: true,
        });
      }

      if (map['buildings/building-skyscraper-d.glb']) {
        this._normalizeAndPlace(map['buildings/building-skyscraper-d.glb'], {
          x: -5.68,
          y: 0.028,
          z: -0.95,
          rotY: Math.PI * 0.5,
          targetHeight: 2.35,
          facadePalette: { wallHex: 0xdfa826 }, // Mustard Yellow + Blue Glass Windows
          trimAccentHex: 0x2a996a,
          interactiveMeta: {
            zone: 'github',
            title: 'Streak & Activity Spire',
            value: () =>
              typeof this.data.github.bestStreak === 'number'
                ? `${this.data.github.bestStreak}d Best Streak · ${this.data.github.currentStreak ?? 0}d Current`
                : 'Temporarily unavailable',
          },
          riseOnEnter: true,
        });
      }

      // GitHub Language Pavilions (Distinct Sky Blue, Terracotta, Ivory architectural facades)
      const ghLangSlots = [
        { file: 'buildings/building-a.glb', x: -1.78, z: 1.72, h: 1.32, wall: 0x5ea8e6, trim: 0x3b7bb8 }, // Sky Blue
        { file: 'buildings/building-j.glb', x: -1.78, z: 2.75, h: 1.12, wall: 0xce6848, trim: 0xefe9da }, // Terracotta
        { file: 'buildings/building-m.glb', x: -5.58, z: 0.85, h: 1.04, wall: 0xefe9da, trim: 0x2a996a }, // Ivory
      ];
      ghLangSlots.forEach((slot, idx) => {
        if (!map[slot.file]) return;
        const meta = {
          zone: 'github',
          title: `Language Pavilion 0${idx + 1}`,
          value: 'Live sync pending',
        };
        const grp = this._normalizeAndPlace(map[slot.file], {
          x: slot.x,
          y: 0.028,
          z: slot.z,
          rotY: idx === 1 ? Math.PI * 0.5 : 0,
          targetHeight: slot.h,
          facadePalette: { wallHex: slot.wall },
          trimAccentHex: slot.trim,
          interactiveMeta: meta,
          riseOnEnter: true,
        });
        this.langBuildingEntries.push({ group: grp, meta, idx });
      });

      // 3. LEETCODE DISTRICT — Terracotta, Sky Blue, Pastel Orange, Mustard & Preserved Cutaway Hero
      if (map['buildings/building-skyscraper-c.glb']) {
        this._normalizeAndPlace(map['buildings/building-skyscraper-c.glb'], {
          x: 4.78,
          y: 0.028,
          z: -1.58,
          rotY: Math.PI,
          targetHeight: 2.95,
          facadePalette: { wallHex: 0xcf6848 }, // Terracotta Skyscraper
          trimAccentHex: 0xefe9da,
          interactiveMeta: {
            zone: 'leetcode',
            title: 'Total Solved Monument',
            value: () =>
              typeof this.data.leetcode.totalSolved === 'number'
                ? `${this.data.leetcode.totalSolved} Solved · Rank #${(this.data.leetcode.globalRanking || 0).toLocaleString()}`
                : 'Temporarily unavailable',
          },
          riseOnEnter: true,
        });
      }

      if (map['buildings/apartment-building-cutaway.glb']) {
        this._normalizeAndPlace(map['buildings/apartment-building-cutaway.glb'], {
          x: 5.52,
          y: 0.028,
          z: 1.55,
          rotY: -Math.PI * 0.35,
          targetHeight: 1.95,
          facadePalette: { preserveEmbedded: true },
          interactiveMeta: {
            zone: 'leetcode',
            title: 'Algorithmic Archive Building',
            value: () => {
              const l = this.data.leetcode;
              return typeof l.submissions === 'number'
                ? `${l.submissions} Submissions · ${l.activeDays ?? '—'} Active Days`
                : 'Temporarily unavailable';
            },
          },
          riseOnEnter: true,
        });
      }

      if (map['buildings/building-skyscraper-e.glb']) {
        this._normalizeAndPlace(map['buildings/building-skyscraper-e.glb'], {
          x: 1.72,
          y: 0.028,
          z: -1.62,
          rotY: 0,
          targetHeight: 2.15,
          facadePalette: { wallHex: 0x62aee6 }, // Sky Blue Tower
          trimAccentHex: 0x22a06b,
          interactiveMeta: {
            zone: 'leetcode',
            title: 'Submissions & Streak Spire',
            value: () =>
              typeof this.data.leetcode.bestStreak === 'number'
                ? `${this.data.leetcode.bestStreak}d Best Streak · ${this.data.leetcode.activeDays ?? '—'} Active Days`
                : 'Temporarily unavailable',
          },
          riseOnEnter: true,
        });
      }

      if (map['buildings/building-h.glb']) {
        this._normalizeAndPlace(map['buildings/building-h.glb'], {
          x: 1.82,
          y: 0.028,
          z: 1.85,
          rotY: -Math.PI * 0.5,
          targetHeight: 1.4,
          facadePalette: { wallHex: 0xee9558 }, // Pastel Orange Pavilion
          trimAccentHex: 0xdfa826,
          interactiveMeta: {
            zone: 'leetcode',
            title: 'Primary Language Pavilion',
            value: () =>
              this.data.leetcode.mainLanguage
                ? `Primary: ${this.data.leetcode.mainLanguage}`
                : 'Temporarily unavailable',
          },
          riseOnEnter: true,
        });
      }

      // 4. Landscaped Greenery: Botanical Greens & Autumn Foliages (tint foliage only; keep natural birch/oak bark)
      const trees = [
        { path: 'landscape/birch-tree-1.glb', x: -6.15, z: 2.35, h: 1.04, tint: 0x4b9454 },
        { path: 'landscape/maple-tree-1.glb', x: -2.42, z: 2.95, h: 1.0, tint: 0xe36b34 },
        { path: 'landscape/birch-tree-3.glb', x: -6.12, z: -0.42, h: 0.96, tint: 0x3b8449 },
        { path: 'landscape/maple-tree-4.glb', x: -1.18, z: -2.62, h: 0.92, tint: 0xd9613a },
        { path: 'landscape/birch-tree-1.glb', x: 1.25, z: 2.85, h: 1.02, tint: 0x54a05b },
        { path: 'landscape/maple-tree-1.glb', x: 6.08, z: 2.82, h: 1.06, tint: 0xe2a428 },
        { path: 'landscape/birch-tree-3.glb', x: 6.12, z: -2.25, h: 0.96, tint: 0x3f884f },
        { path: 'landscape/maple-tree-4.glb', x: 1.18, z: -2.75, h: 0.92, tint: 0xdc723c },
      ];
      trees.forEach((t, idx) => {
        if (map[t.path]) {
          const treeGrp = this._normalizeAndPlace(map[t.path], {
            x: t.x,
            y: 0.028,
            z: t.z,
            rotY: (t.x + t.z) * 0.7,
            targetHeight: t.h,
            tintHex: t.tint,
            tintStrength: 0.65,
            foliageOnly: true,
            riseOnEnter: true,
          });
          this.swayingTrees.push({ group: treeGrp, phase: idx * 0.9 });
        }
      });

      const parkProps = [
        ['landscape/park-bench.glb', -3.4, 3.3, 0.18, Math.PI, null, false],
        ['landscape/park-bench.glb', -4.75, 3.3, 0.18, Math.PI, null, false],
        ['landscape/park-bench.glb', 3.15, 2.75, 0.18, Math.PI, null, false],
        ['landscape/park-bush.glb', -5.95, 1.45, 0.25, 0.4, 0x4c9354, true],
        ['landscape/park-bush-flowers.glb', -2.35, 1.35, 0.26, 1.1, null, true],
        ['landscape/shrub-realistic.glb', 3.45, 2.15, 0.35, 0.6, 0x4c9354, true],
        ['landscape/fern-realistic.glb', 4.6, 2.85, 0.26, 0.2, 0x3f864c, true],
        ['landscape/fern-realistic.glb', -3.05, 1.05, 0.23, 1.5, 0x3f864c, true],
        ['buildings/detail-parasol-a.glb', 2.85, 2.2, 0.32, 0.3, null, false],
      ];
      parkProps.forEach(([path, px, pz, ph, rot, tint, foliageOnly]) => {
        if (map[path]) {
          this._normalizeAndPlace(map[path], {
            x: px,
            y: 0.032,
            z: pz,
            rotY: rot,
            targetHeight: ph,
            tintHex: tint,
            tintStrength: 0.52,
            foliageOnly,
          });
        }
      });

      // 5. Moving Miniature Vehicles Across the Bridge & Asphalt Boulevards (7 Cars)
      const bridgeLoop = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-4.6, 0.036, 0.22),
          new THREE.Vector3(-1.4, 0.036, 0.22),
          new THREE.Vector3(0.0, 0.09, 0.22),
          new THREE.Vector3(1.4, 0.036, 0.22),
          new THREE.Vector3(4.6, 0.036, 0.22),
          new THREE.Vector3(5.6, 0.036, -0.45),
          new THREE.Vector3(4.2, 0.036, -1.4),
          new THREE.Vector3(2.9, 0.036, -2.55),
          new THREE.Vector3(2.7, 0.036, -0.14),
          new THREE.Vector3(0.0, 0.09, -0.14),
          new THREE.Vector3(-2.7, 0.036, -0.14),
          new THREE.Vector3(-4.5, 0.036, -0.14),
        ],
        true
      );

      const westLoop = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-2.9, 0.036, -2.5),
          new THREE.Vector3(-2.9, 0.036, 1.35),
          new THREE.Vector3(-3.08, 0.036, -0.1),
        ],
        true
      );

      const vehicleSpecs = [
        { file: 'vehicles/sedan.glb', curve: bridgeLoop, t: 0.04, speed: 0.038, paint: null },
        { file: 'vehicles/taxi.glb', curve: bridgeLoop, t: 0.28, speed: 0.038, paint: null },
        { file: 'vehicles/suv-luxury.glb', curve: bridgeLoop, t: 0.52, speed: 0.038, paint: 0x3b6e5c },
        { file: 'vehicles/hatchback-sports.glb', curve: bridgeLoop, t: 0.78, speed: 0.038, paint: 0xee9558 },
        { file: 'vehicles/sedan-sports.glb', curve: westLoop, t: 0.12, speed: 0.056, paint: 0x2b8a60 },
        { file: 'vehicles/van.glb', curve: westLoop, t: 0.48, speed: 0.056, paint: null },
        { file: 'vehicles/suv.glb', curve: westLoop, t: 0.8, speed: 0.056, paint: 0x6289b8 },
      ];

      vehicleSpecs.forEach((v) => {
        if (!map[v.file]) return;
        const mesh = this._normalizeAndPlace(map[v.file], {
          x: 0,
          y: 0.036,
          z: 0,
          targetWidth: 0.42,
          vehicleBodyTintHex: v.paint,
        });
        this.vehicles.push({ ...v, mesh });
      });

      this._assetsBuilt = true;
      if (this._hasHydratedOnce) {
        this._applyRealDataToArchitecture();
      }
      if (this.isActive) {
        this._playEntranceReveal();
      }
    })();

    return this._assetsPromise;
  }

  _applyRealDataToArchitecture() {
    const gh = this.data.github;
    const lc = this.data.leetcode;

    // 1. Update green Contribution Plaza heatmap tiles
    const latestYear = gh.heatmapsByYear
      ? Object.keys(gh.heatmapsByYear).sort((a, b) => b.localeCompare(a))[0]
      : null;
    const yearCells = latestYear ? gh.heatmapsByYear[latestYear] : null;
    const recent98 = yearCells ? yearCells.slice(-98) : null;

    this.parkHeatmapCells.forEach((cellObj, idx) => {
      const c = recent98 ? recent98[idx] : null;
      const lvl = c ? c.level : 0;
      const h = c ? 0.055 + lvl * 0.068 : 0.045;
      cellObj.mat.color.setHex(PARK_CONTRIB_HEX[lvl] || PARK_CONTRIB_HEX[0]);
      cellObj.targetH = h;
      cellObj.meta.title = c ? `Contribution Plaza · ${c.date}` : 'Contribution Plaza';
      cellObj.meta.value = c
        ? `${c.count} ${c.count === 1 ? 'contribution' : 'contributions'}`
        : 'Temporarily unavailable';

      if (this.isActive && !this.reducedMotion) {
        gsap.to(cellObj.mesh.scale, { y: h, duration: 0.65, ease: 'power2.out' });
      } else {
        cellObj.mesh.scale.y = h;
      }
    });

    // 2. Scale GitHub Contribution Landmark Tower modestly by real activity (0.85 .. 1.18)
    if (this.ghContribTower && typeof gh.totalContributions === 'number') {
      const ratio = 0.88 + Math.min(0.32, (gh.totalContributions / 600) * 0.32);
      if (this.isActive && !this.reducedMotion) {
        gsap.to(this.ghContribTower.scale, { y: ratio, duration: 0.8, ease: 'power2.out' });
      } else {
        this.ghContribTower.scale.y = ratio;
      }
    }

    // 3. Update GitHub Language Pavilions tooltips
    const langs = Array.isArray(gh.languages) ? gh.languages : [];
    this.langBuildingEntries.forEach((entry, i) => {
      const lang = langs[i];
      if (lang) {
        entry.meta.title = `${lang.name} Quarter`;
        entry.meta.value = `${lang.pct}% across ${lang.count} public repositories`;
      } else {
        entry.meta.value = 'Temporarily unavailable';
      }
    });

    // 4. Scale Segmented LeetCode Tower tiers cleanly by solved counts (Easy / Medium / Hard)
    const { easy, medium, hard, cap } = this.lcSegmentedTiers;
    if (easy && medium && hard && cap) {
      const eH = typeof lc.easy?.solved === 'number' ? Math.max(0.32, Math.min(1.05, 0.3 + lc.easy.solved * 0.012)) : 0.45;
      const mH = typeof lc.medium?.solved === 'number' ? Math.max(0.28, Math.min(0.95, 0.25 + lc.medium.solved * 0.015)) : 0.42;
      const hH = typeof lc.hard?.solved === 'number' ? Math.max(0.22, Math.min(0.85, 0.22 + lc.hard.solved * 0.035)) : 0.28;

      const yMed = 0.37 + eH + 0.04;
      const yHard = yMed + mH + 0.04;
      const yCap = yHard + hH + 0.22;

      if (this.isActive && !this.reducedMotion) {
        gsap.to(easy.scale, { y: eH, duration: 0.75, ease: 'power2.out' });
        gsap.to(medium.position, { y: yMed, duration: 0.75, ease: 'power2.out' });
        gsap.to(medium.scale, { y: mH, duration: 0.75, ease: 'power2.out' });
        gsap.to(hard.position, { y: yHard, duration: 0.75, ease: 'power2.out' });
        gsap.to(hard.scale, { y: hH, duration: 0.75, ease: 'power2.out' });
        gsap.to(cap.position, { y: yCap, duration: 0.75, ease: 'power2.out' });
      } else {
        easy.scale.y = eH;
        medium.position.y = yMed;
        medium.scale.y = mH;
        hard.position.y = yHard;
        hard.scale.y = hH;
        cap.position.y = yCap;
      }
    }
  }

  _playEntranceReveal() {
    if (this.reducedMotion) return;
    this.risingGroups.forEach(({ group }, i) => {
      gsap.fromTo(
        group.scale,
        { y: 0.06 },
        {
          y: 1,
          duration: 0.75,
          delay: 0.08 + Math.min(i * 0.024, 0.52),
          ease: 'back.out(1.18)',
        }
      );
    });
  }

  show({ immediate = false, fromPopUpBook = false } = {}) {
    if (!this.section) return;
    this.preload();
    this.isActive = true;
    this._enteredAt = performance.now();
    this.section.classList.remove('is-hidden');
    if (fromPopUpBook) {
      this.section.classList.add('is-entering-from-book');
      this._camTween?.kill();
      Object.assign(this._camState, {
        x: 0.3,
        y: 11.4,
        z: 18.6,
        lookX: 0,
        lookY: 0.45,
        lookZ: 0.25,
      });
      this._dragOrbit.targetYaw = 0;
      this._dragOrbit.curYaw = 0;
      const overviewPreset = this._getResponsiveCameraPreset('overview');
      if (!this.reducedMotion) {
        this._camTween = gsap.to(this._camState, {
          ...overviewPreset,
          duration: 1.08,
          ease: 'power2.out',
        });
      } else {
        Object.assign(this._camState, overviewPreset);
      }
    } else {
      Object.assign(this._camState, this._getResponsiveCameraPreset('overview'));
      this.section.classList.remove('is-entering-from-book');
      this.scrollLock?.unlock();
    }

    if (this._hasHydratedOnce && !fromPopUpBook) {
      this._syncHudData({ animateCounters: !immediate && !this.reducedMotion });
      this._applyRealDataToArchitecture();
    } else if (this._hasHydratedOnce && fromPopUpBook) {
      this._applyRealDataToArchitecture();
    }
    this._startRenderLoop();

    if (!fromPopUpBook && !immediate && !this.reducedMotion) {
      gsap.fromTo(this.section, { opacity: 0 }, { opacity: 1, duration: 0.55, ease: 'power2.out' });
      if (this._assetsBuilt) this._playEntranceReveal();
    } else {
      gsap.set(this.section, { opacity: 1 });
    }
  }

  revealFromPopUpBookHud() {
    if (!this.section) return;
    this.section.classList.remove('is-entering-from-book');
    this._enteredAt = performance.now();
    if (this._hasHydratedOnce) {
      this._syncHudData({ animateCounters: !this.reducedMotion });
    }
  }

  _getResponsiveCameraPreset(zone = 'overview') {
    const base = CAMERA_PRESETS[zone] || CAMERA_PRESETS.overview;
    const vw = typeof window !== 'undefined' ? Math.max(1, window.innerWidth) : 1440;
    const vh = typeof window !== 'undefined' ? Math.max(1, window.innerHeight) : 900;
    const aspect = vw / vh;
    if (aspect >= 1.15) {
      return { ...base };
    }
    const pullFactor = Math.min(2.12, Math.max(1.0, 1.24 / Math.max(0.42, aspect)));
    return {
      ...base,
      y: Number((base.y * (1 + (pullFactor - 1) * 0.58)).toFixed(2)),
      z: Number((base.z * pullFactor).toFixed(2)),
      lookY: zone === 'overview' ? 0.25 : base.lookY,
    };
  }

  focusForElevator() {
    this._camTween?.kill();
    if (!this.reducedMotion) {
      this._camTween = gsap.to(this._camState, {
        x: 0.0,
        y: 3.1,
        z: 4.8,
        lookX: 0,
        lookY: 1.0,
        lookZ: -1.4,
        duration: 0.95,
        ease: 'power2.inOut',
      });
    }
  }

  hideForNextFloor() {
    this.isActive = false;
    this._camTween?.kill();
    this._stopRenderLoop();
    this._clearHoverHighlight();
    this._hideTooltip();
    this.closeDrawer();
    this.closeExpandedStats();
    this.section?.classList.add('is-hidden');
  }

  restoreFromNextFloor() {
    if (!this.section) return;
    Object.assign(this._camState, this._getResponsiveCameraPreset('overview'));
    this._dragOrbit.targetYaw = 0;
    this._dragOrbit.curYaw = 0;
    this.isActive = true;
    this._enteredAt = performance.now();
    this.section.classList.remove('is-hidden', 'is-entering-from-book');
    gsap.set(this.section, { opacity: 1 });
    this._startRenderLoop();
    this.scrollLock?.unlock();
  }

  hide() {
    this.isActive = false;
    this._camTween?.kill();
    this._stopRenderLoop();
    this._clearHoverHighlight();
    this._hideTooltip();
    this.closeDrawer();
    this.closeExpandedStats();
    this.section?.classList.remove('is-entering-from-book');
    this.section?.classList.add('is-hidden');
    if (this.section) gsap.set(this.section, { clearProps: 'opacity' });
    Object.assign(this._camState, this._getResponsiveCameraPreset('overview'));
  }

  _animateOrSetValue(id, value, { animate = false, prefix = '', suffix = '', unavailable = 'Temporarily unavailable' } = {}) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('is-skeleton', 'is-unavailable');

    if (typeof value === 'number') {
      if (animate && !this.reducedMotion) {
        const counter = { v: 0 };
        gsap.to(counter, {
          v: value,
          duration: 0.9,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(counter.v).toLocaleString()}${suffix}`;
          },
        });
      } else {
        el.textContent = `${prefix}${value.toLocaleString()}${suffix}`;
      }
    } else if (typeof value === 'string' && value.length > 0) {
      el.textContent = value;
    } else {
      el.classList.add('is-unavailable');
      el.textContent = unavailable;
    }
  }

  _syncHudData({ animateCounters = false } = {}) {
    const gh = this.data.github;
    const lc = this.data.leetcode;

    if (this.heroProfileNameEl && gh.profileName) {
      this.heroProfileNameEl.textContent = gh.profileName.toUpperCase();
    }

    if (this.liveBadgeEl) {
      const anyLive =
        gh.sources.contributions === 'live' ||
        gh.sources.restProfile === 'live' ||
        lc.source === 'live' ||
        lc.source === 'graphql';
      this.liveBadgeEl.textContent = anyLive ? 'LIVE TELEMETRY' : 'CACHED TELEMETRY';
    }

    if (this.syncedStampEl) {
      const ts = this.data.syncedAt ? new Date(this.data.syncedAt) : new Date();
      const hhmm = Number.isNaN(ts.getTime())
        ? ''
        : ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      this.syncedStampEl.textContent = hhmm ? `Last synced ${hhmm}` : '';
    }

    // Wayfinding pins
    if (this.pinGhStatEl) {
      this.pinGhStatEl.classList.remove('is-skeleton');
      if (typeof gh.totalContributions === 'number' && typeof gh.repositories === 'number') {
        this.pinGhStatEl.textContent = `${gh.repositories} Repos · ${gh.totalContributions} Contribs`;
      } else if (typeof gh.totalContributions === 'number') {
        this.pinGhStatEl.textContent = `${gh.totalContributions} Contributions`;
      } else {
        this.pinGhStatEl.textContent = 'Temporarily unavailable';
      }
    }

    if (this.pinLcStatEl) {
      this.pinLcStatEl.classList.remove('is-skeleton');
      this.pinLcStatEl.textContent =
        typeof lc.totalSolved === 'number'
          ? `${lc.totalSolved} Solved · Rank #${(lc.globalRanking || 0).toLocaleString()}`
          : 'Temporarily unavailable';
    }

    // Bottom Dock Chips
    if (this.dockGhChipEl) {
      this.dockGhChipEl.classList.remove('is-skeleton');
      this.dockGhChipEl.textContent =
        typeof gh.totalContributions === 'number'
          ? `${gh.totalContributions}`
          : typeof gh.repositories === 'number'
            ? `${gh.repositories}`
            : '—';
    }
    if (this.dockLcChipEl) {
      this.dockLcChipEl.classList.remove('is-skeleton');
      this.dockLcChipEl.textContent = typeof lc.totalSolved === 'number' ? `${lc.totalSolved}` : '—';
    }

    // Compact GitHub Corner Card
    this._animateOrSetValue('cc-card-gh-contribs', gh.totalContributions, { animate: animateCounters });
    this._animateOrSetValue('cc-card-gh-repos', gh.repositories, { animate: animateCounters });
    this._animateOrSetValue('cc-card-gh-followers', gh.followers, { animate: animateCounters });
    this._animateOrSetValue('cc-card-gh-streak', gh.bestStreak, {
      animate: animateCounters,
      suffix: 'd best',
    });

    const cardLangStrip = document.getElementById('cc-card-gh-langs');
    if (cardLangStrip) {
      cardLangStrip.classList.remove('is-skeleton');
      if (Array.isArray(gh.languages) && gh.languages.length > 0) {
        cardLangStrip.innerHTML = gh.languages
          .map((l) => `<span class="cc-lang-seg" style="width:${l.pct}%;background:${l.color}" title="${l.name} ${l.pct}%"></span>`)
          .join('');
      } else {
        cardLangStrip.innerHTML = `<span class="cc-lang-seg" style="width:100%;background:rgba(28,27,25,0.12)"></span>`;
      }
    }

    // Compact LeetCode Corner Card
    this._animateOrSetValue('cc-card-lc-solved', lc.totalSolved, { animate: animateCounters });
    this._animateOrSetValue('cc-card-lc-rank', lc.globalRanking, { animate: false, prefix: '#' });
    this._animateOrSetValue('cc-card-lc-days', lc.activeDays, { animate: animateCounters, suffix: 'd' });
    this._animateOrSetValue('cc-card-lc-lang', lc.mainLanguage);

    const setSimple = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = typeof v === 'number' ? String(v) : '—';
    };
    setSimple('cc-card-lc-e', lc.easy?.solved);
    setSimple('cc-card-lc-m', lc.medium?.solved);
    setSimple('cc-card-lc-h', lc.hard?.solved);

    if (this.dataSourceNoteEl) {
      const ts = this.data.syncedAt ? new Date(this.data.syncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
      this.dataSourceNoteEl.textContent = ts
        ? `PUBLIC DATA · @${CODING_CITY_PROFILE.username} · SYNCED ${ts}`
        : `PUBLIC DATA · @${CODING_CITY_PROFILE.username}`;
    }
  }

  focusDistrict(zone, { openDrawer = false } = {}) {
    const preset = this._getResponsiveCameraPreset(zone);
    this.activeDistrict = zone;

    this.section?.querySelectorAll('.cc-dock-tab[data-cc-focus]').forEach((tab) => {
      const isMatch = tab.dataset.ccFocus === zone;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });
    this.pinGhEl?.classList.toggle('is-active', zone === 'github');
    this.pinLcEl?.classList.toggle('is-active', zone === 'leetcode');
    this.compactGhCard?.classList.toggle('is-active', zone === 'github');
    this.compactLcCard?.classList.toggle('is-active', zone === 'leetcode');

    this._camTween?.kill();
    this._camTween = gsap.to(this._camState, {
      ...preset,
      duration: this.reducedMotion ? 0 : 1.0,
      ease: 'power3.inOut',
    });

    if (openDrawer && (zone === 'github' || zone === 'leetcode')) {
      this.openDrawer(zone);
    }
  }

  openDrawer(zone) {
    if (!this.drawerEl || !this.drawerBackdrop) return;
    this._drawerOpen = zone;
    if (this.activeDistrict !== zone) {
      this.focusDistrict(zone, { openDrawer: false });
    }

    const meta = CITY_DISTRICTS_META[zone] || CITY_DISTRICTS_META.github;
    if (this.drawerEyebrowEl) this.drawerEyebrowEl.textContent = `${meta.badge} · @${CODING_CITY_PROFILE.username}`;
    if (this.drawerTitleEl) this.drawerTitleEl.textContent = zone === 'github' ? 'GitHub District' : 'LeetCode District';
    if (this.drawerProfileLinkEl) {
      this.drawerProfileLinkEl.href =
        zone === 'github' ? CODING_CITY_PROFILE.githubUrl : CODING_CITY_PROFILE.leetcodeUrl;
      this.drawerProfileLinkEl.textContent = zone === 'github' ? 'View GitHub ↗' : 'View LeetCode ↗';
    }

    this._renderDrawerContent(zone);

    this.drawerBackdrop.classList.remove('is-hidden');
    this.drawerEl.classList.remove('is-hidden');
    if (!this.reducedMotion) {
      gsap.fromTo(this.drawerBackdrop, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      const isMobileSheet = window.innerWidth <= 767;
      gsap.fromTo(
        this.drawerEl,
        isMobileSheet ? { y: 48, x: 0, opacity: 0 } : { x: 36, y: 0, opacity: 0 },
        { x: 0, y: 0, opacity: 1, duration: 0.34, ease: 'power3.out', clearProps: 'transform' }
      );
    }
  }

  closeDrawer() {
    if (!this._drawerOpen) return;
    this._drawerOpen = null;
    this.drawerBackdrop?.classList.add('is-hidden');
    this.drawerEl?.classList.add('is-hidden');
  }

  openExpandedStats() {
    if (!this.expandModalEl) return;
    this._expandOpen = true;
    this._renderExpandedContent();
    this.expandModalEl.classList.remove('is-hidden');
    if (!this.reducedMotion) {
      gsap.fromTo(this.expandModalEl, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'power2.out' });
    }
  }

  closeExpandedStats() {
    if (!this._expandOpen) return;
    this._expandOpen = false;
    this.expandModalEl?.classList.add('is-hidden');
  }

  _fmtStat(val, suffix = '', unavailable = 'Temporarily unavailable') {
    return typeof val === 'number' ? `${val.toLocaleString()}${suffix}` : unavailable;
  }

  _tileHTML(label, val, suffix = '') {
    const isNum = typeof val === 'number' || (typeof val === 'string' && val.length > 0 && val !== 'Temporarily unavailable');
    const txt = typeof val === 'number' ? `${val.toLocaleString()}${suffix}` : val || 'Temporarily unavailable';
    return `<div class="cc-stat-tile"><span>${label}</span><strong class="${isNum ? '' : 'is-unavailable'}">${txt}</strong></div>`;
  }

  _buildGitHubDetailHTML() {
    const gh = this.data.github;
    const years = gh.heatmapsByYear
      ? Object.keys(gh.heatmapsByYear).sort((a, b) => b.localeCompare(a))
      : [];
    const activeYear =
      this.selectedYear && gh.heatmapsByYear?.[this.selectedYear] ? this.selectedYear : years[0] || null;
    const yearCells = activeYear ? gh.heatmapsByYear[activeYear] : null;

    const tiles = [
      this._tileHTML('CONTRIBUTIONS', gh.totalContributions),
      this._tileHTML('PUBLIC REPOS', gh.repositories),
      this._tileHTML('FOLLOWERS', gh.followers),
      this._tileHTML('FOLLOWING', gh.following),
      ...(typeof gh.currentStreak === 'number' ? [this._tileHTML('CURRENT STREAK', gh.currentStreak, 'd')] : []),
      ...(typeof gh.bestStreak === 'number' ? [this._tileHTML('BEST STREAK', gh.bestStreak, 'd')] : []),
      ...(typeof gh.starsEarned === 'number' ? [this._tileHTML('STARS EARNED', gh.starsEarned)] : []),
      this._tileHTML('30D ACTIVITY', gh.recentCommits30d),
    ];

    const ghCols = yearCells ? Math.max(1, Math.ceil(yearCells.length / 7)) : 52;
    const heatmapSection = yearCells
      ? `
        <div class="cc-heatmap-scroll">
          <div class="cc-heatmap-grid" style="--hm-cols:${ghCols};">
            ${yearCells
              .map(
                (c) =>
                  `<span class="cc-hm-cell" data-level="${c.level}" data-cc-hm="${c.date}: ${c.count} contributions"></span>`
              )
              .join('')}
          </div>
        </div>
        <div class="cc-hm-caption" data-cc-hm-caption>Hover any cell to inspect daily contributions</div>
      `
      : `
        <img
          class="cc-ghchart-fallback"
          src="${CODING_CITY_PROFILE.ghChartSvgUrl}"
          alt="GitHub contribution chart for ${CODING_CITY_PROFILE.username}"
          loading="lazy"
          onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'cc-fallback-note',textContent:'Temporarily unavailable'}))"
        />
      `;

    const commitsSection =
      Array.isArray(gh.recentCommits) && gh.recentCommits.length > 0
        ? `
          <div class="cc-commits-list">
            ${gh.recentCommits
              .map(
                (c) => `
                <div class="cc-commit-item">
                  <div class="cc-commit-meta">
                    <span>${c.repo} · ${c.branch}</span>
                    <span>${c.time}</span>
                  </div>
                  <div class="cc-commit-msg">${c.msg}</div>
                </div>`
              )
              .join('')}
          </div>
        `
        : `<p class="cc-fallback-note">Recent public activity temporarily unavailable.</p>`;

    const langsSection =
      Array.isArray(gh.languages) && gh.languages.length > 0
        ? `
          <div class="cc-lang-bar">
            ${gh.languages
              .map((l) => `<span class="cc-lang-seg" style="width:${l.pct}%;background:${l.color}"></span>`)
              .join('')}
          </div>
          <div class="cc-lang-legend">
            ${gh.languages
              .map(
                (l) => `
                <span class="cc-lang-pill">
                  <span class="cc-lang-dot" style="background:${l.color}"></span>
                  <span>${l.name} ${l.pct}%</span>
                </span>`
              )
              .join('')}
          </div>
        `
        : `<p class="cc-fallback-note">Language distribution temporarily unavailable.</p>`;

    return `
      <div class="cc-stat-grid">${tiles.join('')}</div>

      <div class="cc-subblock">
        <div class="cc-subblock-head">
          <span class="cc-subblock-title">CONTRIBUTION HEATMAP ${activeYear ? `(${activeYear})` : ''}</span>
          ${
            years.length > 0
              ? `<div class="cc-year-tabs">${years
                  .map(
                    (y) =>
                      `<button type="button" class="cc-year-tab ${y === activeYear ? 'is-active' : ''}" data-cc-year="${y}">${y}</button>`
                  )
                  .join('')}</div>`
              : ''
          }
        </div>
        ${heatmapSection}
      </div>

      <div class="cc-subblock">
        <div class="cc-subblock-head"><span class="cc-subblock-title">RECENT PUBLIC ACTIVITY</span></div>
        ${commitsSection}
      </div>

      <div class="cc-subblock">
        <div class="cc-subblock-head"><span class="cc-subblock-title">MOST USED LANGUAGES</span></div>
        ${langsSection}
      </div>
    `;
  }

  _buildLeetCodeDetailHTML() {
    const lc = this.data.leetcode;
    const pct =
      typeof lc.totalSolved === 'number' && typeof lc.totalAvailable === 'number' && lc.totalAvailable > 0
        ? Math.min(1, Math.max(0.04, (lc.totalSolved / lc.totalAvailable) * 6))
        : 0;
    const dashOffset = (RING_CIRCUMFERENCE * (1 - pct)).toFixed(2);
    const barPct = (item, boost) => {
      if (typeof item?.solved !== 'number' || typeof item?.total !== 'number' || item.total <= 0) return '0%';
      if (item.solved === 0) return '0%';
      return `${Math.min(100, Math.max(5, (item.solved / item.total) * 100 * boost)).toFixed(1)}%`;
    };

    const lcTiles = [
      this._tileHTML('TOTAL SUBMISSIONS', lc.submissions),
      this._tileHTML('ACTIVE DAYS', lc.activeDays),
      ...(typeof lc.bestStreak === 'number' ? [this._tileHTML('BEST STREAK', lc.bestStreak, 'd')] : []),
      this._tileHTML('MAIN LANGUAGE', lc.mainLanguage),
    ];

    const langsBlock =
      Array.isArray(lc.languages) && lc.languages.length > 0
        ? `<div class="cc-lang-legend">${lc.languages
            .map(
              (l) => `
              <span class="cc-lang-pill">
                <span class="cc-lang-dot" style="background:${l.color}"></span>
                <span>${l.name} · ${l.solved} solved</span>
              </span>`
            )
            .join('')}</div>`
        : `<p class="cc-fallback-note">Language breakdown temporarily unavailable.</p>`;

    const lcCols = Array.isArray(lc.heatmap) && lc.heatmap.length > 0 ? Math.max(1, Math.ceil(lc.heatmap.length / 7)) : 52;
    const heatmapBlock =
      Array.isArray(lc.heatmap) && lc.heatmap.length > 0
        ? `
          <div class="cc-heatmap-scroll">
            <div class="cc-heatmap-grid" style="--hm-cols:${lcCols};">
              ${lc.heatmap
                .map(
                  (c) =>
                    `<span class="cc-hm-cell is-lc" data-level="${c.level}" data-cc-hm="${c.date}: ${c.count} submissions"></span>`
                )
                .join('')}
            </div>
          </div>
          <div class="cc-hm-caption" data-cc-hm-caption>${
            lc.calendarRange
              ? `${lc.calendarRange} · ${typeof lc.calendarSubmissions === 'number' ? `${lc.calendarSubmissions} submissions in window` : ''}`
              : 'Hover any cell to inspect submission count'
          }</div>
        `
        : `<p class="cc-fallback-note">Submission activity heatmap temporarily unavailable.</p>`;

    return `
      <div class="cc-subblock">
        <div class="cc-lc-core-row">
          <div class="cc-ring-wrap">
            <svg class="cc-ring-svg" viewBox="0 0 100 100" aria-hidden="true">
              <circle class="cc-ring-track" cx="50" cy="50" r="41" />
              <circle class="cc-ring-fill" cx="50" cy="50" r="41" style="stroke-dashoffset:${dashOffset};" />
            </svg>
            <div class="cc-ring-center">
              <strong>${this._fmtStat(lc.totalSolved, '', '—')}</strong>
              <span>SOLVED</span>
            </div>
          </div>

          <div class="cc-lc-bars">
            <div class="cc-diff-row">
              <div class="cc-diff-meta"><span class="cc-diff-name is-easy">Easy</span><span class="cc-diff-num">${this._fmtStat(lc.easy?.solved)}${typeof lc.easy?.total === 'number' ? ` / ${lc.easy.total}` : ''}</span></div>
              <div class="cc-diff-track"><div class="cc-diff-fill is-easy" style="width:${barPct(lc.easy, 5)}"></div></div>
            </div>
            <div class="cc-diff-row">
              <div class="cc-diff-meta"><span class="cc-diff-name is-med">Medium</span><span class="cc-diff-num">${this._fmtStat(lc.medium?.solved)}${typeof lc.medium?.total === 'number' ? ` / ${lc.medium.total}` : ''}</span></div>
              <div class="cc-diff-track"><div class="cc-diff-fill is-med" style="width:${barPct(lc.medium, 6)}"></div></div>
            </div>
            <div class="cc-diff-row">
              <div class="cc-diff-meta"><span class="cc-diff-name is-hard">Hard</span><span class="cc-diff-num">${this._fmtStat(lc.hard?.solved)}${typeof lc.hard?.total === 'number' ? ` / ${lc.hard.total}` : ''}</span></div>
              <div class="cc-diff-track"><div class="cc-diff-fill is-hard" style="width:${barPct(lc.hard, 8)}"></div></div>
            </div>
          </div>
        </div>
      </div>

      <div class="cc-rank-bar">
        <span>GLOBAL RANKING</span>
        <strong>${typeof lc.globalRanking === 'number' ? `#${lc.globalRanking.toLocaleString()}` : 'Temporarily unavailable'}</strong>
      </div>

      <div class="cc-stat-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">${lcTiles.join('')}</div>

      <div class="cc-subblock">
        <div class="cc-subblock-head"><span class="cc-subblock-title">PROGRAMMING LANGUAGES</span></div>
        ${langsBlock}
      </div>

      <div class="cc-subblock">
        <div class="cc-subblock-head"><span class="cc-subblock-title">PROBLEM ACTIVITY HEATMAP</span></div>
        ${heatmapBlock}
      </div>
    `;
  }

  _bindDynamicContainerEvents(container, rerenderFn) {
    if (!container) return;

    container.querySelectorAll('[data-cc-year]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedYear = btn.dataset.ccYear;
        rerenderFn();
      });
    });

    const caption = container.querySelector('[data-cc-hm-caption]');
    container.querySelectorAll('[data-cc-hm]').forEach((cell) => {
      cell.addEventListener('mouseenter', () => {
        if (caption) caption.textContent = cell.dataset.ccHm;
      });
    });
  }

  _renderDrawerContent(zone) {
    if (!this.drawerBodyEl) return;
    this.drawerBodyEl.innerHTML =
      zone === 'github' ? this._buildGitHubDetailHTML() : this._buildLeetCodeDetailHTML();
    this._bindDynamicContainerEvents(this.drawerBodyEl, () => this._renderDrawerContent(zone));
  }

  _renderExpandedContent() {
    if (!this.expandGridEl) return;
    this.expandGridEl.innerHTML = `
      <div class="cc-expand-col">
        <div class="cc-subblock-head">
          <span class="cc-drawer-eyebrow" style="margin:0;color:#147d64;">ZONE 01 · GITHUB DISTRICT</span>
          <a class="cc-outline-btn" href="${CODING_CITY_PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">Profile ↗</a>
        </div>
        ${this._buildGitHubDetailHTML()}
      </div>
      <div class="cc-expand-col">
        <div class="cc-subblock-head">
          <span class="cc-drawer-eyebrow" style="margin:0;color:#d94832;">ZONE 02 · LEETCODE DISTRICT</span>
          <a class="cc-outline-btn" href="${CODING_CITY_PROFILE.leetcodeUrl}" target="_blank" rel="noopener noreferrer">Profile ↗</a>
        </div>
        ${this._buildLeetCodeDetailHTML()}
      </div>
    `;
    this._bindDynamicContainerEvents(this.expandGridEl, () => this._renderExpandedContent());
  }

  _bindEvents() {
    this.brandBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      if (this.isActive) this.onReturnHome?.();
    });

    this.backJournalBtn?.addEventListener('click', () => {
      if (this.isActive) this.onReturnToJournal?.();
    });

    this.nextAchievementBtn?.addEventListener('click', () => {
      if (this.isActive) this.onAdvanceToAchievementFloor?.();
    });

    this.pinGhEl?.addEventListener('click', () => this.focusDistrict('github', { openDrawer: true }));
    this.pinLcEl?.addEventListener('click', () => this.focusDistrict('leetcode', { openDrawer: true }));
    this.compactGhCard?.addEventListener('click', () => this.focusDistrict('github', { openDrawer: true }));
    this.compactLcCard?.addEventListener('click', () => this.focusDistrict('leetcode', { openDrawer: true }));

    this.drawerCloseBtn?.addEventListener('click', () => this.closeDrawer());
    this.drawerBackdrop?.addEventListener('click', () => this.closeDrawer());

    this.expandBtn?.addEventListener('click', () => this.openExpandedStats());
    this.expandCloseBtn?.addEventListener('click', () => this.closeExpandedStats());

    this.section?.querySelectorAll('.cc-dock-tab[data-cc-focus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const zone = btn.dataset.ccFocus;
        if (zone === 'overview') {
          this.closeDrawer();
          this.focusDistrict('overview');
        } else {
          this.focusDistrict(zone, { openDrawer: true });
        }
      });
    });

    this.canvas?.addEventListener('pointerdown', (e) => {
      if (!this.isActive) return;
      this._dragOrbit.active = true;
      this._dragOrbit.moved = false;
      this._dragOrbit.startX = e.clientX;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isActive) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      this._pointerParallax.x = THREE.MathUtils.clamp((e.clientX / vw) * 2 - 1, -1, 1);
      this._pointerParallax.y = THREE.MathUtils.clamp((e.clientY / vh) * 2 - 1, -1, 1);

      if (this._dragOrbit.active) {
        const dx = e.clientX - this._dragOrbit.startX;
        if (Math.abs(dx) > 5) this._dragOrbit.moved = true;
        this._dragOrbit.targetYaw = THREE.MathUtils.clamp(
          this._dragOrbit.targetYaw + (e.movementX || 0) * 0.0026,
          -0.38,
          0.38
        );
      }

      if (this.canvas && this.camera && e.target === this.canvas) {
        const rect = this.canvas.getBoundingClientRect();
        this._pointerNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        this._pointerNdc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
        this._updateHoverRaycast(e.clientX, e.clientY);
      } else {
        this._clearHoverHighlight();
        this._hideTooltip();
      }
    });

    window.addEventListener('pointerup', () => {
      this._dragOrbit.active = false;
    });

    this.canvas?.addEventListener('click', () => {
      if (!this.isActive || this._dragOrbit.moved || !this._hoveredMeta) return;
      if (this._hoveredMeta.zone === 'github') this.focusDistrict('github', { openDrawer: true });
      else if (this._hoveredMeta.zone === 'leetcode') this.focusDistrict('leetcode', { openDrawer: true });
      else if (this._hoveredMeta.zone === 'bridge') this.openExpandedStats();
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isActive) return;
      if (e.key === 'Escape') {
        if (this._expandOpen) this.closeExpandedStats();
        else if (this._drawerOpen) this.closeDrawer();
      }
    });

    this.section?.addEventListener(
      'wheel',
      (e) => {
        if (!this.isActive || this.scrollLock?.isLocked || this._drawerOpen || this._expandOpen) return;
        const now = performance.now();
        if (now - this._enteredAt < 900) return;
        const gap = now - this._lastWheelMs;
        this._lastWheelMs = now;
        if (e.deltaY < -36 && gap > 140) {
          this.onReturnToJournal?.();
        } else if (e.deltaY > 42 && gap > 140) {
          this.onAdvanceToAchievementFloor?.();
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', () => {
      if (!this.renderer || !this.camera) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      if (!this._camTween?.isActive()) {
        Object.assign(this._camState, this._getResponsiveCameraPreset(this.activeDistrict));
      }
    });
  }

  _clearHoverHighlight() {
    if (!this._hoveredGroup) return;
    const prev = this._hoveredGroup;
    if (!this.reducedMotion) {
      gsap.to(prev.position, { y: prev.userData.baseY ?? 0.028, duration: 0.22 });
    }
    prev.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (typeof m.userData?.baseColorHex === 'number' && m.color) {
          m.color.setHex(m.userData.baseColorHex);
        }
        if (m.emissive && typeof m.userData?.baseEmissiveHex === 'number') {
          m.emissive.setHex(m.userData.baseEmissiveHex);
          m.emissiveIntensity = m.userData.baseEmissiveIntensity ?? 0;
        }
      });
    });
    this._hoveredGroup = null;
  }

  _updateHoverRaycast(clientX, clientY) {
    if (!this.camera || this.interactiveMeshes.length === 0) return;
    this._raycaster.setFromCamera(this._pointerNdc, this.camera);
    const hits = this._raycaster.intersectObjects(this.interactiveMeshes, false);

    if (hits.length > 0) {
      const hitMesh = hits[0].object;
      const meta = hitMesh.userData.cityMeta;
      const grp = hitMesh.userData.cityGroup;

      if (grp && grp !== this._hoveredGroup) {
        this._clearHoverHighlight();
        if (grp.userData.baseY === undefined) grp.userData.baseY = grp.position.y;
        this._hoveredGroup = grp;
        if (!this.reducedMotion) {
          gsap.to(grp.position, { y: grp.userData.baseY + 0.045, duration: 0.22, ease: 'power2.out' });
        }
        grp.traverse((child) => {
          if (!child.isMesh || !child.material) return;
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if (m.emissive) {
              m.emissive.setHex(0x282722);
              m.emissiveIntensity = 0.14;
            }
          });
        });
      }

      this._hoveredMeta = meta || null;
      this.canvas.style.cursor = 'pointer';

      if (meta && this.tooltipEl) {
        const zoneLabel =
          meta.zone === 'github'
            ? 'GITHUB DISTRICT'
            : meta.zone === 'leetcode'
              ? 'LEETCODE DISTRICT'
              : 'SHARED EXHIBITION BRIDGE';
        this.tooltipEl.setAttribute('data-zone', meta.zone);
        if (this.tooltipDistrictEl) this.tooltipDistrictEl.textContent = zoneLabel;
        if (this.tooltipTitleEl) this.tooltipTitleEl.textContent = meta.title;
        if (this.tooltipValueEl) {
          this.tooltipValueEl.textContent =
            typeof meta.value === 'function' ? meta.value() : meta.value;
        }
        const safeX = Math.min(window.innerWidth - 260, Math.max(16, clientX));
        const safeY = Math.min(window.innerHeight - 90, Math.max(85, clientY));
        this.tooltipEl.style.left = `${safeX}px`;
        this.tooltipEl.style.top = `${safeY}px`;
        this.tooltipEl.classList.remove('is-hidden');
      }
    } else {
      this._clearHoverHighlight();
      this._hideTooltip();
    }
  }

  _hideTooltip() {
    this._hoveredMeta = null;
    if (this.canvas && !this._dragOrbit.active) this.canvas.style.cursor = 'grab';
    this.tooltipEl?.classList.add('is-hidden');
  }

  _projectDistrictPins() {
    if (!this.camera || !this.cityRoot) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const placePin = (anchorLocal, el) => {
      if (!el) return;
      this._tmpProj.copy(anchorLocal).applyMatrix4(this.cityRoot.matrixWorld).project(this.camera);
      const sx = (this._tmpProj.x * 0.5 + 0.5) * vw;
      const sy = (-this._tmpProj.y * 0.5 + 0.5) * vh;
      const clampedX = Math.max(92, Math.min(vw - 92, sx));
      const clampedY = Math.max(150, Math.min(vh - 140, sy));
      el.style.left = `${clampedX.toFixed(1)}px`;
      el.style.top = `${clampedY.toFixed(1)}px`;
    };

    placePin(this._anchorGh, this.pinGhEl);
    placePin(this._anchorLc, this.pinLcEl);
  }

  _startRenderLoop() {
    if (!this.renderer || this._rafId || this._contextLost) return;
    this._dprCtrl?.resetClock();
    this._lastFrameMs = performance.now();
    const tick = (now) => {
      if (!this.isActive || this._contextLost) {
        this._rafId = null;
        return;
      }
      this._dprCtrl?.sample(now);
      const dt = Math.min(0.05, (now - this._lastFrameMs) / 1000);
      this._lastFrameMs = now;
      this._elapsed += dt;

      this._updateSceneFrame(dt);
      this.renderer?.render(this.scene, this.camera);
      this._projectDistrictPins();
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopRenderLoop() {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _updateSceneFrame(dt) {
    if (!this.camera || !this.cityRoot) return;

    const lerpRate = 1 - Math.exp(-dt * 4.8);
    this._pointerParallax.curX += (this._pointerParallax.x - this._pointerParallax.curX) * lerpRate;
    this._pointerParallax.curY += (this._pointerParallax.y - this._pointerParallax.curY) * lerpRate;
    this._dragOrbit.curYaw += (this._dragOrbit.targetYaw - this._dragOrbit.curYaw) * lerpRate;

    const px = this.reducedMotion ? 0 : this._pointerParallax.curX * 0.34;
    const py = this.reducedMotion ? 0 : this._pointerParallax.curY * 0.2;

    this.cityRoot.rotation.y = this._dragOrbit.curYaw + px * 0.08;
    this.camera.position.set(this._camState.x + px, this._camState.y - py, this._camState.z);
    this.camera.lookAt(this._camState.lookX, this._camState.lookY, this._camState.lookZ);

    // Subtle turquoise water shader reflections + gentle tree breeze sway + animated traffic
    if (!this.reducedMotion) {
      if (this.canalWaterUniforms) {
        this.canalWaterUniforms.uTime.value = this._elapsed;
      }
      for (let i = 0; i < this.swayingTrees.length; i++) {
        const st = this.swayingTrees[i];
        st.group.rotation.z = Math.sin(this._elapsed * 1.15 + st.phase) * 0.018;
      }
      for (let i = 0; i < this.vehicles.length; i++) {
        const v = this.vehicles[i];
        v.t = (v.t + dt * v.speed) % 1;
        const pos = v.curve.getPointAt(v.t);
        const look = v.curve.getPointAt((v.t + 0.01) % 1);
        v.mesh.position.set(pos.x, pos.y, pos.z);
        v.mesh.lookAt(look.x, pos.y, look.z);
      }
    }
  }

  dispose() {
    this._camTween?.kill();
    this._stopRenderLoop();
    this._detachContextLoss?.();
    this._proceduralTextures.forEach((t) => t?.dispose());
    this._buildingAtlasCache.forEach((t) => t?.dispose());
    this._buildingAtlasCache.clear();
    this.renderer?.dispose();
  }
}
