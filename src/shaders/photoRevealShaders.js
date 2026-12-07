export const photoRevealVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const photoRevealFragmentShader = /* glsl */ `
  uniform sampler2D uPhotoTexture;
  uniform float uRevealProgress;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec4 tex = texture2D(uPhotoTexture, vUv);
    if (tex.a < 0.02) discard;

    // Top-to-bottom reveal wave (vUv.y = 1.0 at top, 0.0 at bottom)
    float normY = 1.0 - vUv.y;
    float wave = smoothstep(normY - 0.12, normY + 0.06, uRevealProgress * 1.18);

    // Expanding micro-circular masks
    vec2 grid = vUv * 68.0;
    vec2 cell = floor(grid);
    vec2 local = fract(grid) - 0.5;
    float jitter = hash(cell) * 0.22;
    float radius = clamp((wave - jitter) * 1.35, 0.0, 0.78);
    float mask = smoothstep(radius, radius - 0.08, length(local));

    float alpha = tex.a * mask * smoothstep(0.0, 0.15, uRevealProgress);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(tex.rgb, alpha);
  }
`;
