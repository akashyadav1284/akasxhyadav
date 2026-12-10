/**
 * Adapts particle density, pixel ratio, and motion settings to device capabilities.
 */
export function getResponsiveConfig() {
  const isMobile =
    window.matchMedia('(max-width: 768px)').matches ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const cores = navigator.hardwareConcurrency || 4;
  const deviceMemory = navigator.deviceMemory || 4;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowPower = isMobile || cores <= 4 || deviceMemory <= 4;

  let targetParticles = 84000;
  if (isMobile || reducedMotion) {
    targetParticles = 0; // Fallback to still portrait on mobile/reduced-motion
  } else if (cores <= 4 || deviceMemory <= 4) {
    targetParticles = 54000;
  }

  // Cap DPR to avoid 9x fill-rate overload on 3x iPhone/Retina displays
  const maxDpr = isMobile ? 1.5 : lowPower ? 1.5 : 1.75;

  return {
    targetParticles,
    dustParticles: isMobile ? 80 : lowPower ? 220 : 320,
    i3Particles: isMobile ? 16000 : lowPower ? 48000 : 72000,
    dpr: Math.min(window.devicePixelRatio || 1, maxDpr),
    isMobile,
    lowPower,
    reducedMotion,
    revealDurationSec: reducedMotion ? 0.35 : isMobile ? 1.8 : 3.6,
    formingDurationSec: reducedMotion ? 0.35 : isMobile ? 1.1 : 2.6,
  };
}
