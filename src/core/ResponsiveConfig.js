/**
 * Adapts particle density, pixel ratio, and motion settings to device capabilities.
 */
export function getResponsiveConfig() {
  const isMobile = window.matchMedia('(max-width: 768px)').matches ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const cores = navigator.hardwareConcurrency || 4;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let targetParticles = 90000;
  if (isMobile || reducedMotion) {
    targetParticles = 0; // Fallback to still portrait on mobile/reduced-motion
  } else if (cores <= 4) {
    targetParticles = 60000;
  }

  const maxDpr = isMobile ? 1.5 : 2;

  return {
    targetParticles,
    dustParticles: isMobile ? 160 : 360,
    dpr: Math.min(window.devicePixelRatio || 1, maxDpr),
    isMobile,
    reducedMotion,
    revealDurationSec: reducedMotion ? 0.4 : 3.6,
    formingDurationSec: reducedMotion ? 0.4 : 2.6,
  };
}
