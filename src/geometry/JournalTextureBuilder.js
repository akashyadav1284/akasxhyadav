import * as THREE from 'three';
import {
  JOURNAL_THEME,
  JOURNAL_META,
  getPublishedProjectCounts,
} from '../data/projectJournalData.js';

const PAGE_W = 896;
const PAGE_H = 1040;
const COVER_W = 960;
const COVER_H = 1120;

const SANS = '"Plus Jakarta Sans", "Inter", -apple-system, sans-serif';
const DISPLAY = '"Syne", "Plus Jakarta Sans", sans-serif';
const MONO = '"Space Mono", ui-monospace, monospace';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(canvas, renderer, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() || 4);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createCottonPaperPattern(ctx) {
  const tile = makeCanvas(200, 200);
  const tctx = tile.getContext('2d');
  const img = tctx.createImageData(200, 200);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 18;
    img.data[i] = Math.max(0, Math.min(255, 250 + n));
    img.data[i + 1] = Math.max(0, Math.min(255, 245 + n));
    img.data[i + 2] = Math.max(0, Math.min(255, 232 + n));
    img.data[i + 3] = 26;
  }
  tctx.putImageData(img, 0, 0);

  tctx.strokeStyle = 'rgba(130, 114, 92, 0.045)';
  tctx.lineWidth = 0.7;
  for (let i = 0; i < 42; i++) {
    const x = Math.random() * 200;
    const y = Math.random() * 200;
    tctx.beginPath();
    tctx.moveTo(x, y);
    tctx.lineTo(x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 14);
    tctx.stroke();
  }
  return ctx.createPattern(tile, 'repeat');
}

export class JournalTextureBuilder {
  constructor(renderer) {
    this.renderer = renderer;
    const tmp = makeCanvas(32, 32).getContext('2d');
    this._paperPattern = createCottonPaperPattern(tmp);
    this._textures = [];
  }

  _track(tex) {
    this._textures.push(tex);
    return tex;
  }

  /**
   * Builds vibrant #F45B28 Creative Magazine Cover, Spine, Butter/Sage Endpaper & Rich Ivory Paper Block Edges
   */
  buildHardcoverAssets() {
    // 1) Vibrant Orange Magazine Cover (#F45B28) with Butter Yellow & Sage Green Editorial Graphics
    const cov = makeCanvas(COVER_W, COVER_H);
    const ctx = cov.getContext('2d');

    const orangeGrad = ctx.createLinearGradient(0, 0, COVER_W, COVER_H);
    orangeGrad.addColorStop(0, '#F86B3B');
    orangeGrad.addColorStop(0.55, JOURNAL_THEME.coverOrange);
    orangeGrad.addColorStop(1, '#DF4A1B');
    ctx.fillStyle = orangeGrad;
    ctx.fillRect(0, 0, COVER_W, COVER_H);

    // Editorial geometric Butter Yellow & Sage Green accents on cover
    ctx.fillStyle = JOURNAL_THEME.butterYellow;
    ctx.beginPath();
    ctx.arc(COVER_W * 0.74, COVER_H * 0.67, 175, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = JOURNAL_THEME.sageGreen;
    ctx.fillRect(104, COVER_H * 0.61, 310, 215);

    // Subtle graphic grid crosshairs
    ctx.strokeStyle = 'rgba(22, 21, 19, 0.16)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(86, 78, COVER_W - 144, COVER_H - 156);

    // Spine groove shading along left board edge
    const spineSh = ctx.createLinearGradient(0, 0, 62, 0);
    spineSh.addColorStop(0, 'rgba(60, 12, 0, 0.36)');
    spineSh.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
    spineSh.addColorStop(0.75, 'rgba(40, 10, 0, 0.22)');
    spineSh.addColorStop(1, 'rgba(40, 10, 0, 0)');
    ctx.fillStyle = spineSh;
    ctx.fillRect(0, 0, 62, COVER_H);

    // Issue tag pill
    ctx.fillStyle = JOURNAL_THEME.inkBlack;
    ctx.fillRect(116, 114, 240, 38);
    ctx.fillStyle = JOURNAL_THEME.paperIvory;
    ctx.font = `700 18px ${MONO}`;
    ctx.fillText(JOURNAL_META.issue, 134, 139);

    // Oversized Modern Creative Editorial Headline fitted cleanly within inner border margins
    const titleLines = ['THE', 'PROJECT', 'JOURNAL'];
    const titleLeftX = 114;
    const maxTitleW = COVER_W - titleLeftX - 96; // keeps text comfortably inside inner border (x = 902)
    let titleFontPx = 94;
    ctx.font = `800 ${titleFontPx}px ${DISPLAY}`;
    const widest = Math.max(...titleLines.map((w) => ctx.measureText(w).width));
    if (widest > maxTitleW && widest > 0) {
      titleFontPx = Math.floor(titleFontPx * (maxTitleW / widest));
    }
    const lineStep = Math.round(titleFontPx * 1.12);
    const titleStartY = 276;

    ctx.font = `800 ${titleFontPx}px ${DISPLAY}`;
    ctx.fillStyle = JOURNAL_THEME.inkBlack;
    ctx.fillText('THE', titleLeftX, titleStartY);
    ctx.fillText('PROJECT', titleLeftX, titleStartY + lineStep);
    ctx.fillStyle = JOURNAL_THEME.paperIvory;
    ctx.fillText('JOURNAL', titleLeftX, titleStartY + lineStep * 2);

    // Bold black caption & author block inside Sage rectangle
    ctx.fillStyle = JOURNAL_THEME.inkBlack;
    ctx.font = `700 19px ${MONO}`;
    ctx.fillText('BY', 132, COVER_H * 0.61 + 52);
    ctx.font = `800 34px ${SANS}`;
    ctx.fillText(JOURNAL_META.author, 132, COVER_H * 0.61 + 98, 258);
    ctx.font = `600 16px ${MONO}`;
    ctx.fillText('VOL. 01 · ARCHIVE', 132, COVER_H * 0.61 + 178);

    // Dynamic published project count badge inside Butter circle
    const counts = getPublishedProjectCounts();
    ctx.fillStyle = JOURNAL_THEME.inkBlack;
    ctx.font = `700 22px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(counts.buildsLabel, COVER_W * 0.74, COVER_H * 0.67 - 2);
    ctx.font = `600 14px ${MONO}`;
    ctx.fillStyle = 'rgba(22, 21, 19, 0.72)';
    ctx.fillText(counts.breakdownLabel, COVER_W * 0.74, COVER_H * 0.67 + 26);
    ctx.textAlign = 'left';

    // 2) Tactile matte fabric bump map
    const bump = makeCanvas(384, 384);
    const bctx = bump.getContext('2d');
    const bimg = bctx.createImageData(384, 384);
    for (let i = 0; i < bimg.data.length; i += 4) {
      const v = 120 + Math.floor(Math.random() * 24);
      bimg.data[i] = v;
      bimg.data[i + 1] = v;
      bimg.data[i + 2] = v;
      bimg.data[i + 3] = 255;
    }
    bctx.putImageData(bimg, 0, 0);

    // 3) Spine Texture (#FF5722 with black stripe typography)
    const sp = makeCanvas(256, 1024);
    const spCtx = sp.getContext('2d');
    spCtx.fillStyle = JOURNAL_THEME.coverOrange;
    spCtx.fillRect(0, 0, 256, 1024);
    spCtx.fillStyle = JOURNAL_THEME.butterYellow;
    spCtx.fillRect(0, 88, 256, 20);
    spCtx.fillRect(0, 916, 256, 20);
    spCtx.save();
    spCtx.translate(128, 512);
    spCtx.rotate(-Math.PI / 2);
    spCtx.textAlign = 'center';
    spCtx.textBaseline = 'middle';
    spCtx.fillStyle = JOURNAL_THEME.inkBlack;
    spCtx.font = `700 26px ${MONO}`;
    spCtx.fillText('THE PROJECT JOURNAL · VOL. 01', 0, 0, 760);
    spCtx.restore();

    // 4) Colourful Editorial Endpaper (inside front & back board)
    const end = makeCanvas(PAGE_W, PAGE_H);
    const ectx = end.getContext('2d');
    ectx.fillStyle = JOURNAL_THEME.butterYellow;
    ectx.fillRect(0, 0, PAGE_W, PAGE_H);
    ectx.fillStyle = JOURNAL_THEME.sageGreen;
    ectx.beginPath();
    ectx.moveTo(0, PAGE_H * 0.58);
    ectx.lineTo(PAGE_W, PAGE_H * 0.36);
    ectx.lineTo(PAGE_W, PAGE_H);
    ectx.lineTo(0, PAGE_H);
    ectx.closePath();
    ectx.fill();
    ectx.strokeStyle = 'rgba(22, 21, 19, 0.14)';
    ectx.lineWidth = 2;
    ectx.strokeRect(42, 42, PAGE_W - 84, PAGE_H - 84);

    // 5) Realistic Rich Stacked Ivory Paper Block Edges (multi-layer sheet thickness)
    const edge = makeCanvas(256, 256);
    const edCtx = edge.getContext('2d');
    edCtx.fillStyle = '#EFE6D2';
    edCtx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 2) {
      const alt = x % 4 === 0 ? 'rgba(110, 92, 68, 0.22)' : 'rgba(255, 252, 244, 0.72)';
      edCtx.fillStyle = alt;
      edCtx.fillRect(x, 0, 1, 256);
    }
    for (let y = 0; y < 256; y += 3) {
      edCtx.fillStyle = y % 6 === 0 ? 'rgba(92, 76, 56, 0.14)' : 'rgba(255, 252, 244, 0.45)';
      edCtx.fillRect(0, y, 256, 1.5);
    }
    const edgeGrad = edCtx.createLinearGradient(0, 0, 256, 0);
    edgeGrad.addColorStop(0, 'rgba(25, 25, 25, 0.16)');
    edgeGrad.addColorStop(0.2, 'rgba(25, 25, 25, 0)');
    edgeGrad.addColorStop(0.85, 'rgba(25, 25, 25, 0)');
    edgeGrad.addColorStop(1, 'rgba(25, 25, 25, 0.10)');
    edCtx.fillStyle = edgeGrad;
    edCtx.fillRect(0, 0, 256, 256);

    // 6) Printed Magazine Preview Sheet used exclusively during Card-to-Book metamorphosis leaves
    const prev = makeCanvas(PAGE_W, PAGE_H);
    const pctx = prev.getContext('2d');
    pctx.fillStyle = JOURNAL_THEME.paperIvory;
    pctx.fillRect(0, 0, PAGE_W, PAGE_H);
    if (this._paperPattern) {
      pctx.fillStyle = this._paperPattern;
      pctx.fillRect(0, 0, PAGE_W, PAGE_H);
    }
    const pSpine = pctx.createLinearGradient(0, 0, 108, 0);
    pSpine.addColorStop(0, 'rgba(30, 22, 12, 0.12)');
    pSpine.addColorStop(0.45, 'rgba(30, 22, 12, 0.03)');
    pSpine.addColorStop(1, 'rgba(30, 22, 12, 0)');
    pctx.fillStyle = pSpine;
    pctx.fillRect(0, 0, 108, PAGE_H);

    pctx.strokeStyle = 'rgba(25, 25, 25, 0.10)';
    pctx.lineWidth = 1.4;
    pctx.strokeRect(52, 48, PAGE_W - 104, PAGE_H - 96);

    // Crisp editorial folio header + index rows so morphing pages read as a real magazine
    pctx.fillStyle = JOURNAL_THEME.coverOrange;
    pctx.fillRect(82, 86, 86, 6);
    pctx.fillStyle = JOURNAL_THEME.inkBlack;
    pctx.font = `700 18px ${MONO}`;
    pctx.fillText('VOL. 01 · THE PROJECT JOURNAL', 82, 126);
    pctx.font = `800 54px ${DISPLAY}`;
    pctx.fillText('CONTENTS', 82, 198);

    const previewRows = [
      ['01', 'FLEETCARGEX', 'LOGISTICS PLATFORM', JOURNAL_THEME.coverOrange],
      ['02', 'SPORTSHIELD AI', 'COMPUTER VISION', '#2563EB'],
      ['03', 'IOT ANOMALY', 'EMBEDDED TELEMETRY', '#059669'],
      ['04', 'AEGIS.SOC', 'SECURITY CONSOLE', '#7C3AED'],
      ['05', 'WAVECHAT', 'REAL-TIME MESSAGING', '#0EA5E9'],
      ['06', 'ARCHIVE +04', 'ADDITIONAL BUILDS', JOURNAL_THEME.sageGreen],
    ];
    previewRows.forEach(([num, title, tag, dot], idx) => {
      const y = 264 + idx * 108;
      pctx.fillStyle = 'rgba(25, 25, 25, 0.09)';
      pctx.fillRect(82, y - 34, PAGE_W - 164, 1.4);
      pctx.fillStyle = dot;
      pctx.fillRect(82, y - 4, 14, 14);
      pctx.font = `700 18px ${MONO}`;
      pctx.fillStyle = 'rgba(25, 25, 25, 0.56)';
      pctx.fillText(num, 114, y + 8);
      pctx.font = `800 28px ${SANS}`;
      pctx.fillStyle = JOURNAL_THEME.inkBlack;
      pctx.fillText(title, 174, y + 10);
      pctx.font = `600 14px ${MONO}`;
      pctx.fillStyle = 'rgba(25, 25, 25, 0.52)';
      pctx.fillText(tag, 174, y + 36);
    });

    pctx.fillStyle = JOURNAL_THEME.butterYellow;
    pctx.fillRect(82, PAGE_H - 112, 190, 26);
    pctx.fillStyle = JOURNAL_THEME.inkBlack;
    pctx.font = `700 13px ${MONO}`;
    pctx.fillText(`${getPublishedProjectCounts().selectedBuildsLabel}`, 96, PAGE_H - 94);

    return {
      frontCoverTex: this._track(toTexture(cov, this.renderer)),
      bumpTex: this._track(toTexture(bump, this.renderer, false)),
      spineTex: this._track(toTexture(sp, this.renderer)),
      endpaperTex: this._track(toTexture(end, this.renderer)),
      pageEdgeTex: this._track(toTexture(edge, this.renderer)),
      previewSheetTex: this._track(toTexture(prev, this.renderer)),
    };
  }

  /**
   * Builds luminous Ivory paper surfaces with optional colour accent strip & geometric editorial pattern
   * so both resting sheets and mid-curl pages look crisp without blurred canvas text fighting DOM typography.
   */
  buildIvorySurface({
    side = 'right',
    accentColor = JOURNAL_THEME.coverOrange,
    bandTint = 'rgba(255, 87, 34, 0.08)',
    graphicKind = 'clean',
  } = {}) {
    const c = makeCanvas(PAGE_W, PAGE_H);
    const ctx = c.getContext('2d');

    ctx.fillStyle = JOURNAL_THEME.paperIvory;
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    if (this._paperPattern) {
      ctx.fillStyle = this._paperPattern;
      ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    }

    // Subtle creative magazine margin hairline & clean paper grain (never blank colored blocks)
    if (graphicKind === 'accent-block') {
      ctx.fillStyle = bandTint;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(46, 46, PAGE_W - 92, PAGE_H - 92);
      ctx.globalAlpha = 1;
    } else if (graphicKind === 'preview-band') {
      ctx.strokeStyle = accentColor;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 2;
      ctx.strokeRect(58, 96, PAGE_W - 116, PAGE_H - 192);
      ctx.globalAlpha = 1;
    }

    // Subtle spine crease gradient
    const g =
      side === 'right'
        ? ctx.createLinearGradient(0, 0, 96, 0)
        : ctx.createLinearGradient(PAGE_W, 0, PAGE_W - 96, 0);
    g.addColorStop(0, 'rgba(30, 22, 12, 0.10)');
    g.addColorStop(0.4, 'rgba(30, 22, 12, 0.025)');
    g.addColorStop(1, 'rgba(30, 22, 12, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    // Delicate inner magazine crop-mark border
    ctx.strokeStyle = 'rgba(22, 21, 19, 0.075)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(38, 36, PAGE_W - 76, PAGE_H - 72);

    // Colored top corner magazine rule indicator
    ctx.fillStyle = accentColor;
    if (side === 'left') {
      ctx.fillRect(38, 36, 72, 4);
    } else {
      ctx.fillRect(PAGE_W - 110, 36, 72, 4);
    }

    return this._track(toTexture(c, this.renderer));
  }

  dispose() {
    for (const tex of this._textures) {
      tex?.dispose();
    }
    this._textures = [];
  }
}
