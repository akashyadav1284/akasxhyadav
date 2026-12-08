import * as THREE from 'three';

/**
 * Builds:
 * 1. A closed 360-degree volumetric 3D bust mesh (`occlusionGeometry`) from
 *    front (`clay-front.png`) and 90-degree side (`clay-side.png`) silhouettes.
 * 2. ~165,000 high-resolution surface particles (`geometry`) distributed evenly
 *    across the full 360-degree surface with true aspect proportions, chiseled
 *    jawline sculpting, and textured wavy hair / facial relief detail.
 */
export function buildParticleSculptureGeometry(assets, targetCount) {
  const { photoImg, photoData, clayFrontData, claySideData, size } = assets;
  const aspect = photoImg.width / photoImg.height;
  const frontPixels = clayFrontData.data;
  const sidePixels = claySideData.data;
  const photoPixels = photoData.data;

  // Match PortraitAssetLoader.extractImageData letterboxing so Y is never vertically squished
  const fitScale = Math.min(size / photoImg.width, size / photoImg.height);
  const drawW = photoImg.width * fitScale;
  const drawH = photoImg.height * fitScale;
  const dx = (size - drawW) * 0.5;
  const dy = (size - drawH) * 0.5;

  const worldH = 2.4;
  const worldW = worldH * aspect;

  // Helper to read luminance safely at canvas coordinates
  const getFrontLum = (px, py) => {
    const cx = Math.max(0, Math.min(size - 1, px | 0));
    const cy = Math.max(0, Math.min(size - 1, py | 0));
    const i = (cy * size + cx) * 4;
    if (frontPixels[i + 3] < 16) return 0;
    return (frontPixels[i] + frontPixels[i + 1] + frontPixels[i + 2]) / (3 * 255);
  };

  // 1. Extract front & side silhouette bounds across the actual fitted image rows
  const yStart = Math.max(0, Math.floor(dy));
  const yEnd = Math.min(size - 1, Math.ceil(dy + drawH - 1));
  const slices = [];

  for (let y = yStart; y <= yEnd; y++) {
    let fMin = size, fMax = -1;
    let sMin = size, sMax = -1;

    const xStart = Math.max(0, Math.floor(dx));
    const xEnd = Math.min(size - 1, Math.ceil(dx + drawW - 1));

    for (let x = xStart; x <= xEnd; x++) {
      const idx = (y * size + x) * 4;
      const fAlpha = frontPixels[idx + 3];
      const fLum = (frontPixels[idx] + frontPixels[idx + 1] + frontPixels[idx + 2]) / 3;
      if (fAlpha > 24 && fLum > 14) {
        if (x < fMin) fMin = x;
        if (x > fMax) fMax = x;
      }

      const sAlpha = sidePixels[idx + 3];
      const sLum = (sidePixels[idx] + sidePixels[idx + 1] + sidePixels[idx + 2]) / 3;
      if (sAlpha > 24 && sLum > 14) {
        if (x < sMin) sMin = x;
        if (x > sMax) sMax = x;
      }
    }

    if (fMax > fMin) {
      const normXMin = (fMin - dx) / drawW;
      const normXMax = (fMax - dx) / drawW;
      const normY = (y - dy) / drawH;

      const rx = (normXMax - normXMin) * 0.5 * worldW;
      const cx = ((normXMin + normXMax) * 0.5 - 0.5) * worldW;

      // Keep sleek, lean Z-depth proportional to head & neck without bulky inflation
      const rawSideWidth = sMax > sMin ? ((sMax - sMin) / drawW) * worldW : rx * 1.65;
      const depthSlim = normY < 0.65 ? 0.39 : 0.34;
      const rz = Math.min(rx * 1.05, rawSideWidth * depthSlim);

      const wy = (0.5 - normY) * worldH;
      slices.push({ y, normY, wy, cx, rx, rz });
    }
  }

  // Smooth slices vertically over a 5-tap window for clean sculptural curves
  const smoothed = slices.map((s, i) => {
    let sumCx = 0, sumRx = 0, sumRz = 0, count = 0;
    for (let k = -2; k <= 2; k++) {
      const idx = Math.max(0, Math.min(slices.length - 1, i + k));
      sumCx += slices[idx].cx;
      sumRx += slices[idx].rx;
      sumRz += slices[idx].rz;
      count++;
    }
    return {
      ...s,
      cx: sumCx / count,
      rx: sumRx / count,
      rz: sumRz / count,
    };
  });

  // Helper to evaluate sculpted 3D point & normal on the closed 360-degree surface
  function evalSurface(slice, theta) {
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const ny = slice.normY;
    const isFront = sinT > 0.05;

    // Sculpt a leaner, chiseled jawline & cheekbones (avoid ballooning cheeks out to ear tips)
    let widthScale = 1.0;
    if (isFront && ny > 0.38 && ny < 0.66) {
      const jawT = Math.sin(((ny - 0.38) / 0.28) * Math.PI);
      const earMask = 1.0 - smoothstepJs(0.84, 0.98, Math.abs(cosT));
      widthScale -= 0.085 * jawT * earMask;
    }

    // Subtle chiseled superellipse cross-section instead of puffy round oval
    const shapedCos = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.92);
    const shapedSin = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.94);

    let x = slice.cx + slice.rx * widthScale * shapedCos;
    let z = slice.rz * shapedSin;
    const y = slice.wy;

    // Sample local portrait texture detail & Sobel edges for crisp hair strands and facial features
    const px = Math.max(0, Math.min(size - 1, dx + (x / worldW + 0.5) * drawW));
    const py = Math.max(0, Math.min(size - 1, dy + (0.5 - y / worldH) * drawH));

    const lumC = getFrontLum(px, py);
    const lumL = getFrontLum(px - 2, py);
    const lumR = getFrontLum(px + 2, py);
    const lumU = getFrontLum(px, py - 2);
    const lumD = getFrontLum(px, py + 2);
    const edgeDetail = Math.min(1, Math.hypot(lumR - lumL, lumD - lumU) * 4.2);

    // Subtle 3D relief for wavy hair strands and sculpted facial planes (brow, nose, lips, jaw)
    let reliefZ = 0;
    if (isFront) {
      if (ny < 0.36) {
        // Textured wavy hairstyle relief
        reliefZ = (lumC * 0.45 + edgeDetail * 0.55) * 0.042;
      } else if (ny < 0.66) {
        // Nose bridge & brow subtle forward contour
        const centerNose = Math.exp(-Math.pow(x / Math.max(0.08, slice.rx * 0.28), 2));
        const noseBand = ny > 0.38 && ny < 0.56 ? Math.sin(((ny - 0.38) / 0.18) * Math.PI) : 0;
        reliefZ = centerNose * noseBand * 0.055 + edgeDetail * 0.015;
      }
    }
    z += reliefZ * (sinT > 0 ? sinT : 0);

    const nx = cosT / Math.max(0.05, slice.rx * widthScale);
    const nz = sinT / Math.max(0.05, slice.rz);
    const len = Math.hypot(nx, nz) || 1;
    return {
      x,
      y,
      z,
      px: px | 0,
      py: py | 0,
      lumC,
      edgeDetail,
      nx: nx / len,
      ny: (0.42 - ny) * 0.25,
      nz: nz / len,
    };
  }

  // 2. Build closed 360-degree occlusion mesh
  const ringStep = Math.max(1, Math.floor(smoothed.length / 96));
  const radialSegs = 72;
  const ringIndices = [];
  for (let i = 0; i < smoothed.length; i += ringStep) {
    ringIndices.push(i);
  }
  if (ringIndices[ringIndices.length - 1] !== smoothed.length - 1) {
    ringIndices.push(smoothed.length - 1);
  }

  const meshVerts = [];
  const meshNormals = [];
  const meshWeights = [];
  const meshIndices = [];

  for (let r = 0; r < ringIndices.length; r++) {
    const slice = smoothed[ringIndices[r]];
    const hw = slice.normY < 0.62 ? 1.0 : Math.max(0.2, 1.0 - (slice.normY - 0.62) * 2.1);
    for (let s = 0; s <= radialSegs; s++) {
      const theta = (s / radialSegs) * Math.PI * 2;
      const pt = evalSurface(slice, theta);
      meshVerts.push(pt.x, pt.y, pt.z);
      meshNormals.push(pt.nx, pt.ny, pt.nz);
      meshWeights.push(hw);
    }
  }

  const stride = radialSegs + 1;
  for (let r = 0; r < ringIndices.length - 1; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      meshIndices.push(a, c, b);
      meshIndices.push(b, c, d);
    }
  }

  const occlusionGeometry = new THREE.BufferGeometry();
  occlusionGeometry.setAttribute('position', new THREE.Float32BufferAttribute(meshVerts, 3));
  occlusionGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(meshNormals, 3));
  occlusionGeometry.setAttribute('aHeadWeight', new THREE.Float32BufferAttribute(meshWeights, 1));
  occlusionGeometry.setIndex(meshIndices);

  // 3. Distribute ~165,000 particles evenly across the 360-degree surface
  const circumferences = smoothed.map(
    (s) => Math.PI * (3 * (s.rx + s.rz) - Math.sqrt((3 * s.rx + s.rz) * (s.rx + 3 * s.rz)))
  );
  const totalCircumference = circumferences.reduce((a, b) => a + b, 0);
  const cdf = new Float64Array(smoothed.length);
  let acc = 0;
  for (let i = 0; i < smoothed.length; i++) {
    acc += circumferences[i] / totalCircumference;
    cdf[i] = acc;
  }

  const count = targetCount;
  const positions = new Float32Array(count * 3);
  const flatPositions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const photoColors = new Float32Array(count * 3);
  const ringPositions = new Float32Array(count * 3);
  const headWeights = new Float32Array(count);
  const brightnesses = new Float32Array(count);
  const randoms = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const uSlice = (i + Math.random()) / count;
    let lo = 0, hi = smoothed.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < uSlice) lo = mid + 1;
      else hi = mid;
    }
    const slice = smoothed[lo];

    const theta = ((i * 2.399963229728653) + (Math.random() - 0.5) * 0.15) % (Math.PI * 2);
    const pt = evalSurface(slice, theta);

    const i3 = i * 3;
    positions[i3] = pt.x;
    positions[i3 + 1] = pt.y;
    positions[i3 + 2] = pt.z;

    normals[i3] = pt.nx;
    normals[i3 + 1] = pt.ny;
    normals[i3 + 2] = pt.nz;

    // Flat 2D target aligns 1:1 with PlaneGeometry(worldW, worldH)
    flatPositions[i3] = pt.x;
    flatPositions[i3 + 1] = pt.y;
    flatPositions[i3 + 2] = 0.0;

    const pIdx = (pt.py * size + pt.px) * 4;
    photoColors[i3] = photoPixels[pIdx] / 255;
    photoColors[i3 + 1] = photoPixels[pIdx + 1] / 255;
    photoColors[i3 + 2] = photoPixels[pIdx + 2] / 255;

    const rAngle = (i / count) * Math.PI * 2 + Math.random() * 0.2;
    const radius = 0.22 + (Math.random() - 0.5) * 0.028;
    ringPositions[i3] = Math.cos(rAngle) * radius;
    ringPositions[i3 + 1] = Math.sin(rAngle) * radius;
    ringPositions[i3 + 2] = (Math.random() - 0.5) * 0.03;

    headWeights[i] = slice.normY < 0.62 ? 1.0 : Math.max(0.2, 1.0 - (slice.normY - 0.62) * 2.1);

    // Crisp sculptural lighting: highlight wavy hair texture, eyes/brow/nose/jawline edges, soft fade at bottom
    const isHairZone = slice.normY < 0.36;
    const isFaceZone = slice.normY >= 0.32 && slice.normY < 0.66 && Math.sin(theta) > 0.2;

    let detail = 0.48 + pt.lumC * 0.55;
    if (isHairZone) {
      // Bring out stylish textured wavy hair strands & highlights cleanly
      detail = 0.42 + pt.lumC * 0.95 + pt.edgeDetail * 0.72;
    } else if (isFaceZone) {
      // Subtle sculpted definition for brow, eyes, nose, lips & sharp jawline
      detail = 0.45 + pt.lumC * 0.48 + pt.edgeDetail * 0.65;
    }

    const bottomFade = slice.normY > 0.85 ? Math.max(0, 1 - (slice.normY - 0.85) / 0.15) : 1.0;
    brightnesses[i] = Math.min(1.45, detail) * bottomFade;

    randoms[i3] = Math.random();
    randoms[i3 + 1] = Math.random();
    randoms[i3 + 2] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aFlatPosition', new THREE.BufferAttribute(flatPositions, 3));
  geometry.setAttribute('aNormal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('aPhotoColor', new THREE.BufferAttribute(photoColors, 3));
  geometry.setAttribute('aRingPosition', new THREE.BufferAttribute(ringPositions, 3));
  geometry.setAttribute('aHeadWeight', new THREE.BufferAttribute(headWeights, 1));
  geometry.setAttribute('aBrightness', new THREE.BufferAttribute(brightnesses, 1));
  geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));

  return { geometry, occlusionGeometry, worldW, worldH };
}

function smoothstepJs(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
