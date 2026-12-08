/**
 * Custom GLSL Shaders for "THE PROJECT JOURNAL" 3D Hardcover Magazine:
 * - TurningSheet: subdivided deformable paper mesh with corner peel, spine curvature,
 *   finite-difference dynamic lighting normals, and double-sided upright UV mapping.
 * - RestingPage: gentle paper spine gutter curve with soft moving sweep shadow cast by turning leaf.
 */

export const journalTurningVertexShader = /* glsl */ `
  uniform float uProgress;   // 0.0 (resting right) -> 1.0 (resting left)
  uniform float uPageWidth;
  uniform float uPageHeight;
  uniform float uLiftPeak;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying float vBendFactor;

  vec3 evalCurlPos(float u, float v, float p) {
    float edgeMask = pow(u, 0.78);

    // Smooth corner-peel stagger: outer edge (u -> 1) and lower corner (v -> 0) initiate cleanly
    float delay = (1.0 - u) * 0.20 + v * 0.14;
    float span = 0.66;
    float localP = clamp((p - delay) / span, 0.0, 1.0);
    float s = localP * localP * (3.0 - 2.0 * localP);

    // Gentle spine gutter dip matching open magazine center fold
    float restGutter = 0.08 * sin(3.14159265 * pow(clamp(u, 0.0, 1.0), 0.74)) * smoothstep(0.0, 0.24, u);

    // Corner lift anticipation before crossing center spine
    float earlyPeel = sin(clamp(p / 0.34, 0.0, 1.0) * 3.14159265) * (1.0 - p);
    float cornerBias = pow(clamp(u, 0.0, 1.0), 1.35) * (0.45 + 0.55 * pow(1.0 - v, 1.2));

    float theta = s * 3.14159265;
    float midMotion = sin(theta);

    float radial = u * uPageWidth * (1.0 - 0.042 * midMotion * sin(u * 3.14159265));
    float drape = (0.22 * sin(u * 3.14159265) - 0.07 * sin(u * 6.2831853)) * midMotion;
    drape += earlyPeel * cornerBias * 0.20;

    float c = cos(theta);
    float sn = sin(theta);

    float x = radial * c - drape * sn;
    float z = radial * sn + drape * c + restGutter * abs(c) + midMotion * edgeMask * uLiftPeak * 0.16;
    float y = (v - 0.5) * uPageHeight + earlyPeel * cornerBias * 0.03;

    return vec3(x, y, z);
  }

  void main() {
    vUv = uv;
    float u = clamp(position.x / max(0.001, uPageWidth), 0.0, 1.0);
    float v = uv.y;

    vec3 pos = evalCurlPos(u, v, uProgress);

    float epsU = 0.015;
    float epsV = 0.02;
    vec3 posU = evalCurlPos(min(1.0, u + epsU), v, uProgress);
    vec3 posV = evalCurlPos(u, min(1.0, v + epsV), uProgress);

    vec3 deformedNormal = normalize(cross(normalize(posU - pos), normalize(posV - pos)));
    vBendFactor = sin(clamp(uProgress, 0.0, 1.0) * 3.14159265) * u;
    vNormalView = normalize(normalMatrix * deformedNormal);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const journalTurningFragmentShader = /* glsl */ `
  uniform sampler2D uFrontTex;
  uniform sampler2D uBackTex;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying float vBendFactor;

  void main() {
    vec2 sampleUv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = gl_FrontFacing
      ? texture2D(uFrontTex, sampleUv)
      : texture2D(uBackTex, sampleUv);

    vec3 n = normalize(vNormalView);
    if (!gl_FrontFacing) n = -n;

    vec3 keyDir = normalize(vec3(-0.32, 0.52, 0.78));
    vec3 fillDir = normalize(vec3(0.42, 0.22, 0.65));

    float diffKey = max(dot(n, keyDir), 0.0);
    float diffFill = max(dot(n, fillDir), 0.0);
    float spec = pow(max(dot(n, normalize(keyDir + vec3(0.0, 0.0, 1.0))), 0.0), 24.0) * 0.07;

    float spineAO = mix(0.84, 1.0, smoothstep(0.0, 0.14, vUv.x));
    float curlShade = 1.0 - vBendFactor * (gl_FrontFacing ? 0.06 : 0.10);

    float light = (0.78 + diffKey * 0.18 + diffFill * 0.08 + spec) * spineAO * curlShade;
    gl_FragColor = vec4(tex.rgb * light, uOpacity);
  }
`;

export const journalRestingVertexShader = /* glsl */ `
  uniform float uSide; // +1.0 right page, -1.0 left page

  varying vec2 vUv;
  varying float vSpineDist;

  void main() {
    vUv = uv;
    float u = (uSide > 0.0) ? uv.x : (1.0 - uv.x);
    vSpineDist = u;

    float gutter = 0.08 * sin(3.14159265 * pow(clamp(u, 0.0, 1.0), 0.74)) * smoothstep(0.0, 0.24, u);
    vec3 pos = position;
    pos.z += gutter;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const journalRestingFragmentShader = /* glsl */ `
  uniform sampler2D uPageTex;
  uniform float uTurnShadow;
  uniform float uShadowSweep;
  uniform float uOpacity;

  varying vec2 vUv;
  varying float vSpineDist;

  void main() {
    vec4 tex = texture2D(uPageTex, vUv);

    float spineAO = mix(0.76, 1.0, smoothstep(0.0, 0.16, vSpineDist));
    float crest = exp(-pow((vSpineDist - 0.30) * 3.8, 2.0)) * 0.025;

    float sweepCenter = clamp(uShadowSweep, 0.0, 1.0);
    float shadowBand = smoothstep(sweepCenter + 0.52, sweepCenter - 0.16, vSpineDist);
    float castShadow = 1.0 - uTurnShadow * 0.24 * shadowBand;

    vec3 color = tex.rgb * (0.99 + crest) * spineAO * castShadow;
    gl_FragColor = vec4(color, uOpacity);
  }
`;

export const paperSwirlVertexShader = /* glsl */ `
  uniform float uBend;
  uniform float uPhase;
  uniform float uFlutter;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying float vCurlShade;
  varying float vDepthOffset;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float u = uv.x - 0.5;
    float v = uv.y - 0.5;

    // Aerodynamic camber + trailing edge wave (controlled paper flexibility, never jittery crumple)
    float camber = -0.34 * (u * u * 4.0 - 0.35);
    float ribbonWave = sin(uv.x * 3.8 + uPhase) * cos(uv.y * 2.2 + uPhase * 0.55) * 0.14;
    float cornerFlutter = pow(uv.x, 1.4) * sin(uv.y * 3.14159 + uPhase * 1.15) * 0.09 * uFlutter;
    float archY = (0.12 - v * v * 0.48) * 0.14;

    pos.z += uBend * (camber + ribbonWave + archY) + cornerFlutter;

    float dCamberX = -0.34 * (8.0 * u);
    float dWaveX = cos(uv.x * 3.8 + uPhase) * 3.8 * cos(uv.y * 2.2 + uPhase * 0.55) * 0.14;
    float dZdx = uBend * (dCamberX + dWaveX);

    vec3 tangNormal = normalize(vec3(-dZdx * 0.36, 0.0, 1.0));
    vNormalView = normalize(normalMatrix * tangNormal);
    vCurlShade = clamp(uBend * (0.45 + ribbonWave * 1.4), 0.0, 1.0);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vDepthOffset = clamp(abs((modelMatrix * vec4(pos, 1.0)).z), 0.0, 2.5);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const paperSwirlFragmentShader = /* glsl */ `
  uniform sampler2D uSheetTex;
  uniform float uOpacity;
  uniform float uDofStrength;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying float vCurlShade;
  varying float vDepthOffset;

  void main() {
    vec2 sampleUv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    float mipBias = clamp(vDepthOffset * uDofStrength * 1.45, 0.0, 2.4);
    vec4 tex = texture2D(uSheetTex, sampleUv, mipBias);

    vec3 n = normalize(vNormalView);
    if (!gl_FrontFacing) n = -n;

    vec3 keyDir = normalize(vec3(-0.34, 0.54, 0.78));
    vec3 fillDir = normalize(vec3(0.42, -0.18, 0.70));
    float diff = max(dot(n, keyDir), 0.0);
    float fill = max(dot(n, fillDir), 0.0);
    float spec = pow(max(dot(n, normalize(keyDir + vec3(0.0, 0.0, 1.0))), 0.0), 20.0) * 0.08;
    float shadowMask = gl_FrontFacing ? 1.0 : 0.89;
    float light = (0.80 + diff * 0.17 + fill * 0.06 + spec - vCurlShade * 0.05) * shadowMask;

    // Subtle edge circle-of-confusion feathering only for sheets away from focal plane
    float border = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float dofEdgeFade = mix(1.0, smoothstep(0.0, 0.045, border), clamp(vDepthOffset * uDofStrength * 0.55, 0.0, 1.0));

    gl_FragColor = vec4(tex.rgb * light, uOpacity * dofEdgeFade);
  }
`;

export const giantPageTurnVertexShader = /* glsl */ `
  uniform float uProgress;   // 0.0 (flat full Expertise page) -> 1.0 (turned off upper-left)
  uniform float uWidth;
  uniform float uHeight;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying float vCurlFactor;
  varying float vTurnedMask;

  vec3 evalGiantCurl(vec2 xy, float progress) {
    vec2 p0 = vec2(uWidth * 0.5, -uHeight * 0.5);
    vec2 turnDir = normalize(vec2(-uWidth, uHeight));
    float maxS = length(vec2(uWidth, uHeight));

    float s = dot(xy - p0, turnDir);
    float sCrease = mix(-0.04, 1.24, progress) * maxS;
    float R = max(0.28, uHeight * 0.21);
    float arcLen = 3.14159265 * R;

    if (s >= sCrease) {
      return vec3(xy, 0.0);
    }

    float delta = sCrease - s;
    float newS = s;
    float newZ = 0.0;

    if (delta <= arcLen) {
      float theta = delta / R;
      newS = sCrease - R * sin(theta);
      newZ = R * (1.0 - cos(theta));
    } else {
      float rem = delta - arcLen;
      float sweepSlope = mix(0.14, 0.36, clamp(progress, 0.0, 1.0));
      newS = sCrease + rem * cos(sweepSlope);
      newZ = 2.0 * R + rem * sin(sweepSlope);
    }

    vec2 outXY = xy + (newS - s) * turnDir;
    return vec3(outXY, newZ);
  }

  void main() {
    vUv = uv;
    vec2 xy = position.xy;

    vec3 pos = evalGiantCurl(xy, uProgress);

    float eps = max(0.008, min(uWidth, uHeight) * 0.006);
    vec3 posX = evalGiantCurl(xy + vec2(eps, 0.0), uProgress);
    vec3 posY = evalGiantCurl(xy + vec2(0.0, eps), uProgress);
    vec3 geomNormal = normalize(cross(normalize(posX - pos), normalize(posY - pos)));

    vNormalView = normalize(normalMatrix * geomNormal);
    vCurlFactor = smoothstep(0.0, 0.35, pos.z);
    vTurnedMask = smoothstep(0.02, 0.45, pos.z);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const giantPageTurnFragmentShader = /* glsl */ `
  uniform sampler2D uFrontTex;
  uniform sampler2D uBackTex;
  uniform float uProgress;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying float vCurlFactor;
  varying float vTurnedMask;

  void main() {
    vec3 n = normalize(vNormalView);
    if (!gl_FrontFacing) n = -n;

    vec3 keyDir = normalize(vec3(-0.32, 0.48, 0.82));
    vec3 fillDir = normalize(vec3(0.45, -0.15, 0.72));
    float diffKey = max(dot(n, keyDir), 0.0);
    float diffFill = max(dot(n, fillDir), 0.0);
    float spec = pow(max(dot(n, normalize(keyDir + vec3(0.0, 0.0, 1.0))), 0.0), 26.0) * 0.08 * vCurlFactor;

    vec4 frontSample = texture2D(uFrontTex, vUv);
    vec4 backSample = texture2D(uBackTex, vec2(1.0 - vUv.x, vUv.y));
    vec3 texCol = gl_FrontFacing ? frontSample.rgb : backSample.rgb;

    // Exact unshaded color match at 0.00s flat state so DOM -> WebGL takeover is invisible;
    // gentle paper lighting & crease shading emerge as the page curls.
    float shadeMix = smoothstep(0.01, 0.14, uProgress) * (0.45 + 0.55 * vCurlFactor);
    float targetLight = gl_FrontFacing
      ? (0.86 + diffKey * 0.14 + diffFill * 0.05)
      : (0.82 + diffKey * 0.18 + diffFill * 0.06);

    vec3 col = texCol * mix(1.0, targetLight, shadeMix) + vec3(spec);

    // Subtle ivory cut-paper thickness edge highlight along page perimeter
    float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float paperEdge = (1.0 - smoothstep(0.0, 0.0055, edgeDist)) * smoothstep(0.02, 0.12, uProgress);
    col = mix(col, vec3(0.985, 0.968, 0.925), paperEdge * 0.82);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), uOpacity);
  }
`;

export const giantPageShadowVertexShader = /* glsl */ `
  varying vec2 vLocalPos;

  void main() {
    vLocalPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const giantPageShadowFragmentShader = /* glsl */ `
  uniform float uProgress;
  uniform float uWidth;
  uniform float uHeight;
  uniform float uOpacity;

  varying vec2 vLocalPos;

  void main() {
    vec2 p0 = vec2(uWidth * 0.5, -uHeight * 0.5);
    vec2 turnDir = normalize(vec2(-uWidth, uHeight));
    float maxS = length(vec2(uWidth, uHeight));

    float s = dot(vLocalPos - p0, turnDir);
    float sCrease = mix(-0.04, 1.24, uProgress) * maxS;
    float d = s - sCrease;

    // Soft diagonal penumbra cast onto the pre-rendered Project Journal directly below the curl
    float underCurl = smoothstep(0.45, -0.05, d) * smoothstep(-0.85, 0.02, d);
    float fadeEnds = smoothstep(0.02, 0.14, uProgress) * (1.0 - smoothstep(0.84, 0.99, uProgress));
    float alpha = underCurl * fadeEnds * 0.34 * uOpacity;

    gl_FragColor = vec4(0.098, 0.098, 0.098, alpha);
  }
`;
