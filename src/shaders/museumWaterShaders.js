// ============================================================================
// PASS 1: 3D EMERALD AQUARIUM BACKDROP & BUBBLE SHADERS
// ============================================================================

export const aquariumBackdropVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

export const aquariumBackdropFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uAspect;
  uniform float uScrollProgress;
  uniform float uDiveDepth; // 0 = steady aquarium, >0 = surface plunge brightening

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float smoothNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * smoothNoise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  float causticNetwork(vec2 p, float t) {
    vec2 q = p;
    float acc = 0.0;
    float inten = 0.06;
    for (int n = 0; n < 4; n++) {
      float fn = float(n + 1);
      float time = t * (0.28 + fn * 0.065);
      q = p + vec2(
        cos(time - q.x) + sin(time + q.y),
        sin(time - q.y) + cos(time + q.x)
      );
      acc += 1.0 / max(0.06, length(vec2(
        p.x / (sin(q.x + time) / inten),
        p.y / (cos(q.y + time) / inten)
      )));
    }
    acc /= 4.0;
    acc = 1.15 - pow(acc, 1.32);
    return clamp(pow(abs(acc), 7.2), 0.0, 1.0);
  }

  void main() {
    vec2 uv = vUv;

    // Deep emerald-green aquarium palette
    vec3 colEmerald   = vec3(0.000, 0.349, 0.298); // #00594C
    vec3 colDeepPond  = vec3(0.000, 0.239, 0.208); // #003D35
    vec3 colDarkAqua  = vec3(0.000, 0.161, 0.137); // #002923
    vec3 colPearl     = vec3(0.949, 0.969, 0.961); // #F2F7F5

    float verticalDepth = clamp(uv.y - uScrollProgress * 0.06 + uDiveDepth * 0.25, 0.0, 1.0);
    vec3 water = mix(colDarkAqua, colDeepPond, smoothstep(0.0, 0.55, verticalDepth));
    water = mix(water, colEmerald, smoothstep(0.45, 1.0, verticalDepth));

    // Soft organic sunlight diffusion filtering from above
    vec2 rayCoord = vec2(
      (uv.x - 0.35) * uAspect * 1.4 - (1.0 - uv.y) * 0.45,
      uv.y * 0.65 + uTime * 0.045
    );
    float lightDiffusion = fbm(rayCoord * 2.2) * fbm(rayCoord * 1.1 + vec2(uTime * 0.02, -uTime * 0.03));
    float topFalloff = pow(clamp(uv.y, 0.0, 1.0), 1.35);
    float centerGlow = exp(-length((uv - vec2(0.36, 0.96)) * vec2(uAspect * 0.75, 1.0)) * 1.25);

    water += mix(colEmerald, colPearl, 0.28) * lightDiffusion * topFalloff * (0.48 + uDiveDepth * 0.35);
    water += mix(colEmerald, colPearl, 0.18) * centerGlow * (0.22 + uDiveDepth * 0.28);

    // Animated underwater caustic web
    vec2 cUv = uv * vec2(uAspect * 1.75, 1.75) + vec2(0.0, uScrollProgress * 0.18 + uDiveDepth * 0.35);
    float c1 = causticNetwork(cUv, uTime);
    float c2 = causticNetwork(cUv * 1.32 + vec2(2.4, -1.8), uTime * 0.78);
    float caustics = clamp(c1 * 0.62 + c2 * 0.44, 0.0, 1.0);
    water += mix(colEmerald, colPearl, 0.45) * caustics * (0.09 + 0.18 * topFalloff + uDiveDepth * 0.15);

    float edgeDist = length((uv - vec2(0.5)) * vec2(1.05, 1.0));
    water = mix(water, colDarkAqua, smoothstep(0.48, 1.05, edgeDist) * 0.42);

    gl_FragColor = vec4(water, 1.0);
  }
`;

export const aquariumBubbleVertexShader = /* glsl */ `
  attribute float aScale;
  attribute float aAlpha;

  varying float vAlpha;

  void main() {
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aScale * (280.0 / max(0.35, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const aquariumBubbleFragmentShader = /* glsl */ `
  precision highp float;

  varying float vAlpha;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    float rim = smoothstep(0.45, 0.95, r) * (1.0 - smoothstep(0.92, 1.0, r));
    float spec = exp(-length(p - vec2(-0.34, 0.34)) * 5.2);
    float core = (1.0 - r) * 0.14;

    vec3 pearl = vec3(0.949, 0.969, 0.961); // #F2F7F5
    vec3 emerald = vec3(0.18, 0.56, 0.48);

    vec3 col = mix(emerald, pearl, clamp(rim * 0.8 + spec, 0.0, 1.0));
    float alpha = (rim * 0.62 + spec * 0.9 + core) * vAlpha;

    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// PASS 2: AQUARIUM FLOOD, DIVE REFRACTION, FOAM, DROPLETS & MOTION BLUR SHADER
// ============================================================================

export const waterSurfaceVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

export const waterSurfaceFragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D uAquariumTex;
  uniform float uTime;
  uniform float uAspect;
  uniform float uScrollProgress;
  uniform float uScrollVelocity;

  // 3-Second Transition Uniforms (Home -> Aquarium & Aquarium -> Ace Effect)
  uniform float uTransitionActive; // 0 = steady-state aquarium, 1 = entry flood transitioning
  uniform float uCornerFlood;      // 0 -> 1 rush from bottom corners (0.00-0.65s)
  uniform float uFloodHeight;      // 0 -> 1.25 rapid rise (0.35-1.25s)
  uniform float uSubmerge;         // 0 -> 1 opacity/depth shift (0.0-1.5s)
  uniform float uDiveCrossing;     // 0 -> 1 -> 0 water surface lens plunge (1.15-1.85s)
  uniform float uMotionBlur;       // 0 -> 1 -> 0 radial dive/ace motion blur
  uniform float uDroplets;         // 0 -> 1 -> 0 camera lens water droplets

  // Ace Effect Uniforms
  uniform float uAceActive;        // 1 during 3s Ace of Spades transition
  uniform float uPressureWave;     // 0 -> 1 expanding underwater pressure wave
  uniform float uBlueCover;        // 0 -> 1 seamless merge to #2028F5 at 2.15-2.38s

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 567.21));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float vNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * vNoise(p);
      p = p * 2.08 + vec2(3.1, 1.7);
      a *= 0.5;
    }
    return v;
  }

  // Turbulent water height field for dynamic wave displacement & Fresnel normals
  float waveHeight(vec2 uv, float t) {
    float w1 = sin(uv.x * 11.0 + t * 4.4) * cos(uv.y * 5.0 - t * 2.1) * 0.35;
    float w2 = sin(uv.x * 21.0 - t * 5.8 + uv.y * 7.0) * 0.2;
    float turb = (fbm(uv * vec2(4.6 * uAspect, 4.2) + vec2(t * 0.55, -t * 1.05)) - 0.5) * 0.9;
    return w1 + w2 + turb;
  }

  // Procedural camera lens droplets & refraction streaks during dive
  vec3 evalLensDroplets(vec2 uv, float t) {
    vec2 gridUv = uv * vec2(9.0 * uAspect, 6.5) + vec2(0.0, t * 0.22);
    vec2 id = floor(gridUv);
    vec2 f = fract(gridUv) - 0.5;

    float rnd = hash21(id);
    if (rnd < 0.42) return vec3(0.0);

    vec2 center = (vec2(hash21(id + 7.1), hash21(id + 13.7)) - 0.5) * 0.42;
    float r = 0.14 + 0.14 * hash21(id + 3.3);
    vec2 d = (f - center) * vec2(1.0, 0.72); // slight vertical teardrop elongation
    float dist = length(d);

    float mask = smoothstep(r, r * 0.45, dist);
    vec2 normal = dist > 0.001 ? (d / r) * mask : vec2(0.0);
    float spec = exp(-length(d - vec2(-r * 0.28, r * 0.28)) * 22.0) * mask;

    return vec3(normal, spec);
  }

  vec3 sampleAquarium(vec2 uv, float blurAmt) {
    if (blurAmt <= 0.002) {
      return texture2D(uAquariumTex, clamp(uv, vec2(0.002), vec2(0.998))).rgb;
    }

    vec2 center = vec2(0.5, 0.48);
    vec2 dir = (center - uv) * blurAmt * 0.065;
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float fi = float(i) / 7.0;
      vec2 tapUv = clamp(uv + dir * fi, vec2(0.002), vec2(0.998));
      acc += texture2D(uAquariumTex, tapUv).rgb;
    }
    return acc / 8.0;
  }

  void main() {
    vec2 uv = vUv;

    // ------------------------------------------------------------------------
    // ACE EFFECT: UNDERWATER PRESSURE WAVE, DROPLETS & RADIAL APPROACH BLUR
    // ------------------------------------------------------------------------
    if (uAceActive > 0.5) {
      vec2 naturalFlow = vec2(
        sin(uv.y * 6.5 + uTime * 0.75) * 0.0014,
        cos(uv.x * 5.2 - uTime * 0.6) * 0.0012
      );

      // Expanding radial pressure shockwave pushing water & fish outward
      vec2 pDiff = uv - vec2(0.5);
      pDiff.x *= uAspect;
      float pDist = length(pDiff);
      float pRadius = uPressureWave * 1.15;
      float pBand = exp(-pow((pDist - pRadius) * 11.0, 2.0)) * sin(uPressureWave * 3.14159);
      vec2 pDir = pDist > 0.001 ? pDiff / pDist : vec2(0.0);

      vec3 dropletData = uDroplets > 0.01 ? evalLensDroplets(uv, uTime) * uDroplets : vec3(0.0);
      vec2 sampleUv = clamp(
        uv + naturalFlow + pDir * pBand * 0.052 + dropletData.xy * 0.045,
        vec2(0.002),
        vec2(0.998)
      );

      vec3 col = sampleAquarium(sampleUv, uMotionBlur);
      col += vec3(0.45, 0.94, 0.84) * pBand * 0.35;
      col += vec3(0.92, 0.99, 0.97) * dropletData.z * 0.85;

      vec3 targetBlue = vec3(0.1255, 0.1569, 0.9608); // #2028F5
      col = mix(col, targetBlue, clamp(uBlueCover, 0.0, 1.0));

      gl_FragColor = vec4(col, 1.0);
      return;
    }

    // ------------------------------------------------------------------------
    // STEADY-STATE AQUARIUM (pour-scroll liquid flow, zero cursor ripples)
    // ------------------------------------------------------------------------
    if (uTransitionActive < 0.005) {
      vec2 naturalFlow = vec2(
        sin(uv.y * 6.5 + uTime * 0.75) * 0.0014,
        cos(uv.x * 5.2 - uTime * 0.6) * 0.0012
      );

      float scrollWaveX = sin(uv.y * 12.0 - uScrollProgress * 14.0 + uTime * 2.4) * 0.6
                        + cos(uv.x * 7.5 + uScrollProgress * 8.0 - uTime * 1.5) * 0.4;
      float scrollWaveY = cos(uv.x * 10.5 - uScrollProgress * 10.0 + uTime * 2.0);
      vec2 scrollDistort = vec2(
        scrollWaveX * uScrollVelocity * 0.022,
        scrollWaveY * uScrollVelocity * 0.016
      );

      vec2 sampleUv = clamp(uv + naturalFlow + scrollDistort, vec2(0.002), vec2(0.998));
      vec2 disp = scrollDistort * 0.22;

      float rCh = texture2D(uAquariumTex, clamp(sampleUv + disp, vec2(0.001), vec2(0.999))).r;
      float gCh = texture2D(uAquariumTex, sampleUv).g;
      float bCh = texture2D(uAquariumTex, clamp(sampleUv - disp, vec2(0.001), vec2(0.999))).b;
      vec3 col = vec3(rCh, gCh, bCh);

      vec3 normal = normalize(vec3(-scrollDistort * 10.0 - naturalFlow * 12.0, 1.0));
      vec3 lightDir = normalize(vec3(0.28, 0.62, 0.74));
      float spec = pow(max(0.0, dot(normal, lightDir)), 24.0);
      float fresnelRim = clamp(length(scrollDistort) * 4.5, 0.0, 0.45);

      vec3 pearl = vec3(0.949, 0.969, 0.961);
      vec3 emeraldHighlight = vec3(0.08, 0.46, 0.39);
      col += emeraldHighlight * fresnelRim * 0.55;
      col += pearl * spec * 0.35;

      gl_FragColor = vec4(col, 1.0);
      return;
    }

    // ------------------------------------------------------------------------
    // 3-SECOND TRANSITION: DUAL-CORNER AQUARIUM FLOOD + CAMERA DIVE
    // ------------------------------------------------------------------------
    float hC = waveHeight(uv, uTime);
    float eps = 0.012;
    float hR = waveHeight(uv + vec2(eps, 0.0), uTime);
    float hU = waveHeight(uv + vec2(0.0, eps), uTime);
    vec2 waveGrad = vec2(hR - hC, hU - hC) / eps;

    // Dual-corner rushing emerald wave fronts colliding & rising across screen
    float dLeft = length(vec2(uv.x * uAspect * 0.74, uv.y * 1.15));
    float dRight = length(vec2((1.0 - uv.x) * uAspect * 0.74, uv.y * 1.15));
    float cornerReach = uCornerFlood * 1.55;
    float cornerField = max(cornerReach - dLeft, cornerReach - dRight) + hC * 0.14;
    float riseField = (uFloodHeight - uv.y) + hC * 0.10;
    float floodSDF = max(cornerField, riseField);

    // Organic flying splash droplets ahead of the crashing wave crest
    float splashNoise = fbm(uv * vec2(15.0 * uAspect, 14.0) + vec2(0.0, -uTime * 3.2));
    float splashMask = smoothstep(-0.085, 0.0, floodSDF) * (1.0 - smoothstep(0.0, 0.02, floodSDF))
                     * smoothstep(0.56, 0.76, splashNoise);

    float waterMask = smoothstep(-0.014, 0.014, floodSDF);
    float floodStart = smoothstep(0.0, 0.05, uCornerFlood + uFloodHeight);
    float combinedMask = clamp(max(waterMask, splashMask), 0.0, 1.0) * floodStart;

    if (combinedMask < 0.005 && uDiveCrossing < 0.01 && uDroplets < 0.01) {
      discard;
    }

    // Surface normal + Fresnel reflections on turbulent water surface
    vec3 surfNormal = normalize(vec3(-waveGrad.x * 0.42, -waveGrad.y * 0.42, 1.0));
    float fresnel = pow(1.0 - max(surfNormal.z, 0.0), 2.6);

    // Lens droplets & surface-crossing lens refraction during 1.20s-1.80s plunge
    vec3 dropletData = uDroplets > 0.01 ? evalLensDroplets(uv, uTime) * uDroplets : vec3(0.0);
    float diveBand = exp(-pow((uv.y - (1.0 - uDiveCrossing * 1.25)) * 6.5, 2.0)) * sin(uDiveCrossing * 3.14159);

    vec2 refractUv = uv
      + surfNormal.xy * (0.042 * (1.0 - uSubmerge * 0.55))
      + dropletData.xy * 0.045
      + vec2(sin(uv.x * 24.0 + uTime * 6.0) * 0.018, 0.032) * diveBand;

    // Sample rendered 3D aquarium + radial motion blur during fast camera plunge
    vec3 aquariumCol = sampleAquarium(refractUv, uMotionBlur);

    // Fresnel sky/water reflection & crisp aerated foam along crashing wave crest
    vec3 reflectCol = mix(vec3(0.04, 0.36, 0.31), vec3(0.86, 0.96, 0.94), fresnel);
    aquariumCol = mix(aquariumCol, reflectCol, fresnel * 0.48 * (1.0 - uSubmerge * 0.75));

    float crestFade = 1.0 - smoothstep(0.88, 1.0, uSubmerge);
    float crestBand = exp(-abs(floodSDF) * 34.0) * smoothstep(0.01, 0.08, uCornerFlood + uFloodHeight);
    float foamTex = pow(fbm(uv * vec2(20.0 * uAspect, 18.0) + vec2(0.0, -uTime * 2.2)), 1.45);
    float foamAmt = clamp((crestBand * (0.45 + foamTex * 0.95) + splashMask * 0.75) * crestFade + diveBand * 0.45, 0.0, 1.0);

    vec3 foamColor = mix(vec3(0.55, 0.92, 0.84), vec3(0.95, 0.98, 0.97), foamTex);
    vec3 finalCol = mix(aquariumCol, foamColor, foamAmt * 0.85);
    finalCol += vec3(0.92, 0.99, 0.97) * dropletData.z * 0.85;

    // Transparent rising flood lets buoyant PORTFOLIO letters & dissolving bubbles shine through
    float bodyAlpha = mix(0.70, 1.0, uSubmerge) * waterMask * floodStart;
    float alpha = clamp(max(bodyAlpha, max(foamAmt * 0.95, dropletData.z * 0.8)), 0.0, 1.0);

    gl_FragColor = vec4(finalCol, alpha);
  }
`;
