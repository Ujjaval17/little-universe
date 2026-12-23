import { AdditiveBlending, BackSide, DoubleSide, ShaderMaterial, type IUniform } from 'three'

type AtmosphereUniforms = {
  uTime: IUniform<number>
  uMotion: IUniform<number>
}

type VeilUniforms = {
  uTime: IUniform<number>
  uMotion: IUniform<number>
  uSeed: IUniform<number>
  uTint: IUniform<[number, number, number]>
}

type PointUniforms = {
  uTime: IUniform<number>
  uMotion: IUniform<number>
  uPixelRatio: IUniform<number>
}

const ATMOSPHERE_VERTEX = /* glsl */ `
varying vec3 vWorldPosition;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`

const ATMOSPHERE_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uMotion;

varying vec3 vWorldPosition;

void main() {
  vec3 dir = normalize(vWorldPosition);
  float up = dir.y * 0.5 + 0.5;
  vec3 zenith = vec3(0.02, 0.018, 0.048);
  vec3 mid = vec3(0.05, 0.036, 0.095);
  vec3 depth = vec3(0.03, 0.024, 0.058);
  vec3 color = mix(depth, mid, smoothstep(0.08, 0.48, up));
  color = mix(color, zenith, smoothstep(0.5, 0.96, up));

  vec3 moonDir = normalize(vec3(-0.28, 0.34, -0.9));
  float moonAlign = max(dot(dir, moonDir), 0.0);
  color += vec3(0.98, 0.94, 0.88) * pow(moonAlign, 4200.0) * 1.05;
  color += vec3(0.72, 0.64, 0.74) * pow(moonAlign, 280.0) * 0.07;

  float t = uTime * 0.06 * uMotion;
  float silk = 0.5 + 0.5 * sin(dir.x * 2.8 + dir.y * 1.4 + t);
  float fold = 0.5 + 0.5 * sin(dir.x * 6.2 - dir.z * 2.1 - t * 1.15);
  float wash = silk * fold * smoothstep(-0.05, 0.42, dir.y);
  vec3 silkTint = mix(vec3(0.38, 0.28, 0.62), vec3(0.64, 0.4, 0.5), silk);
  color += silkTint * wash * 0.14;

  gl_FragColor = linearToOutputTexel(vec4(color, 1.0));
}
`

const VEIL_VERTEX = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const VEIL_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uMotion;
uniform float uSeed;
uniform vec3 uTint;

varying vec2 vUv;

void main() {
  float t = uTime * 0.08 * uMotion;
  float wave = sin((vUv.x * 5.4 + uSeed) + t) * 0.5 + 0.5;
  float fold = sin((vUv.x * 11.0 - vUv.y * 3.2 + uSeed * 1.7) - t * 1.3) * 0.5 + 0.5;
  float ribbon = smoothstep(0.08, 0.42, vUv.y) * smoothstep(0.94, 0.52, vUv.y);
  float edge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
  float alpha = ribbon * edge * (0.025 + wave * 0.04 + fold * 0.022);
  if (alpha < 0.01) {
    discard;
  }
  vec3 color = mix(uTint, vec3(0.96, 0.92, 0.98), wave * 0.28);
  gl_FragColor = linearToOutputTexel(vec4(color, alpha));
}
`

const STAR_VERTEX = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;

uniform float uTime;
uniform float uMotion;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewPosition;
  float pulse = 0.72 + 0.28 * sin(uTime * 0.7 + aPhase) * uMotion;
  vColor = aColor;
  vAlpha = pulse;
  gl_PointSize = clamp(aSize * uPixelRatio * (42.0 / max(8.0, -viewPosition.z)), 1.2, 18.0 * uPixelRatio);
}
`

const STAR_FRAGMENT = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered);
  if (dist > 0.5) {
    discard;
  }
  float core = exp(-dist * dist * 28.0);
  float glow = exp(-dist * dist * 8.0);
  float alpha = (core + glow * 0.22) * vAlpha;
  if (alpha < 0.03) {
    discard;
  }
  gl_FragColor = linearToOutputTexel(vec4(mix(vColor, vec3(1.0), core * 0.4), alpha));
}
`

const MOTE_VERTEX = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute float aSpeed;

uniform float uTime;
uniform float uMotion;
uniform float uPixelRatio;

varying float vAlpha;

void main() {
  vec3 drifted = position;
  drifted.y += sin(uTime * aSpeed + aPhase) * 0.28 * uMotion;
  drifted.x += cos(uTime * aSpeed * 0.7 + aPhase) * 0.18 * uMotion;
  vec4 viewPosition = modelViewMatrix * vec4(drifted, 1.0);
  gl_Position = projectionMatrix * viewPosition;
  vAlpha = 0.28 + 0.22 * sin(uTime * 0.9 + aPhase);
  gl_PointSize = clamp(aSize * uPixelRatio * (28.0 / max(6.0, -viewPosition.z)), 1.0, 10.0 * uPixelRatio);
}
`

const MOTE_FRAGMENT = /* glsl */ `
varying float vAlpha;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered);
  if (dist > 0.5) {
    discard;
  }
  float alpha = exp(-dist * dist * 14.0) * vAlpha;
  gl_FragColor = linearToOutputTexel(vec4(0.93, 0.88, 0.96, alpha));
}
`

export function createIntroAtmosphereMaterial(): {
  material: ShaderMaterial
  uniforms: AtmosphereUniforms
} {
  const uniforms: AtmosphereUniforms = {
    uTime: { value: 0 },
    uMotion: { value: 1 },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: ATMOSPHERE_VERTEX,
    fragmentShader: ATMOSPHERE_FRAGMENT,
    side: BackSide,
    depthWrite: true,
    toneMapped: false,
    fog: false,
  })
  return { material, uniforms }
}

export function createIntroVeilMaterial(
  tint: readonly [number, number, number],
  seed: number,
): { material: ShaderMaterial; uniforms: VeilUniforms } {
  const uniforms: VeilUniforms = {
    uTime: { value: 0 },
    uMotion: { value: 1 },
    uSeed: { value: seed },
    uTint: { value: [tint[0], tint[1], tint[2]] },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VEIL_VERTEX,
    fragmentShader: VEIL_FRAGMENT,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    toneMapped: false,
    fog: false,
  })
  return { material, uniforms }
}

export function createIntroStarMaterial(): { material: ShaderMaterial; uniforms: PointUniforms } {
  const uniforms: PointUniforms = {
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
    blending: AdditiveBlending,
    toneMapped: false,
    fog: false,
  })
  return { material, uniforms }
}

export function createIntroMoteMaterial(): { material: ShaderMaterial; uniforms: PointUniforms } {
  const uniforms: PointUniforms = {
    uTime: { value: 0 },
    uMotion: { value: 1 },
    uPixelRatio: { value: 1 },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: MOTE_VERTEX,
    fragmentShader: MOTE_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    fog: false,
  })
  return { material, uniforms }
}
