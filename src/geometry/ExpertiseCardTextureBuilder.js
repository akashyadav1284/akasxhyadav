import * as THREE from 'three';

const CARD_W = 640;
const CARD_H = 928; // Exact 5 : 7.25 playing-card aspect matching .exp-card

const SANS = '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO = '"Space Mono", ui-monospace, monospace';

const CARD_THEME_MAP = {
  'exp-card--blue': {
    accent: '#2028F5',
    soft: 'rgba(32, 40, 245, 0.085)',
    border: 'rgba(32, 40, 245, 0.28)',
    dot: 'rgba(32, 40, 245, 0.34)',
    pattern: 'rgba(32, 40, 245, 0.032)',
  },
  'exp-card--purple': {
    accent: '#7C3AED',
    soft: 'rgba(124, 58, 237, 0.09)',
    border: 'rgba(124, 58, 237, 0.30)',
    dot: 'rgba(124, 58, 237, 0.35)',
    pattern: 'rgba(124, 58, 237, 0.034)',
  },
  'exp-card--emerald': {
    accent: '#059669',
    soft: 'rgba(5, 150, 105, 0.09)',
    border: 'rgba(5, 150, 105, 0.30)',
    dot: 'rgba(5, 150, 105, 0.35)',
    pattern: 'rgba(5, 150, 105, 0.034)',
  },
  'exp-card--orange': {
    accent: '#F97316',
    soft: 'rgba(249, 115, 22, 0.095)',
    border: 'rgba(249, 115, 22, 0.32)',
    dot: 'rgba(249, 115, 22, 0.38)',
    pattern: 'rgba(249, 115, 22, 0.036)',
  },
};

const BADGE_TINT_MAP = {
  'exp-tech-react': 'rgba(0, 216, 255, 0.11)',
  'exp-tech-node': 'rgba(51, 153, 51, 0.11)',
  'exp-tech-mongo': 'rgba(19, 170, 82, 0.11)',
  'exp-tech-api': 'rgba(37, 99, 235, 0.10)',
  'exp-tech-rwd': 'rgba(32, 40, 245, 0.10)',
  'exp-tech-python': 'rgba(55, 118, 171, 0.11)',
  'exp-tech-ml': 'rgba(255, 111, 0, 0.11)',
  'exp-tech-gemini': 'rgba(155, 114, 203, 0.13)',
  'exp-tech-faiss': 'rgba(124, 58, 237, 0.11)',
  'exp-tech-auto': 'rgba(139, 92, 246, 0.11)',
  'exp-tech-kotlin': 'rgba(127, 82, 255, 0.11)',
  'exp-tech-compose': 'rgba(66, 133, 244, 0.11)',
  'exp-tech-firebase': 'rgba(255, 160, 0, 0.12)',
  'exp-tech-auth': 'rgba(5, 150, 105, 0.11)',
  'exp-tech-realtime': 'rgba(61, 220, 132, 0.14)',
  'exp-tech-sys': 'rgba(249, 115, 22, 0.11)',
  'exp-tech-db': 'rgba(51, 103, 145, 0.11)',
  'exp-tech-docker': 'rgba(36, 150, 237, 0.11)',
  'exp-tech-deploy': 'rgba(15, 23, 42, 0.08)',
  'exp-tech-product': 'rgba(234, 88, 12, 0.11)',
};

function makeRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function rasterizeSvgElement(svgEl, width, height, currentColor = null) {
  return new Promise((resolve) => {
    if (!svgEl) {
      resolve(null);
      return;
    }
    try {
      const clone = svgEl.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(width));
      clone.setAttribute('height', String(height));
      let xml = new XMLSerializer().serializeToString(clone);
      if (currentColor) {
        xml = xml.replace(/currentColor/gi, currentColor);
      }
      const img = new Image();
      const timer = setTimeout(() => resolve(null), 450);
      img.onload = () => {
        clearTimeout(timer);
        resolve(img);
      };
      img.onerror = () => {
        clearTimeout(timer);
        resolve(null);
      };
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    } catch {
      resolve(null);
    }
  });
}

function getThemeForCard(cardEl, idx) {
  const fallbackKeys = ['exp-card--blue', 'exp-card--purple', 'exp-card--emerald', 'exp-card--orange'];
  for (const key of fallbackKeys) {
    if (cardEl?.classList?.contains(key)) {
      return CARD_THEME_MAP[key];
    }
  }
  return CARD_THEME_MAP[fallbackKeys[idx % fallbackKeys.length]];
}

function getBadgeTint(badgeEl, fallbackSoft) {
  if (badgeEl) {
    for (const cls of badgeEl.classList) {
      if (BADGE_TINT_MAP[cls]) return BADGE_TINT_MAP[cls];
    }
  }
  return fallbackSoft;
}

function toTexture(canvas, renderer) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() || 4);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp WebGL textures directly from the live WHAT I DO `.exp-card` DOM cards
 * so the 3D transition uses exact playing-card faces and diamond AY backs.
 */
export class ExpertiseCardTextureBuilder {
  constructor(renderer) {
    this.renderer = renderer;
    this._textures = [];
    this._backCanvas = null;
    this._frontCanvases = [];
  }

  _track(tex) {
    this._textures.push(tex);
    return tex;
  }

  async buildAll(cardElements = []) {
    const cards = Array.isArray(cardElements) ? cardElements : Array.from(cardElements || []);
    const backCanvas = await this._buildCardBackCanvas(cards[0]);
    const frontCanvases = await Promise.all(cards.map((card, idx) => this._buildCardFrontCanvas(card, idx)));
    this._backCanvas = backCanvas;
    this._frontCanvases = frontCanvases;
    const backTex = this._track(toTexture(backCanvas, this.renderer));
    const frontTextures = frontCanvases.map((c) => this._track(toTexture(c, this.renderer)));
    return { backTex, frontTextures };
  }

  async _buildCardBackCanvas(firstCard) {
    const canvas = document.createElement('canvas');
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#2028F5';
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Outer white frame matching .exp-card-back border (9px padding inside 2px white border)
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 5;
    makeRoundedRectPath(ctx, 2.5, 2.5, CARD_W - 5, CARD_H - 5, 44);
    ctx.stroke();

    ctx.lineWidth = 3.6;
    makeRoundedRectPath(ctx, 24, 24, CARD_W - 48, CARD_H - 48, 28);
    ctx.stroke();

    const backArtSvg = firstCard?.querySelector('.exp-back-art');
    const backArtImg = await rasterizeSvgElement(backArtSvg, CARD_W - 64, CARD_H - 64);
    if (backArtImg) {
      ctx.drawImage(backArtImg, 32, 32, CARD_W - 64, CARD_H - 64);
    }

    const monogram = firstCard?.querySelector('.exp-back-monogram')?.textContent?.trim() || 'AY';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 44px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(monogram, CARD_W * 0.5, CARD_H * 0.5 + 1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    return canvas;
  }

  async _buildCardFrontCanvas(cardEl, idx) {
    const theme = getThemeForCard(cardEl, idx);
    const canvas = document.createElement('canvas');
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Subtle diamond lattice pattern matching CSS background-image
    ctx.fillStyle = theme.pattern;
    const step = 44;
    for (let y = 0; y < CARD_H; y += step) {
      for (let x = 0; x < CARD_W; x += step) {
        ctx.beginPath();
        ctx.moveTo(x + step * 0.5, y);
        ctx.lineTo(x + step, y + step * 0.5);
        ctx.lineTo(x + step * 0.5, y + step);
        ctx.lineTo(x, y + step * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Outer border + inner frame matching .exp-front-frame
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 4.5;
    makeRoundedRectPath(ctx, 2.25, 2.25, CARD_W - 4.5, CARD_H - 4.5, 44);
    ctx.stroke();

    ctx.lineWidth = 2.4;
    makeRoundedRectPath(ctx, 18, 18, CARD_W - 36, CARD_H - 36, 28);
    ctx.stroke();

    // Central faded suit watermark
    const watermarkSvg = cardEl?.querySelector('.exp-watermark-suit');
    const watermarkImg = await rasterizeSvgElement(watermarkSvg, 360, 360, theme.accent);
    if (watermarkImg) {
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.drawImage(watermarkImg, (CARD_W - 360) * 0.5, (CARD_H - 360) * 0.5, 360, 360);
      ctx.restore();
    }

    const numText = cardEl?.querySelector('.exp-card-num')?.textContent?.trim() || `0${idx + 1}`;
    const titleText = cardEl?.querySelector('.exp-card-title')?.textContent?.trim() || `SKILL 0${idx + 1}`;
    const subtitleText = cardEl?.querySelector('.exp-card-subtitle')?.textContent?.trim() || '';
    const footTitleText = cardEl?.querySelector('.exp-foot-title')?.textContent?.trim() || titleText;
    const cornerSuitImg = await rasterizeSvgElement(cardEl?.querySelector('.exp-card-suit'), 40, 40, theme.accent);

    const drawPipHeader = (reverse = false) => {
      ctx.save();
      if (reverse) {
        ctx.translate(CARD_W, CARD_H);
        ctx.rotate(Math.PI);
      }

      const pad = 42;
      ctx.fillStyle = theme.accent;
      ctx.font = `700 22px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText(numText, pad + 20, pad + 24);
      if (cornerSuitImg) {
        ctx.drawImage(cornerSuitImg, pad, pad + 32, 40, 40);
      }

      ctx.textAlign = 'right';
      if (reverse) {
        ctx.fillStyle = theme.accent;
        ctx.font = `700 24px ${SANS}`;
        ctx.fillText(footTitleText.toUpperCase(), CARD_W - pad, pad + 50, CARD_W - pad * 2 - 70);
      } else {
        ctx.fillStyle = '#0B0D14';
        ctx.font = `700 28px ${SANS}`;
        ctx.fillText(titleText.toUpperCase(), CARD_W - pad, pad + 32, CARD_W - pad * 2 - 70);
        ctx.fillStyle = theme.accent;
        ctx.font = `700 14.5px ${MONO}`;
        ctx.fillText(subtitleText.toUpperCase(), CARD_W - pad, pad + 58, CARD_W - pad * 2 - 70);
      }
      ctx.textAlign = 'left';
      ctx.restore();
    };

    drawPipHeader(false);
    drawPipHeader(true);

    const drawDottedRule = (y) => {
      ctx.save();
      ctx.strokeStyle = theme.dot;
      ctx.lineWidth = 3.2;
      ctx.setLineDash([3.5, 7.5]);
      ctx.beginPath();
      ctx.moveTo(42, y);
      ctx.lineTo(CARD_W - 42, y);
      ctx.stroke();
      ctx.restore();
    };

    const listTop = 142;
    const listBottom = CARD_H - 142;
    drawDottedRule(listTop);
    drawDottedRule(listBottom);

    // 5 Tech / Skill rows
    const rows = Array.from(cardEl?.querySelectorAll('.exp-skill-item') || []);
    const rowImages = await Promise.all(
      rows.map((row) => rasterizeSvgElement(row.querySelector('.exp-tech-badge svg'), 40, 40, theme.accent))
    );

    const rowSpan = listBottom - listTop - 16;
    const rowH = rows.length ? rowSpan / rows.length : rowSpan;
    rows.forEach((row, rIdx) => {
      const cy = listTop + 8 + rowH * (rIdx + 0.5);
      const badgeEl = row.querySelector('.exp-tech-badge');
      const label = row.querySelector('.exp-skill-name')?.textContent?.trim() || '';
      const tint = getBadgeTint(badgeEl, theme.soft);

      // Tinted icon badge
      ctx.fillStyle = tint;
      makeRoundedRectPath(ctx, 44, cy - 30, 60, 60, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const iconImg = rowImages[rIdx];
      if (iconImg) {
        ctx.drawImage(iconImg, 54, cy - 20, 40, 40);
      }

      // Label
      ctx.fillStyle = '#111827';
      ctx.font = `600 22px ${SANS}`;
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 124, cy + 1, CARD_W - 166);
      ctx.textBaseline = 'alphabetic';

      if (rIdx < rows.length - 1) {
        drawDottedRule(listTop + 8 + rowH * (rIdx + 1));
      }
    });

    return canvas;
  }

  /**
   * Composites the entire live #expertise viewport (blue paper, flowing white ribbon,
   * top navigation, optional headline, and all 4 playing cards at exact live screen rects)
   * into one crisp CanvasTexture for the Giant Page Turn mesh.
   */
  buildExpertisePageSnapshotTexture(snapshot) {
    const vw = Math.max(1, snapshot?.vw || window.innerWidth);
    const vh = Math.max(1, snapshot?.vh || window.innerHeight);
    const maxDim = 2048;
    const scale = Math.min(window.devicePixelRatio || 1.5, maxDim / Math.max(vw, vh));
    const cw = Math.max(2, Math.round(vw * scale));
    const ch = Math.max(2, Math.round(vh * scale));

    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // 1) Solid Electric Blue (#2028F5) background
    ctx.fillStyle = '#2028F5';
    ctx.fillRect(0, 0, vw, vh);

    // 2) Flowing White Curved Ribbon (#exp-ribbon-path, viewBox 0 0 1600 900, slice)
    const rRect = snapshot?.ribbonRect;
    const rOpacity = snapshot?.ribbonOpacity ?? 1;
    if (rRect && rOpacity > 0.01 && snapshot?.ribbonPathD) {
      ctx.save();
      ctx.globalAlpha = rOpacity;
      ctx.translate(rRect.left, rRect.top);
      ctx.beginPath();
      ctx.rect(0, 0, rRect.width, rRect.height);
      ctx.clip();

      const sx = rRect.width / 1600;
      const sy = rRect.height / 900;
      const s = Math.max(sx, sy); // preserveAspectRatio="xMidYMid slice"
      const ox = (rRect.width - 1600 * s) * 0.5;
      const oy = (rRect.height - 900 * s) * 0.5;
      ctx.translate(ox, oy);
      ctx.scale(s, s);

      const path = new Path2D(snapshot.ribbonPathD);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = snapshot.ribbonStrokeWidth || 70;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (snapshot.ribbonTotalLen > 0 && snapshot.ribbonDashOffset > 0.5) {
        ctx.setLineDash([snapshot.ribbonTotalLen, snapshot.ribbonTotalLen]);
        ctx.lineDashOffset = snapshot.ribbonDashOffset;
      }
      ctx.stroke(path);
      ctx.restore();
    }

    // 3) Top minimal AY navigation matching .exp-nav
    const navRect = snapshot?.navRect;
    const navOpacity = snapshot?.navOpacity ?? 1;
    if (navRect && navOpacity > 0.01) {
      ctx.save();
      ctx.globalAlpha = navOpacity;
      const padX = Math.max(24, Math.min(64, vw * 0.05));
      const midY = navRect.top + navRect.height * 0.5;

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `600 21.6px ${SANS}`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText('AY', padX, midY);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.font = `500 11px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText('03 / AREA OF EXPERTISE', vw * 0.5, midY);

      // Right action pills
      ctx.font = `600 11px ${MONO}`;
      const drawPill = (label, rightEdgeX) => {
        const tw = ctx.measureText(label).width;
        const pw = tw + 36;
        const ph = 32;
        const px = rightEdgeX - pw;
        const py = midY - ph * 0.5;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        makeRoundedRectPath(ctx, px, py, pw, ph, ph * 0.5);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText(label, px + pw * 0.5, midY + 0.5);
        return px;
      };
      const nextPillX = drawPill('PROJECTS →', vw - padX);
      drawPill('↑ ABOUT ME', nextPillX - 10);
      ctx.restore();
    }

    // 4) Headline if still visible (e.g. triggered early via PROJECTS -> button)
    const hRect = snapshot?.headlineRect;
    const hOpacity = snapshot?.headlineOpacity ?? 0;
    if (hRect && hOpacity > 0.02 && hRect.bottom > 0 && hRect.top < vh) {
      ctx.save();
      ctx.globalAlpha = hOpacity;
      ctx.fillStyle = '#FFFFFF';
      const fs = Math.max(36, Math.min(112, vw * 0.072));
      ctx.font = `500 ${fs}px ${SANS}`;
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillText('AREA OF', hRect.left, hRect.top);
      ctx.textAlign = 'right';
      ctx.fillText('EXPERTISE', hRect.right, hRect.top + fs * 1.02);
      ctx.restore();
    }

    // 5) Draw all 4 playing cards sorted back-to-front by zIndex at their exact live rects & flips
    const cards = [...(snapshot?.cards || [])].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
    cards.forEach((c) => {
      const r = c.rect;
      if (!r || r.width < 4 || r.height < 4 || (c.opacity ?? 1) <= 0.01) return;

      const rotYDeg = ((c.rotateY ?? 180) % 360 + 360) % 360;
      const showFront = rotYDeg > 90 && rotYDeg < 270;
      const cosY = Math.max(0.06, Math.abs(Math.cos((rotYDeg * Math.PI) / 180)));
      const srcCanvas = showFront
        ? this._frontCanvases[c.index] || this._backCanvas
        : this._backCanvas;
      if (!srcCanvas) return;

      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const drawW = r.width;
      const drawH = r.height;

      ctx.save();
      ctx.globalAlpha = c.opacity ?? 1;
      ctx.translate(cx, cy);
      ctx.rotate(((c.rotation || 0) * Math.PI) / 180);
      ctx.scale(cosY, 1);

      // Soft card drop shadow
      ctx.shadowColor = 'rgba(8, 12, 64, 0.28)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 12;
      makeRoundedRectPath(ctx, -drawW * 0.5, -drawH * 0.5, drawW, drawH, 18);
      ctx.fillStyle = showFront ? '#FFFFFF' : '#2028F5';
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.clip();
      ctx.drawImage(srcCanvas, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
      ctx.restore();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer?.capabilities?.getMaxAnisotropy?.() || 4);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * Builds warm matte archival ivory reverse-paper surface visible on the back of the curling Giant Page.
   */
  buildGiantPageBackTexture() {
    const w = 1024;
    const h = 640;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#F4EFE5';
    ctx.fillRect(0, 0, w, h);

    // Subtle cotton paper grain
    const img = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = ((Math.sin(i * 0.13) + Math.cos(i * 0.07)) * 4.5) | 0;
      img.data[i] = Math.max(0, Math.min(255, 244 + n));
      img.data[i + 1] = Math.max(0, Math.min(255, 239 + n));
      img.data[i + 2] = Math.max(0, Math.min(255, 229 + n));
    }
    ctx.putImageData(img, 0, 0);

    ctx.strokeStyle = 'rgba(25, 25, 25, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    ctx.fillStyle = 'rgba(25, 25, 25, 0.22)';
    ctx.font = `700 13px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText('AKASH YADAV · AREA OF EXPERTISE → THE PROJECT JOURNAL', w * 0.5, h * 0.5);

    return this._track(toTexture(c, this.renderer));
  }

  dispose() {
    for (const tex of this._textures) {
      tex?.dispose();
    }
    this._textures = [];
  }
}
