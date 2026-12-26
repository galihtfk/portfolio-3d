export const galleryPlaneVertex = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  uniform float uTime;
  uniform vec2 uMouseUV;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Elastic wave curvature driven by Lenis scroll velocity (aikawakenichi-style)
    float wave = sin(uv.x * 3.14159265) * uVelocity * 0.085;
    pos.y += wave;
    pos.z += abs(wave) * 0.35;

    // Subtle localized lift under hover
    float dist = distance(uv, uMouseUV);
    pos.z += exp(-dist * 4.5) * uHover * 0.05;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const galleryPlaneFragment = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTexLoaded;
  uniform float uOpacity;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uTime;
  uniform vec2 uMouseUV;
  uniform vec2 uPlaneSize;
  uniform vec2 uImageSize;
  uniform vec3 uColor0;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;

  varying vec2 vUv;

  vec2 getCoverUV(vec2 uv, vec2 planeSize, vec2 imageSize) {
    float planeAspect = planeSize.x / max(planeSize.y, 0.0001);
    float imageAspect = imageSize.x / max(imageSize.y, 0.0001);
    vec2 scale = vec2(1.0);
    if (planeAspect > imageAspect) {
      scale.y = imageAspect / planeAspect;
    } else {
      scale.x = planeAspect / imageAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  vec3 sampleGrad(vec2 uv) {
    vec3 top = mix(uColor0, uColor1, uv.x);
    vec3 bot = mix(uColor2, uColor3, uv.x);
    return mix(top, bot, uv.y);
  }

  void main() {
    vec2 aspect = vec2(uPlaneSize.x / max(uPlaneSize.y, 0.0001), 1.0);
    vec2 centered = (vUv - 0.5) * aspect;
    float d = sdRoundedBox(centered, 0.5 * aspect, 0.016);
    float mask = 1.0 - smoothstep(-0.003, 0.003, d);
    if (mask < 0.002) discard;

    float zoom = 1.0 - 0.028 * uHover;
    vec2 uv = getCoverUV((vUv - 0.5) * zoom + 0.5, uPlaneSize, uImageSize);

    // Subtle crystal RGB dispersion on hover & fast scroll
    float pointerDist = length((vUv - uMouseUV) * aspect);
    float prismSpot = exp(-pointerDist * pointerDist * 7.0) * uHover;
    float chroma = prismSpot * 0.006 + min(abs(uVelocity) * 0.0025, 0.006);

    vec3 texCol = vec3(
      texture2D(uTexture, clamp(uv + vec2(chroma, 0.0), 0.001, 0.999)).r,
      texture2D(uTexture, clamp(uv, 0.001, 0.999)).g,
      texture2D(uTexture, clamp(uv - vec2(chroma, 0.0), 0.001, 0.999)).b
    );
    vec3 col = mix(sampleGrad(vUv), texCol, uTexLoaded);

    // Subtle crystalline sheen near pointer
    col += vec3(0.95, 0.98, 1.0) * prismSpot * 0.08;

    gl_FragColor = vec4(col, mask * uOpacity);
  }
`;
