import * as THREE from 'three';
import gsap from 'gsap';
import { attachContextLossHandlers, createSafeWebGLRenderer } from '../core/WebGLRecovery.js';

const BOOK_W = 5.4;
const BOOK_H = 6.2;
const COVER_T = 0.08;
const STACK_T = 0.28;
const CORNER_R = 0.22;

function createPageSpreadTexture({ side = 'left' } = {}) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1152;
  const ctx = c.getContext('2d');

  // Warm archival cream stock
  ctx.fillStyle = '#faf6ec';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle paper vignette / spine shadow
  const gutterGrad =
    side === 'left'
      ? ctx.createLinearGradient(c.width - 130, 0, c.width, 0)
      : ctx.createLinearGradient(0, 0, 130, 0);
  gutterGrad.addColorStop(0, side === 'left' ? 'rgba(28,27,25,0)' : 'rgba(28,27,25,0.12)');
  gutterGrad.addColorStop(1, side === 'left' ? 'rgba(28,27,25,0.12)' : 'rgba(28,27,25,0)');
  ctx.fillStyle = gutterGrad;
  ctx.fillRect(side === 'left' ? c.width - 130 : 0, 0, 130, c.height);

  // Crisp editorial border hairline & architectural registration ticks
  ctx.strokeStyle = 'rgba(28, 27, 25, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, c.width - 96, c.height - 96);

  ctx.strokeStyle = side === 'left' ? 'rgba(15, 157, 104, 0.36)' : 'rgba(217, 72, 50, 0.36)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 92);
  ctx.lineTo(c.width - 64, 92);
  ctx.stroke();

  ctx.fillStyle = '#6b6357';
  ctx.font = '600 18px "Space Mono", monospace';
  const topLabel = side === 'left' ? '05A · GITHUB DISTRICT FOLIO' : '05B · LEETCODE DISTRICT FOLIO';
  ctx.fillText(topLabel, 68, 78);

  ctx.fillStyle = 'rgba(28, 27, 25, 0.42)';
  ctx.font = '500 15px "Space Mono", monospace';
  const footLabel = side === 'left' ? 'ARCHITECTURAL POP-UP EDITION · WEST BANK' : 'EAST BANK · @AKASHYADAV1284';
  ctx.fillText(footLabel, 68, c.height - 64);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createRoundedBoardShape(w, h, r) {
  const s = new THREE.Shape();
  s.moveTo(0, -h * 0.5);
  s.lineTo(w - r, -h * 0.5);
  s.quadraticCurveTo(w, -h * 0.5, w, -h * 0.5 + r);
  s.lineTo(w, h * 0.5 - r);
  s.quadraticCurveTo(w, h * 0.5, w - r, h * 0.5);
  s.lineTo(0, h * 0.5);
  s.closePath();
  return s;
}

function createPlanarBoardGeo(shape, w, h, flipU = false) {
  const geo = new THREE.ShapeGeometry(shape, 16);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = THREE.MathUtils.clamp(x / w, 0, 1);
    const v = THREE.MathUtils.clamp((y + h * 0.5) / h, 0, 1);
    uv.setXY(i, flipU ? 1 - u : u, v);
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * Architectural Pop-Up Book transition engine (Projects 04 -> Coding City 05).
 * Takes over seamlessly from the closed Project Journal cover, tilts flat on
 * the studio plane, unfolds an engineered paper Coding City across open cream
 * spreads, and smoothly pushes forward into the interactive CodingCityScene.
 */
export class PopUpBookTransition {
  constructor() {
    this.stageEl = document.getElementById('popup-book-stage');
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;

    this.bookRoot = null;
    this.frontCoverPivot = null;
    this.leftLeafGroup = null;
    this.rightLeafGroup = null;
    this.spineMesh = null;
    this.deskShadow = null;

    this._foldItems = [];
    this._heatmapTiles = [];
    this._textures = [];
    this._geometries = [];
    this._materials = [];

    this._tl = null;
    this._rafId = null;
    this._isPlaying = false;

    this._state = {
      bookX: -BOOK_W * 0.5,
      bookY: 0,
      bookZ: 0,
      rotX: -0.14,
      rotY: 0,
      scale: 1,
      coverAngle: 0,
      leafTilt: 0.08,
      camX: 0,
      camY: 0.1,
      camZ: 15.2,
      lookX: 0,
      lookY: 0,
      lookZ: 0,
      overlayOpacity: 1,
      overlayBlur: 0,
      overlayScale: 1,
      deskShadowOpacity: 0.24,
    };

    this._onResize = this._handleResize.bind(this);
  }

  _trackGeo(g) {
    this._geometries.push(g);
    return g;
  }

  _trackMat(m) {
    this._materials.push(m);
    return m;
  }

  _trackTex(t) {
    this._textures.push(t);
    return t;
  }

  _ensureScene(coverAssets) {
    if (!this.stageEl) return false;
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'pub-canvas';
      this.stageEl.appendChild(this.canvas);
    }

    if (this.renderer) {
      this._syncCoverTextures(coverAssets);
      return true;
    }

    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);

    try {
      this.renderer = createSafeWebGLRenderer(THREE, this.canvas, {
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      this.renderer = null;
      return false;
    }
    this._detachContextLoss = attachContextLossHandlers(this.canvas, {
      onLost: () => this._stopLoop(),
      onRestored: () => {
        if (this._isPlaying) this._startLoop();
      },
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);

    // Warm architectural daylight studio lighting
    const hemi = new THREE.HemisphereLight(0xf2f6fa, 0x9b8a74, 0.94);
    const sun = new THREE.DirectionalLight(0xffe9c8, 1.82);
    sun.position.set(-7.5, 13.5, 8.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 36;
    sun.shadow.camera.left = -9;
    sun.shadow.camera.right = 9;
    sun.shadow.camera.top = 9;
    sun.shadow.camera.bottom = -9;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;

    const rim = new THREE.DirectionalLight(0xd2e4f8, 0.44);
    rim.position.set(8.0, 5.5, -6.5);
    this.scene.add(hemi, sun, rim);

    this._buildBookAndCity(coverAssets);
    window.addEventListener('resize', this._onResize);
    return true;
  }

  _syncCoverTextures(coverAssets) {
    if (!coverAssets) return;
    if (this._frontFaceMat && coverAssets.frontCoverTex) {
      this._frontFaceMat.map = coverAssets.frontCoverTex;
      this._frontFaceMat.needsUpdate = true;
    }
    if (this._endpaperMat && coverAssets.endpaperTex) {
      this._endpaperMat.map = coverAssets.endpaperTex;
      this._endpaperMat.needsUpdate = true;
    }
    if (this._spineMat && coverAssets.spineTex) {
      this._spineMat.map = coverAssets.spineTex;
      this._spineMat.needsUpdate = true;
    }
  }

  _buildBookAndCity(coverAssets) {
    this.bookRoot = new THREE.Group();
    this.scene.add(this.bookRoot);

    // Soft studio paper tabletop shadow plane
    const sc = document.createElement('canvas');
    sc.width = 512;
    sc.height = 512;
    const sctx = sc.getContext('2d');
    const sg = sctx.createRadialGradient(256, 256, 40, 256, 256, 240);
    sg.addColorStop(0, 'rgba(28, 25, 20, 0.28)');
    sg.addColorStop(0.6, 'rgba(28, 25, 20, 0.1)');
    sg.addColorStop(1, 'rgba(28, 25, 20, 0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 512, 512);
    const shadowTex = this._trackTex(new THREE.CanvasTexture(sc));

    this.deskShadow = new THREE.Mesh(
      this._trackGeo(new THREE.PlaneGeometry(BOOK_W * 2.5, BOOK_H * 1.65)),
      this._trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.24,
        })
      )
    );
    this.deskShadow.position.set(0, -0.05, -STACK_T - COVER_T - 0.12);
    this.bookRoot.add(this.deskShadow);

    this._orangeMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf45b28,
        bumpMap: coverAssets?.bumpTex || null,
        bumpScale: 0.014,
        roughness: 0.56,
        metalness: 0.04,
      })
    );
    this._frontFaceMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: coverAssets?.frontCoverTex ? 0xffffff : 0xf45b28,
        map: coverAssets?.frontCoverTex || null,
        bumpMap: coverAssets?.bumpTex || null,
        bumpScale: 0.012,
        roughness: 0.52,
        metalness: 0.04,
      })
    );
    this._endpaperMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: coverAssets?.endpaperTex ? 0xffffff : 0xefe7d6,
        map: coverAssets?.endpaperTex || null,
        roughness: 0.86,
        metalness: 0.02,
      })
    );
    this._spineMat = this._trackMat(
      new THREE.MeshStandardMaterial({
        color: coverAssets?.spineTex ? 0xffffff : 0xe54e20,
        map: coverAssets?.spineTex || null,
        roughness: 0.58,
        metalness: 0.04,
      })
    );

    const paperEdgeMat = this._trackMat(
      new THREE.MeshStandardMaterial({ color: 0xefe7d6, roughness: 0.88, metalness: 0.0 })
    );
    const creamStockMat = this._trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfaf6ec, roughness: 0.82, metalness: 0.02 })
    );

    const boardShape = createRoundedBoardShape(BOOK_W, BOOK_H, CORNER_R);
    const bevel = 0.014;
    const extrudeOpts = {
      depth: COVER_T - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 16,
    };

    // Back hardcover board (anchored Right-of-Spine +X)
    const backBoardGeo = this._trackGeo(new THREE.ExtrudeGeometry(boardShape, extrudeOpts));
    backBoardGeo.translate(0, 0, -STACK_T - COVER_T + bevel - 0.016);
    const backBoard = new THREE.Mesh(backBoardGeo, this._orangeMat);
    backBoard.receiveShadow = true;
    backBoard.castShadow = true;
    this.bookRoot.add(backBoard);

    // Back Left-Side open hardcover board (visible underneath left leaf when open)
    const leftShape = createRoundedBoardShape(BOOK_W, BOOK_H, CORNER_R);
    const openLeftBoardGeo = this._trackGeo(new THREE.ExtrudeGeometry(leftShape, extrudeOpts));
    openLeftBoardGeo.rotateY(Math.PI);
    openLeftBoardGeo.translate(0, 0, -STACK_T - COVER_T + bevel - 0.016);

    // Curved cloth spine
    const spineRadius = (STACK_T + COVER_T * 2 + 0.036) * 0.5;
    const spineGeo = this._trackGeo(
      new THREE.CylinderGeometry(spineRadius, spineRadius, BOOK_H, 20, 1, false, Math.PI, Math.PI)
    );
    spineGeo.translate(0, 0, -STACK_T * 0.5);
    this.spineMesh = new THREE.Mesh(spineGeo, [this._spineMat, this._orangeMat, this._orangeMat]);
    this.spineMesh.castShadow = true;
    this.bookRoot.add(this.spineMesh);

    // Right paper block & top spread page (seated cleanly behind closed front cover)
    this.rightLeafGroup = new THREE.Group();
    this.rightLeafGroup.position.set(0, 0, -0.025);
    const rightTex = this._trackTex(createPageSpreadTexture({ side: 'right' }));
    const rightTopMat = this._trackMat(
      new THREE.MeshStandardMaterial({ map: rightTex, roughness: 0.8, metalness: 0.02 })
    );
    const rightStackGeo = this._trackGeo(new THREE.BoxGeometry(BOOK_W - 0.16, BOOK_H - 0.18, STACK_T * 0.52));
    rightStackGeo.translate((BOOK_W - 0.16) * 0.5 + 0.02, 0, -STACK_T * 0.26);
    const rightStack = new THREE.Mesh(rightStackGeo, [
      paperEdgeMat,
      creamStockMat,
      paperEdgeMat,
      paperEdgeMat,
      rightTopMat,
      paperEdgeMat,
    ]);
    rightStack.receiveShadow = true;
    rightStack.castShadow = true;
    this.rightLeafGroup.add(rightStack);
    this.bookRoot.add(this.rightLeafGroup);

    // Left paper block & top spread page (revealed once front cover swings open past 25deg)
    this.leftLeafGroup = new THREE.Group();
    this.leftLeafGroup.position.set(0, 0, -0.025);
    const leftTex = this._trackTex(createPageSpreadTexture({ side: 'left' }));
    const leftTopMat = this._trackMat(
      new THREE.MeshStandardMaterial({ map: leftTex, roughness: 0.8, metalness: 0.02 })
    );
    const leftStackGeo = this._trackGeo(new THREE.BoxGeometry(BOOK_W - 0.16, BOOK_H - 0.18, STACK_T * 0.52));
    leftStackGeo.translate(-(BOOK_W - 0.16) * 0.5 - 0.02, 0, -STACK_T * 0.26);
    const leftStack = new THREE.Mesh(leftStackGeo, [
      creamStockMat,
      paperEdgeMat,
      paperEdgeMat,
      paperEdgeMat,
      leftTopMat,
      paperEdgeMat,
    ]);
    leftStack.receiveShadow = true;
    leftStack.castShadow = true;
    this.leftLeafGroup.add(leftStack);
    this.leftLeafGroup.visible = false;
    this.bookRoot.add(this.leftLeafGroup);

    // Front Hardcover Pivot (Swings 180deg open cleanly around center spine)
    this.frontCoverPivot = new THREE.Group();
    this.frontCoverPivot.position.set(0, 0, 0.035);
    const frontBoardGeo = this._trackGeo(new THREE.ExtrudeGeometry(boardShape, extrudeOpts));
    frontBoardGeo.translate(0, 0, bevel + 0.014);
    const frontBoard = new THREE.Mesh(frontBoardGeo, this._orangeMat);
    frontBoard.castShadow = true;
    frontBoard.receiveShadow = true;

    const frontFace = new THREE.Mesh(
      this._trackGeo(createPlanarBoardGeo(boardShape, BOOK_W, BOOK_H, false)),
      this._frontFaceMat
    );
    frontFace.position.z = COVER_T + 0.018;

    const innerGeo = this._trackGeo(createPlanarBoardGeo(boardShape, BOOK_W, BOOK_H, true));
    const idxAttr = innerGeo.getIndex();
    if (idxAttr) {
      const arr = idxAttr.array;
      for (let k = 0; k < arr.length; k += 3) {
        const t = arr[k + 1];
        arr[k + 1] = arr[k + 2];
        arr[k + 2] = t;
      }
      idxAttr.needsUpdate = true;
    }
    innerGeo.computeVertexNormals();
    const frontInnerEndpaper = new THREE.Mesh(innerGeo, this._endpaperMat);
    frontInnerEndpaper.position.z = 0.012;
    frontInnerEndpaper.receiveShadow = true;

    this.frontCoverPivot.add(frontBoard, frontFace, frontInnerEndpaper);
    this.bookRoot.add(this.frontCoverPivot);

    // Build all engineered paper pop-up architecture attached onto bookRoot's page plane (+Z = UP on page)
    this._buildPopUpArchitecture();
  }

  _addFoldPiece(parent, spec) {
    const {
      x,
      y,
      colorHex,
      accentHex = null,
      phaseOffset = 0,
      foldAxis = 'x',
      shape = 'box',
    } = spec;
    const width = spec.width ?? spec.w ?? 0.6;
    const depth = spec.depth ?? spec.d ?? 0.6;
    const height = spec.height ?? spec.h ?? 1.0;

    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0.008);

    if (shape === 'tree') {
      const trunkGeo = this._trackGeo(new THREE.CylinderGeometry(0.03, 0.045, height * 0.42, 8));
      trunkGeo.rotateX(Math.PI * 0.5);
      trunkGeo.translate(0, 0, height * 0.21);
      const trunk = new THREE.Mesh(
        trunkGeo,
        this._trackMat(new THREE.MeshStandardMaterial({ color: 0x7c5f46, roughness: 0.85 }))
      );
      trunk.castShadow = true;
      const canopyGeo = this._trackGeo(new THREE.ConeGeometry(width * 0.9, height * 0.72, 7));
      canopyGeo.rotateX(Math.PI * 0.5);
      canopyGeo.translate(0, 0, height * 0.68);
      const canopy = new THREE.Mesh(
        canopyGeo,
        this._trackMat(new THREE.MeshStandardMaterial({ color: accentHex || 0x4a9152, roughness: 0.7 }))
      );
      canopy.castShadow = true;
      pivot.add(trunk, canopy);
    } else if (shape === 'rotunda') {
      const cylGeo = this._trackGeo(new THREE.CylinderGeometry(width * 0.52, width * 0.54, height, 20));
      cylGeo.rotateX(Math.PI * 0.5);
      cylGeo.translate(0, 0, height * 0.5);
      const body = new THREE.Mesh(
        cylGeo,
        this._trackMat(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.68, metalness: 0.05 }))
      );
      body.castShadow = true;
      body.receiveShadow = true;
      pivot.add(body);
      if (accentHex !== null) {
        const ringGeo = this._trackGeo(new THREE.CylinderGeometry(width * 0.46, width * 0.48, height * 0.14, 20));
        ringGeo.rotateX(Math.PI * 0.5);
        ringGeo.translate(0, 0, height * 0.96);
        const cap = new THREE.Mesh(
          ringGeo,
          this._trackMat(new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.48 }))
        );
        cap.castShadow = true;
        pivot.add(cap);
      }
    } else if (shape === 'spire') {
      const tiers = [
        { rB: width * 0.52, rT: width * 0.48, h: height * 0.34, z0: 0, col: 0x22a06b },
        { rB: width * 0.42, rT: width * 0.38, h: height * 0.32, z0: height * 0.35, col: 0xe2a014 },
        { rB: width * 0.32, rT: width * 0.27, h: height * 0.24, z0: height * 0.68, col: 0xd94832 },
      ];
      tiers.forEach((tr) => {
        const tg = this._trackGeo(new THREE.CylinderGeometry(tr.rT, tr.rB, tr.h, 8));
        tg.rotateX(Math.PI * 0.5);
        tg.translate(0, 0, tr.z0 + tr.h * 0.5);
        const tm = new THREE.Mesh(
          tg,
          this._trackMat(new THREE.MeshStandardMaterial({ color: tr.col, roughness: 0.48, metalness: 0.12 }))
        );
        tm.castShadow = true;
        pivot.add(tm);
      });
      const coneGeo = this._trackGeo(new THREE.ConeGeometry(width * 0.24, height * 0.22, 8));
      coneGeo.rotateX(Math.PI * 0.5);
      coneGeo.translate(0, 0, height * 0.98);
      const cone = new THREE.Mesh(
        coneGeo,
        this._trackMat(new THREE.MeshStandardMaterial({ color: 0xfaf6ec, roughness: 0.55 }))
      );
      cone.castShadow = true;
      pivot.add(cone);
    } else {
      const bodyGeo = this._trackGeo(new THREE.BoxGeometry(width, depth, height));
      bodyGeo.translate(0, 0, height * 0.5);
      const bodyMat = this._trackMat(
        new THREE.MeshStandardMaterial({
          color: colorHex,
          roughness: 0.62,
          metalness: 0.08,
        })
      );
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.castShadow = true;
      body.receiveShadow = true;
      pivot.add(body);

      if (accentHex !== null) {
        const capGeo = this._trackGeo(new THREE.BoxGeometry(width * 0.92, depth * 0.92, Math.max(0.05, height * 0.14)));
        capGeo.translate(0, 0, height * 0.94);
        const capMat = this._trackMat(
          new THREE.MeshStandardMaterial({
            color: accentHex,
            roughness: 0.45,
            metalness: 0.18,
          })
        );
        const cap = new THREE.Mesh(capGeo, capMat);
        cap.castShadow = true;
        pivot.add(cap);
      }
    }

    parent.add(pivot);
    const foldDir = y >= 0 ? 1 : -1;
    const item = { pivot, foldAxis, foldDir, phaseOffset, state: { fold: 0, scaleZ: 0.04 } };
    pivot.rotation[foldAxis] = foldDir * Math.PI * 0.5;
    pivot.scale.z = 0.04;
    pivot.visible = false;
    this._foldItems.push(item);
    return pivot;
  }

  _buildPopUpArchitecture() {
    this.popUpGroup = new THREE.Group();
    this.popUpGroup.position.set(0, 0, 0.01);
    this.bookRoot.add(this.popUpGroup);

    // 1. Center Spine Canal & Cream-Brass Architectural Bridge (connects West & East leaves)
    const canalGeo = this._trackGeo(new THREE.BoxGeometry(0.86, 5.2, 0.03));
    canalGeo.translate(0, 0, 0.015);
    const canalMat = this._trackMat(
      new THREE.MeshStandardMaterial({ color: 0x289fb0, roughness: 0.34, metalness: 0.1 })
    );
    const canal = new THREE.Mesh(canalGeo, canalMat);
    canal.receiveShadow = true;
    const canalPivot = new THREE.Group();
    canalPivot.position.set(0, 0, 0.004);
    canalPivot.add(canal);
    canalPivot.scale.y = 0.01;
    canalPivot.visible = false;
    this.popUpGroup.add(canalPivot);
    this._foldItems.push({ pivot: canalPivot, foldAxis: 'y', phaseOffset: 0.0, flatSpread: true, state: { fold: 0, scaleZ: 0.01 } });

    // Central Bridge Deck + Brass Railings arching cleanly at center crease (x=0, y=0.05)
    this._addFoldPiece(this.popUpGroup, {
      x: 0,
      y: 0.1,
      width: 1.5,
      depth: 0.56,
      height: 0.16,
      colorHex: 0xf4eee2,
      accentHex: 0xc6a253,
      phaseOffset: 0.05,
    });

    // 2. Folded Asphalt Avenues + Green Parks + Contribution Plaza
    const roadRibbon = new THREE.Group();
    const roadMat = this._trackMat(new THREE.MeshStandardMaterial({ color: 0x3b414a, roughness: 0.82 }));
    const aveGeo = this._trackGeo(new THREE.BoxGeometry(8.8, 0.42, 0.025));
    const aveMesh = new THREE.Mesh(aveGeo, roadMat);
    aveMesh.receiveShadow = true;
    roadRibbon.add(aveMesh);
    roadRibbon.position.set(0, 0.1, 0.022);
    roadRibbon.scale.x = 0.01;
    roadRibbon.visible = false;
    this.popUpGroup.add(roadRibbon);
    this._foldItems.push({ pivot: roadRibbon, foldAxis: 'x', phaseOffset: 0.1, scaleXOnly: true, state: { fold: 0, scaleZ: 0.01 } });

    // Green landscaped pads (West GitHub & East LeetCode)
    const addParkPad = (px, py, w, d, col, delay) => {
      const pad = new THREE.Group();
      const mesh = new THREE.Mesh(
        this._trackGeo(new THREE.BoxGeometry(w, d, 0.032)),
        this._trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }))
      );
      mesh.receiveShadow = true;
      pad.add(mesh);
      pad.position.set(px, py, 0.018);
      pad.scale.z = 0.01;
      pad.visible = false;
      this.popUpGroup.add(pad);
      this._foldItems.push({ pivot: pad, foldAxis: 'x', phaseOffset: delay, riseZOnly: true, state: { fold: 0, scaleZ: 0.01 } });
    };
    addParkPad(-2.9, -1.55, 3.2, 1.9, 0x62a15b, 0.14);
    addParkPad(2.9, -1.55, 3.1, 1.85, 0x69a762, 0.18);

    // Botanical Contribution Plaza Tiles on GitHub West leaf
    const plazaColors = [0xd6e2cf, 0x94cfa5, 0x4db37b, 0x188c58, 0x0b5d3b];
    for (let c = 0; c < 8; c++) {
      for (let r = 0; r < 5; r++) {
        const lvl = (c * 3 + r * 5) % 5;
        const th = 0.05 + lvl * 0.04;
        const tile = new THREE.Mesh(
          this._trackGeo(new THREE.BoxGeometry(0.15, 0.15, th)),
          this._trackMat(new THREE.MeshStandardMaterial({ color: plazaColors[lvl], roughness: 0.58 }))
        );
        tile.position.set(-4.1 + c * 0.2, -1.88 + r * 0.2, 0.035 + th * 0.5);
        tile.scale.z = 0.01;
        tile.visible = false;
        tile.castShadow = true;
        this.popUpGroup.add(tile);
        this._heatmapTiles.push({ mesh: tile, delay: 0.24 + (c + r) * 0.025 });
      }
    }

    // 3. GITHUB DISTRICT STRUCTURES (Left / West Leaf: Emerald, Mint, Dark Graphite)
    const ghTowers = [
      { x: -3.25, y: 1.55, w: 0.72, d: 0.68, h: 2.15, colorHex: 0x188c58, accentHex: 0xc6a253, phaseOffset: 0.22 }, // Contributions Flagship
      { x: -4.15, y: 1.05, w: 0.85, d: 0.78, h: 1.65, colorHex: 0x2c323b, accentHex: 0x4db37b, phaseOffset: 0.29 }, // Dark Graphite Cluster
      { x: -1.65, y: 1.25, w: 0.88, d: 0.88, h: 0.48, colorHex: 0xefe8d8, accentHex: 0x188c58, phaseOffset: 0.34, shape: 'rotunda' }, // Paper Oculus Pavilion
      { x: -4.45, y: -0.45, w: 0.62, d: 0.62, h: 1.48, colorHex: 0x7bc4a4, accentHex: 0x2c323b, phaseOffset: 0.39 }, // Mint Activity Spire
      { x: -1.55, y: -1.35, w: 0.68, d: 0.68, h: 0.92, colorHex: 0x285fb5, accentHex: 0x94cfa5, phaseOffset: 0.43 }, // Language Quarter A
      { x: -3.95, y: -2.25, w: 0.55, d: 0.55, h: 0.78, colorHex: 0x147d64, accentHex: 0xfaf6ec, phaseOffset: 0.47 },
    ];
    ghTowers.forEach((spec) => this._addFoldPiece(this.popUpGroup, spec));

    // 4. LEETCODE DISTRICT STRUCTURES (Right / East Leaf: Warm Orange, Amber, Coral, Cream)
    const lcTowers = [
      { x: 3.95, y: 1.35, w: 0.78, d: 0.74, h: 2.1, colorHex: 0xc85a3b, accentHex: 0xe2a014, phaseOffset: 0.25 }, // Terracotta Monument
      { x: 2.45, y: 1.4, w: 0.72, d: 0.72, h: 1.72, colorHex: 0x22a06b, accentHex: 0xd94832, phaseOffset: 0.33, shape: 'spire' }, // Segmented Difficulty Spire
      { x: 1.55, y: 1.25, w: 0.62, d: 0.62, h: 1.48, colorHex: 0x265cb8, accentHex: 0xfaf6ec, phaseOffset: 0.41 }, // Submissions Spire
      { x: 4.35, y: -1.1, w: 0.8, d: 0.72, h: 1.28, colorHex: 0xe5733d, accentHex: 0xe2a014, phaseOffset: 0.45 }, // Warm Coral Archive
      { x: 1.7, y: -1.45, w: 0.64, d: 0.64, h: 0.96, colorHex: 0xe0a11e, accentHex: 0xd94832, phaseOffset: 0.49 }, // Language Pavilion
    ];
    lcTowers.forEach((spec) => this._addFoldPiece(this.popUpGroup, spec));

    // 5. Engineered Paper Canopy Trees (Botanical Greens & Coral/Gold Autumn Accents)
    const treeSpecs = [
      [-4.65, -1.9, 0.62, 0x4a9152, 0.38],
      [-2.1, -2.25, 0.58, 0xe36830, 0.42],
      [-1.15, 2.15, 0.55, 0x357a44, 0.46],
      [1.25, -2.2, 0.58, 0x4a9152, 0.40],
      [4.55, -2.2, 0.64, 0xe2a124, 0.44],
      [4.6, 2.1, 0.55, 0xd85832, 0.48],
    ];
    treeSpecs.forEach(([tx, ty, th, tcol, delay]) => {
      this._addFoldPiece(this.popUpGroup, {
        x: tx,
        y: ty,
        width: 0.28,
        depth: 0.28,
        height: th,
        colorHex: 0x8a6d52,
        accentHex: tcol,
        phaseOffset: delay,
        shape: 'tree',
      });
    });
  }

  _applyFrame() {
    if (!this.bookRoot || !this.camera) return;
    const s = this._state;

    this.bookRoot.position.set(s.bookX, s.bookY, s.bookZ);
    this.bookRoot.rotation.set(s.rotX, s.rotY, 0);
    this.bookRoot.scale.setScalar(s.scale);

    const openT = THREE.MathUtils.clamp(s.coverAngle / Math.PI, 0, 1);

    if (this.frontCoverPivot) {
      this.frontCoverPivot.position.z = THREE.MathUtils.lerp(0.035, -STACK_T - 0.02, Math.sin(openT * Math.PI * 0.5));
      this.frontCoverPivot.rotation.y = -s.coverAngle;
      this.frontCoverPivot.visible = true;
    }

    if (this.spineMesh) {
      this.spineMesh.rotation.y = -openT * Math.PI * 0.5;
      this.spineMesh.position.x = -(STACK_T * 0.5) * Math.sin(openT * Math.PI * 0.5);
      this.spineMesh.position.z = -(STACK_T * 0.5) * (1 - Math.cos(openT * Math.PI * 0.5));
    }

    const showRight = openT > 0.08;
    const showLeft = openT > 0.18;
    if (this.leftLeafGroup) {
      this.leftLeafGroup.visible = showLeft;
      this.leftLeafGroup.rotation.y = s.leafTilt * (1 - openT);
    }
    if (this.rightLeafGroup) {
      this.rightLeafGroup.visible = showRight;
      this.rightLeafGroup.rotation.y = -s.leafTilt * (1 - openT);
    }

    if (this.deskShadow) {
      this.deskShadow.material.opacity = s.deskShadowOpacity;
      this.deskShadow.position.x = THREE.MathUtils.lerp(BOOK_W * 0.45, 0, openT);
      this.deskShadow.scale.x = THREE.MathUtils.lerp(0.66, 1.18, openT);
    }

    for (let i = 0; i < this._foldItems.length; i++) {
      const item = this._foldItems[i];
      if (item.flatSpread) {
        item.pivot.visible = item.state.scaleZ > 0.02;
        item.pivot.scale.y = item.state.scaleZ;
      } else if (item.scaleXOnly) {
        item.pivot.visible = item.state.scaleZ > 0.02;
        item.pivot.scale.x = item.state.scaleZ;
      } else if (item.riseZOnly) {
        item.pivot.visible = item.state.scaleZ > 0.02;
        item.pivot.scale.z = item.state.scaleZ;
      } else {
        item.pivot.visible = item.state.fold > 0.02;
        item.pivot.rotation[item.foldAxis] = (item.foldDir || 1) * (1 - item.state.fold) * Math.PI * 0.5;
        item.pivot.scale.z = THREE.MathUtils.lerp(0.12, 1.0, item.state.fold);
      }
    }

    this.camera.position.set(s.camX, s.camY, s.camZ);
    this.camera.lookAt(s.lookX, s.lookY, s.lookZ);

    if (this.stageEl) {
      this.stageEl.style.opacity = String(s.overlayOpacity);
      if (this.canvas) {
        this.canvas.style.filter = s.overlayBlur > 0.05 ? `blur(${s.overlayBlur.toFixed(2)}px)` : 'none';
        this.canvas.style.transform = `scale(${s.overlayScale.toFixed(4)})`;
      }
    }

    this.renderer?.render(this.scene, this.camera);
  }

  _startLoop() {
    if (this._rafId) return;
    const tick = () => {
      if (!this._isPlaying) return;
      this._applyFrame();
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _handleResize() {
    if (!this.renderer || !this.camera) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this._isPlaying) {
      this._applyFrame();
    }
  }

  /**
   * Plays Beats 3..10 (from closed centered book -> tabletop open -> pop-up city
   * unfolding -> camera push-forward -> defocus fade into interactive Coding City).
   * Runs ~3.10s cleanly so total Phase 1 + Phase 2 is ~3.82s.
   */
  play({ coverAssets, reducedMotion = false, onClosedHandover, onShowCodingCity, onRevealCodingCityHud, onComplete } = {}) {
    this.reset();
    if (!this.stageEl) {
      onClosedHandover?.();
      onShowCodingCity?.();
      onRevealCodingCityHud?.();
      onComplete?.();
      return;
    }

    if (reducedMotion || window.innerWidth <= 780) {
      this._isPlaying = true;
      this.stageEl.classList.remove('is-hidden');
      this.stageEl.style.opacity = '1';
      if (this.canvas) this.canvas.style.display = 'none';
      onClosedHandover?.();
      onShowCodingCity?.();
      gsap.to(this.stageEl, {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        onComplete: () => {
          if (this.canvas) this.canvas.style.display = '';
          this.reset();
          onRevealCodingCityHud?.();
          onComplete?.();
        },
      });
      return;
    }

    if (!this._ensureScene(coverAssets)) {
      onClosedHandover?.();
      onShowCodingCity?.();
      onRevealCodingCityHud?.();
      onComplete?.();
      return;
    }

    this._isPlaying = true;
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const aspect = vw / vh;
    // Closed journal framing distance matches ProjectJournalScene zoom-in proportion
    const startCamZ = aspect < 1.35 ? 16.4 : 14.4;

    Object.assign(this._state, {
      bookX: -BOOK_W * 0.5,
      bookY: 0,
      bookZ: 0,
      rotX: -0.15,
      rotY: 0,
      scale: 1,
      coverAngle: 0,
      leafTilt: 0,
      camX: 0,
      camY: 0,
      camZ: startCamZ,
      lookX: 0,
      lookY: 0,
      lookZ: 0,
      overlayOpacity: 1,
      overlayBlur: 0,
      overlayScale: 1,
      deskShadowOpacity: 0.26,
    });

    this._foldItems.forEach((item) => {
      item.state.fold = 0;
      item.state.scaleZ = 0.01;
      item.pivot.visible = false;
    });
    this._heatmapTiles.forEach((t) => {
      t.mesh.visible = false;
      t.mesh.scale.z = 0.01;
    });

    this.stageEl.classList.remove('is-hidden');
    this._applyFrame();
    this._startLoop();
    onClosedHandover?.();

    const tl = gsap.timeline({
      onComplete: () => {
        this.reset();
        onComplete?.();
      },
    });
    this._tl = tl;

    // 0.00s -> 0.54s: Brief closed hold, then smoothly recline book horizontally onto studio drafting plane
    tl.to(
      this._state,
      {
        bookX: 0,
        rotX: -1.48,
        bookY: -0.35,
        camX: 0.25,
        camY: 9.2,
        camZ: 13.6,
        lookY: 0.35,
        lookZ: 0.15,
        deskShadowOpacity: 0.34,
        duration: 0.56,
        ease: 'power2.inOut',
      },
      0.08
    );

    // 0.38s -> 1.18s: Automatic smooth hardbound pop-up book opening (180 deg)
    tl.to(
      this._state,
      {
        coverAngle: Math.PI,
        duration: 0.8,
        ease: 'power2.inOut',
      },
      0.38
    );

    // 0.72s -> 2.15s: Staggered paper-fold architectural pop-up unfolding inside open spreads
    this._foldItems.forEach((item) => {
      const startAt = 0.72 + item.phaseOffset * 1.45;
      if (item.flatSpread || item.scaleXOnly || item.riseZOnly) {
        tl.to(
          item.state,
          {
            scaleZ: 1,
            duration: 0.48,
            ease: 'power2.out',
          },
          startAt
        );
      } else {
        tl.to(
          item.state,
          {
            fold: 1,
            duration: 0.62,
            ease: 'back.out(1.06)',
          },
          startAt
        );
      }
    });

    this._heatmapTiles.forEach((t) => {
      tl.call(() => {
        t.mesh.visible = true;
      }, null, 0.72 + t.delay);
      tl.to(
        t.mesh.scale,
        { z: 1, duration: 0.32, ease: 'power2.out' },
        0.72 + t.delay
      );
    });

    // 2.04s: Wake interactive CodingCityScene underneath with matching camera push
    tl.call(() => {
      onShowCodingCity?.();
    }, null, 2.04);

    // 2.06s -> 3.08s: Camera slowly pushes forward into Coding City while book borders expand, defocus & dissolve
    tl.to(
      this._state,
      {
        camX: 0.35,
        camY: 6.4,
        camZ: 9.2,
        lookY: 0.55,
        overlayScale: 1.07,
        duration: 1.02,
        ease: 'power2.inOut',
      },
      2.06
    )
      .to(
        this._state,
        {
          overlayBlur: 6.5,
          overlayOpacity: 0,
          duration: 0.72,
          ease: 'power2.inOut',
        },
        2.34
      )
      .call(
        () => {
          onRevealCodingCityHud?.();
        },
        null,
        2.58
      );
  }

  reset() {
    this._isPlaying = false;
    this._tl?.kill();
    this._tl = null;
    this._stopLoop();
    if (this.stageEl) {
      this.stageEl.classList.add('is-hidden');
      this.stageEl.style.opacity = '';
    }
    if (this.canvas) {
      this.canvas.style.filter = '';
      this.canvas.style.transform = '';
      this.canvas.style.display = '';
    }
  }

  dispose() {
    this.reset();
    this._detachContextLoss?.();
    window.removeEventListener('resize', this._onResize);
    this._geometries.forEach((g) => g?.dispose());
    this._materials.forEach((m) => m?.dispose());
    this._textures.forEach((t) => t?.dispose());
    this.renderer?.dispose();
  }
}

/**
 * Shared coordinator that closes ProjectJournalScene cleanly, plays the
 * 3D PopUpBookTransition, and hands off into CodingCityScene with scroll-lock safety.
 */
export function runJournalToCodingCityTransition({
  journalScene,
  codingCityScene,
  popUpTransition,
  scrollLock,
  reducedMotion = false,
  onComplete,
} = {}) {
  scrollLock?.lock();
  codingCityScene?.preload();

  journalScene?.playPopUpCloseForCodingCity({
    onCoverClosed: ({ coverAssets } = {}) => {
      popUpTransition?.play({
        coverAssets,
        reducedMotion,
        onClosedHandover: () => journalScene?.pauseForNextSection(),
        onShowCodingCity: () => codingCityScene?.show({ fromPopUpBook: true }),
        onRevealCodingCityHud: () => codingCityScene?.revealFromPopUpBookHud(),
        onComplete: () => {
          scrollLock?.unlock();
          onComplete?.();
        },
      });
    },
  });
}
