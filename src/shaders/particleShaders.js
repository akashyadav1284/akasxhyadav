export const particleVertexShader = /* glsl */ `
  attribute vec3 aFlatPosition;
  attribute vec3 aNormal;
  attribute vec3 aPhotoColor;
  attribute vec3 aRingPosition;
  attribute float aBrightness;
  attribute vec3 aRandom;

  uniform float uTime;
  uniform float uFormation;      // 0.0 = ring, 1.0 = 3D sculpture
  uniform float uRevealProgress; // 0.0 = 3D dots, 1.0 = flat photo
  uniform vec2 uCursorWorld;     // Cursor position in world XY
  uniform float uScatterStrength;// 0.0 = resting, 1.0 = active scattering
  uniform float uPixelRatio;
  uniform float uScanY;
  uniform float uScanIntensity;

  varying vec3 vPhotoColor;
  varying float vBrightness;
  varying float vHighlight;
  varying float vRevealLocal;
  varying float vRandom;

  void main() {
    vPhotoColor = aPhotoColor;
    vRandom = aRandom.x;

    // Top-to-bottom reveal wave (y goes from +1.2 to -1.2)
    float normY = clamp((1.2 - position.y) / 2.4, 0.0, 1.0);
    float localReveal = smoothstep(normY - 0.14, normY + 0.04, uRevealProgress * 1.18);
    vRevealLocal = localReveal;

    // Stationary 3D resting position + GPU cursor-controlled particle scattering
    vec3 sculpted = position;
    if (uScatterStrength > 0.001 && localReveal < 0.99) {
      vec2 diff = sculpted.xy - uCursorWorld;
      float dist = length(diff);
      float radius = 0.44; // ~14% of sculpture width

      if (dist < radius) {
        float falloff = pow(1.0 - smoothstep(0.0, radius, dist), 2.1);
        vec2 dir = dist > 0.0001 ? diff / dist : vec2(cos(aRandom.y * 6.2831), sin(aRandom.y * 6.2831));
        vec2 tangent = vec2(-dir.y, dir.x);

        // Organic curl/swirl turbulence so particles flow like fine sand in ribbons
        float swirlSign = (aRandom.y > 0.5 ? 1.0 : -1.0);
        float curl = sin(sculpted.x * 9.0 + uTime * 2.2) * cos(sculpted.y * 9.0 - uTime * 1.8);
        vec2 scatterOffset = (dir * 0.34 + tangent * (0.16 * swirlSign + curl * 0.09)) * falloff * uScatterStrength * (1.0 - localReveal);
        float zPush = (0.12 * aRandom.z - 0.04) * falloff * uScatterStrength * (1.0 - localReveal);

        sculpted.xy += scatterOffset * (0.75 + 0.5 * aRandom.x);
        sculpted.z += zPush;
      }
    }

    // Ring -> 3D sculpture formation
    float form = smoothstep(0.0, 1.0, clamp(uFormation - aRandom.z * 0.18, 0.0, 1.0) / 0.82);
    vec3 formedPos = mix(aRingPosition, sculpted, form);

    // Flatten onto real photograph positions during reveal
    vec3 finalPos = mix(formedPos, aFlatPosition, localReveal);

    // Fixed directional key light + rim light + scanning light pass
    vec3 keyDir = normalize(vec3(0.32, 0.45, 0.85));
    float keyLight = max(0.0, dot(aNormal, keyDir));
    float rimLight = pow(1.0 - max(0.0, aNormal.z), 2.2) * 0.65;
    float scanBand = exp(-pow((finalPos.y - uScanY) * 7.5, 2.0)) * uScanIntensity;

    vBrightness = aBrightness * (0.44 + keyLight * 0.60 + rimLight + scanBand * 0.9);
    vHighlight = clamp(keyLight * 0.62 + rimLight * 0.8 + scanBand, 0.0, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = mix(1.1, 2.1, aRandom.x);
    float revealShrink = mix(1.0, 0.55, localReveal);
    gl_PointSize = baseSize * revealShrink * uPixelRatio * (2.6 / max(0.5, -mvPosition.z));
  }
`;

export const particleFragmentShader = /* glsl */ `
  uniform float uRevealProgress;

  varying vec3 vPhotoColor;
  varying float vBrightness;
  varying float vHighlight;
  varying float vRevealLocal;
  varying float vRandom;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Soft glowing micro-particle
    float alpha = smoothstep(0.5, 0.1, dist);

    // Deep crimson with selective reddish-orange highlights
    vec3 crimsonDeep = vec3(0.64, 0.035, 0.055);
    vec3 orangeHighlight = vec3(1.0, 0.30, 0.12);
    vec3 dotColor = mix(crimsonDeep, orangeHighlight, vHighlight * 0.65 + vRandom * 0.2) * vBrightness;

    // Transition particle color into natural photo color, then fade into photo
    vec3 finalColor = mix(dotColor, vPhotoColor, vRevealLocal);
    float fadeOut = 1.0 - smoothstep(0.72, 1.0, vRevealLocal);

    gl_FragColor = vec4(finalColor, alpha * 0.9 * fadeOut);
  }
`;
