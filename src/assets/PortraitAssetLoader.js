export const REQUIRED_ASSETS = [
  { key: 'photo', path: '/assets/photo.png', label: 'photo.png (Original portrait)' },
  { key: 'clayFront', path: '/assets/clay-front.png', label: 'clay-front.png (Front-facing clay sculpture)' },
  { key: 'claySide', path: '/assets/clay-side.png', label: 'clay-side.png (90-degree side-facing clay sculpture)' },
];

export class MissingAssetsError extends Error {
  constructor(missingFiles) {
    super(`Missing required portrait assets: ${missingFiles.join(', ')}`);
    this.name = 'MissingAssetsError';
    this.missingFiles = missingFiles;
  }
}

/**
 * Loads `photo.png`, `clay-front.png`, and `clay-side.png` with real byte-level
 * progress reporting. Never fakes loading progress or substitutes another portrait.
 */
export async function loadPortraitAssets(onProgress) {
  const missing = [];
  const loadedBlobs = new Map();
  const totalFiles = REQUIRED_ASSETS.length;
  const fileProgress = new Array(totalFiles).fill(0);

  const report = () => {
    const sum = fileProgress.reduce((acc, v) => acc + v, 0);
    const pct = Math.min(100, Math.round((sum / totalFiles) * 100));
    onProgress?.(pct);
  };

  await Promise.all(
    REQUIRED_ASSETS.map(async (asset, idx) => {
      try {
        const response = await fetch(asset.path, { cache: 'no-cache' });
        if (!response.ok) {
          missing.push(asset.label);
          return;
        }

        const contentLength = Number(response.headers.get('content-length')) || 0;
        if (!response.body || !contentLength) {
          const blob = await response.blob();
          fileProgress[idx] = 1;
          report();
          loadedBlobs.set(asset.key, blob);
          return;
        }

        const reader = response.body.getReader();
        const chunks = [];
        let received = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          received += value.byteLength;
          fileProgress[idx] = Math.min(1, received / contentLength);
          report();
        }

        fileProgress[idx] = 1;
        report();
        loadedBlobs.set(asset.key, new Blob(chunks));
      } catch {
        missing.push(asset.label);
      }
    })
  );

  if (missing.length > 0) {
    throw new MissingAssetsError(missing);
  }

  const [photoImg, clayFrontImg, claySideImg] = await Promise.all([
    blobToImage(loadedBlobs.get('photo')),
    blobToImage(loadedBlobs.get('clayFront')),
    blobToImage(loadedBlobs.get('claySide')),
  ]);

  const workSize = 512;
  return {
    photoImg,
    photoData: extractImageData(photoImg, workSize, workSize),
    clayFrontData: extractImageData(clayFrontImg, workSize, workSize),
    claySideData: extractImageData(claySideImg, workSize, workSize),
    size: workSize,
  };
}

function blobToImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode portrait image.'));
    };
    img.src = url;
  });
}

function extractImageData(img, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  // Fit image centered while preserving aspect ratio
  const scale = Math.min(width / img.width, height / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const dx = (width - drawW) * 0.5;
  const dy = (height - drawH) * 0.5;

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, dx, dy, drawW, drawH);
  return ctx.getImageData(0, 0, width, height);
}
