import * as THREE from 'three';
import gsap from 'gsap';
import {
  JOURNAL_THEME,
  JOURNAL_META,
  JOURNAL_INTRO,
  JOURNAL_DESK_META,
  JOURNAL_PROJECTS,
  JOURNAL_ARCHIVE_CHAPTER,
  getPublishedProjectCounts,
  getDeskPolaroids,
} from '../data/projectJournalData.js';
import { JOURNAL_TECH_ICONS, buildEditableImageSlotHTML } from '../data/journalTechIcons.js';
import { JournalTextureBuilder } from '../geometry/JournalTextureBuilder.js';
import { ExpertiseCardTextureBuilder } from '../geometry/ExpertiseCardTextureBuilder.js';
import {
  journalTurningVertexShader,
  journalTurningFragmentShader,
  journalRestingVertexShader,
  journalRestingFragmentShader,
  giantPageTurnVertexShader,
  giantPageTurnFragmentShader,
  giantPageShadowVertexShader,
  giantPageShadowFragmentShader,
} from '../shaders/journalPageShaders.js';
import { attachContextLossHandlers, createSafeWebGLRenderer } from '../core/WebGLRecovery.js';

const PW = 2.72;
const PH = 3.16;
const COVER_W = 2.86;
const COVER_H = 3.32;
const COVER_T = 0.056;
const STACK_D = 0.22;
const CORNER_R = 0.14;
const MOBILE_BP = 780;
const DESK_BP = 960;

export class ProjectJournalScene {
  constructor({
    onReturnToExpertise,
    onReturnHome,
    onSkipToNextSection,
    scrollLock,
    reducedMotion = false,
  } = {}) {
    this.onReturnToExpertise = onReturnToExpertise;
    this.onReturnHome = onReturnHome;
    this.onSkipToNextSection = onSkipToNextSection;
    this.scrollLock = scrollLock;
    this.reducedMotion = reducedMotion;

    this.section = document.getElementById('project-journal');
    this.canvas = document.getElementById('pj-canvas');
    this.deskStage = document.getElementById('pj-desk-stage');
    this.deskLeftEl = document.getElementById('pj-desk-left');
    this.deskRightEl = document.getElementById('pj-desk-right');
    this.deskCollectionEl = document.getElementById('pj-desk-collection');
    this.deskCountEl = document.getElementById('pj-desk-count');
    this.deskSupportEl = document.getElementById('pj-desk-supporting');
    this.spreadStage = document.getElementById('pj-spread-stage');
    this.leftPageEl = document.getElementById('pj-left-page');
    this.rightPageEl = document.getElementById('pj-right-page');
    this.bookmarksEl = document.getElementById('pj-bookmarks');
    this.srStatusEl = document.getElementById('pj-sr-status');

    this.brandBtn = document.getElementById('pj-brand');
    this.backExpBtn = document.getElementById('pj-to-expertise');
    this.skipBtn = document.getElementById('pj-skip-btn');
    this.prevBtn = document.getElementById('pj-prev-btn');
    this.nextBtn = document.getElementById('pj-next-btn');
    this.stepLabelEl = document.getElementById('pj-step-label');
    this.pipsContainer = document.getElementById('pj-pips');
    this.mobileReader = document.getElementById('pj-mobile-reader');

    this.projects = JOURNAL_PROJECTS;
    this.archiveChapter = JOURNAL_ARCHIVE_CHAPTER;
    // Steps: 0 = Closed #F45B28 Creative Archive Cover, 1 = Spread 0 (TOC), 2..6 = Projects 01..05, 7 = Archive Chapter, 8 = Closing
    this.archiveStep = this.projects.length + 2;
    this.totalSpreads = this.projects.length + 3;
    this._preloadedUrls = new Set();

    this.currentStep = 0;
    this.isActive = false;
    this._isAnimating = false;
    this._isBindingCover = false;
    this._bindingFrontZ = 0;
    this._cooldownUntil = 0;
    this._awaitFreshScrollIntent = false;
    this._lastWheelEventMs = 0;
    this._enteredAt = 0;
    this._wheelAccum = 0;
    this._wheelGestureDir = 0;
    this._touchActive = false;
    this._touchStartY = 0;
    this._rafId = null;
    this._tl = null;
    this._deskTl = null;
    this._revealTl = null;
    this._polaroidFloatTweens = [];
    this._preloadPromise = null;
    this._preloadDone = false;
    this._fontsSyncedCover = false;
    this._isMobile = window.innerWidth <= MOBILE_BP;

    // Subtle mouse-responsive tilt for centered Project Journal on Step 0
    this._targetPointer = { x: 0, y: 0 };
    this._curTilt = { x: 0, y: 0 };

    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.textureBuilder = null;
    this.cardTextureBuilder = null;
    this.journalRoot = null;
    this.frontCoverPivot = null;
    this.backCoverMesh = null;
    this.spineMesh = null;
    this.leftStackMesh = null;
    this.rightStackMesh = null;
    this.leftPageMesh = null;
    this.rightPageMesh = null;
    this.turningSheetMesh = null;
    this.shadowPlane = null;
    this.umbraPlane = null;
    this.giantPageMesh = null;
    this.giantPageUniforms = null;
    this.giantShadowMesh = null;
    this.giantShadowUniforms = null;
    this.giantBackTex = null;
    this._cachedExpertisePageTex = null;
    this.cardTextures = null;

    // Adaptive rendering quality state (targets stable 60 FPS)
    this._baseDpr = Math.min(window.devicePixelRatio || 1, 2);
    this._currentDpr = Math.min(this._baseDpr, 1.75);
    this._emaFrameMs = 16.6;
    this._lastFrameMs = 0;
    this._dofScale = 1.0;

    // Reusable Three.js scratch math objects to prevent GC allocations during render
    this._tmpVecA = new THREE.Vector3();
    this._tmpVecB = new THREE.Vector3();
    this._tmpQuatA = new THREE.Quaternion();
    this._tmpQuatB = new THREE.Quaternion();
    this._tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');

    this.leftUniforms = null;
    this.rightUniforms = null;
    this.turningUniforms = null;

    this.coverAssets = null;
    this.ivoryPages = [];

    this._pose = {
      bookX: -COVER_W * 0.5,
      bookY: 0,
      bookZ: 0,
      bookTiltX: -0.10,
      bookRotY: 0.17,
      bookScale: 1,
      coverAngle: 0,
      camX: 0,
      camY: 0,
      cameraZ: 9.2,
      shadowOpacity: 0.28,
    };

    this._initWebGL();
    this._initDeskStage();
    this._initControlsAndBookmarks();
    this._bindEvents();
  }

  _initWebGL() {
    if (!this.canvas) return;
    try {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);

      this.renderer = createSafeWebGLRenderer(THREE, this.canvas, {
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(this._currentDpr);
      this.renderer.setSize(w, h, false);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.04;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 60);
      this.camera.position.set(0, 0, this._pose.cameraZ);

      const ambient = new THREE.AmbientLight(0xfffaf0, 0.94);
      const key = new THREE.DirectionalLight(0xfff4e0, 1.35);
      key.position.set(-4.2, 5.5, 9.0);
      const fill = new THREE.DirectionalLight(0xffeed6, 0.62);
      fill.position.set(5.0, -2.0, 6.5);
      this.scene.add(ambient, key, fill);

      this.textureBuilder = new JournalTextureBuilder(this.renderer);
      this.cardTextureBuilder = new ExpertiseCardTextureBuilder(this.renderer);
      this._buildTexturesAndRig();
      this._updateCameraFraming(true);
      this._detachContextLoss = attachContextLossHandlers(this.canvas, {
        onLost: () => this._stopRenderLoop(),
        onRestored: () => {
          if (this.isActive && !this._isMobile) this._startRenderLoop();
        },
      });
    } catch {
      this.renderer = null;
      // Fallback handled seamlessly by 2D/DOM stage
    }
  }

  _buildTexturesAndRig() {
    if (!this.textureBuilder || !this.scene) return;
    this.coverAssets = this.textureBuilder.buildHardcoverAssets();
    this._buildPaperSetTextures();
    this._buildBookGeometry();
  }

  _buildPaperSetTextures() {
    // Spread 0 (Intro/Index)
    const introLeft = this.textureBuilder.buildIvorySurface({
      side: 'left',
      accentColor: JOURNAL_THEME.coverOrange,
    });
    const introRight = this.textureBuilder.buildIvorySurface({
      side: 'right',
      accentColor: JOURNAL_THEME.sageGreen,
    });

    const projTextures = this.projects.map((p) => ({
      left: this.textureBuilder.buildIvorySurface({
        side: 'left',
        accentColor: p.accentColor,
      }),
      right: this.textureBuilder.buildIvorySurface({
        side: 'right',
        accentColor: p.accentColor,
        bandTint: p.accentSoft,
        graphicKind: 'preview-band',
      }),
    }));

    const archiveLeft = this.textureBuilder.buildIvorySurface({
      side: 'left',
      accentColor: this.archiveChapter.accentColor,
      bandTint: 'rgba(32, 40, 245, 0.05)',
      graphicKind: 'accent-block',
    });
    const archiveRight = this.textureBuilder.buildIvorySurface({
      side: 'right',
      accentColor: JOURNAL_THEME.sageGreen,
    });

    const closingLeft = this.textureBuilder.buildIvorySurface({
      side: 'left',
      accentColor: JOURNAL_THEME.butterYellow,
    });
    const closingRight = this.textureBuilder.buildIvorySurface({
      side: 'right',
      accentColor: JOURNAL_THEME.coverOrange,
    });

    this.ivoryPages = [
      { left: introLeft, right: introRight },
      ...projTextures,
      { left: archiveLeft, right: archiveRight },
      { left: closingLeft, right: closingRight },
    ];
  }

  _createRoundedCoverShape(w, h, r) {
    const shape = new THREE.Shape();
    shape.moveTo(0, -h * 0.5);
    shape.lineTo(w - r, -h * 0.5);
    shape.quadraticCurveTo(w, -h * 0.5, w, -h * 0.5 + r);
    shape.lineTo(w, h * 0.5 - r);
    shape.quadraticCurveTo(w, h * 0.5, w - r, h * 0.5);
    shape.lineTo(0, h * 0.5);
    shape.closePath();
    return shape;
  }

  _createPlanarFaceGeometry(shape, w, h, flipU = false) {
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

  _buildBookGeometry() {
    this.journalRoot = new THREE.Group();
    this.scene.add(this.journalRoot);

    // Dual-layer studio tabletop contact & penumbra shadows
    const sc = document.createElement('canvas');
    sc.width = 512;
    sc.height = 512;
    const sctx = sc.getContext('2d');
    const sg = sctx.createRadialGradient(256, 256, 34, 256, 256, 240);
    sg.addColorStop(0, 'rgba(25, 25, 25, 0.34)');
    sg.addColorStop(0.55, 'rgba(25, 25, 25, 0.14)');
    sg.addColorStop(1, 'rgba(25, 25, 25, 0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 512, 512);
    const shadowTex = new THREE.CanvasTexture(sc);

    this.shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(COVER_W * 2.35, COVER_H * 1.42),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: this._pose.shadowOpacity,
      })
    );
    this.shadowPlane.position.set(COVER_W * 0.45, -0.14, -STACK_D - COVER_T - 0.16);
    this.journalRoot.add(this.shadowPlane);

    const uc = document.createElement('canvas');
    uc.width = 256;
    uc.height = 256;
    const uctx = uc.getContext('2d');
    const ug = uctx.createRadialGradient(128, 128, 18, 128, 128, 122);
    ug.addColorStop(0, 'rgba(25, 25, 25, 0.44)');
    ug.addColorStop(0.65, 'rgba(25, 25, 25, 0.12)');
    ug.addColorStop(1, 'rgba(25, 25, 25, 0)');
    uctx.fillStyle = ug;
    uctx.fillRect(0, 0, 256, 256);
    const umbraTex = new THREE.CanvasTexture(uc);

    this.umbraPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(COVER_W * 1.16, COVER_H * 1.08),
      new THREE.MeshBasicMaterial({
        map: umbraTex,
        transparent: true,
        depthWrite: false,
        opacity: this._pose.shadowOpacity * 1.15,
      })
    );
    this.umbraPlane.position.set(COVER_W * 0.5, -0.06, -STACK_D - COVER_T - 0.04);
    this.journalRoot.add(this.umbraPlane);

    this._orangeMat = new THREE.MeshStandardMaterial({
      color: 0xf45b28,
      bumpMap: this.coverAssets.bumpTex,
      bumpScale: 0.011,
      roughness: 0.58,
      metalness: 0.04,
    });

    this._frontFaceMat = new THREE.MeshStandardMaterial({
      map: this.coverAssets.frontCoverTex,
      bumpMap: this.coverAssets.bumpTex,
      bumpScale: 0.01,
      roughness: 0.52,
      metalness: 0.05,
    });

    this._endpaperMat = new THREE.MeshStandardMaterial({
      map: this.coverAssets.endpaperTex,
      roughness: 0.85,
      metalness: 0.02,
    });

    this._spineMat = new THREE.MeshStandardMaterial({
      map: this.coverAssets.spineTex,
      bumpMap: this.coverAssets.bumpTex,
      bumpScale: 0.01,
      roughness: 0.56,
      metalness: 0.04,
    });

    this._edgeMat = new THREE.MeshStandardMaterial({
      map: this.coverAssets.pageEdgeTex,
      roughness: 0.88,
      metalness: 0.0,
    });

    const creamSolidMat = new THREE.MeshStandardMaterial({
      color: 0xf7f0de,
      roughness: 0.9,
    });

    const boardShape = this._createRoundedCoverShape(COVER_W, COVER_H, CORNER_R);
    const bevelThick = 0.008;
    const coreDepth = COVER_T - bevelThick * 2;
    const boardExtrudeOpts = {
      depth: coreDepth,
      bevelEnabled: true,
      bevelThickness: bevelThick,
      bevelSize: bevelThick,
      bevelSegments: 3,
      curveSegments: 16,
    };

    // Back hardcover board (rounded beveled outer corners + inside endpaper)
    const backGroup = new THREE.Group();
    const backBoardGeo = new THREE.ExtrudeGeometry(boardShape, boardExtrudeOpts);
    backBoardGeo.translate(0, 0, -STACK_D - COVER_T + bevelThick - 0.014);
    const backBoardMesh = new THREE.Mesh(backBoardGeo, this._orangeMat);
    const backEndFace = new THREE.Mesh(
      this._createPlanarFaceGeometry(boardShape, COVER_W, COVER_H, false),
      this._endpaperMat
    );
    backEndFace.position.z = -STACK_D - 0.012;
    backGroup.add(backBoardMesh, backEndFace);
    this.backCoverMesh = backGroup;
    this.journalRoot.add(this.backCoverMesh);

    // Curved rounded hardcover spine crest (#F45B28 cloth + title stripe)
    const spineGroup = new THREE.Group();
    const spineRadius = (STACK_D + COVER_T * 2 + 0.028) * 0.5;
    const spineCylGeo = new THREE.CylinderGeometry(
      spineRadius,
      spineRadius,
      COVER_H,
      20,
      1,
      false,
      Math.PI,
      Math.PI
    );
    spineCylGeo.translate(0, 0, -STACK_D * 0.5);
    const spineMesh = new THREE.Mesh(spineCylGeo, [
      this._spineMat,
      this._orangeMat,
      this._orangeMat,
    ]);
    spineGroup.add(spineMesh);
    this.spineMesh = spineGroup;
    this.journalRoot.add(this.spineMesh);

    // Hinged Front Cover (#F45B28 beveled rounded board outside + crisp cover artwork + inside endpaper)
    this.frontCoverPivot = new THREE.Group();
    this.frontCoverPivot.position.set(0, 0, 0.01);
    const frontBoardGeo = new THREE.ExtrudeGeometry(boardShape, boardExtrudeOpts);
    frontBoardGeo.translate(0, 0, bevelThick + 0.014);
    const frontBoardMesh = new THREE.Mesh(frontBoardGeo, this._orangeMat);

    const frontFace = new THREE.Mesh(
      this._createPlanarFaceGeometry(boardShape, COVER_W, COVER_H, false),
      this._frontFaceMat
    );
    frontFace.position.z = COVER_T + 0.016;

    const innerGeo = this._createPlanarFaceGeometry(boardShape, COVER_W, COVER_H, true);
    const idxAttr = innerGeo.getIndex();
    if (idxAttr) {
      const arr = idxAttr.array;
      for (let k = 0; k < arr.length; k += 3) {
        const tmp = arr[k + 1];
        arr[k + 1] = arr[k + 2];
        arr[k + 2] = tmp;
      }
      idxAttr.needsUpdate = true;
    }
    innerGeo.computeVertexNormals();
    const frontInnerEndpaper = new THREE.Mesh(innerGeo, this._endpaperMat);
    frontInnerEndpaper.position.set(0, 0, 0.012);

    this.frontCoverPivot.add(frontBoardMesh, frontFace, frontInnerEndpaper);
    this.journalRoot.add(this.frontCoverPivot);

    // Left & Right visible paper-block edge thicknesses
    const rightStackGeo = new THREE.BoxGeometry(PW, PH, STACK_D);
    rightStackGeo.translate(PW * 0.5 + 0.01, 0, -STACK_D * 0.5);
    this.rightStackMesh = new THREE.Mesh(rightStackGeo, [
      this._edgeMat,
      creamSolidMat,
      this._edgeMat,
      this._edgeMat,
      creamSolidMat,
      creamSolidMat,
    ]);
    this.journalRoot.add(this.rightStackMesh);

    const leftStackGeo = new THREE.BoxGeometry(PW, PH, STACK_D);
    leftStackGeo.translate(-PW * 0.5 - 0.01, 0, -STACK_D * 0.5);
    this.leftStackMesh = new THREE.Mesh(leftStackGeo, [
      creamSolidMat,
      this._edgeMat,
      this._edgeMat,
      this._edgeMat,
      creamSolidMat,
      creamSolidMat,
    ]);
    this.leftStackMesh.visible = false;
    this.journalRoot.add(this.leftStackMesh);

    // Resting curved ivory sheets
    const rGeo = new THREE.PlaneGeometry(PW, PH, 36, 8);
    rGeo.translate(PW * 0.5 + 0.01, 0, 0.004);
    this.rightUniforms = {
      uPageTex: { value: this.ivoryPages[0].right },
      uSide: { value: 1.0 },
      uTurnShadow: { value: 0.0 },
      uShadowSweep: { value: 0.0 },
      uOpacity: { value: 1.0 },
    };
    this.rightPageMesh = new THREE.Mesh(
      rGeo,
      new THREE.ShaderMaterial({
        vertexShader: journalRestingVertexShader,
        fragmentShader: journalRestingFragmentShader,
        uniforms: this.rightUniforms,
        transparent: true,
      })
    );
    this.journalRoot.add(this.rightPageMesh);

    const lGeo = new THREE.PlaneGeometry(PW, PH, 36, 8);
    lGeo.translate(-PW * 0.5 - 0.01, 0, 0.004);
    this.leftUniforms = {
      uPageTex: { value: this.ivoryPages[0].left },
      uSide: { value: -1.0 },
      uTurnShadow: { value: 0.0 },
      uShadowSweep: { value: 0.0 },
      uOpacity: { value: 1.0 },
    };
    this.leftPageMesh = new THREE.Mesh(
      lGeo,
      new THREE.ShaderMaterial({
        vertexShader: journalRestingVertexShader,
        fragmentShader: journalRestingFragmentShader,
        uniforms: this.leftUniforms,
        transparent: true,
      })
    );
    this.leftPageMesh.visible = false;
    this.journalRoot.add(this.leftPageMesh);

    // Subdivided Deformable Turning Leaf (48x32)
    const turnGeo = new THREE.PlaneGeometry(PW, PH, 48, 32);
    turnGeo.translate(PW * 0.5, 0, 0.009);
    this.turningUniforms = {
      uProgress: { value: 0.0 },
      uPageWidth: { value: PW },
      uPageHeight: { value: PH },
      uLiftPeak: { value: 0.86 },
      uFrontTex: { value: this.ivoryPages[0].right },
      uBackTex: { value: this.ivoryPages[1]?.left || this.ivoryPages[0].left },
      uOpacity: { value: 1.0 },
    };
    this.turningSheetMesh = new THREE.Mesh(
      turnGeo,
      new THREE.ShaderMaterial({
        vertexShader: journalTurningVertexShader,
        fragmentShader: journalTurningFragmentShader,
        uniforms: this.turningUniforms,
        side: THREE.DoubleSide,
        transparent: true,
      })
    );
    this.turningSheetMesh.visible = false;
    this.journalRoot.add(this.turningSheetMesh);

    this._buildGiantPageRig();
  }

  _buildGiantPageRig() {
    const placeholderTex = this.ivoryPages[0]?.right || null;
    this.giantPageUniforms = {
      uFrontTex: { value: placeholderTex },
      uBackTex: { value: placeholderTex },
      uProgress: { value: 0.0 },
      uWidth: { value: 1.0 },
      uHeight: { value: 1.0 },
      uOpacity: { value: 1.0 },
    };

    const pageGeo = new THREE.PlaneGeometry(1, 1, 96, 64);
    this.giantPageMesh = new THREE.Mesh(
      pageGeo,
      new THREE.ShaderMaterial({
        vertexShader: giantPageTurnVertexShader,
        fragmentShader: giantPageTurnFragmentShader,
        uniforms: this.giantPageUniforms,
        side: THREE.DoubleSide,
        transparent: false,
        toneMapped: false,
      })
    );
    this.giantPageMesh.position.set(0, 0, 0.58);
    this.giantPageMesh.renderOrder = 40;
    this.giantPageMesh.frustumCulled = false;
    this.giantPageMesh.visible = false;
    this.scene.add(this.giantPageMesh);

    this.giantShadowUniforms = {
      uProgress: { value: 0.0 },
      uWidth: { value: 1.0 },
      uHeight: { value: 1.0 },
      uOpacity: { value: 1.0 },
    };
    this.giantShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1, 1, 1),
      new THREE.ShaderMaterial({
        vertexShader: giantPageShadowVertexShader,
        fragmentShader: giantPageShadowFragmentShader,
        uniforms: this.giantShadowUniforms,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      })
    );
    this.giantShadowMesh.position.set(0, 0, 0.56);
    this.giantShadowMesh.renderOrder = 38;
    this.giantShadowMesh.frustumCulled = false;
    this.giantShadowMesh.visible = false;
    this.scene.add(this.giantShadowMesh);
  }

  _syncGiantPageDimensions(cameraZ) {
    if (!this.giantPageMesh || !this.giantShadowMesh || !this.camera) return;
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const aspect = vw / vh;
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov || 34);
    const dist = Math.max(0.5, cameraZ - 0.58);
    const h = 2 * Math.tan(vFovRad * 0.5) * dist;
    const w = h * aspect;

    if (
      Math.abs((this.giantPageUniforms.uWidth.value || 0) - w) > 0.01 ||
      Math.abs((this.giantPageUniforms.uHeight.value || 0) - h) > 0.01
    ) {
      this.giantPageMesh.geometry?.dispose();
      this.giantPageMesh.geometry = new THREE.PlaneGeometry(w, h, 96, 64);
      this.giantShadowMesh.geometry?.dispose();
      this.giantShadowMesh.geometry = new THREE.PlaneGeometry(w, h, 1, 1);
      this.giantPageUniforms.uWidth.value = w;
      this.giantPageUniforms.uHeight.value = h;
      this.giantShadowUniforms.uWidth.value = w;
      this.giantShadowUniforms.uHeight.value = h;
    }
  }

  _initDeskStage() {
    const counts = getPublishedProjectCounts();
    if (this.deskCollectionEl) {
      this.deskCollectionEl.textContent = JOURNAL_DESK_META.collectionTag;
    }
    if (this.deskCountEl) {
      this.deskCountEl.textContent = counts.selectedBuildsLabel;
    }
    if (this.deskSupportEl) {
      this.deskSupportEl.textContent = JOURNAL_DESK_META.supportingText;
    }
    if (this.deskRightEl) {
      const polaroids = getDeskPolaroids();
      this.deskRightEl.innerHTML = polaroids
        .map((p, idx) => this._renderPolaroidHTML(p, idx))
        .join('');
      this.deskRightEl.querySelectorAll('[data-pj-polaroid-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (this.isActive && !this._isAnimating) {
            this.goToStep(Number(btn.dataset.pjPolaroidStep));
          }
        });
      });
    }
  }

  _renderVisualMediaHTML(src, alt, kind = 'generated', { compact = false, imgClass = 'pj-shot-img' } = {}) {
    const isReal = kind === 'screenshot';
    const badgeLabel = isReal ? 'SCREENSHOT' : '3D PROMO';
    const badgeCls = isReal ? 'is-screenshot' : 'is-generated';
    const badgeHTML = compact
      ? `<span class="pj-media-badge pj-media-badge--compact ${badgeCls}" title="${isReal ? 'Actual application screenshot' : 'Generated 3D promotional artwork'}">${badgeLabel}</span>`
      : `<span class="pj-media-badge ${badgeCls}">${badgeLabel}</span>`;
    return `
      <div class="pj-media-wrap">
        <img class="${imgClass}" src="${src}" alt="${alt}" loading="lazy" decoding="async" />
        ${badgeHTML}
      </div>
    `;
  }

  _renderPolaroidHTML(p, idx) {
    const media = p.screenshotSrc
      ? this._renderVisualMediaHTML(p.screenshotSrc, `${p.title} visual`, p.visualKind || 'generated', {
          compact: true,
          imgClass: 'pj-polaroid-img',
        })
      : `
        <div class="pj-polaroid-plate">
          <div class="pj-polaroid-plate-top">
            <span>PLATE ${p.number}</span>
            <span class="pj-polaroid-plate-dot"></span>
          </div>
          <span class="pj-polaroid-plate-title">${p.title}</span>
        </div>
      `;
    return `
      <button
        type="button"
        class="pj-polaroid pj-polaroid--${idx}"
        data-pj-polaroid-step="${p.stepIndex}"
        data-pj-tilt="${p.tiltDeg}"
        style="--accent: ${p.accentColor}; transform: rotate(${p.tiltDeg}deg);"
        aria-label="Open Project ${p.number}: ${p.title}"
      >
        <span class="pj-polaroid-float">
          <span class="pj-polaroid-card">
            <span class="pj-polaroid-window">${media}</span>
            <span class="pj-polaroid-meta">
              <span class="pj-polaroid-num">${p.number}</span>
              <span class="pj-polaroid-note">${p.note}</span>
            </span>
          </span>
        </span>
      </button>
    `;
  }

  _startPolaroidFloat() {
    this._stopPolaroidFloat();
    if (this.reducedMotion || window.innerWidth < DESK_BP || !this.deskRightEl) return;
    const floats = Array.from(this.deskRightEl.querySelectorAll('.pj-polaroid-float'));
    const durations = [3.2, 3.8, 4.4];
    const lifts = [-5, 4.5, -4];
    const rots = [0.6, -0.55, 0.5];
    floats.forEach((el, idx) => {
      const tween = gsap.to(el, {
        y: lifts[idx % lifts.length],
        rotation: rots[idx % rots.length],
        duration: durations[idx % durations.length],
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
      this._polaroidFloatTweens.push(tween);
    });
  }

  _stopPolaroidFloat() {
    this._polaroidFloatTweens.forEach((tw) => tw?.kill());
    this._polaroidFloatTweens = [];
    if (this.deskRightEl) {
      gsap.set(this.deskRightEl.querySelectorAll('.pj-polaroid-float'), { clearProps: 'transform' });
    }
  }

  _initControlsAndBookmarks() {
    if (this.pipsContainer) {
      this.pipsContainer.innerHTML = '';
      const labels = ['Cover', 'Index', ...this.projects.map((p) => p.number), 'Archive', 'More'];
      labels.forEach((lbl, idx) => {
        const pip = document.createElement('button');
        pip.type = 'button';
        pip.className = 'pj-pip';
        pip.title = lbl;
        pip.setAttribute('aria-label', `Jump to ${lbl}`);
        pip.addEventListener('click', () => this.goToStep(idx));
        this.pipsContainer.appendChild(pip);
      });
    }

    if (this.bookmarksEl) {
      this.bookmarksEl.innerHTML = '';
      this.projects.forEach((proj, idx) => {
        const bm = document.createElement('button');
        bm.type = 'button';
        bm.className = 'pj-bookmark';
        bm.style.setProperty('--bm-color', proj.bookmarkColor || proj.accentColor);
        bm.setAttribute('aria-label', `Jump to Project ${proj.number}: ${proj.title}`);
        bm.innerHTML = `<span>${proj.number}</span>`;
        bm.addEventListener('click', () => this.goToStep(idx + 2));
        this.bookmarksEl.appendChild(bm);
      });

      const archBm = document.createElement('button');
      archBm.type = 'button';
      archBm.className = 'pj-bookmark pj-bookmark--archive';
      archBm.style.setProperty('--bm-color', this.archiveChapter.accentColor);
      archBm.setAttribute('aria-label', 'Jump to Additional Projects Archive');
      archBm.innerHTML = '<span>ARC</span>';
      archBm.addEventListener('click', () => this.goToStep(this.archiveStep));
      this.bookmarksEl.appendChild(archBm);
    }
  }

  _bindEvents() {
    this._onWheel = (e) => {
      if (!this.isActive) return;

      const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1;
      const dx = (e.deltaX || 0) * scale;
      const dy = (e.deltaY || 0) * scale;
      const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;

      // Allow genuine inner scrollable content (e.g. mobile reader or compact laptops) to scroll before turning pages
      let node = e.target instanceof Element ? e.target : null;
      while (node && node !== this.section) {
        const style = window.getComputedStyle(node);
        const canScrollY = (style.overflowY === 'auto' || style.overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 4;
        if (canScrollY) {
          const atTop = node.scrollTop <= 1;
          const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 2;
          if ((delta > 0 && !atBottom) || (delta < 0 && !atTop)) {
            return;
          }
          break;
        }
        node = node.parentElement;
      }

      e.preventDefault();
      if (Math.abs(delta) < 0.5) return;

      const now = performance.now();
      const gap = now - this._lastWheelEventMs;
      this._lastWheelEventMs = now;

      if (this._isAnimating || now < this._cooldownUntil) {
        this._wheelAccum = 0;
        return;
      }

      // Discard only brief leftover transition momentum without locking out continuous trackpad gestures
      if (this._awaitFreshScrollIntent) {
        if (gap < 140 && now - this._enteredAt < 650) {
          this._wheelAccum = 0;
          return;
        }
        this._awaitFreshScrollIntent = false;
        this._wheelAccum = 0;
      }

      const dir = delta > 0 ? 1 : -1;
      if (gap > 140 || (this._wheelGestureDir !== 0 && this._wheelGestureDir !== dir)) {
        this._wheelAccum = 0;
      }
      this._wheelGestureDir = dir;
      this._wheelAccum += delta;

      if (Math.abs(this._wheelAccum) < 28) return;
      this._wheelAccum = 0;
      if (dir > 0) this.nextStep();
      else this.prevStep();
    };

    this._onPointerMove = (e) => {
      if (this._isMobile || this.reducedMotion) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      this._targetPointer.x = THREE.MathUtils.clamp((e.clientX / vw) * 2 - 1, -1, 1);
      this._targetPointer.y = THREE.MathUtils.clamp((e.clientY / vh) * 2 - 1, -1, 1);
    };

    this._onTouchStart = (e) => {
      this._touchActive = Boolean(this.isActive && !this._isAnimating && performance.now() >= this._cooldownUntil);
      this._touchStartY = e.touches[0]?.clientY || 0;
    };

    this._onTouchMove = (e) => {
      if (!this._touchActive || !this.isActive || this._isAnimating || performance.now() < this._cooldownUntil) return;
      const curY = e.touches[0]?.clientY || 0;
      const delta = this._touchStartY - curY;
      // In single-page mobile reader mode, let the user scroll vertically freely through project content;
      // only flip chapters on strong deliberate swipe when already at top/bottom boundary.
      if (this._isMobile && this.section) {
        const maxScroll = Math.max(0, this.section.scrollHeight - this.section.clientHeight);
        const atTop = this.section.scrollTop <= 2;
        const atBottom = maxScroll <= 2 || this.section.scrollTop >= maxScroll - 4;
        if ((delta > 0 && !atBottom) || (delta < 0 && !atTop) || Math.abs(delta) < 68) {
          return;
        }
      } else if (Math.abs(delta) < 34) {
        return;
      }
      this._touchActive = false;
      this._awaitFreshScrollIntent = false;
      if (delta > 0) this.nextStep();
      else this.prevStep();
    };

    this._onKeyDown = (e) => {
      if (!this.isActive) return;
      if (e.key === 'Escape') {
        this.exitToExpertise();
        return;
      }
      if (this._isAnimating) return;
      if (['ArrowDown', 'ArrowRight', 'PageDown', 'Space', ' '].includes(e.key)) {
        e.preventDefault();
        this.nextStep();
      } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        this.prevStep();
      }
    };

    this._onResize = () => {
      const wasMobile = this._isMobile;
      this._isMobile = window.innerWidth <= MOBILE_BP;
      if (this.renderer && this.camera) {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        if (this.giantPageMesh?.visible || this.giantShadowMesh?.visible) {
          this._syncGiantPageDimensions(this._pose.cameraZ);
        }
        this._updateCameraFraming(true);
        this._applyPose();
        this._syncSpreadStageBounds();
      }
      if (this.isActive && !this._isAnimating && this.currentStep === 0 && !this._isMobile) {
        if (window.innerWidth >= DESK_BP) {
          this._showDeskOverlays(false);
        } else {
          this._hideDeskOverlays(false);
        }
      }
      if (wasMobile !== this._isMobile && this.isActive) {
        if (this._isMobile) {
          this._stopPolaroidFloat();
          this._stopRenderLoop();
          this._renderMobileReader();
        } else {
          this._startRenderLoop();
          this._syncSpreadStageBounds();
        }
      }
    };

    this.section?.addEventListener('wheel', this._onWheel, { passive: false });
    this.section?.addEventListener('touchstart', this._onTouchStart, { passive: true });
    this.section?.addEventListener('touchmove', this._onTouchMove, { passive: true });
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('resize', this._onResize);

    this.brandBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      if (!this._isAnimating) this.onReturnHome?.();
    });
    this.backExpBtn?.addEventListener('click', () => {
      if (!this._isAnimating) this.exitToExpertise();
    });
    this.skipBtn?.addEventListener('click', () => this.skipProjects());
    this.prevBtn?.addEventListener('click', () => this.prevStep());
    this.nextBtn?.addEventListener('click', () => this.nextStep());
    this.canvas?.addEventListener('click', () => {
      if (this.isActive && !this._isAnimating && this.currentStep === 0) {
        this.nextStep();
      }
    });
  }

  _getTargetCameraDistances() {
    const vw = window.innerWidth;
    const vh = Math.max(1, window.innerHeight);
    const aspect = vw / vh;
    const vFovRad = THREE.MathUtils.degToRad(this.camera?.fov || 34);
    const halfTan = Math.tan(vFovRad * 0.5);

    const safeHeightRatio = Math.max(0.56, Math.min(0.76, (vh - 168) / vh));
    const safeWidthRatio = 0.82;

    const openTotalW = COVER_W * 2 + 0.18;
    const distW = openTotalW / (safeWidthRatio * 2 * halfTan * aspect);
    const distH = COVER_H / (safeHeightRatio * 2 * halfTan);
    const openZ = Math.max(distW, distH, 7.2);

    // Closed cover on Creative Archive desk (Step 0): prominent center book clear of left/right columns
    let closedZ = openZ * 1.04;
    if (vw >= DESK_BP) {
      const deskCenterW = COVER_W / (0.37 * 2 * halfTan * aspect);
      const deskCenterH = COVER_H / (0.64 * 2 * halfTan);
      closedZ = Math.max(deskCenterW, deskCenterH, 6.8);
    }
    return { closedZ, openZ };
  }

  _updateCameraFraming(immediate = true) {
    if (!this.camera) return;
    const { closedZ, openZ } = this._getTargetCameraDistances();
    const isOpen = this.currentStep >= 1 && this.currentStep <= this.totalSpreads;
    const targetZ = isOpen ? openZ : closedZ;
    if (immediate) {
      this._pose.camX = 0;
      this._pose.camY = 0;
      this._pose.cameraZ = targetZ;
    }
    this.camera.position.set(this._pose.camX, this._pose.camY, this._pose.cameraZ);
  }

  _nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(resolve));
  }

  _warmUpTexturesAndShaders() {
    if (!this.renderer || !this.scene || !this.camera) return;

    const initTex = (tex) => {
      if (tex && typeof this.renderer.initTexture === 'function') {
        this.renderer.initTexture(tex);
      }
    };

    if (this.cardTextures) {
      initTex(this.cardTextures.backTex);
      (this.cardTextures.frontTextures || []).forEach(initTex);
    }
    if (this.giantBackTex) initTex(this.giantBackTex);
    if (this.coverAssets) {
      Object.values(this.coverAssets).forEach(initTex);
    }
    this.ivoryPages.forEach((p) => {
      initTex(p?.left);
      initTex(p?.right);
    });

    const prevGiant = this.giantPageMesh?.visible ?? false;
    const prevGiantShadow = this.giantShadowMesh?.visible ?? false;
    const prevBack = this.backCoverMesh?.visible ?? false;
    const prevSpine = this.spineMesh?.visible ?? false;
    const prevFront = this.frontCoverPivot?.visible ?? false;
    const prevRightStack = this.rightStackMesh?.visible ?? false;
    const prevLeftStack = this.leftStackMesh?.visible ?? false;
    const prevRightPage = this.rightPageMesh?.visible ?? false;
    const prevLeftPage = this.leftPageMesh?.visible ?? false;
    const prevTurn = this.turningSheetMesh?.visible ?? false;

    if (this.giantPageMesh) this.giantPageMesh.visible = true;
    if (this.giantShadowMesh) this.giantShadowMesh.visible = true;
    if (this.backCoverMesh) this.backCoverMesh.visible = true;
    if (this.spineMesh) this.spineMesh.visible = true;
    if (this.frontCoverPivot) this.frontCoverPivot.visible = true;
    if (this.rightStackMesh) this.rightStackMesh.visible = true;
    if (this.leftStackMesh) this.leftStackMesh.visible = true;
    if (this.rightPageMesh) this.rightPageMesh.visible = true;
    if (this.leftPageMesh) this.leftPageMesh.visible = true;
    if (this.turningSheetMesh) this.turningSheetMesh.visible = true;

    this.renderer.compile(this.scene, this.camera);
    if (!this.isActive && this.section?.classList.contains('is-hidden')) {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.giantPageMesh) this.giantPageMesh.visible = prevGiant;
    if (this.giantShadowMesh) this.giantShadowMesh.visible = prevGiantShadow;
    if (this.backCoverMesh) this.backCoverMesh.visible = prevBack;
    if (this.spineMesh) this.spineMesh.visible = prevSpine;
    if (this.frontCoverPivot) this.frontCoverPivot.visible = prevFront;
    if (this.rightStackMesh) this.rightStackMesh.visible = prevRightStack;
    if (this.leftStackMesh) this.leftStackMesh.visible = prevLeftStack;
    if (this.rightPageMesh) this.rightPageMesh.visible = prevRightPage;
    if (this.leftPageMesh) this.leftPageMesh.visible = prevLeftPage;
    if (this.turningSheetMesh) this.turningSheetMesh.visible = prevTurn;
  }

  async preload() {
    if (this._preloadDone) return Promise.resolve();
    if (this._preloadPromise) return this._preloadPromise;
    this._preloadPromise = (async () => {
      try {
        await Promise.race([
          document.fonts?.ready || Promise.resolve(),
          new Promise((r) => setTimeout(r, 900)),
        ]);
      } catch {
        // ignore font wait errors
      }

      if (this.cardTextureBuilder && !this.cardTextures) {
        const expCards = Array.from(document.querySelectorAll('.exp-card'));
        this.cardTextures = await this.cardTextureBuilder.buildAll(expCards);
        this.giantBackTex = this.cardTextureBuilder.buildGiantPageBackTexture();
        if (this.giantPageUniforms && this.giantBackTex) {
          this.giantPageUniforms.uBackTex.value = this.giantBackTex;
        }
        await this._nextFrame();
      }

      // Refresh cover & spine typography once loaded fonts are settled
      if (this.textureBuilder && !this._fontsSyncedCover) {
        this._fontsSyncedCover = true;
        const old = [...(this.textureBuilder._textures || [])];
        this.textureBuilder._textures = [];
        this.coverAssets = this.textureBuilder.buildHardcoverAssets();
        await this._nextFrame();
        this._buildPaperSetTextures();

        if (this._orangeMat) {
          this._orangeMat.bumpMap = this.coverAssets.bumpTex;
          this._orangeMat.needsUpdate = true;
        }
        if (this._frontFaceMat) {
          this._frontFaceMat.map = this.coverAssets.frontCoverTex;
          this._frontFaceMat.bumpMap = this.coverAssets.bumpTex;
          this._frontFaceMat.needsUpdate = true;
        }
        if (this._endpaperMat) {
          this._endpaperMat.map = this.coverAssets.endpaperTex;
          this._endpaperMat.needsUpdate = true;
        }
        if (this._spineMat) {
          this._spineMat.map = this.coverAssets.spineTex;
          this._spineMat.bumpMap = this.coverAssets.bumpTex;
          this._spineMat.needsUpdate = true;
        }
        if (this._edgeMat) {
          this._edgeMat.map = this.coverAssets.pageEdgeTex;
          this._edgeMat.needsUpdate = true;
        }

        const safeIdx = Math.max(0, Math.min(this.ivoryPages.length - 1, this.currentStep - 1));
        this._syncRestingPaperTextures(safeIdx);

        for (const t of old) t?.dispose();
        await this._nextFrame();
      }

      this._warmUpTexturesAndShaders();

      getDeskPolaroids().forEach((p) => {
        if (p.screenshotSrc && !this._preloadedUrls.has(p.screenshotSrc)) {
          this._preloadedUrls.add(p.screenshotSrc);
          const img = new Image();
          img.src = p.screenshotSrc;
        }
      });
      this._preloadAdjacentAssets(1);
      this._preloadAdjacentAssets(2);
      this._preloadDone = true;
    })();
    return this._preloadPromise;
  }

  _setCoverOpacity(alpha, transparentMode = true) {
    const mats = [this._orangeMat, this._frontFaceMat, this._endpaperMat, this._spineMat];
    for (const m of mats) {
      if (!m) continue;
      m.transparent = transparentMode;
      m.opacity = alpha;
    }
  }

  _setCoverPartOpacities(frontAlpha, backAlpha, spineAlpha, transparentMode = true) {
    if (this._frontFaceMat) {
      this._frontFaceMat.transparent = transparentMode;
      this._frontFaceMat.opacity = frontAlpha;
    }
    if (this._endpaperMat) {
      this._endpaperMat.transparent = transparentMode;
      this._endpaperMat.opacity = Math.max(frontAlpha, backAlpha);
    }
    if (this._orangeMat) {
      this._orangeMat.transparent = transparentMode;
      this._orangeMat.opacity = Math.max(frontAlpha, backAlpha, spineAlpha);
    }
    if (this._spineMat) {
      this._spineMat.transparent = transparentMode;
      this._spineMat.opacity = spineAlpha;
    }
  }

  _adaptRenderQuality(now) {
    if (!this.renderer || this._isMobile) return;
    if (this._lastFrameMs > 0) {
      const dtMs = Math.min(80, Math.max(4, now - this._lastFrameMs));
      this._emaFrameMs = this._emaFrameMs * 0.9 + dtMs * 0.1;
      if (this._emaFrameMs > 20.5 && this._currentDpr > 1.05) {
        this._currentDpr = Math.max(1.0, this._currentDpr - 0.25);
        this.renderer.setPixelRatio(this._currentDpr);
        this._dofScale = 0.0;
        this._emaFrameMs = 16.6;
      }
    }
    this._lastFrameMs = now;
  }

  _updateHeroCardsFromStates(cardStates, cardWorlds) {
    for (let i = 0; i < this.heroCards.length; i++) {
      const hc = this.heroCards[i];
      const st = cardStates[i];
      const cw = cardWorlds[i];
      if (!hc || !st || !cw) continue;

      hc.mesh.position.set(st.x, st.y, st.z);
      hc.mesh.rotation.order = 'YXZ';
      hc.mesh.rotation.set(st.rotX, st.rotY, st.rotZ);
      hc.mesh.scale.setScalar(cw.scaleW * st.scale);
      hc.uniforms.uBend.value = st.bend;
      hc.uniforms.uPhase.value = st.phase;
      hc.uniforms.uOpacity.value = st.opacity;
      hc.uniforms.uSheenMix.value = st.sheen;
    }
  }

  _showDeskOverlays(animated = true) {
    if (!this.deskStage) return;
    this._deskTl?.kill();
    this._stopPolaroidFloat();

    if (this._isMobile || window.innerWidth < DESK_BP) {
      this.deskStage.classList.add('is-hidden');
      return;
    }

    this.deskStage.classList.remove('is-hidden');
    const polaroids = Array.from(this.deskRightEl?.querySelectorAll('.pj-polaroid') || []);

    if (!animated || this.reducedMotion) {
      if (this.deskLeftEl) gsap.set(this.deskLeftEl, { x: 0, y: 0, opacity: 1 });
      polaroids.forEach((el) => {
        const tilt = Number(el.dataset.pjTilt) || 0;
        gsap.set(el, { x: 0, y: 0, rotation: tilt, opacity: 1 });
      });
      this._startPolaroidFloat();
      return;
    }

    const dTl = gsap.timeline({
      onComplete: () => this._startPolaroidFloat(),
    });
    this._deskTl = dTl;

    if (this.deskLeftEl) {
      dTl.fromTo(
        this.deskLeftEl,
        { x: -34, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.54, ease: 'power3.out' },
        0
      );
    }
    if (polaroids.length) {
      dTl.fromTo(
        polaroids,
        {
          x: 48,
          rotation: (_, el) => (Number(el.dataset.pjTilt) || 0) + 2.4,
          opacity: 0,
        },
        {
          x: 0,
          rotation: (_, el) => Number(el.dataset.pjTilt) || 0,
          opacity: 1,
          duration: 0.56,
          stagger: 0.08,
          ease: 'power3.out',
        },
        0.04
      );
    }
  }

  _hideDeskOverlays(animated = true) {
    this._deskTl?.kill();
    this._stopPolaroidFloat();
    if (!this.deskStage) return;

    if (!animated || this.reducedMotion || this._isMobile || window.innerWidth < DESK_BP) {
      this.deskStage.classList.add('is-hidden');
      return;
    }

    const polaroids = Array.from(this.deskRightEl?.querySelectorAll('.pj-polaroid') || []);
    const dTl = gsap.timeline({
      onComplete: () => {
        this.deskStage?.classList.add('is-hidden');
      },
    });
    this._deskTl = dTl;

    if (this.deskLeftEl) {
      dTl.to(this.deskLeftEl, { x: -42, opacity: 0, duration: 0.36, ease: 'power2.in' }, 0);
    }
    if (polaroids.length) {
      dTl.to(
        polaroids,
        {
          x: 56,
          rotation: (_, el) => (Number(el.dataset.pjTilt) || 0) + 3,
          opacity: 0,
          stagger: 0.04,
          duration: 0.38,
          ease: 'power2.in',
        },
        0
      );
    }
  }

  _updateStackExpansion(stackState, cardScaleX, cardScaleY) {
    if (!this.stackGroup || !this.journalRoot) return;
    this.journalRoot.updateMatrixWorld(true);

    const bookWorldMat = this.journalRoot.matrixWorld;
    const bookQuat = this.journalRoot.quaternion;
    const spreadArch = Math.sin(Math.min(1, Math.max(0, stackState.spread)) * Math.PI);
    const scaleX = THREE.MathUtils.lerp(cardScaleX, 1.0, stackState.scaleMix);
    const scaleY = THREE.MathUtils.lerp(cardScaleY, 1.0, stackState.scaleMix);
    const localX = THREE.MathUtils.lerp(COVER_W * 0.5, PW * 0.5 + 0.01, stackState.scaleMix);

    for (let i = 0; i < this.stackLeaves.length; i++) {
      const s = this.stackLeaves[i];
      // Strictly ordered back-to-front expansion within [-STACK_D .. -0.002] with zero cross-clipping
      const baseDeckZ = (s.norm - 0.5) * 0.036;
      const targetZ = THREE.MathUtils.lerp(baseDeckZ, s.stackZLocal, stackState.scaleMix);
      this._tmpVecA.set(localX, 0, targetZ).applyMatrix4(bookWorldMat);

      s.mesh.position.copy(this._tmpVecA);
      s.mesh.quaternion.copy(bookQuat);
      s.mesh.scale.set(scaleX, scaleY, 1.0);

      s.uniforms.uBend.value = spreadArch * 0.05;
      s.uniforms.uFlutter.value = 0.0;
      s.uniforms.uPhase.value = s.norm * 1.4 + stackState.phaseTime;
      s.uniforms.uOpacity.value = stackState.opacity;
      s.uniforms.uDofStrength.value = 0.0;
    }
  }

  /**
   * Executes the 3.00-second Giant Page Turn transition (WHAT I DO -> PROJECT JOURNAL):
   * - 0–0.5s: Bottom-right corner gently lifts
   * - 0.5–1.5s: Page curls diagonally with realistic paper curvature & soft shadow
   * - 1.5–2.5s: Entire page turns smoothly toward upper-left, revealing pre-rendered Journal underneath
   * - 2.5–3.0s: Page exits completely and Projects interface settles naturally
   */
  async playTransitionFromExpertise({ expertiseScene, onCoverTakeover, onComplete } = {}) {
    if (!this.section) {
      onCoverTakeover?.();
      onComplete?.();
      return;
    }

    this._tl?.kill();
    this._deskTl?.kill();
    this._revealTl?.kill();
    this._stopPolaroidFloat();
    this._stopRenderLoop();
    this._isAnimating = true;
    // Keep Projects interactions & foreground UI disabled until onComplete finishes
    this.isActive = false;
    this._isMobile = window.innerWidth <= MOBILE_BP;
    this.currentStep = 0;
    this._awaitFreshScrollIntent = true;
    this._touchActive = false;
    this._lastWheelEventMs = performance.now();

    await this.preload();
    const snapshot = expertiseScene?.captureTransitionSnapshot();

    this.section.classList.remove('is-hidden', 'is-closing-popup');
    this.section.classList.add('is-visible', 'is-metamorphosing', 'is-ui-locked');
    this.spreadStage?.classList.remove('is-visible');
    if (this.bookmarksEl) this.bookmarksEl.classList.remove('is-visible');
    this._hideDeskOverlays(false);

    if (this.reducedMotion) {
      onCoverTakeover?.();
      this._applyImmediateStep();
      this._tl = gsap.fromTo(
        this.section,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.35,
          ease: 'power2.out',
          onComplete: () => {
            this.section?.classList.remove('is-metamorphosing', 'is-ui-locked');
            this.isActive = true;
            this._isAnimating = false;
            this._awaitFreshScrollIntent = true;
            this._cooldownUntil = performance.now() + 650;
            this.scrollLock?.unlock();
            onComplete?.();
          },
        }
      );
      return;
    }

    if (this._isMobile || !this.renderer) {
      this._syncRestingPaperTextures(0);
      this._renderMobileReader();
      this._updateControlsUI();
      this.section.style.backgroundColor = JOURNAL_THEME.bgCream;
      gsap.set(this.section, { opacity: 0 });
      this._tl = gsap.to(this.section, {
        opacity: 1,
        duration: 0.55,
        ease: 'power2.out',
        onComplete: () => {
          onCoverTakeover?.();
          this.section?.classList.remove('is-metamorphosing', 'is-ui-locked');
          this.section.style.opacity = '';
          this.isActive = true;
          this._isAnimating = false;
          this._awaitFreshScrollIntent = true;
          this._cooldownUntil = performance.now() + 650;
          this.scrollLock?.unlock();
          onComplete?.();
        },
      });
      return;
    }

    // Build exact snapshot texture of the entire #expertise interface (blue paper + ribbon + nav + 4 cards)
    const pageTex = this.cardTextureBuilder?.buildExpertisePageSnapshotTexture(snapshot);
    if (this._cachedExpertisePageTex && this._cachedExpertisePageTex !== pageTex) {
      this._cachedExpertisePageTex.dispose();
    }
    this._cachedExpertisePageTex = pageTex || null;

    if (this.giantPageUniforms && pageTex) {
      this.giantPageUniforms.uFrontTex.value = pageTex;
    }
    if (this.giantPageUniforms && this.giantBackTex) {
      this.giantPageUniforms.uBackTex.value = this.giantBackTex;
    }

    const { closedZ } = this._getTargetCameraDistances();
    this._syncGiantPageDimensions(closedZ);

    // Pre-render the entire Projects Creative Archive underneath BEFORE frame 0
    this.section.style.backgroundColor = JOURNAL_THEME.bgCream;
    const domBackdrop = this.section.querySelector('.pj-backdrop');
    if (domBackdrop) domBackdrop.style.opacity = '1';

    this._curTilt.x = 0;
    this._curTilt.y = 0;
    this._isBindingCover = false;
    this._pose.bookX = -COVER_W * 0.5;
    this._pose.bookY = 0;
    this._pose.bookZ = 0;
    this._pose.bookTiltX = -0.10;
    this._pose.bookRotY = 0.17;
    this._pose.bookScale = 1.0;
    this._pose.coverAngle = 0;
    this._pose.camX = 0;
    this._pose.camY = 0;
    this._pose.cameraZ = closedZ;
    this._pose.shadowOpacity = 0.28;

    if (this.backCoverMesh) this.backCoverMesh.visible = true;
    if (this.spineMesh) this.spineMesh.visible = true;
    if (this.frontCoverPivot) this.frontCoverPivot.visible = true;
    if (this.rightStackMesh) this.rightStackMesh.visible = true;
    this._setCoverOpacity(1, false);
    this._syncRestingPaperTextures(0);
    // Keep all foreground typography, photographs, navbar & controls hidden during the Giant Page Turn
    this._hideDeskOverlays(false);
    this._stopPolaroidFloat();
    this._updateControlsUI();
    this._applyPose();

    const navEl = this.section.querySelector('.pj-nav');
    const controlsEl = this.section.querySelector('.pj-controls');

    const turnState = { progress: 0.0 };
    if (this.giantPageMesh && this.giantPageUniforms) {
      this.giantPageUniforms.uProgress.value = 0.0;
      this.giantPageUniforms.uOpacity.value = 1.0;
      this.giantPageMesh.visible = true;
    }
    if (this.giantShadowMesh && this.giantShadowUniforms) {
      this.giantShadowUniforms.uProgress.value = 0.0;
      this.giantShadowUniforms.uOpacity.value = 1.0;
      this.giantShadowMesh.visible = true;
    }

    // Paint frame 0 synchronously (flat Giant Page covering 100% of screen), then hide #expertise DOM
    this.renderer.render(this.scene, this.camera);
    expertiseScene?.hideCardsForThreeTakeover();
    onCoverTakeover?.();

    // Advance GSAP ticker once so synchronous snapshot/shader compile doesn't jump frame 1,
    // while keeping normal lagSmoothing so slow GPUs still progress at real wall-clock speed (~3.0s)
    gsap.ticker.tick();
    gsap.ticker.lagSmoothing(500, 33);

    const tl = gsap.timeline({
      onUpdate: () => {
        if (this.giantPageUniforms) this.giantPageUniforms.uProgress.value = turnState.progress;
        if (this.giantShadowUniforms) this.giantShadowUniforms.uProgress.value = turnState.progress;
        this._applyPose();
        this.renderer?.render(this.scene, this.camera);
      },
      onComplete: () => {
        gsap.ticker.lagSmoothing(500, 33);
        if (this.giantPageMesh) this.giantPageMesh.visible = false;
        if (this.giantShadowMesh) this.giantShadowMesh.visible = false;

        // Only after the Giant Page Turn finishes completely: reveal Projects UI & enable interactions
        this.section?.classList.remove('is-metamorphosing', 'is-ui-locked');
        this.isActive = true;
        this._isAnimating = false;
        this._awaitFreshScrollIntent = true;
        this._enteredAt = performance.now();
        this._lastWheelEventMs = performance.now();
        this._wheelAccum = 0;
        this._cooldownUntil = performance.now() + 260;

        this._showDeskOverlays(true);
        if (navEl) gsap.fromTo(navEl, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out', clearProps: 'transform,opacity' });
        if (controlsEl) gsap.fromTo(controlsEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out', clearProps: 'transform,opacity' });

        this.scrollLock?.unlock();
        this._startRenderLoop();
        onComplete?.();
      },
    });
    this._tl = tl;

    // 0.00s – 0.50s: Bottom-right corner gently lifts
    tl.to(turnState, { progress: 0.16, duration: 0.50, ease: 'power1.inOut' }, 0.0)
      // 0.50s – 1.50s: Diagonal curl sweeps smoothly with soft shadow
      .to(turnState, { progress: 0.52, duration: 1.00, ease: 'sine.inOut' }, 0.50)
      // 1.50s – 2.50s: Page turns smoothly toward upper-left revealing the Project Journal
      .to(turnState, { progress: 0.86, duration: 1.00, ease: 'power1.inOut' }, 1.50)
      // 2.50s – 3.00s: Page exits completely off upper-left & Projects interface settles
      .to(turnState, { progress: 1.00, duration: 0.50, ease: 'power2.out' }, 2.50);
  }

  /**
   * Direct fallback entrance when entering outside the 6-second transition.
   */
  enterFromExpertise({ startStep = 0 } = {}) {
    if (!this.section) return;
    this._tl?.kill();
    this._revealTl?.kill();
    this._isAnimating = true;
    this.isActive = true;
    this._isMobile = window.innerWidth <= MOBILE_BP;
    this.currentStep = startStep;
    this._awaitFreshScrollIntent = startStep === 0;
    this._touchActive = false;
    this._lastWheelEventMs = performance.now();

    this.preload();
    this._updateStageTheme(0);

    this.section.classList.remove('is-hidden', 'is-metamorphosing', 'is-closing-popup', 'is-ui-locked');
    this.spreadStage?.classList.remove('is-visible');

    const { closedZ } = this._getTargetCameraDistances();

    if (this._isMobile || this.reducedMotion) {
      if (this.reducedMotion) {
        this.currentStep = Math.max(1, startStep);
      }
      this.section.classList.add('is-visible');
      this._applyImmediateStep();
      this._isAnimating = false;
      this._enteredAt = performance.now();
      this._wheelAccum = 0;
      this._cooldownUntil = performance.now() + 240;
      this.scrollLock?.unlock();
      return;
    }

    // Creative Archive cover settled directly on desk
    this._pose.bookX = -COVER_W * 0.5;
    this._pose.bookY = 0;
    this._pose.bookZ = 0;
    this._pose.bookTiltX = -0.18;
    this._pose.bookRotY = -0.32;
    this._pose.bookScale = 0.90;
    this._pose.coverAngle = 0;
    this._pose.camX = 0;
    this._pose.camY = 0;
    this._pose.cameraZ = closedZ;
    this._pose.shadowOpacity = 0.1;

    this._syncRestingPaperTextures(0);
    this._applyPose();
    this._updateControlsUI();
    this._startRenderLoop();

    // Instant visible cream canvas matching Expertise's cream background transition
    this.section.classList.add('is-visible');
    if (startStep === 0) {
      this._showDeskOverlays(true);
    } else {
      this._hideDeskOverlays(false);
    }

    this._tl = gsap.timeline({
      onComplete: () => {
        this._isAnimating = false;
        this._awaitFreshScrollIntent = this.currentStep === 0;
        this._enteredAt = performance.now();
        this._lastWheelEventMs = performance.now();
        this._wheelAccum = 0;
        this._cooldownUntil = performance.now() + 260;
        this._updateControlsUI();
        this.scrollLock?.unlock();
      },
    });

    this._tl.to(this._pose, {
      bookRotY: 0.17,
      bookTiltX: -0.10,
      bookScale: 1,
      shadowOpacity: 0.28,
      duration: 0.85,
      ease: 'power3.out',
    });
  }

  exitToExpertise() {
    if (!this.isActive || this._isAnimating) return;
    this._tl?.kill();
    this._deskTl?.kill();
    this._revealTl?.kill();
    this._stopPolaroidFloat();
    this._stopRenderLoop();
    this._isAnimating = true;
    this.isActive = false;
    this._touchActive = false;
    this.scrollLock?.lock();
    this.spreadStage?.classList.remove('is-visible');
    if (this.bookmarksEl) this.bookmarksEl.classList.remove('is-visible');
    this._hideDeskOverlays(false);
    this.section?.classList.add('is-metamorphosing', 'is-ui-locked');

    const domBackdrop = this.section.querySelector('.pj-backdrop');

    if (this._isMobile || this.reducedMotion) {
      const done = () => {
        gsap.ticker.lagSmoothing(500, 33);
        this.isActive = false;
        this._stopRenderLoop();
        this._hideDeskOverlays(false);
        this.onReturnToExpertise?.();
        if (this.section) {
          this.section.style.backgroundColor = '';
          this.section.style.opacity = '';
        }
        if (domBackdrop) domBackdrop.style.opacity = '';
        this.section?.classList.add('is-hidden');
        this.section?.classList.remove('is-visible', 'is-metamorphosing', 'is-ui-locked');
        this._isAnimating = false;
        this.scrollLock?.unlock();
      };
      if (this.reducedMotion) {
        done();
      } else {
        gsap.to(this.section, { opacity: 0, duration: 0.36, ease: 'power2.inOut', onComplete: done });
      }
      return;
    }

    const { closedZ } = this._getTargetCameraDistances();
    const isOpen = this.currentStep >= 1;
    this._syncGiantPageDimensions(closedZ);

    if (this.giantPageUniforms && this._cachedExpertisePageTex) {
      this.giantPageUniforms.uFrontTex.value = this._cachedExpertisePageTex;
    }
    if (this.giantPageUniforms && this.giantBackTex) {
      this.giantPageUniforms.uBackTex.value = this.giantBackTex;
    }

    const turnState = { progress: 1.0 };
    if (this.giantPageMesh && this.giantPageUniforms) {
      this.giantPageUniforms.uProgress.value = 1.0;
      this.giantPageUniforms.uOpacity.value = 1.0;
      this.giantPageMesh.visible = true;
    }
    if (this.giantShadowMesh && this.giantShadowUniforms) {
      this.giantShadowUniforms.uProgress.value = 1.0;
      this.giantShadowUniforms.uOpacity.value = 1.0;
      this.giantShadowMesh.visible = true;
    }

    this._applyPose();
    this.renderer?.render(this.scene, this.camera);

    const turnStart = isOpen ? 0.32 : 0.0;
    // Cap lag spike from synchronous shader compile / snapshot upload so the 3.00s curl never snaps to 100%
    gsap.ticker.lagSmoothing(80, 16);

    const tl = gsap.timeline({
      onUpdate: () => {
        if (this.giantPageUniforms) this.giantPageUniforms.uProgress.value = turnState.progress;
        if (this.giantShadowUniforms) this.giantShadowUniforms.uProgress.value = turnState.progress;
        this._applyPose();
        this.renderer?.render(this.scene, this.camera);
      },
      onComplete: () => {
        gsap.ticker.lagSmoothing(500, 33);
        this.isActive = false;
        this._stopRenderLoop();
        if (this.giantPageMesh) this.giantPageMesh.visible = false;
        if (this.giantShadowMesh) this.giantShadowMesh.visible = false;
        if (this.spineMesh) {
          this.spineMesh.rotation.set(0, 0, 0);
          this.spineMesh.position.set(0, 0, 0);
          this.spineMesh.scale.set(1, 1, 1);
        }
        if (this.frontCoverPivot) this.frontCoverPivot.position.set(0, 0, 0.01);
        this._bindingFrontZ = 0;
        this._setCoverOpacity(1, false);
        this._hideDeskOverlays(false);
        this.onReturnToExpertise?.();
        if (this.section) {
          this.section.style.backgroundColor = '';
          this.section.style.opacity = '';
        }
        if (domBackdrop) domBackdrop.style.opacity = '';
        this.section?.classList.add('is-hidden');
        this.section?.classList.remove('is-visible', 'is-metamorphosing', 'is-ui-locked');
        this._isAnimating = false;
        this.scrollLock?.unlock();
      },
    });
    this._tl = tl;

    if (isOpen) {
      tl.to(
        this._pose,
        {
          coverAngle: 0,
          bookX: -COVER_W * 0.5,
          bookTiltX: -0.10,
          bookRotY: 0.17,
          camX: 0,
          camY: 0,
          cameraZ: closedZ,
          duration: 0.34,
          ease: 'power2.inOut',
        },
        0
      );
    }

    tl.to(
      turnState,
      { progress: 0.0, duration: 0.95, ease: 'power2.inOut' },
      turnStart
    );
  }

  hideForOutside() {
    gsap.ticker.lagSmoothing(500, 33);
    this._tl?.kill();
    this._deskTl?.kill();
    this._revealTl?.kill();
    this._stopPolaroidFloat();
    this._stopRenderLoop();
    this.isActive = false;
    this._isAnimating = false;
    this._isBindingCover = false;
    this._awaitFreshScrollIntent = false;
    this._touchActive = false;
    this._bindingFrontZ = 0;
    const domBackdrop = this.section?.querySelector('.pj-backdrop');
    if (this.section) {
      this.section.style.backgroundColor = '';
      this.section.style.opacity = '';
    }
    if (domBackdrop) domBackdrop.style.opacity = '';
    if (this.giantPageMesh) this.giantPageMesh.visible = false;
    if (this.giantShadowMesh) this.giantShadowMesh.visible = false;
    if (this.backCoverMesh) {
      this.backCoverMesh.visible = true;
      this.backCoverMesh.position.z = 0;
      this.backCoverMesh.scale.setScalar(1);
    }
    if (this.spineMesh) {
      this.spineMesh.visible = true;
      this.spineMesh.rotation.set(0, 0, 0);
      this.spineMesh.position.set(0, 0, 0);
      this.spineMesh.scale.set(1, 1, 1);
    }
    if (this.frontCoverPivot) {
      this.frontCoverPivot.visible = true;
      this.frontCoverPivot.position.set(0, 0, 0.01);
    }
    if (this.rightStackMesh) {
      this.rightStackMesh.visible = true;
      this.rightStackMesh.position.set(0, 0, 0);
      this.rightStackMesh.scale.set(1, 1, 1);
    }
    this._setCoverOpacity(1, false);
    this.spreadStage?.classList.remove('is-visible');
    this._hideDeskOverlays(false);
    this.section?.classList.add('is-hidden');
    this.section?.classList.remove('is-visible', 'is-metamorphosing', 'is-closing-popup', 'is-ui-locked');
  }

  /**
   * Phase 1 of the Pop-Up Book transition (0.00s -> ~0.72s):
   * Fades journal UI chrome, gently centers & zooms the book, and closes the
   * hardbound orange cover cleanly before handing over to PopUpBookTransition.
   */
  playPopUpCloseForCodingCity({ onCoverClosed } = {}) {
    if (!this.isActive || this._isAnimating) return;
    this._tl?.kill();
    this._deskTl?.kill();
    this._revealTl?.kill();
    this._stopPolaroidFloat();
    this._isAnimating = true;
    this._awaitFreshScrollIntent = false;

    this.section?.classList.add('is-closing-popup', 'is-ui-locked');
    this.spreadStage?.classList.remove('is-visible');
    if (this.bookmarksEl) this.bookmarksEl.classList.remove('is-visible');
    if (this.turningSheetMesh) this.turningSheetMesh.visible = false;
    if (this.leftUniforms) this.leftUniforms.uTurnShadow.value = 0;
    if (this.rightUniforms) this.rightUniforms.uTurnShadow.value = 0;
    this._hideDeskOverlays(this.currentStep === 0);

    if (this._isMobile || this.reducedMotion || !this.renderer) {
      onCoverClosed?.({ coverAssets: this.coverAssets });
      return;
    }

    const { closedZ } = this._getTargetCameraDistances();
    const wasOpen = this.currentStep >= 1;
    const closeDur = wasOpen ? 0.72 : 0.48;

    if (this.section) {
      this.section.style.backgroundColor = '#ede5d6';
    }

    this._tl = gsap.timeline({
      onComplete: () => {
        onCoverClosed?.({ coverAssets: this.coverAssets });
      },
    });

    this._tl.to(this._pose, {
      coverAngle: 0,
      bookX: -COVER_W * 0.5,
      bookY: 0,
      bookZ: 0,
      bookTiltX: -0.15,
      bookRotY: 0,
      bookScale: 1,
      camX: 0,
      camY: 0,
      cameraZ: closedZ * 0.88,
      shadowOpacity: 0.26,
      duration: closeDur,
      ease: 'power2.inOut',
    });
  }

  skipProjects() {
    if (!this.isActive || this._isAnimating) return;
    this.onSkipToNextSection?.();
  }

  nextStep() {
    if (!this.isActive || this._isAnimating) return;
    if (this.currentStep >= this.totalSpreads) {
      this.onSkipToNextSection?.();
      return;
    }
    this.goToStep(this.currentStep + 1);
  }

  pauseForNextSection() {
    this.hideForOutside();
  }

  restoreFromNextSection() {
    if (!this.section) return;
    this.preload();
    this.isActive = true;
    this._isAnimating = false;
    this._enteredAt = performance.now();
    this._wheelAccum = 0;
    this._cooldownUntil = performance.now() + 260;
    this._awaitFreshScrollIntent = false;
    this.scrollLock?.unlock();
    this.section.classList.remove('is-hidden', 'is-metamorphosing', 'is-closing-popup', 'is-ui-locked');
    this.section.classList.add('is-visible');
    this.currentStep = this.totalSpreads;
    this._applyImmediateStep();
    this._startRenderLoop();
    gsap.fromTo(this.section, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' });
  }

  prevStep() {
    if (!this.isActive || this._isAnimating) return;
    if (this.currentStep <= 0) {
      this.exitToExpertise();
      return;
    }
    this.goToStep(this.currentStep - 1);
  }

  goToStep(targetStep) {
    const clamped = Math.max(0, Math.min(this.totalSpreads, targetStep));
    if (!this.isActive || this._isAnimating || clamped === this.currentStep) return;

    const fromStep = this.currentStep;
    this._isAnimating = true;
    this._revealTl?.kill();

    if (this._isMobile || this.reducedMotion) {
      this.currentStep = clamped;
      this._applyImmediateStep();
      this._isAnimating = false;
      this._cooldownUntil = performance.now() + 220;
      return;
    }

    // Fade out active spread DOM neatly right before curl moves paper
    this.spreadStage?.classList.remove('is-visible');

    const { closedZ, openZ } = this._getTargetCameraDistances();
    this._tl?.kill();

    // Open Cover (0 -> 1): Slide Polaroids & left editorial copy out while zooming slightly in & opening cover
    if (fromStep === 0 && clamped === 1) {
      this.currentStep = 1;
      this._hideDeskOverlays(true);
      this._syncRestingPaperTextures(0);
      this._updateStageTheme(1);
      this._tl = gsap.timeline({
        onComplete: () => this._onSpreadSettled(),
      });
      this._tl.to(this._pose, {
        coverAngle: Math.PI * 0.985,
        bookX: 0,
        bookTiltX: -0.03,
        bookRotY: 0,
        camX: 0,
        camY: 0,
        cameraZ: openZ,
        shadowOpacity: 0.3,
        duration: 0.96,
        ease: 'power2.inOut',
      });
      return;
    }

    // Close Front Cover (1 -> 0): Restore Creative Archive desk scene cleanly
    if (fromStep === 1 && clamped === 0) {
      this.currentStep = 0;
      this._updateStageTheme(0);
      this._tl = gsap.timeline({
        onComplete: () => this._onSpreadSettled(),
      });
      this._tl
        .to(this._pose, {
          coverAngle: 0,
          bookX: -COVER_W * 0.5,
          bookTiltX: -0.10,
          bookRotY: 0.17,
          camX: 0,
          camY: 0,
          cameraZ: closedZ,
          shadowOpacity: 0.28,
          duration: 0.92,
          ease: 'power2.inOut',
        })
        .call(() => this._showDeskOverlays(true), null, 0.44);
      return;
    }

    // Double-Page Spread Curls
    this._runSpreadCurls(fromStep, clamped);
  }

  _runSpreadCurls(fromStep, toStep) {
    if (fromStep === 0 && toStep > 1) {
      const { openZ } = this._getTargetCameraDistances();
      this.currentStep = 1;
      this._hideDeskOverlays(true);
      this._syncRestingPaperTextures(0);
      this._tl = gsap.to(this._pose, {
        coverAngle: Math.PI * 0.985,
        bookX: 0,
        bookTiltX: -0.03,
        bookRotY: 0,
        camX: 0,
        camY: 0,
        cameraZ: openZ,
        shadowOpacity: 0.3,
        duration: 0.68,
        ease: 'power2.inOut',
        onComplete: () => this._runSpreadCurls(1, toStep),
      });
      return;
    }

    const forward = toStep > fromStep;
    const count = Math.abs(toStep - fromStep);
    const leafDur = count === 1 ? 0.9 : 0.38;

    const tl = gsap.timeline({
      onComplete: () => {
        if (this.turningSheetMesh) this.turningSheetMesh.visible = false;
        if (this.leftUniforms) this.leftUniforms.uTurnShadow.value = 0;
        if (this.rightUniforms) this.rightUniforms.uTurnShadow.value = 0;
        this.currentStep = toStep;
        this._syncRestingPaperTextures(Math.max(0, toStep - 1));
        this._onSpreadSettled();
      },
    });
    this._tl = tl;

    this._updateStageTheme(toStep);

    for (let k = 0; k < count; k++) {
      const sA = forward ? fromStep + k : fromStep - k;
      const sB = forward ? sA + 1 : sA - 1;
      const spreadA = Math.max(0, sA - 1);
      const spreadB = Math.max(0, sB - 1);
      const frontIdx = forward ? spreadA : spreadB;
      const backIdx = forward ? spreadB : spreadA;
      const tStart = k * (leafDur * 0.9);

      tl.call(
        () => {
          if (!this.turningSheetMesh) return;
          this.turningSheetMesh.visible = true;
          this.turningUniforms.uFrontTex.value = this.ivoryPages[frontIdx].right;
          this.turningUniforms.uBackTex.value = this.ivoryPages[backIdx].left;
          this.turningUniforms.uProgress.value = forward ? 0.0 : 1.0;

          this.leftUniforms.uPageTex.value = this.ivoryPages[frontIdx].left;
          this.rightUniforms.uPageTex.value = this.ivoryPages[backIdx].right;

          this.currentStep = sB;
          this._updateStackDepths(Math.max(0, sB - 1));
        },
        null,
        tStart
      );

      tl.to(
        this.turningUniforms.uProgress,
        {
          value: forward ? 1.0 : 0.0,
          duration: leafDur,
          ease: 'power2.inOut',
          onUpdate: () => {
            const p = this.turningUniforms.uProgress.value;
            const arch = Math.sin(p * Math.PI);
            if (p < 0.5) {
              this.rightUniforms.uTurnShadow.value = arch * 0.85;
              this.rightUniforms.uShadowSweep.value = 1.0 - p * 2.0;
              this.leftUniforms.uTurnShadow.value = 0;
            } else {
              this.leftUniforms.uTurnShadow.value = arch * 0.85;
              this.leftUniforms.uShadowSweep.value = (p - 0.5) * 2.0;
              this.rightUniforms.uTurnShadow.value = 0;
            }
          },
        },
        tStart
      );
    }
  }

  _preloadAdjacentAssets(step) {
    const urls = [];
    for (const s of [step - 1, step, step + 1]) {
      if (s >= 2 && s <= this.projects.length + 1) {
        const p = this.projects[s - 2];
        if (p?.screenshotSrc) urls.push(p.screenshotSrc);
        if (p?.secondaryScreenshotSrc) urls.push(p.secondaryScreenshotSrc);
      } else if (s === this.archiveStep) {
        this.archiveChapter.items.forEach((item) => {
          if (item.thumbnailSrc) urls.push(item.thumbnailSrc);
        });
      }
    }
    urls.forEach((src) => {
      if (!src || this._preloadedUrls.has(src)) return;
      this._preloadedUrls.add(src);
      const img = new Image();
      img.src = src;
    });
  }

  _updateStageTheme(step) {
    if (!this.section) return;
    let bg = JOURNAL_THEME.bgCream;
    if (step >= 2 && step <= this.projects.length + 1) {
      bg = this.projects[step - 2].stageBg || JOURNAL_THEME.bgCream;
    } else if (step === this.archiveStep) {
      bg = this.archiveChapter.stageBg || JOURNAL_THEME.bgCream;
    }
    this.section.style.backgroundColor = bg;
  }

  _onSpreadSettled() {
    this._isAnimating = false;
    this._wheelAccum = 0;
    this._cooldownUntil = performance.now() + 120;
    this._updateControlsUI();
    this._preloadAdjacentAssets(this.currentStep);

    if (this.currentStep >= 1 && this.currentStep <= this.totalSpreads) {
      this._syncSpreadStageBounds();
      this._renderSpreadContentAndAnimate();
    } else {
      this.spreadStage?.classList.remove('is-visible');
      if (this.currentStep === 0) {
        this._startPolaroidFloat();
      }
    }
  }

  _applyImmediateStep() {
    this.section?.classList.remove('is-closing-popup');
    const { closedZ, openZ } = this._getTargetCameraDistances();
    const isOpen = this.currentStep >= 1;
    this._pose.bookX = isOpen ? 0 : -COVER_W * 0.5;
    this._pose.bookY = 0;
    this._pose.bookTiltX = isOpen ? -0.03 : -0.10;
    this._pose.bookRotY = isOpen ? 0 : 0.17;
    this._pose.bookScale = 1;
    this._pose.coverAngle = isOpen ? Math.PI * 0.985 : 0;
    this._pose.camX = 0;
    this._pose.camY = 0;
    this._pose.cameraZ = isOpen ? openZ : closedZ;
    this._pose.shadowOpacity = isOpen ? 0.30 : 0.28;
    this._updateStageTheme(this.currentStep);
    this._syncRestingPaperTextures(Math.max(0, this.currentStep - 1));
    if (this.currentStep === 0) {
      this._showDeskOverlays(false);
    } else {
      this._hideDeskOverlays(false);
    }

    this._applyPose();
    this._updateControlsUI();

    if (this._isMobile) {
      this._renderMobileReader();
    } else {
      this.renderer?.render(this.scene, this.camera);
      if (this.currentStep >= 1 && this.currentStep <= this.totalSpreads) {
        this._syncSpreadStageBounds();
        this._renderSpreadContentAndAnimate(true);
      } else {
        this.spreadStage?.classList.remove('is-visible');
      }
    }
  }

  _syncRestingPaperTextures(spreadIdx) {
    const idx = Math.max(0, Math.min(this.ivoryPages.length - 1, spreadIdx));
    const entry = this.ivoryPages[idx];
    if (!entry || !this.leftUniforms || !this.rightUniforms) return;
    this.leftUniforms.uPageTex.value = entry.left;
    this.rightUniforms.uPageTex.value = entry.right;
    this._updateStackDepths(idx);
  }

  _updateStackDepths(spreadIdx) {
    if (!this.leftStackMesh || !this.rightStackMesh) return;
    const total = Math.max(1, this.ivoryPages.length - 1);
    const t = Math.min(1, Math.max(0, spreadIdx / total));
    this.leftStackMesh.scale.z = Math.max(0.08, t);
    this.rightStackMesh.scale.z = Math.max(0.08, 1.0 - t * 0.85);
  }

  _applyPose() {
    if (!this.journalRoot) return;

    const allowMouseTilt =
      this.isActive &&
      !this._isAnimating &&
      this.currentStep === 0 &&
      !this._isMobile &&
      !this.reducedMotion;
    const tx = allowMouseTilt ? this._targetPointer.x : 0;
    const ty = allowMouseTilt ? this._targetPointer.y : 0;
    this._curTilt.x += (tx - this._curTilt.x) * 0.08;
    this._curTilt.y += (ty - this._curTilt.y) * 0.08;

    const rotY = this._pose.bookRotY + this._curTilt.x * 0.055;
    const rotX = this._pose.bookTiltX - this._curTilt.y * 0.04;

    this.journalRoot.position.set(this._pose.bookX, this._pose.bookY, this._pose.bookZ || 0);
    this.journalRoot.rotation.set(rotX, rotY, 0);
    this.journalRoot.scale.setScalar(this._pose.bookScale);

    const normalizedAngle = this._isBindingCover
      ? this._pose.coverAngle
      : Math.min(Math.PI, (Math.max(0, this._pose.coverAngle) / (Math.PI * 0.985)) * Math.PI);
    const openT = THREE.MathUtils.clamp(normalizedAngle / Math.PI, 0, 1);

    if (this.frontCoverPivot) {
      // Hinge at +0.01 when closed, then travel cleanly around the spine to -STACK_D when open 180°
      // so the open front cover lies flush behind leftStackMesh instead of slicing through leftPageMesh.
      this.frontCoverPivot.position.z = this._isBindingCover
        ? 0.01 + (this._bindingFrontZ || 0)
        : THREE.MathUtils.lerp(0.01, -STACK_D, Math.sin(openT * Math.PI * 0.5));
      this.frontCoverPivot.rotation.y = -normalizedAngle;
    }

    if (this.spineMesh && !this._isBindingCover) {
      const phi = -openT * Math.PI * 0.5;
      this.spineMesh.rotation.y = phi;
      this.spineMesh.position.x = -(STACK_D * 0.5) * Math.sin(openT * Math.PI * 0.5);
      this.spineMesh.position.z = -(STACK_D * 0.5) * (1 - Math.cos(openT * Math.PI * 0.5));
    }

    const showOpen = !this._isBindingCover && normalizedAngle > 0.28;
    if (this.leftPageMesh) this.leftPageMesh.visible = showOpen;
    if (this.leftStackMesh) this.leftStackMesh.visible = showOpen;
    if (this.rightPageMesh && !this._isBindingCover) {
      this.rightPageMesh.visible = normalizedAngle > 0.08;
    }

    if (this.shadowPlane) {
      this.shadowPlane.material.opacity = this._pose.shadowOpacity;
      this.shadowPlane.position.x = this._pose.coverAngle > 1.2 ? 0 : COVER_W * 0.44;
      this.shadowPlane.scale.x = this._pose.coverAngle > 1.2 ? 1.14 : 0.68;
    }
    if (this.umbraPlane) {
      this.umbraPlane.material.opacity = this._pose.shadowOpacity * 1.15;
      this.umbraPlane.position.x = this._pose.coverAngle > 1.2 ? 0 : COVER_W * 0.48;
      this.umbraPlane.scale.x = this._pose.coverAngle > 1.2 ? 1.85 : 1.0;
    }

    if (this.camera) {
      this.camera.position.set(this._pose.camX, this._pose.camY, this._pose.cameraZ);
      this.camera.lookAt(0, 0, 0);
    }
  }

  _projectPageRect(x0, x1) {
    if (!this.camera || !this.journalRoot) return null;
    this.journalRoot.updateMatrixWorld(true);
    this.camera.updateMatrixWorld(true);

    const pts = [
      new THREE.Vector3(x0, PH * 0.5, 0.04),
      new THREE.Vector3(x1, PH * 0.5, 0.04),
      new THREE.Vector3(x0, -PH * 0.5, 0.04),
      new THREE.Vector3(x1, -PH * 0.5, 0.04),
    ];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    for (const p of pts) {
      p.applyMatrix4(this.journalRoot.matrixWorld);
      p.project(this.camera);
      const sx = (p.x * 0.5 + 0.5) * vw;
      const sy = (-p.y * 0.5 + 0.5) * vh;
      minX = Math.min(minX, sx);
      maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy);
      maxY = Math.max(maxY, sy);
    }
    return {
      left: minX,
      top: minY,
      width: Math.max(40, maxX - minX),
      height: Math.max(40, maxY - minY),
    };
  }

  _syncSpreadStageBounds() {
    if (!this.spreadStage || !this.leftPageEl || !this.rightPageEl || this._isMobile) return;
    const lRect = this._projectPageRect(-PW - 0.01, -0.01);
    const rRect = this._projectPageRect(0.01, PW + 0.01);

    if (!lRect || !rRect) return;

    Object.assign(this.leftPageEl.style, {
      left: `${lRect.left.toFixed(1)}px`,
      top: `${lRect.top.toFixed(1)}px`,
      width: `${lRect.width.toFixed(1)}px`,
      height: `${lRect.height.toFixed(1)}px`,
    });

    Object.assign(this.rightPageEl.style, {
      left: `${rRect.left.toFixed(1)}px`,
      top: `${rRect.top.toFixed(1)}px`,
      width: `${rRect.width.toFixed(1)}px`,
      height: `${rRect.height.toFixed(1)}px`,
    });

    if (this.bookmarksEl) {
      const rightEdge = Math.max(0, window.innerWidth - (rRect.left + rRect.width) + 12);
      Object.assign(this.bookmarksEl.style, {
        left: 'auto',
        right: `${rightEdge.toFixed(1)}px`,
        top: `${(rRect.top - 18).toFixed(1)}px`,
      });
    }
  }

  _splitLettersHTML(str) {
    return String(str)
      .split('')
      .map((ch) =>
        ch === ' ' ? `<span class="pj-char pj-char-space">&nbsp;</span>` : `<span class="pj-char">${ch}</span>`
      )
      .join('');
  }

  _renderTechChipsHTML(techKeys = []) {
    return techKeys
      .map((key) => {
        const item = JOURNAL_TECH_ICONS[key];
        if (!item) return '';
        return `
          <span class="pj-tech-chip" style="--chip-tint: ${item.tint}">
            <span class="pj-tech-icon" aria-hidden="true">${item.svg}</span>
            <span class="pj-tech-label">${item.label}</span>
          </span>
        `;
      })
      .join('');
  }

  _renderArchiveCardHTML(item) {
    const thumb = item.thumbnailSrc
      ? `<div class="pj-arc-thumb-wrap">${this._renderVisualMediaHTML(item.thumbnailSrc, `${item.title} visual`, item.visualKind || 'generated', { compact: true, imgClass: 'pj-arc-thumb-img' })}</div>`
      : `<div class="pj-arc-thumb-slot" style="--slot-accent: ${item.accentColor}"><span>${item.number}</span></div>`;
    return `
      <article class="pj-arc-card" style="--accent: ${item.accentColor}">
        <div class="pj-arc-card-bar"></div>
        <div class="pj-arc-head">
          <div class="pj-arc-title-wrap">
            <span class="pj-arc-num">${item.number}</span>
            <h3 class="pj-arc-title">${item.title}</h3>
          </div>
          <a class="pj-arc-link" href="${item.githubUrl}" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
        </div>
        <div class="pj-arc-body">
          ${thumb}
          <p class="pj-arc-desc">${item.description}</p>
        </div>
        <div class="pj-arc-tech">${this._renderTechChipsHTML(item.techStack)}</div>
      </article>
    `;
  }

  _renderSpreadContentAndAnimate(instant = false) {
    if (!this.spreadStage || !this.leftPageEl || !this.rightPageEl) return;
    const step = this.currentStep;
    this._preloadAdjacentAssets(step);

    if (step === 1) {
      // Spread 0: Prologue + Clickable Table of Contents (8 Featured + Archive + More To Come)
      this.leftPageEl.innerHTML = `
        <div class="pj-sheet-inner pj-sheet-intro">
          <span class="pj-eyebrow" style="--accent: ${JOURNAL_THEME.coverOrange}">${JOURNAL_INTRO.eyebrow}</span>
          <h2 class="pj-display-title">${this._splitLettersHTML(JOURNAL_INTRO.title)}</h2>
          <div class="pj-color-rule">
            <span style="background: ${JOURNAL_THEME.coverOrange}"></span>
            <span style="background: ${JOURNAL_THEME.butterYellow}"></span>
            <span style="background: ${JOURNAL_THEME.sageGreen}"></span>
          </div>
          <p class="pj-lead-copy">${JOURNAL_INTRO.summary}</p>
          <div class="pj-sheet-footer">
            <span class="pj-folio">01</span>
            <span class="pj-hint-copy">${JOURNAL_INTRO.hint}</span>
          </div>
        </div>
      `;

      const counts = getPublishedProjectCounts();
      this.rightPageEl.innerHTML = `
        <div class="pj-sheet-inner pj-sheet-index">
          <div class="pj-proj-head">
            <span class="pj-eyebrow" style="--accent: ${JOURNAL_THEME.sageGreen}">TABLE OF CONTENTS · VOL. 01</span>
            <span class="pj-folio">${counts.buildsLabel}</span>
          </div>
          <div class="pj-toc-grid">
            ${this.projects
              .map(
                (p, idx) => `
              <button type="button" class="pj-toc-row" data-pj-goto="${idx + 2}" style="--accent: ${p.accentColor}">
                <span class="pj-index-dot"></span>
                <span class="pj-index-num">${p.number}</span>
                <span class="pj-toc-text">
                  <strong>${p.title}</strong>
                  <small>${p.category}</small>
                </span>
                <span class="pj-index-folio">P. ${p.leftPageNum} ↗</span>
              </button>
            `
              )
              .join('')}
          </div>
          <button type="button" class="pj-toc-archive-row" data-pj-goto="${this.archiveStep}" style="--accent: ${this.archiveChapter.accentColor}">
            <span class="pj-index-dot"></span>
            <span class="pj-index-num">${this.archiveChapter.number}</span>
            <span class="pj-toc-text">
              <strong>${this.archiveChapter.title}</strong>
              <small>Veritas · Campus Super Hub · CREST · LearnXpo</small>
            </span>
            <span class="pj-index-folio">P. ${this.archiveChapter.leftPageNum}–${this.archiveChapter.rightPageNum} ↗</span>
          </button>
          <div class="pj-sheet-footer pj-sheet-footer--right">
            <button type="button" class="pj-toc-more-link" data-pj-goto="${this.totalSpreads}">MORE TO COME · P. ${JOURNAL_META.closingLeftPageNum} ↗</button>
            <span class="pj-folio">02</span>
          </div>
        </div>
      `;

      this.rightPageEl.querySelectorAll('[data-pj-goto]').forEach((btn) => {
        btn.addEventListener('click', () => this.goToStep(Number(btn.dataset.pjGoto)));
      });
    } else if (step >= 2 && step <= this.projects.length + 1) {
      const proj = this.projects[step - 2];
      const hardwareHTML = proj.hardware?.length
        ? `<div class="pj-hardware-line"><strong>HARDWARE:</strong> ${proj.hardware.join(' · ')}</div>`
        : '';
      const statusHTML = proj.status
        ? `<span class="pj-status-badge">${proj.status}</span>`
        : '';
      const featuresHTML = (proj.features || [])
        .map((f) => `<li>${f}</li>`)
        .join('');
      const liveBtnHTML = proj.liveUrl
        ? `<a class="pj-action-btn pj-action-accent" href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer">LIVE WEBSITE ↗</a>`
        : '';

      this.leftPageEl.innerHTML = `
        <div class="pj-sheet-inner pj-sheet-project-left" style="--accent: ${proj.accentColor}; --secondary: ${proj.secondaryColor || '#161513'}">
          <div class="pj-proj-head">
            <span class="pj-eyebrow">${proj.number} · ${proj.category}</span>
            <div class="pj-head-badges">
              ${statusHTML}
              <span class="pj-color-dot" style="background: ${proj.bookmarkColor || proj.accentColor}"></span>
            </div>
          </div>

          <div class="pj-proj-main">
            <h2 class="pj-project-title">${this._splitLettersHTML(proj.title)}</h2>
            <p class="pj-project-desc">${proj.description}</p>
            ${featuresHTML ? `<ul class="pj-feature-list">${featuresHTML}</ul>` : ''}
            ${hardwareHTML}
            <div class="pj-tech-grid">
              ${this._renderTechChipsHTML(proj.techStack)}
            </div>
          </div>

          <div class="pj-proj-actions">
            <a class="pj-action-btn pj-action-primary" href="${proj.githubUrl}" target="_blank" rel="noopener noreferrer">
              GITHUB ↗
            </a>
            ${liveBtnHTML}
            <span class="pj-folio">${proj.leftPageNum}</span>
          </div>
        </div>
      `;

      const mainVisual = proj.screenshotSrc
        ? this._renderVisualMediaHTML(proj.screenshotSrc, `${proj.title} primary visual`, proj.visualKind || 'generated', { imgClass: 'pj-shot-img' })
        : buildEditableImageSlotHTML(proj, 'main');
      const subVisual = proj.secondaryScreenshotSrc
        ? this._renderVisualMediaHTML(
            proj.secondaryScreenshotSrc,
            `${proj.title} detail visual`,
            proj.secondaryVisualKind || proj.visualKind || 'generated',
            { compact: true, imgClass: 'pj-shot-img' }
          )
        : buildEditableImageSlotHTML(proj, 'secondary');

      const swatchDots = (proj.paletteSwatches || [proj.accentColor, proj.secondaryColor])
        .map((c) => `<span style="background: ${c}"></span>`)
        .join('');

      this.rightPageEl.innerHTML = `
        <div class="pj-sheet-inner pj-sheet-project-right" style="--accent: ${proj.accentColor}">
          <div class="pj-plate-head">
            <span class="pj-plate-tag">PLATE ${proj.number}</span>
            <span class="pj-plate-strip" style="background: ${proj.accentColor}"></span>
            <div class="pj-swatches" aria-hidden="true">${swatchDots}</div>
          </div>

          <div class="pj-shot-frame">
            <div class="pj-shot-reveal">
              ${mainVisual}
            </div>
          </div>

          <div class="pj-subplate-row">
            <div class="pj-subshot-frame">
              ${subVisual}
            </div>
            <div class="pj-subplate-meta">
              ${proj.annotation ? `<p class="pj-annotation">${proj.annotation}</p>` : ''}
              <p class="pj-caption">${proj.caption}</p>
            </div>
            <span class="pj-folio">${proj.rightPageNum}</span>
          </div>
        </div>
      `;
    } else if (step === this.archiveStep) {
      // Additional Projects Archive Double-Page Spread (4 Archive Builds)
      const [a1, a2, a3, a4] = this.archiveChapter.items;
      this.leftPageEl.innerHTML = `
        <div class="pj-sheet-inner pj-sheet-archive">
          <div class="pj-proj-head">
            <span class="pj-eyebrow" style="--accent: ${this.archiveChapter.accentColor}">${this.archiveChapter.eyebrow}</span>
            <span class="pj-folio">${this.archiveChapter.leftPageNum}</span>
          </div>
          <h2 class="pj-archive-title">${this._splitLettersHTML(this.archiveChapter.title)}</h2>
          <div class="pj-arc-stack">
            ${this._renderArchiveCardHTML(a1)}
            ${this._renderArchiveCardHTML(a2)}
          </div>
        </div>
      `;
      this.rightPageEl.innerHTML = `
        <div class="pj-sheet-inner pj-sheet-archive">
          <div class="pj-plate-head">
            <span class="pj-plate-tag">ARCHIVE SELECTION · CONTINUED</span>
            <span class="pj-plate-strip" style="background: ${a3.accentColor}"></span>
          </div>
          <div class="pj-arc-stack">
            ${this._renderArchiveCardHTML(a3)}
            ${this._renderArchiveCardHTML(a4)}
          </div>
          <div class="pj-sheet-footer pj-sheet-footer--right">
            <span class="pj-hint-copy">Full repositories linked directly on each card</span>
            <span class="pj-folio">${this.archiveChapter.rightPageNum}</span>
          </div>
        </div>
      `;
    } else if (step === this.totalSpreads) {
      // Final spread ("MORE TO COME.")
      this.leftPageEl.innerHTML = `
        <div class="pj-sheet-inner pj-sheet-colophon">
          <span class="pj-eyebrow" style="--accent: ${JOURNAL_THEME.coverOrange}">COLOPHON · VOL. 01</span>
          <p class="pj-lead-copy">${JOURNAL_META.closingNote}</p>
          <button type="button" class="pj-action-btn pj-action-primary" id="pj-colophon-index">
            ← RETURN TO INDEX
          </button>
          <div class="pj-sheet-footer">
            <span class="pj-folio">${JOURNAL_META.closingLeftPageNum}</span>
          </div>
        </div>
      `;
      this.rightPageEl.innerHTML = `
        <div class="pj-sheet-inner pj-sheet-closing">
          <div class="pj-color-rule pj-color-rule--center">
            <span style="background: ${JOURNAL_THEME.coverOrange}"></span>
            <span style="background: ${JOURNAL_THEME.butterYellow}"></span>
            <span style="background: ${JOURNAL_THEME.sageGreen}"></span>
          </div>
          <h2 class="pj-closing-title">${this._splitLettersHTML(JOURNAL_META.closingStatement)}</h2>
          <span class="pj-folio pj-folio-corner">${JOURNAL_META.closingRightPageNum}</span>
        </div>
      `;
      this.leftPageEl
        .querySelector('#pj-colophon-index')
        ?.addEventListener('click', () => this.goToStep(1));
    }

    this.spreadStage.classList.add('is-visible');

    if (instant || this.reducedMotion) return;

    // Beat 5: Animated letters, screenshot reveal, and technology badges rising above the paper
    this._revealTl?.kill();
    const chars = this.leftPageEl.querySelectorAll('.pj-char');
    const chips = this.spreadStage.querySelectorAll('.pj-tech-chip');
    const shotMask = this.rightPageEl.querySelector('.pj-shot-reveal');
    const shotMedia = this.rightPageEl.querySelector('.pj-shot-img, .pj-edit-slot');
    const blocks = this.spreadStage.querySelectorAll(
      '.pj-project-desc, .pj-feature-list, .pj-proj-actions, .pj-lead-copy, .pj-arc-card'
    );

    const rTl = gsap.timeline();
    this._revealTl = rTl;

    if (chars.length) {
      rTl.fromTo(
        chars,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.32, stagger: 0.012, ease: 'power3.out' },
        0
      );
    }
    if (blocks.length) {
      rTl.fromTo(
        blocks,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.36, stagger: 0.045, ease: 'power2.out' },
        0.08
      );
    }
    if (chips.length) {
      rTl.fromTo(
        chips,
        { opacity: 0, y: 15, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.38, stagger: 0.025, ease: 'back.out(1.4)' },
        0.14
      );
    }
    if (shotMask) {
      rTl.fromTo(
        shotMask,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.54, ease: 'power3.out' },
        0.06
      );
    }
    if (shotMedia) {
      rTl.fromTo(
        shotMedia,
        { scale: 1.04 },
        { scale: 1.0, duration: 0.58, ease: 'power2.out' },
        0.06
      );
    }
  }

  _updateControlsUI() {
    const s = this.currentStep;
    if (this.stepLabelEl) {
      if (s === 0) this.stepLabelEl.textContent = 'COVER · VOL. 01';
      else if (s === 1) this.stepLabelEl.textContent = 'P. 01–02 · CONTENTS';
      else if (s >= 2 && s <= this.projects.length + 1) {
        const p = this.projects[s - 2];
        this.stepLabelEl.textContent = `P. ${p.leftPageNum}–${p.rightPageNum} · ${p.title}`;
      } else if (s === this.archiveStep) {
        this.stepLabelEl.textContent = `P. ${this.archiveChapter.leftPageNum}–${this.archiveChapter.rightPageNum} · ARCHIVE`;
      } else if (s === this.totalSpreads) {
        this.stepLabelEl.textContent = `P. ${JOURNAL_META.closingLeftPageNum}–${JOURNAL_META.closingRightPageNum} · MORE TO COME`;
      } else {
        this.stepLabelEl.textContent = 'JOURNAL CLOSED';
      }
    }

    if (this.srStatusEl) {
      if (s === 0) this.srStatusEl.textContent = 'Closed magazine cover: The Project Journal — Akash Yadav.';
      else if (s === 1) this.srStatusEl.textContent = `${JOURNAL_INTRO.title}. Select a project.`;
      else if (s >= 2 && s <= this.projects.length + 1) {
        const p = this.projects[s - 2];
        this.srStatusEl.textContent = `Project ${p.number}: ${p.title}. ${p.description}`;
      } else if (s === this.archiveStep) {
        this.srStatusEl.textContent = this.archiveChapter.title;
      } else {
        this.srStatusEl.textContent = JOURNAL_META.closingStatement;
      }
    }

    if (this.pipsContainer) {
      Array.from(this.pipsContainer.children).forEach((el, idx) => {
        el.classList.toggle('is-active', idx === s);
      });
    }

    if (this.bookmarksEl) {
      const showBm = s >= 1 && s <= this.totalSpreads && !this._isAnimating;
      this.bookmarksEl.classList.toggle('is-visible', showBm);
      Array.from(this.bookmarksEl.children).forEach((bm, idx) => {
        const targetStep = idx < this.projects.length ? idx + 2 : this.archiveStep;
        bm.classList.toggle('is-active', s === targetStep);
      });
    }

    if (this.prevBtn) {
      this.prevBtn.textContent = s === 0 ? '← WHAT I DO' : '← PREV';
    }
    if (this.nextBtn) {
      if (s === 0) this.nextBtn.textContent = 'OPEN JOURNAL →';
      else if (s === this.totalSpreads) this.nextBtn.textContent = 'CODING CITY →';
      else this.nextBtn.textContent = 'NEXT →';
      this.nextBtn.disabled = false;
    }
  }

  _renderMobileReader() {
    if (!this.mobileReader) return;
    const s = this.currentStep;

    if (s === 0) {
      const counts = getPublishedProjectCounts();
      const polaroids = getDeskPolaroids();
      this.mobileReader.innerHTML = `
        <div class="pj-mob-desk-intro">
          <span class="pj-desk-kicker">
            <span class="pj-desk-kicker-dot" aria-hidden="true"></span>
            <span>${JOURNAL_DESK_META.collectionTag}</span>
          </span>
          <h1 class="pj-mob-desk-headline">
            <span>IDEAS.</span> <span>BUILT.</span> <span class="is-accent">SHIPPED.</span>
          </h1>
          <div class="pj-desk-count-row">
            <span class="pj-desk-count-pill">${counts.selectedBuildsLabel}</span>
            <span class="pj-desk-sub-meta">VOL. 01</span>
          </div>
          <p class="pj-mob-copy">${JOURNAL_DESK_META.supportingText}</p>
        </div>

        <article class="pj-mob-cover">
          <span class="pj-mob-badge">${JOURNAL_META.issue}</span>
          <h2 class="pj-mob-cover-title">THE<br/>PROJECT<br/><span>JOURNAL</span></h2>
          <div class="pj-mob-cover-shapes">
            <div class="pj-mob-sage"><span>${JOURNAL_META.author}</span><small>VOL. 01</small></div>
            <div class="pj-mob-butter"><span>${counts.buildsLabel}</span><small>${counts.breakdownLabel}</small></div>
          </div>
        </article>

        <div class="pj-mob-polaroids" aria-label="Selected project previews">
          ${polaroids.map((p, idx) => this._renderPolaroidHTML(p, idx)).join('')}
        </div>
      `;
      this.mobileReader.querySelectorAll('[data-pj-polaroid-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (this.isActive && !this._isAnimating) {
            this.goToStep(Number(btn.dataset.pjPolaroidStep));
          }
        });
      });
      return;
    }

    if (s === 1) {
      this.mobileReader.innerHTML = `
        <article class="pj-mob-sheet">
          <span class="pj-eyebrow" style="--accent: ${JOURNAL_THEME.coverOrange}">${JOURNAL_INTRO.eyebrow}</span>
          <h2 class="pj-mob-h2">${JOURNAL_INTRO.title}</h2>
          <p class="pj-mob-copy">${JOURNAL_INTRO.summary}</p>
          <div class="pj-index-list">
            ${this.projects
              .map(
                (p, idx) => `
              <button type="button" class="pj-index-row" data-pj-mob="${idx + 2}" style="--accent: ${p.accentColor}">
                <span class="pj-index-dot"></span>
                <span class="pj-index-num">${p.number}</span>
                <span class="pj-index-info"><strong>${p.title}</strong><small>${p.category}</small></span>
                <span class="pj-index-folio">P. ${p.leftPageNum} ↗</span>
              </button>
            `
              )
              .join('')}
            <button type="button" class="pj-toc-archive-row" data-pj-mob="${this.archiveStep}" style="--accent: ${this.archiveChapter.accentColor}">
              <span class="pj-index-dot"></span>
              <span class="pj-index-num">${this.archiveChapter.number}</span>
              <span class="pj-toc-text"><strong>${this.archiveChapter.title}</strong><small>${this.archiveChapter.items.length} additional archive projects</small></span>
              <span class="pj-index-folio">P. ${this.archiveChapter.leftPageNum} ↗</span>
            </button>
          </div>
        </article>
      `;
      this.mobileReader.querySelectorAll('[data-pj-mob]').forEach((btn) => {
        btn.addEventListener('click', () => this.goToStep(Number(btn.dataset.pjMob)));
      });
      return;
    }

    if (s >= 2 && s <= this.projects.length + 1) {
      const proj = this.projects[s - 2];
      const art = proj.screenshotSrc
        ? this._renderVisualMediaHTML(proj.screenshotSrc, `${proj.title} visual`, proj.visualKind || 'generated', { imgClass: 'pj-shot-img' })
        : buildEditableImageSlotHTML(proj, 'main');
      const liveBtn = proj.liveUrl
        ? `<a class="pj-action-btn pj-action-accent" href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer">LIVE WEBSITE ↗</a>`
        : '';
      const hardware = proj.hardware?.length
        ? `<div class="pj-hardware-line"><strong>HARDWARE:</strong> ${proj.hardware.join(' · ')}</div>`
        : '';

      this.mobileReader.innerHTML = `
        <article class="pj-mob-sheet" style="--accent: ${proj.accentColor}">
          <div class="pj-proj-head">
            <span class="pj-eyebrow">${proj.number} · ${proj.category}</span>
            <span class="pj-folio">P. ${proj.leftPageNum}–${proj.rightPageNum}</span>
          </div>
          <h2 class="pj-mob-h2">${proj.title}</h2>
          <p class="pj-mob-copy">${proj.description}</p>
          <div class="pj-mob-art">${art}</div>
          <ul class="pj-feature-list">${(proj.features || []).map((f) => `<li>${f}</li>`).join('')}</ul>
          ${hardware}
          <p class="pj-caption">${proj.caption}</p>
          <div class="pj-tech-grid">${this._renderTechChipsHTML(proj.techStack)}</div>
          <div class="pj-proj-actions">
            <a class="pj-action-btn pj-action-primary" href="${proj.githubUrl}" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
            ${liveBtn}
          </div>
        </article>
      `;
      return;
    }

    if (s === this.archiveStep) {
      this.mobileReader.innerHTML = `
        <article class="pj-mob-sheet">
          <span class="pj-eyebrow" style="--accent: ${this.archiveChapter.accentColor}">${this.archiveChapter.eyebrow}</span>
          <h2 class="pj-mob-h2">${this.archiveChapter.title}</h2>
          <div class="pj-arc-stack">
            ${this.archiveChapter.items.map((item) => this._renderArchiveCardHTML(item)).join('')}
          </div>
        </article>
      `;
      return;
    }

    if (s === this.totalSpreads) {
      this.mobileReader.innerHTML = `
        <article class="pj-mob-sheet pj-mob-closing">
          <div class="pj-color-rule pj-color-rule--center">
            <span style="background:${JOURNAL_THEME.coverOrange}"></span>
            <span style="background:${JOURNAL_THEME.butterYellow}"></span>
            <span style="background:${JOURNAL_THEME.sageGreen}"></span>
          </div>
          <h2 class="pj-mob-h2">${JOURNAL_META.closingStatement}</h2>
          <p class="pj-mob-copy">${JOURNAL_META.closingNote}</p>
        </article>
      `;
      return;
    }

    this.mobileReader.innerHTML = '';
  }

  _startRenderLoop() {
    if (this._rafId || this._isMobile) return;
    this._lastFrameMs = 0;
    const render = (now) => {
      if (!this.isActive) return;
      this._adaptRenderQuality(now);
      this._applyPose();
      this.renderer?.render(this.scene, this.camera);
      this._rafId = requestAnimationFrame(render);
    };
    this._rafId = requestAnimationFrame(render);
  }

  _stopRenderLoop() {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  dispose() {
    gsap.ticker.lagSmoothing(500, 33);
    this._tl?.kill();
    this._deskTl?.kill();
    this._revealTl?.kill();
    this._stopPolaroidFloat();
    this._stopRenderLoop();
    this.section?.removeEventListener('wheel', this._onWheel);
    this.section?.removeEventListener('touchstart', this._onTouchStart);
    this.section?.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('resize', this._onResize);
    if (this.umbraPlane) {
      this.umbraPlane.geometry?.dispose();
      this.umbraPlane.material?.dispose();
    }
    if (this.giantPageMesh) {
      this.giantPageMesh.geometry?.dispose();
      this.giantPageMesh.material?.dispose();
    }
    if (this.giantShadowMesh) {
      this.giantShadowMesh.geometry?.dispose();
      this.giantShadowMesh.material?.dispose();
    }
    this._cachedExpertisePageTex?.dispose();
    this._detachContextLoss?.();
    this.cardTextureBuilder?.dispose();
    this.textureBuilder?.dispose();
    this.renderer?.dispose();
  }
}
