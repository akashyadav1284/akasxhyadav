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
  uniform vec2 uParallax;

  varying vec2 vUv;

  // Smooth value noise for organic sunlit diffusion (no geometric stripes)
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

  // Organic underwater caustic filaments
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

    // Exact requested deep emerald-green pond palette
    vec3 colEmerald   = vec3(0.000, 0.349, 0.298); // #00594C
    vec3 colDeepPond  = vec3(0.000, 0.239, 0.208); // #003D35
    vec3 colDarkAqua  = vec3(0.000, 0.161, 0.137); // #002923
    vec3 colPearl     = vec3(0.949, 0.969, 0.961); // #F2F7F5

    // Natural underwater depth absorption (upper sunlit emerald -> deep pond -> abyssal green)
    float verticalDepth = clamp(uv.y + uParallax.y * 0.03 - uScrollProgress * 0.06, 0.0, 1.0);
    vec3 water = mix(colDarkAqua, colDeepPond, smoothstep(0.0, 0.55, verticalDepth));
    water = mix(water, colEmerald, smoothstep(0.45, 1.0, verticalDepth));

    // Soft organic sunlight diffusion filtering from the water surface above
    vec2 rayCoord = vec2(
      (uv.x - 0.35 - uParallax.x * 0.04) * uAspect * 1.4 - (1.0 - uv.y) * 0.45,
      uv.y * 0.65 + uTime * 0.045
    );
    float lightDiffusion = fbm(rayCoord * 2.2) * fbm(rayCoord * 1.1 + vec2(uTime * 0.02, -uTime * 0.03));
    float topFalloff = pow(clamp(uv.y, 0.0, 1.0), 1.35);
    float centerGlow = exp(-length((uv - vec2(0.36 + uParallax.x * 0.04, 0.96)) * vec2(uAspect * 0.75, 1.0)) * 1.25);

    water += mix(colEmerald, colPearl, 0.28) * lightDiffusion * topFalloff * 0.48;
    water += mix(colEmerald, colPearl, 0.18) * centerGlow * 0.22;

    // Animated underwater caustic web
    vec2 cUv = uv * vec2(uAspect * 1.75, 1.75) + vec2(uParallax.x * 0.04, uScrollProgress * 0.18);
    float c1 = causticNetwork(cUv, uTime);
    float c2 = causticNetwork(cUv * 1.32 + vec2(2.4, -1.8), uTime * 0.78);
    float caustics = clamp(c1 * 0.62 + c2 * 0.44, 0.0, 1.0);
    water += mix(colEmerald, colPearl, 0.45) * caustics * (0.09 + 0.18 * topFalloff);

    // Subtle organic volumetric depth haze toward edges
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
    gl_PointSize = aScale * (280.0 / max(1.0, -mvPosition.z));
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

    // Soft glass bubble rim + subtle pearl specular highlight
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
// PASS 2: FULL-SCREEN POND RIPPLE, REFRACTION & SCROLL DISTORTION SHADER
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
  uniform vec4 uRipples[24]; // xy = uv center, z = birth time, w = strength

  varying vec2 vUv;

  // Evaluate concentric cursor pond ripples (surface gradient + elevation)
  vec3 evalPondRipples(vec2 uv) {
    float totalH = 0.0;
    vec2 totalGrad = vec2(0.0);

    for (int i = 0; i < 24; i++) {
      vec4 rip = uRipples[i];
      if (rip.w <= 0.001) continue;

      float age = uTime - rip.z;
      if (age < 0.0 || age > 3.8) continue;

      vec2 diff = uv - rip.xy;
      diff.x *= uAspect;
      float dist = length(diff);

      float radius = age * 0.38;
      float band = dist - radius;

      // Multi-ring smooth concentric wave packet
      float envelope = exp(-band * band * 68.0) * exp(-age * 0.78) * rip.w;
      float phase = band * 54.0;

      float wave = sin(phase) * envelope;
      float dWave = cos(phase) * envelope;

      vec2 dir = dist > 0.0001 ? diff / dist : vec2(0.0);
      totalH += wave;
      totalGrad += dir * dWave;
    }

    return vec3(totalGrad, totalH);
  }

  void main() {
    vec2 uv = vUv;

    // 1. Subtle natural water surface undulation
    vec2 naturalFlow = vec2(
      sin(uv.y * 6.5 + uTime * 0.75) * 0.0014,
      cos(uv.x * 5.2 - uTime * 0.6) * 0.0012
    );

    // 2. Scroll-driven flowing wave displacement & temporary liquid distortion
    float scrollWaveX = sin(uv.y * 12.0 - uScrollProgress * 14.0 + uTime * 2.4) * 0.6
                      + cos(uv.x * 7.5 + uScrollProgress * 8.0 - uTime * 1.5) * 0.4;
    float scrollWaveY = cos(uv.x * 10.5 - uScrollProgress * 10.0 + uTime * 2.0);
    vec2 scrollDistort = vec2(
      scrollWaveX * uScrollVelocity * 0.022,
      scrollWaveY * uScrollVelocity * 0.016
    );

    // 3. Concentric cursor pond ripples refracting dolphins & underwater depth
    vec3 ripple = evalPondRipples(uv);
    vec2 rippleRefract = ripple.xy * 0.024;

    vec2 sampleUv = clamp(uv + naturalFlow + scrollDistort + rippleRefract, vec2(0.002), vec2(0.998));

    // Optical refraction dispersion along wave fronts
    vec2 disp = ripple.xy * 0.0024 + scrollDistort * 0.22;
    float rCh = texture2D(uAquariumTex, clamp(sampleUv + disp, vec2(0.001), vec2(0.999))).r;
    float gCh = texture2D(uAquariumTex, sampleUv).g;
    float bCh = texture2D(uAquariumTex, clamp(sampleUv - disp, vec2(0.001), vec2(0.999))).b;
    vec3 col = vec3(rCh, gCh, bCh);

    // 4. Water surface reflections & pearl-white specular crests on ripples
    vec3 normal = normalize(vec3(-ripple.xy * 0.78 - scrollDistort * 10.0, 1.0));
    vec3 lightDir = normalize(vec3(0.28, 0.62, 0.74));
    float spec = pow(max(0.0, dot(normal, lightDir)), 24.0);
    float fresnelRim = clamp(abs(ripple.z) * 0.36 + length(scrollDistort) * 4.5, 0.0, 0.45);

    vec3 pearl = vec3(0.949, 0.969, 0.961); // #F2F7F5
    vec3 emeraldHighlight = vec3(0.08, 0.46, 0.39);

    col += emeraldHighlight * fresnelRim * 0.55;
    col += pearl * spec * 0.48;

    gl_FragColor = vec4(col, 1.0);
  }
`;
