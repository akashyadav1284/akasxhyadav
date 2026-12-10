/**
 * Creates a THREE.WebGLRenderer while ensuring any internal `webglcontextrestored`
 * listeners attached before a constructor failure (e.g., WebKit GPU reset mid-init
 * leaving `renderer.info` undefined) are cleanly stripped from the canvas.
 */
export function createSafeWebGLRenderer(THREE, canvas, options = {}) {
  if (!THREE || !canvas) {
    throw new Error('Cannot create WebGLRenderer without THREE and canvas');
  }
  const tracked = [];
  const origAdd = canvas.addEventListener.bind(canvas);
  canvas.addEventListener = (type, fn, opts) => {
    tracked.push([type, fn, opts]);
    return origAdd(type, fn, opts);
  };
  try {
    return new THREE.WebGLRenderer({ canvas, ...options });
  } catch (err) {
    for (const [type, fn, opts] of tracked) {
      try {
        canvas.removeEventListener(type, fn, opts);
      } catch {
        // ignore listener cleanup errors
      }
    }
    throw err;
  } finally {
    delete canvas.addEventListener;
  }
}

/**
 * Attaches standard WebGL context-loss and restoration lifecycle listeners so
 * mobile Safari / integrated laptop GPUs can suspend and recover gracefully
 * rather than leaving a frozen canvas or locked viewport.
 */
export function attachContextLossHandlers(canvas, { onLost, onRestored } = {}) {
  if (!canvas) return () => {};

  const handleLost = (event) => {
    event.preventDefault();
    onLost?.(event);
  };

  const handleRestored = (event) => {
    onRestored?.(event);
  };

  canvas.addEventListener('webglcontextlost', handleLost, false);
  canvas.addEventListener('webglcontextrestored', handleRestored, false);

  return () => {
    canvas.removeEventListener('webglcontextlost', handleLost, false);
    canvas.removeEventListener('webglcontextrestored', handleRestored, false);
  };
}

/**
 * Monitors smoothed frame times and steps down pixel ratio when slow frames
 * are sustained, helping laptops and mobile GPUs stay responsive.
 */
export function createAdaptiveDprController(renderer, { maxDpr = 1.75, minDpr = 1.0 } = {}) {
  let baseDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  let currentDpr = baseDpr;
  let emaFrameMs = 16.6;
  let lastMs = 0;

  return {
    get dpr() {
      return currentDpr;
    },
    resetClock() {
      lastMs = 0;
    },
    sample(now) {
      if (!renderer) return;
      if (lastMs > 0) {
        const dt = Math.min(80, Math.max(4, now - lastMs));
        emaFrameMs = emaFrameMs * 0.9 + dt * 0.1;
        if (emaFrameMs > 28 && currentDpr > minDpr) {
          currentDpr = Math.max(minDpr, Number((currentDpr - 0.25).toFixed(2)));
          renderer.setPixelRatio(currentDpr);
          emaFrameMs = 18;
        }
      }
      lastMs = now;
    },
    refreshMax() {
      baseDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      currentDpr = Math.min(currentDpr, baseDpr);
      renderer?.setPixelRatio(currentDpr);
    },
  };
}
