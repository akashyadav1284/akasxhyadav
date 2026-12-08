import * as THREE from 'three';

const CARD_W = 1.1;
const CARD_H = 1.595; // Exact 5 : 7.25 playing-card proportion matching .exp-card
const CARD_RADIUS = 0.088;
const CARD_DEPTH = 0.022;

function createRoundedCardShape(w, h, r) {
  const shape = new THREE.Shape();
  const hw = w * 0.5;
  const hh = h * 0.5;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

/**
 * Generates normalized [0..1] planar UVs on a ShapeGeometry matching [-w/2, +w/2] x [-h/2, +h/2].
 */
function normalizeCapUVs(geom, w, h) {
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = pos.getX(i) / w + 0.5;
    uvs[i * 2 + 1] = pos.getY(i) / h + 0.5;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

function drawSpadePath(ctx, cx, cy, size) {
  ctx.beginPath();
  // Classic balanced Ace of Spades silhouette
  ctx.moveTo(cx, cy - size * 0.56);
  ctx.bezierCurveTo(
    cx + size * 0.16,
    cy - size * 0.34,
    cx + size * 0.54,
    cy - size * 0.1,
    cx + size * 0.52,
    cy + size * 0.15
  );
  ctx.bezierCurveTo(
    cx + size * 0.5,
    cy + size * 0.36,
    cx + size * 0.24,
    cy + size * 0.42,
    cx + size * 0.07,
    cy + size * 0.27
  );
  // Right stem flare
  ctx.quadraticCurveTo(cx + size * 0.09, cy + size * 0.47, cx + size * 0.22, cy + size * 0.56);
  ctx.lineTo(cx - size * 0.22, cy + size * 0.56);
  // Left stem flare
  ctx.quadraticCurveTo(cx - size * 0.09, cy + size * 0.47, cx - size * 0.07, cy + size * 0.27);
  ctx.bezierCurveTo(
    cx - size * 0.24,
    cy + size * 0.42,
    cx - size * 0.5,
    cy + size * 0.36,
    cx - size * 0.52,
    cy + size * 0.15
  );
  ctx.bezierCurveTo(
    cx - size * 0.54,
    cy - size * 0.1,
    cx - size * 0.16,
    cy - size * 0.34,
    cx,
    cy - size * 0.56
  );
  ctx.closePath();
}

function createAceFrontTexture(maxAniso) {
  const w = 1024;
  const h = 1484;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Crisp pure white luxury card stock
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Subtle fine border hairline inside card face
  ctx.strokeStyle = 'rgba(15, 20, 28, 0.06)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  const drawCorner = (x, y, inverted = false) => {
    ctx.save();
    ctx.translate(x, y);
    if (inverted) ctx.rotate(Math.PI);

    ctx.fillStyle = '#0A0C10';
    ctx.font = '700 108px "Plus Jakarta Sans", "Inter", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A', 0, 0);

    drawSpadePath(ctx, 0, 96, 68);
    ctx.fill();
    ctx.restore();
  };

  drawCorner(112, 128, false);
  drawCorner(w - 112, h - 128, true);

  // Center large Ace of Spades emblem
  ctx.save();
  ctx.fillStyle = '#0A0C10';
  drawSpadePath(ctx, w * 0.5, h * 0.5, 420);
  ctx.fill();

  // Delicate fine inner white filigree accent inside center spade
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 3;
  drawSpadePath(ctx, w * 0.5, h * 0.5, 365);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createAceBackTexture(maxAniso) {
  const w = 1024;
  const h = 1484;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Exact electric royal blue matching #expertise (#2028F5)
  ctx.fillStyle = '#2028F5';
  ctx.fillRect(0, 0, w, h);

  const drawRoundedRect = (x, y, rw, rh, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + rw - r, y);
    ctx.quadraticCurveTo(x + rw, y, x + rw, y + r);
    ctx.lineTo(x + rw, y + rh - r);
    ctx.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
    ctx.lineTo(x + r, y + rh);
    ctx.quadraticCurveTo(x, y + rh, x, y + rh - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Double white borders matching .exp-card-back
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 8;
  drawRoundedRect(20, 20, w - 40, h - 40, 58);
  ctx.stroke();

  ctx.lineWidth = 5;
  drawRoundedRect(54, 54, w - 108, h - 108, 40);
  ctx.stroke();

  // Symmetrical geometric white line art matching .exp-back-art SVG
  const cx = w * 0.5;
  const cy = h * 0.5;
  const padX = 96;
  const padY = 96;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 3.2;
  drawRoundedRect(padX, padY, w - padX * 2, h - padY * 2, 26);
  ctx.stroke();

  const drawDiamond = (rx, ry, alpha, lw) => {
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    ctx.stroke();
  };

  drawDiamond(w * 0.37, h * 0.41, 0.72, 3.6);
  drawDiamond(w * 0.29, h * 0.34, 0.46, 3.0);
  drawDiamond(w * 0.21, h * 0.25, 0.65, 3.0);

  // Axis & diagonal lattice lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx, padY);
  ctx.lineTo(cx, h - padY);
  ctx.moveTo(padX, cy);
  ctx.lineTo(w - padX, cy);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.moveTo(padX, padY);
  ctx.lineTo(w - padX, h - padY);
  ctx.moveTo(w - padX, padY);
  ctx.lineTo(padX, h - padY);
  ctx.stroke();

  // Concentric central rings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 215, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#2028F5';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 146, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cardinal dots
  ctx.fillStyle = '#FFFFFF';
  for (const [dx, dy, r] of [
    [cx, 175, 13],
    [cx, h - 175, 13],
    [168, cy, 11],
    [w - 168, cy, 11],
  ]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Centered AY monogram
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 94px "Plus Jakarta Sans", "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AY', cx, cy + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a thick, beveled 3D Ace of Spades playing card mesh with:
 * - Front (+Z): pure white Ace of Spades
 * - Back (-Z): electric royal blue (#2028F5) with double white borders, geometric line art & AY
 * - sRGB encoding compatible with offscreen aquarium WebGLRenderTarget
 * - Smooth `uUnlitBlueMix` uniform for seamless merge into #2028F5 background
 */
export function buildAceOfSpadesCard(renderer) {
  const maxAniso = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
  const frontTex = createAceFrontTexture(maxAniso);
  const backTex = createAceBackTexture(maxAniso);

  const shape = createRoundedCardShape(CARD_W, CARD_H, CARD_RADIUS);

  // Beveled edge/thickness body
  const edgeGeom = new THREE.ExtrudeGeometry(shape, {
    depth: CARD_DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 4,
    curveSegments: 18,
  });
  edgeGeom.translate(0, 0, -CARD_DEPTH * 0.5);

  const frontGeom = new THREE.ShapeGeometry(shape, 18);
  normalizeCapUVs(frontGeom, CARD_W, CARD_H);

  const backGeom = new THREE.ShapeGeometry(shape, 18);
  normalizeCapUVs(backGeom, CARD_W, CARD_H);

  const uUnlitBlueMix = { value: 0 };

  const patchSrgbAndUnlit = (mat, isBack = false) => {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uUnlitBlueMix = uUnlitBlueMix;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>
         uniform float uUnlitBlueMix;`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <colorspace_fragment>',
        `gl_FragColor = sRGBTransferOETF( gl_FragColor );
         ${
           isBack
             ? `vec3 targetBlue = vec3(0.1255, 0.1569, 0.9608); // #2028F5
                gl_FragColor.rgb = mix(gl_FragColor.rgb, targetBlue, uUnlitBlueMix);`
             : ''
         }`
      );
    };
    return mat;
  };

  const edgeMat = patchSrgbAndUnlit(
    new THREE.MeshStandardMaterial({
      color: 0xf4f6fa,
      roughness: 0.28,
      metalness: 0.08,
      fog: true,
    })
  );

  const frontMat = patchSrgbAndUnlit(
    new THREE.MeshStandardMaterial({
      map: frontTex,
      roughness: 0.24,
      metalness: 0.05,
      fog: true,
    })
  );

  const backMat = patchSrgbAndUnlit(
    new THREE.MeshStandardMaterial({
      map: backTex,
      roughness: 0.22,
      metalness: 0.06,
      fog: false,
    }),
    true
  );

  const group = new THREE.Group();

  const edgeMesh = new THREE.Mesh(edgeGeom, edgeMat);
  const frontMesh = new THREE.Mesh(frontGeom, frontMat);
  frontMesh.position.z = CARD_DEPTH * 0.5 + 0.0062;

  const backMesh = new THREE.Mesh(backGeom, backMat);
  backMesh.position.z = -(CARD_DEPTH * 0.5 + 0.0062);
  backMesh.rotation.y = Math.PI;

  group.add(edgeMesh, frontMesh, backMesh);
  group.visible = false;

  return {
    group,
    uUnlitBlueMix,
    dispose: () => {
      edgeGeom.dispose();
      frontGeom.dispose();
      backGeom.dispose();
      edgeMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      frontTex.dispose();
      backTex.dispose();
    },
  };
}
