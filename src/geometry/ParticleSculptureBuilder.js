import * as THREE from 'three';

/**
 * Builds:
 * 1. A closed 360-degree volumetric 3D bust mesh (`occlusionGeometry`) from
 *    front (`clay-front.png`) and 90-degree side (`clay-side.png`) silhouettes.
 * 2. ~165,000 high-resolution surface particles (`geometry`) distributed evenly
 *    across the full 360-degree surface (front, sides, back, hair, neck, shoulders).
 */
export function buildParticleSculptureGeometry(assets, targetCount) {
  const { photoImg, photoData, clayFrontData, claySideData, size } = assets;
  const aspect = photoImg.width / photoImg.height;
  const frontPixels = clayFrontData.data;
  const sidePixels = claySideData.data;
  const photoPixels = photoData.data;

  const worldH = 2.4;
  const worldW = worldH * aspect;

  // 1. Extract front & side silhouette bounds per row (Y)
  const slices = [];
  for (let y = 0; y < size; y++) {
    let fMin = size, fMax = -1;
    let sMin = size, sMax = -1;

    for (let x = 0; x < size; x++) {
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
      const rx = ((fMax - fMin) * 0.5 / size) * worldW;
      const cx = (((fMin + fMax) * 0.5) / size - 0.5) * worldW;
      const rz = sMax > sMin ? ((sMax - sMin) * 0.5 / size) * worldH * 0.92 : rx * 0.85;
      const wy = (0.5 - y / size) * worldH;
      slices.push({ y, normY: y / size, wy, cx, rx, rz });
    }
  }

  // Smooth slices vertically to eliminate any jaggedness
  const smoothed = slices.map((s, i) => {
    const prev = slices[Math.max(0, i - 1)];
    const next = slices[Math.min(slices.length - 1, i + 1)];
    return {
      ...s,
      cx: (prev.cx + s.cx + next.cx) / 3,
      rx: (prev.rx + s.rx + next.rx) / 3,
      rz: (prev.rz + s.rz + next.rz) / 3,
    };
  });

  // Helper to evaluate 3D point & normal on the closed 360-degree surface
  function evalSurface(slice, theta) {
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    // Subtle anatomical tapering on front-lower jaw, fuller cranium at back
    const isFront = sinT > 0;
    const jawTaper = (slice.normY > 0.38 && slice.normY < 0.56 && isFront) ? 0.92 : 1.0;

    const x = slice.cx + slice.rx * jawTaper * cosT;
    const z = slice.rz * sinT;
    const y = slice.wy;

    const nx = cosT / Math.max(0.05, slice.rx);
    const nz = sinT / Math.max(0.05, slice.rz);
    const len = Math.hypot(nx, nz) || 1;
    return {
      x,
      y,
      z,
      nx: nx / len,
      ny: (0.42 - slice.normY) * 0.25,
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
    const hw = slice.normY < 0.58 ? 1.0 : Math.max(0.2, 1.0 - (slice.normY - 0.58) * 2.1);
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
  // Weight each slice by its circumference so density is uniform everywhere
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
    // Stratified + jittered slice selection
    const uSlice = (i + Math.random()) / count;
    let lo = 0, hi = smoothed.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < uSlice) lo = mid + 1;
      else hi = mid;
    }
    const slice = smoothed[lo];

    // Golden-angle quasi-random theta for even blue-noise-like 360° coverage
    const theta = ((i * 2.399963229728653) + (Math.random() - 0.5) * 0.15) % (Math.PI * 2);
    const pt = evalSurface(slice, theta);

    const i3 = i * 3;
    positions[i3] = pt.x;
    positions[i3 + 1] = pt.y;
    positions[i3 + 2] = pt.z;

    normals[i3] = pt.nx;
    normals[i3 + 1] = pt.ny;
    normals[i3 + 2] = pt.nz;

    // Flat 2D target for REVEAL (front maps 1:1, back projects to silhouette)
    flatPositions[i3] = pt.x;
    flatPositions[i3 + 1] = pt.y;
    flatPositions[i3 + 2] = 0.0;

    // Sample photo.png color at (pt.x, pt.y)
    const px = Math.max(0, Math.min(size - 1, ((pt.x / worldW + 0.5) * size) | 0));
    const py = Math.max(0, Math.min(size - 1, ((0.5 - pt.y / worldH) * size) | 0));
    const pIdx = (py * size + px) * 4;

    photoColors[i3] = photoPixels[pIdx] / 255;
    photoColors[i3 + 1] = photoPixels[pIdx + 1] / 255;
    photoColors[i3 + 2] = photoPixels[pIdx + 2] / 255;

    // Preloader ring position
    const rAngle = (i / count) * Math.PI * 2 + Math.random() * 0.2;
    const radius = 0.22 + (Math.random() - 0.5) * 0.028;
    ringPositions[i3] = Math.cos(rAngle) * radius;
    ringPositions[i3 + 1] = Math.sin(rAngle) * radius;
    ringPositions[i3 + 2] = (Math.random() - 0.5) * 0.03;

    headWeights[i] = slice.normY < 0.58 ? 1.0 : Math.max(0.2, 1.0 - (slice.normY - 0.58) * 2.1);

    // Smooth featureless face oval, detailed hair/collar/shoulders, bottom fade
    const inFaceOval = slice.normY > 0.24 && slice.normY < 0.56 && Math.sin(theta) > 0.25 && Math.abs(Math.cos(theta)) < 0.65;
    const fLum = (frontPixels[pIdx] + frontPixels[pIdx + 1] + frontPixels[pIdx + 2]) / (3 * 255);
    const detail = inFaceOval ? 0.65 : (0.5 + fLum * 0.6);
    const bottomFade = slice.normY > 0.84 ? Math.max(0, 1 - (slice.normY - 0.84) / 0.16) : 1.0;
    brightnesses[i] = detail * bottomFade;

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
