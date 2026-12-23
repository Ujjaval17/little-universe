import { AdditiveBlending, BackSide, Color, DoubleSide, ShaderMaterial, Vector3 } from 'three'
import { ANDROMEDA_CENTER, GALACTIC_CORE, GALACTIC_POLE, NEBULA_CENTER, QUASAR_CENTER } from './universeLayout.ts'

const SKY_VERTEX = /* glsl */ `
varying vec3 vWorldPosition;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`

const STAR_VERTEX = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute float aSpeed;
attribute float aTwinkle;
attribute float aBrightness;
attribute vec3 aColor;

uniform float uTime;
uniform float uMotion;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vAlpha;
varying float vSpike;

void main() {
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewPosition;

  float wave = sin(uTime * aSpeed + aPhase);
  float shimmer = sin(uTime * aSpeed * 2.35 + aPhase * 1.6);
  float pulse = 0.72 * wave + 0.28 * shimmer;
  float big = smoothstep(3.2, 4.8, aSize);
  float depth = mix(0.16, 0.52, big);
  float twinkled = 1.0 - depth * (1.0 - pulse) * 0.5;
  float twinkle = mix(1.0, clamp(twinkled, 0.35, 1.0), aTwinkle * uMotion);
  float plusStar = smoothstep(3.2, 4.6, aSize) * aTwinkle;
  float arm = pulse * 0.5 + 0.5;
  vSpike = plusStar * mix(0.2, 1.0, arm) * uMotion;
  vColor = aColor;
  vAlpha = aBrightness * twinkle;

  float depthFade = max(8.0, -viewPosition.z);
  float sizePulse = mix(1.0, mix(1.0, 5.0, arm), plusStar * uMotion);
  gl_PointSize = clamp(aSize * sizePulse * uPixelRatio * (58.0 / depthFade), 1.15, 96.0 * uPixelRatio);
}
`

const STAR_FRAGMENT = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
varying float vSpike;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered);
  if (dist > 0.5) {
    discard;
  }

  float flare = smoothstep(0.2, 1.0, vSpike);
  float core = exp(-dist * dist * mix(96.0, 2400.0, flare));
  float glow = exp(-dist * dist * mix(32.0, 260.0, flare));
  float across = mix(16.0, 34.0, flare);
  float along = mix(7.0, 1.8, flare);
  float armX = exp(-abs(centered.y) * across) * exp(-centered.x * centered.x * along);
  float armY = exp(-abs(centered.x) * across) * exp(-centered.y * centered.y * along);
  float spikes = (armX + armY) * smoothstep(0.5, 0.02, dist) * vSpike * 0.62;
  float alpha = core * vAlpha + glow * 0.045 * vAlpha + spikes;
  if (alpha < 0.02) {
    discard;
  }
  vec3 color = mix(vColor, vec3(1.0), core * 0.55);
  gl_FragColor = linearToOutputTexel(vec4(color, alpha));
}
`

const STREAK_VERTEX = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const STREAK_FRAGMENT = /* glsl */ `
varying vec2 vUv;

uniform float uFade;
uniform float uSoftness;
uniform float uCore;
uniform float uHead;

void main() {
  float along = vUv.x;
  float across = abs(vUv.y - 0.5) * 2.0;
  float taper = smoothstep(0.0, 0.18, along) * smoothstep(1.08, 0.86, along);
  float body = exp(-across * across * mix(uSoftness * 0.55, uSoftness, along));
  float head = exp(-((along - 0.96) * (along - 0.96)) * 38.0 - across * across * uHead);
  float alpha = (body * pow(max(along, 0.0), 1.45) * 0.42 + head * uCore) * taper * uFade;
  if (alpha < 0.003) {
    discard;
  }

  vec3 ice = vec3(0.62, 0.74, 0.9);
  vec3 warm = vec3(0.98, 0.93, 0.84);
  vec3 color = mix(ice, warm, clamp(head * 1.4, 0.0, 1.0));
  gl_FragColor = linearToOutputTexel(vec4(color, alpha));
}
`

export type SkyUniforms = {
  uTime: { value: number }
  uMotion: { value: number }
  uQuasarOnly: { value: number }
  uPole: { value: Vector3 }
  uCore: { value: Vector3 }
  uAndromeda: { value: Vector3 }
  uNebula: { value: Vector3 }
  uQuasar: { value: Vector3 }
}

export type StarUniforms = {
  uTime: { value: number }
  uMotion: { value: number }
  uPixelRatio: { value: number }
}

export type StreakUniforms = {
  uFade: { value: number }
  uSoftness: { value: number }
  uCore: { value: number }
  uHead: { value: number }
}

export function createSkyMaterial(
  octaves: number,
  quasarOnly = false,
): { material: ShaderMaterial; uniforms: SkyUniforms } {
  const uniforms: SkyUniforms = {
    uTime: { value: 0 },
    uMotion: { value: 1 },
    uQuasarOnly: { value: quasarOnly ? 1 : 0 },
    uPole: { value: new Vector3(GALACTIC_POLE.x, GALACTIC_POLE.y, GALACTIC_POLE.z) },
    uCore: { value: new Vector3(GALACTIC_CORE.x, GALACTIC_CORE.y, GALACTIC_CORE.z) },
    uAndromeda: { value: new Vector3(ANDROMEDA_CENTER.x, ANDROMEDA_CENTER.y, ANDROMEDA_CENTER.z) },
    uNebula: { value: new Vector3(NEBULA_CENTER.x, NEBULA_CENTER.y, NEBULA_CENTER.z) },
    uQuasar: { value: new Vector3(QUASAR_CENTER.x, QUASAR_CENTER.y, QUASAR_CENTER.z) },
  }

  const material = new ShaderMaterial({
    uniforms,
    vertexShader: SKY_VERTEX,
    fragmentShader: skyFragment(octaves),
    side: BackSide,
    depthWrite: true,
    depthTest: true,
    toneMapped: false,
    fog: false,
  })
  material.precision = 'highp'
  return { material, uniforms }
}

export function createStarMaterial(): { material: ShaderMaterial; uniforms: StarUniforms } {
  const uniforms: StarUniforms = {
    uTime: { value: 0 },
    uMotion: { value: 1 },
    uPixelRatio: { value: 1 },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: STAR_VERTEX,
    fragmentShader: STAR_FRAGMENT,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: AdditiveBlending,
    toneMapped: false,
    fog: false,
  })
  material.precision = 'highp'
  return { material, uniforms }
}

export function createStreakMaterial(kind: 'meteor' | 'comet'): { material: ShaderMaterial; uniforms: StreakUniforms } {
  const uniforms: StreakUniforms = {
    uFade: { value: 0 },
    uSoftness: { value: kind === 'comet' ? 3.1 : 4.6 },
    uCore: { value: kind === 'comet' ? 1.05 : 1.15 },
    uHead: { value: kind === 'comet' ? 42.0 : 14.0 },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: STREAK_VERTEX,
    fragmentShader: STREAK_FRAGMENT,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: AdditiveBlending,
    side: DoubleSide,
    toneMapped: false,
    fog: false,
  })
  return { material, uniforms }
}

const PLANET_VERTEX = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;
varying vec3 vLocalNormal;
varying mat3 vNormalMat;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  vLocalNormal = normal;
  vNormalMat = mat3(modelMatrix);
  vWorldNormal = normalize(vNormalMat * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`

const PLANET_FRAGMENT = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;
varying vec3 vLocalNormal;
varying mat3 vNormalMat;

uniform float uLit;
uniform float uSide;
uniform float uSeed;
uniform float uStyle;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec3 hash33(vec3 p) {
  return vec3(
    hash13(p),
    hash13(p + vec3(19.1, 7.7, 3.3)),
    hash13(p + vec3(2.3, 13.9, 11.1))
  );
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash13(i + vec3(0.0, 1.0, 0.0)), hash13(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0.0, 0.0, 1.0)), hash13(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash13(i + vec3(0.0, 1.0, 1.0)), hash13(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z
  );
}

float fbm(vec3 p) {
  float value = 0.0;
  float weight = 0.5;
  for (int octave = 0; octave < 4; octave++) {
    value += weight * noise3(p);
    p = p * 2.05 + vec3(1.7, 9.2, 2.8);
    weight *= 0.5;
  }
  return value;
}

vec4 craterLayer(vec3 n, float scale, float seed, float rimH, float bowlH, float cutoff) {
  vec3 p = n * scale;
  vec3 cell = floor(p);
  vec3 grad = vec3(0.0);
  float height = 0.0;
  for (int z = -1; z <= 1; z++) {
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec3 id = cell + vec3(float(x), float(y), float(z));
        float present = step(cutoff, hash13(id + seed));
        vec3 center = id + 0.18 + 0.64 * hash33(id + seed);
        vec3 centerDir = normalize(center);
        vec3 away = n * dot(centerDir, n) - centerDir;
        float awayLen = length(away);
        float radius = mix(0.26, 0.62, hash13(id + seed + 3.7));
        float dist = length(p - center);
        float d = dist / radius;
        float live = present * step(0.0001, awayLen) * (1.0 - smoothstep(1.25, 1.55, d));
        away = away / max(awayLen, 0.0001);

        float bowl = exp(-d * d * 2.2);
        float k = (d - 0.9) * 6.0;
        float rim = exp(-k * k);
        height += (rim * rimH - bowl * bowlH) * live;

        float dBowl = bowl * (-4.4 * d);
        float dRim = rim * (-2.0 * k * 6.0);
        grad += away * (dRim * rimH - dBowl * bowlH) * (scale / radius) * live;
      }
    }
  }
  return vec4(grad, height);
}

void main() {
  vec3 surfaceNormal = normalize(vLocalNormal);
  vec3 normal = normalize(vWorldNormal);
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  vec3 up = abs(viewDir.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 side = normalize(cross(up, viewDir));
  float cosine = uLit * 2.0 - 1.0;
  float sine = sqrt(max(0.0, 1.0 - cosine * cosine));
  vec3 lightDir = normalize(viewDir * cosine + side * sine * uSide);
  float phase = dot(normal, lightDir);
  if (phase < -0.04) discard;

  float warmBody = step(0.5, uStyle);
  vec4 large = craterLayer(
    surfaceNormal,
    mix(3.4, 1.65, warmBody),
    uSeed,
    mix(0.11, 0.06, warmBody),
    mix(0.08, 0.2, warmBody),
    mix(0.22, 0.58, warmBody)
  );
  vec4 small = craterLayer(
    surfaceNormal,
    mix(6.8, 3.15, warmBody),
    uSeed + 17.0,
    mix(0.07, 0.04, warmBody),
    mix(0.05, 0.1, warmBody),
    mix(0.18, 0.42, warmBody)
  );
  vec3 grad = large.xyz + small.xyz;
  float height = large.w + small.w;
  vec3 bumped = normalize(vNormalMat * normalize(surfaceNormal - grad * mix(0.22, 0.34, warmBody)));

  float grain = fbm(surfaceNormal * mix(14.0, 5.5, warmBody) + vec3(uSeed, 2.0, 0.4));
  float seas = smoothstep(mix(0.55, 0.34, warmBody), mix(0.82, 0.6, warmBody), fbm(surfaceNormal * mix(2.4, 1.25, warmBody) + vec3(uSeed)));
  float veins = smoothstep(0.018, 0.0, abs(fbm(surfaceNormal * mix(7.0, 2.6, warmBody) + vec3(uSeed)) - 0.5));

  vec3 coolHighland = vec3(0.5, 0.56, 0.64);
  vec3 coolBasin = vec3(0.16, 0.2, 0.28);
  vec3 coolFrost = vec3(0.78, 0.84, 0.9);
  vec3 warmHighland = vec3(0.68, 0.42, 0.22);
  vec3 warmBasin = vec3(0.24, 0.09, 0.05);
  vec3 warmDust = vec3(0.84, 0.66, 0.36);
  vec3 highland = mix(coolHighland, warmHighland, warmBody);
  vec3 basin = mix(coolBasin, warmBasin, warmBody);
  vec3 accent = mix(coolFrost, warmDust, warmBody);

  vec3 albedo = mix(highland, basin, seas * mix(0.55, 0.82, warmBody));
  albedo = mix(albedo, accent, smoothstep(0.58, 0.9, grain) * mix(0.22, 0.48, warmBody));
  albedo *= 0.78 + 0.32 * grain;
  albedo *= 1.0 - veins * mix(0.18, 0.4, warmBody);
  albedo = mix(albedo, accent, clamp(height, 0.0, 0.35) * mix(1.4, 0.5, warmBody));
  albedo *= 1.0 - clamp(-height, 0.0, 0.3) * 0.8;

  if (warmBody < 0.5) {
    vec3 rayOrigin = normalize(vec3(0.35, 0.2, 0.91));
    vec3 delta = surfaceNormal - rayOrigin;
    float rays = pow(abs(sin(atan(delta.y, delta.x) * 5.0 + uSeed)), 18.0);
    albedo += coolFrost * rays * exp(-dot(delta, delta) * 6.0) * 0.35;
  }

  float shade = clamp(dot(bumped, lightDir), 0.0, 1.0);
  shade = mix(0.05, 1.0, smoothstep(0.0, 0.8, shade));
  float limb = pow(1.0 - max(dot(normal, viewDir), 0.0), 1.8);
  vec3 color = albedo * shade;
  color += accent * limb * shade * 0.12;
  float travel = length(cameraPosition - vWorldPosition);
  float distanceHaze = smoothstep(22.0, 48.0, travel);
  color = mix(color, vec3(0.012, 0.014, 0.024), distanceHaze * 0.34);
  color *= mix(1.0, 0.82, distanceHaze);
  color *= smoothstep(-0.08, 0.34, phase);
  gl_FragColor = linearToOutputTexel(vec4(color, 1.0));
}
`

const PLANET_HAZE_VERTEX = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`

const PLANET_HAZE_FRAGMENT = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;

uniform float uLit;
uniform float uSide;
uniform vec3 uColor;

void main() {
  vec3 normal = normalize(vWorldNormal);
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  vec3 up = abs(viewDir.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 side = normalize(cross(up, viewDir));
  float cosine = uLit * 2.0 - 1.0;
  float sine = sqrt(max(0.0, 1.0 - cosine * cosine));
  vec3 lightDir = normalize(viewDir * cosine + side * sine * uSide);
  float phase = dot(normal, lightDir);
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.8);
  float alpha = fresnel * smoothstep(-0.02, 0.45, phase) * 0.07;
  if (alpha < 0.01) discard;
  gl_FragColor = linearToOutputTexel(vec4(uColor * alpha, 1.0));
}
`

export type PlanetUniforms = {
  uLit: { value: number }
  uSide: { value: number }
  uSeed: { value: number }
  uStyle: { value: number }
}

export function createPlanetMaterial(lit: number, side: 1 | -1, seed: number, style: 0 | 1): {
  material: ShaderMaterial
  uniforms: PlanetUniforms
} {
  const uniforms: PlanetUniforms = {
    uLit: { value: lit },
    uSide: { value: side },
    uSeed: { value: seed },
    uStyle: { value: style },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: PLANET_VERTEX,
    fragmentShader: PLANET_FRAGMENT,
    depthWrite: true,
    depthTest: true,
    toneMapped: false,
    fog: false,
  })
  material.precision = 'highp'
  return { material, uniforms }
}

export function createPlanetHazeMaterial(lit: number, side: 1 | -1, style: 0 | 1): ShaderMaterial {
  const material = new ShaderMaterial({
    uniforms: {
      uLit: { value: lit },
      uSide: { value: side },
      uColor: { value: new Color(style === 0 ? '#c5d0dc' : '#e7b184') },
    },
    vertexShader: PLANET_HAZE_VERTEX,
    fragmentShader: PLANET_HAZE_FRAGMENT,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: AdditiveBlending,
    toneMapped: false,
    fog: false,
  })
  material.precision = 'highp'
  return material
}

function skyFragment(octaves: number): string {
  return /* glsl */ `
varying vec3 vWorldPosition;

uniform float uTime;
uniform float uMotion;
uniform float uQuasarOnly;
uniform vec3 uPole;
uniform vec3 uCore;
uniform vec3 uAndromeda;
uniform vec3 uNebula;
uniform vec3 uQuasar;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash13(i + vec3(0.0, 1.0, 0.0)), hash13(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0.0, 0.0, 1.0)), hash13(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash13(i + vec3(0.0, 1.0, 1.0)), hash13(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z
  );
}

float fbm(vec3 p) {
  float value = 0.0;
  float weight = 0.52;
  for (int octave = 0; octave < ${octaves}; octave++) {
    value += weight * noise3(p);
    p = p * 2.03 + vec3(1.7, 9.2, 2.8);
    weight *= 0.5;
  }
  return value;
}

float andromeda(vec3 dir) {
  vec3 up = abs(uAndromeda.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(uAndromeda, up));
  vec3 bitangent = normalize(cross(uAndromeda, tangent));
  float x = dot(dir, tangent);
  float y = dot(dir, bitangent) * 4.1;
  float radius = length(vec2(x, y));
  float theta = atan(y, x);
  float armPhase = theta * 2.0 + log(radius * 90.0 + 0.05) * 5.4;
  float spiral = pow(max(sin(armPhase), 0.0), 6.0);
  float disk = exp(-pow(radius * 26.0, 2.0));
  float arms = disk * (0.08 + spiral);
  float core = exp(-pow(radius * 78.0, 2.0));
  float nucleus = exp(-pow(radius * 160.0, 2.0));
  float halo = exp(-pow(radius * 14.0, 2.0));
  float lane = smoothstep(0.0032, 0.0, abs(y) - 0.0002);
  float knots = smoothstep(0.78, 0.96, hash13(dir * 220.0)) * disk;
  float body = nucleus * 1.7 + core * 0.85 + arms * 0.7 + knots * 0.45 + halo * 0.035;
  body *= 1.0 - lane * smoothstep(0.002, 0.03, radius) * 0.78;
  return body;
}

float emissionNebula(vec3 dir) {
  vec3 up = abs(uNebula.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(uNebula, up));
  vec3 bitangent = normalize(cross(uNebula, tangent));
  float x = dot(dir, tangent);
  float y = dot(dir, bitangent);
  float radius = length(vec2(x * 0.82, y));
  float shell = exp(-pow(radius * 6.4, 2.0));
  float clouds = fbm(vec3(x, y, 0.4) * 7.5);
  float wisps = fbm(vec3(y * 2.2, x, 1.4) * 13.0);
  float dust = smoothstep(0.58, 0.86, fbm(vec3(x, y, 2.2) * 18.0));
  float body = shell * (0.28 + smoothstep(0.38, 0.78, clouds) * 0.95);
  body *= 0.55 + wisps * 0.7;
  body *= 1.0 - dust * shell * 0.62;
  return body;
}

float flameNoise(vec3 p) {
  float value = noise3(p) * 0.5;
  value += noise3(p * 2.15 + vec3(1.7, 4.2, 0.8)) * 0.27;
  value += noise3(p * 4.4 + vec3(8.0, 1.2, 3.4)) * 0.15;
  value += noise3(p * 8.6 + vec3(2.2, 6.5, 1.1)) * 0.08;
  return value;
}

vec3 quasar(vec3 dir) {
  vec3 up = abs(uQuasar.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(uQuasar, up));
  vec3 bitangent = normalize(cross(uQuasar, tangent));
  float x = dot(dir, tangent) * 3.572;
  float y = dot(dir, bitangent) * 3.572;
  float ellipse = length(vec2(x / 0.13, y / 0.048));
  float span = length(vec2(x * 0.7, y));
  float rim = length(vec2(x / 0.46, y / 0.3));
  if (rim > 1.45) return vec3(0.0);

  float theta = atan(y, x);
  float flow = uTime * 0.035 * uMotion;
  float horizon = smoothstep(0.105, 0.135, ellipse);
  float ring = exp(-pow(max(ellipse - 0.13, 0.0) * 4.2, 2.0));
  float disk = (1.0 - smoothstep(0.72, 1.7, ellipse)) * horizon;
  float doppler = mix(0.62, 1.18, smoothstep(-0.09, 0.09, x));

  float curl = flameNoise(vec3(ellipse * 2.4, theta * 0.85, 0.4 + flow));
  float shear = flameNoise(vec3(ellipse * 4.6 + curl * 1.8, theta * 2.1, 1.6));
  float body = flameNoise(vec3(ellipse * 7.5 + shear * 2.2, theta * 3.4 + curl * 1.5, 2.8 + flow));
  float streaks = flameNoise(vec3(theta * 5.5 + curl * 3.0, ellipse * 16.0, 4.2));

  float tongues = smoothstep(0.4, 0.78, body);
  float filaments = pow(smoothstep(0.46, 0.8, streaks), 1.25);
  float knots = pow(smoothstep(0.62, 0.86, shear), 1.6) * tongues;
  float arcs = smoothstep(0.2, 0.85, 0.5 + 0.5 * sin(ellipse * 8.0 + curl * 7.0 + theta * 2.4));
  float reach = exp(-pow(max(ellipse - 0.2, 0.0) * 0.72, 2.0));
  float fire = reach * horizon * smoothstep(0.22, 0.4, ellipse);
  fire *= 0.22 + tongues * 0.85 + filaments * 0.7 + knots * 0.55 + arcs * 0.28;
  fire *= mix(0.15, 1.0, smoothstep(0.3, 0.62, shear));
  fire *= doppler;
  fire = clamp(fire, 0.0, 1.0);

  float inward = 1.0 - smoothstep(0.28, 1.12, ellipse);
  float heat = clamp(inward * 0.72 + knots * 0.45 + tongues * 0.35, 0.0, 1.0);
  vec3 crimson = vec3(0.42, 0.015, 0.025);
  vec3 deepRed = vec3(0.9, 0.07, 0.015);
  vec3 orange = vec3(1.0, 0.4, 0.04);
  vec3 gold = vec3(1.0, 0.8, 0.3);
  vec3 whiteHot = vec3(1.0, 0.97, 0.9);
  vec3 flame = mix(crimson, deepRed, smoothstep(0.05, 0.26, heat));
  flame = mix(flame, orange, smoothstep(0.22, 0.48, heat));
  flame = mix(flame, gold, smoothstep(0.44, 0.7, heat));
  flame = mix(flame, whiteHot, smoothstep(0.72, 0.94, heat));

  float diskLight = disk * (0.16 + arcs * 0.22) * doppler + ring * horizon * 0.72;
  vec3 color = mix(deepRed, gold, clamp(0.2 + ring * 1.35, 0.0, 1.0)) * diskLight * 0.34;
  color += vec3(1.0, 0.92, 0.7) * ring * horizon * 0.5;
  color += flame * fire * 1.05;

  float lift = exp(-pow(x / 0.055, 2.0)) * exp(-pow(y / 0.078, 2.0));
  lift *= smoothstep(0.016, 0.034, abs(y)) * (1.0 - smoothstep(0.055, 0.086, abs(y)));
  float plume = lift * horizon * (0.25 + tongues * 0.9 + filaments * 0.45);
  color += mix(deepRed, mix(orange, gold, knots), heat) * plume * 0.8;

  float jetCore = exp(-pow(x * 460.0, 2.0));
  float jetReach = exp(-abs(y) * 2.85) * smoothstep(0.003, 0.007, abs(y)) * (1.0 - smoothstep(0.21, 0.332, abs(y)));
  float jet = jetCore * jetReach * smoothstep(0.12, 0.17, ellipse);
  vec3 jetColor = vec3(1.0) * jet * 1.45 * horizon;
  color *= horizon;
  float envelope = exp(-pow(span * 2.4, 2.0));
  float blend = 1.0 - smoothstep(0.55, 1.28, rim);
  return color * envelope * blend + jetColor;
}

void main() {
  vec3 dir = normalize(vWorldPosition - cameraPosition);
  if (uQuasarOnly > 0.5) {
    gl_FragColor = linearToOutputTexel(vec4(quasar(dir), 1.0));
    return;
  }
  float drift = uTime * 0.012 * uMotion;
  vec3 sampleDir = normalize(dir + vec3(drift, drift * 0.25, -drift * 0.15));

  float latitude = dot(dir, uPole);
  vec3 tangent = normalize(cross(uPole, vec3(0.16, 0.02, 0.99)));
  vec3 bitangent = cross(uPole, tangent);
  float along = dot(dir, tangent);
  float across = dot(dir, bitangent);
  vec3 plane = vec3(along, across, latitude);

  float warp = noise3(plane * 2.4 + vec3(drift, 0.0, 2.0));
  float bandWidth = 0.042 + warp * 0.014;
  float band = exp(-pow(latitude / bandWidth, 2.0));
  float wide = exp(-pow(latitude / 0.085, 2.0));
  float facingCore = max(dot(dir, uCore), 0.0);
  float alongCore = smoothstep(0.86, 0.996, facingCore);
  band *= mix(0.48, 1.0, smoothstep(0.62, 0.96, facingCore));

  float clouds = fbm(vec3(plane.xy * 3.4, latitude * 11.0) + vec3(drift, 2.0, 0.0));
  float dustNoise = fbm(vec3(along * 8.0, latitude * 18.0, across * 6.0) + vec3(4.0, drift * 1.4, 1.0));
  float dust = smoothstep(0.5, 0.82, dustNoise);
  float knots = smoothstep(0.62, 0.92, clouds);

  vec3 deep = vec3(0.0);
  vec3 upper = vec3(0.00002, 0.00002, 0.00005);
  float lift = clamp(dir.y * 0.55 + 0.48, 0.0, 1.0);
  vec3 color = mix(deep, upper, lift);

  float nebulaNoise = fbm(sampleDir * 1.35 + vec3(2.0, drift * 0.6, 5.0));
  vec3 nebulaCool = vec3(0.025, 0.04, 0.09);
  vec3 nebulaViolet = vec3(0.07, 0.035, 0.09);
  float nebulaMask = smoothstep(0.48, 0.88, nebulaNoise) * (0.25 + wide * 0.75);
  color += mix(nebulaCool, nebulaViolet, nebulaNoise) * nebulaMask * 0.016;

  vec3 outerArm = vec3(0.34, 0.44, 0.68);
  vec3 innerArm = vec3(0.78, 0.68, 0.52);
  vec3 coreColor = vec3(0.92, 0.84, 0.68);
  vec3 armTint = mix(outerArm, innerArm, alongCore);
  float body = band * (0.22 + clouds * 0.9);
  body *= mix(1.0, 0.08, dust);
  color += armTint * body * 0.055;
  float spine = exp(-pow(latitude / 0.011, 2.0));
  color += coreColor * spine * band * (0.05 + alongCore * 0.16);
  color += coreColor * band * knots * alongCore * 0.08;
  color += vec3(0.08, 0.1, 0.16) * wide * clouds * 0.004;

  vec3 dustBrown = vec3(0.035, 0.02, 0.012);
  color = mix(color, dustBrown, dust * band * 0.7);

  float latitudeAbs = abs(dot(dir, uPole));
  float offBand = smoothstep(0.02, 0.16, latitudeAbs);
  float galaxy = andromeda(dir) * offBand;
  vec3 andromedaCore = vec3(0.9, 0.86, 0.78);
  vec3 andromedaArm = vec3(0.55, 0.64, 0.82);
  color += mix(andromedaArm, andromedaCore, smoothstep(0.12, 0.62, galaxy)) * galaxy * 0.46;

  float cloud = emissionNebula(dir);
  float tint = fbm(dir * 8.0 + uNebula);
  vec3 rose = vec3(0.72, 0.2, 0.32);
  vec3 teal = vec3(0.12, 0.4, 0.46);
  color += mix(rose, teal, tint) * cloud * 0.42;

  vec3 towardScene = normalize(-cameraPosition);
  float behindSubject = smoothstep(0.986, 0.998, dot(dir, towardScene));
  color *= mix(1.0, 0.74, behindSubject);

  color += (hash13(gl_FragCoord.xyz) - 0.5) * 0.00035;
  gl_FragColor = linearToOutputTexel(vec4(color, 1.0));
}
`
}
