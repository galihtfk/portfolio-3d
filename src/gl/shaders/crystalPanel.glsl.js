export const crystalPanelVertex = /* glsl */ `
  uniform float uTime;
  uniform float uArcMix;
  uniform float uArcRadius;
  uniform float uPanelAngle;
  uniform float uHover;
  uniform float uFocus;
  uniform float uVelocity;
  uniform float uIntro;
  uniform vec2 uMouseUV;
  uniform float uIsReflection;

  varying vec2 vUv;
  varying float vEdge;
  varying float vDepth;
  varying vec3 vNormalView;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle intro lift & elastic scroll bend
    float bend = sin(uv.x * 3.14159265) * uVelocity * 0.16;
    pos.z += bend;

    // Curved cylindrical arc deformation when uArcMix -> 1.0
    // Flat horizontal plane when uArcMix -> 0.0
    float arcTheta = pos.x / uArcRadius;
    vec3 arcPos;
    arcPos.x = sin(arcTheta) * uArcRadius;
    arcPos.y = pos.y;
    arcPos.z = (cos(arcTheta) - 1.0) * uArcRadius + pos.z;

    pos = mix(pos, arcPos, uArcMix);

    // Subtle pointer lens push on active hovered panel
    float distToPointer = distance(uv, uMouseUV);
    float pointerLift = exp(-distToPointer * 4.2) * uHover * 0.09 * (1.0 - uIsReflection);
    pos.z += pointerLift;

    // Slight breathing float
    float floatY = sin(uTime * 0.9 + uPanelAngle * 1.7) * 0.025 * (1.0 - uIsReflection * 0.5);
    pos.y += floatY;

    // Intro vertical reveal
    pos.y -= (1.0 - uIntro) * (uIsReflection > 0.5 ? -0.9 : 0.9);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vDepth = -mvPosition.z;
    vNormalView = normalize(normalMatrix * normal);
    vEdge = max(abs(uv.x - 0.5), abs(uv.y - 0.5)) * 2.0;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const crystalPanelFragment = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTexLoaded;
  uniform float uTime;
  uniform float uHover;
  uniform float uFocus;
  uniform float uOpacity;
  uniform float uIsReflection;
  uniform vec2 uMouseUV;
  uniform vec2 uPlaneSize;
  uniform vec2 uImageSize;
  uniform float uContain;
  uniform vec3 uColor0;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;

  varying vec2 vUv;
  varying float vEdge;
  varying float vDepth;
  varying vec3 vNormalView;

  // Hash & cellular crystal facets for authentic prism refraction
  vec2 hash2(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453);
  }

  vec3 voronoiFacet(vec2 x) {
    vec2 n = floor(x);
    vec2 f = fract(x);
    float md = 8.0;
    vec2 mr = vec2(0.0);
    vec2 mg = vec2(0.0);
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = hash2(n + g);
        o = 0.5 + 0.42 * sin(uTime * 0.25 + 6.2831 * o);
        vec2 r = g + o - f;
        float d = dot(r, r);
        if (d < md) {
          md = d;
          mr = r;
          mg = g;
        }
      }
    }
    return vec3(sqrt(md), mr);
  }

  vec2 getFittedUV(vec2 uv, vec2 planeSize, vec2 imageSize, float containMode) {
    float planeAspect = planeSize.x / max(planeSize.y, 0.0001);
    float imageAspect = imageSize.x / max(imageSize.y, 0.0001);
    vec2 scale = vec2(1.0);
    if (containMode > 0.5) {
      if (planeAspect > imageAspect) {
        scale.x = planeAspect / imageAspect;
      } else {
        scale.y = imageAspect / planeAspect;
      }
    } else {
      if (planeAspect > imageAspect) {
        scale.y = imageAspect / planeAspect;
      } else {
        scale.x = planeAspect / imageAspect;
      }
    }
    return (uv - 0.5) * scale + 0.5;
  }

  // Signed distance box for crisp rounded crystal bevel frame
  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  vec3 sampleLazyGradient(vec2 uv) {
    float d0 = length(uv - vec2(0.2, 0.25));
    float d1 = length(uv - vec2(0.82, 0.22));
    float d2 = length(uv - vec2(0.25, 0.8));
    float d3 = length(uv - vec2(0.78, 0.78));
    float w0 = exp(-d0 * 2.2);
    float w1 = exp(-d1 * 2.2);
    float w2 = exp(-d2 * 2.2);
    float w3 = exp(-d3 * 2.2);
    return (uColor0 * w0 + uColor1 * w1 + uColor2 * w2 + uColor3 * w3) / (w0 + w1 + w2 + w3);
  }

  void main() {
    vec2 uv = vUv;
    if (uIsReflection > 0.5) {
      uv.y = 1.0 - uv.y;
    }

    // Rounded panel mask & outer crystal bevel geometry
    vec2 aspect = vec2(uPlaneSize.x / uPlaneSize.y, 1.0);
    vec2 centered = (uv - 0.5) * aspect;
    vec2 halfExtents = 0.5 * aspect;
    float cornerR = 0.038;
    float distOuter = sdRoundedBox(centered, halfExtents, cornerR);

    // Smooth anti-aliased edge discard
    float alphaShape = 1.0 - smoothstep(-0.004, 0.004, distOuter);
    if (alphaShape < 0.002) discard;

    // Beveled optical crystal rim (~4.5% of height)
    float bevelWidth = 0.052;
    float innerBox = sdRoundedBox(centered, halfExtents - vec2(bevelWidth), max(0.012, cornerR - bevelWidth * 0.45));
    float bevelMask = smoothstep(-0.006, 0.012, innerBox);
    float innerStroke = smoothstep(0.009, 0.0, abs(innerBox));

    // Local crystal facet refraction under mouse cursor
    float pointerDist = length((uv - uMouseUV) * aspect);
    float pointerRadius = exp(-pointerDist * pointerDist * 5.5) * uHover * (1.0 - uIsReflection);
    vec3 facet = voronoiFacet(uv * vec2(7.0 * (uPlaneSize.x / uPlaneSize.y), 7.0));
    vec2 facetOffset = facet.yz * 0.022 * pointerRadius;

    // Bevel optical prism refraction along glass rim
    vec2 rimDir = normalize(centered + vec2(0.0001));
    vec2 bevelRefract = rimDir * bevelMask * 0.032;

    // Subtle zoom when focused/hovered
    float zoom = 1.0 - 0.035 * uHover - 0.015 * uFocus;
    vec2 mediaUV = getFittedUV((uv - 0.5) * zoom + 0.5, uPlaneSize, uImageSize, uContain);

    // Chromatic RGB dispersion along glass bevel & crystal hover facets
    float chromaAmt = bevelMask * 0.011 + pointerRadius * 0.0085;
    vec2 rawR = mediaUV + facetOffset + bevelRefract + rimDir * chromaAmt;
    vec2 rawG = mediaUV + facetOffset + bevelRefract;
    vec2 rawB = mediaUV + facetOffset + bevelRefract - rimDir * chromaAmt;

    vec3 texCol;
    if (uContain > 0.5) {
      float inR = step(0.0, rawR.x) * step(rawR.x, 1.0) * step(0.0, rawR.y) * step(rawR.y, 1.0);
      float inG = step(0.0, rawG.x) * step(rawG.x, 1.0) * step(0.0, rawG.y) * step(rawG.y, 1.0);
      float inB = step(0.0, rawB.x) * step(rawB.x, 1.0) * step(0.0, rawB.y) * step(rawB.y, 1.0);
      texCol = vec3(
        texture2D(uTexture, clamp(rawR, 0.001, 0.999)).r * inR,
        texture2D(uTexture, clamp(rawG, 0.001, 0.999)).g * inG,
        texture2D(uTexture, clamp(rawB, 0.001, 0.999)).b * inB
      );
    } else {
      texCol = vec3(
        texture2D(uTexture, clamp(rawR, 0.002, 0.998)).r,
        texture2D(uTexture, clamp(rawG, 0.002, 0.998)).g,
        texture2D(uTexture, clamp(rawB, 0.002, 0.998)).b
      );
    }
    vec3 gradCol = sampleLazyGradient(uv);
    vec3 col = mix(gradCol, texCol, uTexLoaded);

    // Subtle frosted veil for non-focused side panels (high-fashion gallery restraint)
    float frost = (1.0 - uFocus) * 0.14;
    col = mix(col, vec3(0.97, 0.975, 0.985), frost);

    // Crystal facet specular glint under cursor
    float facetHighlight = pow(1.0 - clamp(facet.x, 0.0, 1.0), 4.0) * pointerRadius * 0.28;
    col += vec3(0.92, 0.97, 1.0) * facetHighlight;

    // Optical glass bevel shading: translucent alabaster glass + prismatic rim sheen
    float topLeftLight = clamp(dot(normalize(centered), normalize(vec2(-0.6, 0.8))) * 0.5 + 0.5, 0.0, 1.0);
    vec3 prismTint = mix(vec3(0.86, 0.94, 1.0), vec3(1.0, 0.93, 0.84), sin(uv.x * 9.0 + uv.y * 5.0 + uTime * 0.35) * 0.5 + 0.5);
    vec3 glassRim = mix(col * 0.92 + vec3(0.11), prismTint, 0.32 + topLeftLight * 0.22);
    col = mix(col, glassRim, bevelMask * 0.78);

    // Crisp hairline inner & outer optical specular highlights
    col = mix(col, vec3(1.0), innerStroke * 0.55);
    float outerRimLine = smoothstep(-0.011, -0.002, distOuter) * (1.0 - smoothstep(-0.002, 0.003, distOuter));
    col = mix(col, vec3(0.76, 0.80, 0.85), outerRimLine * 0.7);

    float finalAlpha = alphaShape * uOpacity;

    // Soft glossy gallery floor reflection fade into pure #FFFFFF
    if (uIsReflection > 0.5) {
      float reflFade = pow(clamp(vUv.y, 0.0, 1.0), 2.15) * 0.34;
      col = mix(vec3(1.0), col, reflFade);
      finalAlpha *= reflFade * 1.45;
    }

    gl_FragColor = vec4(col, clamp(finalAlpha, 0.0, 1.0));
  }
`;
