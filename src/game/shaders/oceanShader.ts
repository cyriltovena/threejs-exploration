export const OCEAN_VERTEX_SHADER = /* glsl */ `
#define WAVE_COUNT 16

uniform float uTime;
uniform float uChoppiness;
uniform float uChaos;
uniform float uTimeScale;
uniform vec4 uWaveA[WAVE_COUNT];
uniform vec2 uWaveDir[WAVE_COUNT];

varying vec3 vWorldPosition;
varying vec3 vNormalW;
varying float vFoam;

float hash11(float p) {
  return fract(sin(p * 127.1 + 311.7) * 43758.5453123);
}

mat2 rotation2d(float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return mat2(c, -s, s, c);
}

void main() {
  float time = uTime * uTimeScale;
  vec3 displaced = position;
  vec2 horizontal = vec2(position.x, -position.y);
  vec2 domainWarp = vec2(
    sin(horizontal.x * 0.015 + time * 0.38) + cos(horizontal.y * 0.021 - time * 0.29),
    cos(horizontal.y * 0.013 + time * 0.34) + sin(horizontal.x * 0.019 + time * 0.4)
  );
  vec2 warpedHorizontal = horizontal + domainWarp * (2.8 + uChaos * 5.2);
  vec2 globalFlow = vec2(time * 2.1, -time * 0.95) * (0.42 + uChaos * 0.28);
  vec3 tangentU = vec3(1.0, 0.0, 0.0);
  vec3 tangentV = vec3(0.0, 1.0, 0.0);
  float foamAccum = 0.0;
  float foamWeight = 0.0;

  for (int i = 0; i < WAVE_COUNT; i++) {
    float iF = float(i) + 1.0;
    float amplitude = uWaveA[i].x;
    float wavelength = uWaveA[i].y;
    float speed = uWaveA[i].z;
    float steepness = uWaveA[i].w;
    float phaseOffset = hash11(iF * 9.73) * 6.28318530718;
    float directionalOffset = (hash11(iF * 27.17) - 0.5) * (0.16 + uChaos * 0.82);
    vec2 worldDir = normalize(rotation2d(directionalOffset) * uWaveDir[i]);
    vec2 direction = vec2(worldDir.x, -worldDir.y);
    float k = 6.28318530718 / max(wavelength, 0.001);
    vec2 samplePos = warpedHorizontal + globalFlow +
      direction.yx * sin(time * 0.33 + iF * 1.73) * (1.25 + uChaos * 2.5);
    float phase = k * dot(direction, samplePos) + speed * time + phaseOffset;
    phase += sin(dot(samplePos, vec2(0.021, 0.017)) - time * (0.85 + 0.17 * iF)) *
      (0.18 + uChaos * 0.34);
    float sinPhase = sin(phase);
    float cosPhase = cos(phase);

    float qa = steepness * amplitude * uChoppiness * (0.88 + uChaos * 0.26);

    displaced.x += direction.x * qa * cosPhase;
    displaced.y += direction.y * qa * cosPhase;
    displaced.z += amplitude * sinPhase;

    tangentU += vec3(
      -direction.x * direction.x * qa * sinPhase,
      -direction.x * direction.y * qa * sinPhase,
      direction.x * amplitude * k * cosPhase
    );

    tangentV += vec3(
      -direction.x * direction.y * qa * sinPhase,
      -direction.y * direction.y * qa * sinPhase,
      direction.y * amplitude * k * cosPhase
    );

    foamAccum += smoothstep(0.72, 1.0, sinPhase) * amplitude * (0.22 + uChaos * 0.14);
    foamWeight += amplitude;
  }

  vec3 normal = normalize(cross(tangentU, tangentV));

  vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
  vWorldPosition = worldPosition.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vFoam = foamAccum / max(foamWeight, 0.0001);

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

export const OCEAN_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uDeepColor;
uniform vec3 uShallowColor;
uniform vec3 uFoamColor;
uniform vec3 uHorizonColor;
uniform vec3 uSunDirection;
uniform float uFresnelPower;
uniform float uGlintStrength;
uniform float uTime;
uniform float uChaos;
uniform float uWaterClarity;
uniform float uTimeScale;
uniform float uRainIntensity;
uniform float uFoamStrength;
uniform float uOpacityScale;

varying vec3 vWorldPosition;
varying vec3 vNormalW;
varying float vFoam;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p * frequency);
    amplitude *= 0.5;
    frequency *= 2.03;
  }
  return value;
}

void main() {
  float time = uTime * uTimeScale;
  vec3 normal = normalize(vNormalW);
  vec3 lightDir = normalize(uSunDirection);
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  float detailA =
    fbm(vWorldPosition.xz * (0.24 + uChaos * 0.07) + vec2(time * 0.05, -time * 0.04));
  float detailB = fbm(
    (vWorldPosition.xz + vec2(180.0, -140.0)) * (0.65 + uChaos * 0.24) - vec2(time * 0.17, time * 0.11)
  );
  float detailStrength = 0.15 + uChaos * 0.14;
  vec3 detailNormal = normalize(
    normal + vec3((detailA - 0.5) * detailStrength, 0.0, (detailB - 0.5) * detailStrength)
  );
  float rainField = noise(vWorldPosition.xz * 3.7 + vec2(time * 2.4, -time * 2.1));
  float rainPulse = sin(vWorldPosition.x * 16.0 + time * 24.0) *
    cos(vWorldPosition.z * 14.0 - time * 22.0);
  float rainRipple = rainPulse * (0.5 + rainField * 0.5) * uRainIntensity;
  detailNormal = normalize(detailNormal + vec3(rainRipple * 0.08, 0.0, -rainRipple * 0.08));
  vec3 halfDir = normalize(lightDir + viewDir);

  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), uFresnelPower);
  float depthBlend = smoothstep(-0.35, 0.52, vWorldPosition.y);
  float surfaceDetail =
    noise(vWorldPosition.xz * 0.075 + vec2(uSunDirection.x, uSunDirection.z) * 8.0);
  depthBlend += (surfaceDetail - 0.5) * 0.12;
  depthBlend = clamp(depthBlend, 0.0, 1.0);
  vec3 waterColor = mix(uDeepColor, uShallowColor, depthBlend);
  float depthHint = clamp((-vWorldPosition.y + 0.28) * 0.9 + (1.0 - detailNormal.y) * 0.8, 0.0, 1.0);
  vec3 absorption = exp(-vec3(2.15, 1.2, 0.8) * (0.45 + depthHint * 1.6));
  vec3 transmitted = mix(uShallowColor, uDeepColor, depthHint) * absorption;

  float diffuse = max(dot(detailNormal, lightDir), 0.0) * 0.9 + 0.1;
  float specularCore = pow(max(dot(detailNormal, halfDir), 0.0), 220.0);
  float specularSpread = pow(max(dot(detailNormal, halfDir), 0.0), 52.0);
  float slopeFoam = smoothstep(0.24, 0.56, 1.0 - detailNormal.y);
  float foamDrift = noise(vWorldPosition.xz * 0.19 + vec2(time * 0.44, -time * 0.38));
  float foam = clamp(
    vFoam * (0.06 + uChaos * 0.07) +
      slopeFoam * (0.12 + uChaos * 0.2) +
      (foamDrift - 0.5) * 0.12 +
      rainField * uRainIntensity * 0.08,
    0.0,
    1.0
  );
  float viewDistance = length(vWorldPosition.xz - cameraPosition.xz);
  float horizonFade = smoothstep(240.0, 920.0, viewDistance);
  float forwardScatter = pow(max(dot(lightDir, -viewDir), 0.0), 4.0) * (1.0 - detailNormal.y);

  vec3 color = mix(transmitted, waterColor, 0.46 + fresnel * 0.22);
  color *= 0.7 + diffuse * 0.6;
  color += vec3(0.04, 0.1, 0.1) * forwardScatter * (0.24 + uChaos * 0.66);
  color += vec3(0.01, 0.015, 0.02) * rainField * uRainIntensity;
  color += fresnel * vec3(0.03, 0.08, 0.16);
  color += (specularCore * 0.1 + specularSpread * 0.018) * vec3(0.9, 0.95, 1.0) * uGlintStrength;
  color = mix(color, uFoamColor, foam * 0.26 * uFoamStrength);
  color = mix(color, uHorizonColor, horizonFade * 0.16);
  float shallowTransparency = (1.0 - depthHint) * mix(0.06, 0.22, uWaterClarity);
  float fresnelOpacity = mix(0.14, 0.26, fresnel);
  float baseOpacity = mix(0.78, 0.94, horizonFade);
  float alpha = clamp((baseOpacity + fresnelOpacity - shallowTransparency) * uOpacityScale, 0.5, 0.99);

  gl_FragColor = vec4(color, alpha);
}
`;
