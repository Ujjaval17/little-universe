export type Vec3 = {
  x: number
  y: number
  z: number
}

export type StarLayer = 'deep' | 'galactic' | 'foreground' | 'near'

export type StarFieldData = {
  positions: Float32Array
  colors: Float32Array
  sizes: Float32Array
  phases: Float32Array
  speeds: Float32Array
  twinkle: Float32Array
  brightness: Float32Array
  count: number
}

export type StreakFlight = {
  head: Vec3
  velocity: Vec3
  fade: number
  length: number
  thickness: number
}

export const SKY_RADIUS = 36

export type PlanetFace = {
  position: Vec3
  radius: number
  lit: number
  side: 1 | -1
}

/** Two crescents on the far shell, in the lower right sky. `lit` is the bright share of the disk. */
export const PLANET_FACES: readonly PlanetFace[] = [
  { position: { x: 16.42, y: -9.09, z: -27.14 }, radius: 1.75, lit: 0.26, side: 1 },
  { position: { x: 11.18, y: -9.65, z: -29.51 }, radius: 1.55, lit: 0.22, side: 1 },
]

export function phaseCosine(litFraction: number): number {
  return litFraction * 2 - 1
}

const BAND_LEFT = normalize({ x: -0.34, y: 0.2, z: -0.92 })
const BAND_RIGHT = normalize({ x: 0.4, y: 0.11, z: -0.91 })

export const GALACTIC_POLE = normalize(cross(BAND_LEFT, BAND_RIGHT))
export const GALACTIC_CORE = BAND_RIGHT
export const ANDROMEDA_CENTER = normalize({ x: -0.36, y: -0.04, z: -0.93 })
export const NEBULA_CENTER = normalize({ x: -0.38, y: 0.22, z: -0.9 })
export const QUASAR_CENTER = normalize({ x: 0.33, y: 0.03, z: -0.94 })

const SHOOTING_STAR_PATHS = [
  {
    start: { x: -8.2, y: 4.8, z: -16.4 },
    end: { x: 2.6, y: 1.35, z: -14.2 },
    duration: 1.15,
    cycle: 16.5,
    offset: 2.4,
    thickness: 0.09,
  },
  {
    start: { x: 7.6, y: 1.8, z: -17.2 },
    end: { x: -1.8, y: 5.2, z: -15.1 },
    duration: 0.92,
    cycle: 22,
    offset: 11.2,
    thickness: 0.07,
  },
  {
    start: { x: -4.4, y: 5.8, z: -15.6 },
    end: { x: 6.8, y: 2.1, z: -18.4 },
    duration: 1.38,
    cycle: 29.5,
    offset: 19.4,
    thickness: 0.11,
  },
  {
    start: { x: -3.2, y: -6.4, z: -15.2 },
    end: { x: 2.6, y: -9.2, z: -17.2 },
    duration: 1.22,
    cycle: 19.4,
    offset: 5.6,
    thickness: 0.09,
  },
  {
    start: { x: 3.4, y: -8.8, z: -16.2 },
    end: { x: -2.0, y: -6.2, z: -14.6 },
    duration: 1.08,
    cycle: 23.6,
    offset: 13.4,
    thickness: 0.08,
  },
] as const

const HIDDEN_FLIGHT: StreakFlight = {
  head: { x: 0, y: 0, z: -20 },
  velocity: { x: 1, y: -0.4, z: 0 },
  fade: 0,
  length: 1,
  thickness: 0.01,
}

export function starCount(layer: StarLayer, compact: boolean): number {
  if (layer === 'deep') {
    return compact ? 900 : 2100
  }
  if (layer === 'galactic') {
    return compact ? 720 : 1600
  }
  if (layer === 'near') {
    return compact ? 7 : 12
  }
  return compact ? 84 : 170
}

export function createStarField(layer: StarLayer, compact: boolean): StarFieldData {
  const count = starCount(layer, compact)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const speeds = new Float32Array(count)
  const twinkle = new Float32Array(count)
  const brightness = new Float32Array(count)
  const random = mulberry32(layer === 'deep' ? 1201 : layer === 'galactic' ? 2407 : layer === 'near' ? 4811 : 3613)
  let written = 0
  let guard = 0

  while (written < count && guard < count * 90) {
    guard += 1
    const direction = randomUnit(random)
    if (!acceptStar(layer, direction, random)) {
      continue
    }
    writeStar(layer, written, direction, random, positions, colors, sizes, phases, speeds, twinkle, brightness)
    written += 1
  }

  while (written < count) {
    const direction = randomUnit(random)
    const fallback = direction.z > -0.35 ? { ...direction, z: -0.72 } : direction
    const placed = normalize(fallback)
    writeStar(layer, written, placed, random, positions, colors, sizes, phases, speeds, twinkle, brightness)
    written += 1
  }

  return { positions, colors, sizes, phases, speeds, twinkle, brightness, count }
}

export function galacticLatitude(direction: Vec3): number {
  return dot(normalize(direction), GALACTIC_POLE)
}

export function shootingStarFlight(index: number, time: number): StreakFlight {
  const path = SHOOTING_STAR_PATHS[index]
  if (!path) {
    return HIDDEN_FLIGHT
  }

  const local = positiveMod(time + path.offset, path.cycle)
  if (local >= path.duration) {
    return HIDDEN_FLIGHT
  }

  const progress = local / path.duration
  const fade = Math.sin(progress * Math.PI)
  const head = lerpVec(path.start, path.end, progress)
  const velocity = scaleVec(subtractVec(path.end, path.start), 1 / path.duration)
  const travel = Math.hypot(velocity.x, velocity.y, velocity.z) * path.duration

  return {
    head,
    velocity,
    fade,
    length: 1.35 + travel * 0.11,
    thickness: path.thickness,
  }
}

const COMETS = [
  { speed: 0.052, phase: 0, radiusX: 1.6, shiftX: -2.2, shiftY: -7.6, shiftZ: 0, length: 4.6, thickness: 0.46, offset: 0, duration: 40 },
  { speed: 0.034, phase: 1.4, radiusX: 1.5, shiftX: 2.4, shiftY: -8.2, shiftZ: -0.4, length: 6.2, thickness: 0.4, offset: 28, duration: 36 },
  { speed: 0.041, phase: 2.4, radiusX: 2.2, shiftX: 5.0, shiftY: 5.8, shiftZ: -2.2, length: 5.2, thickness: 0.36, offset: 18, duration: 32 },
] as const

export function cometFlight(index: number, time: number): StreakFlight {
  const comet = COMETS[index]
  if (!comet) {
    return HIDDEN_FLIGHT
  }

  const angle = time * comet.speed + comet.phase
  const head = {
    x: Math.sin(angle) * comet.radiusX + comet.shiftX,
    y: comet.shiftY + Math.sin(angle * 0.7 + comet.phase) * 1.15,
    z: -16.2 + comet.shiftZ + Math.cos(angle) * 1.8,
  }
  const velocity = {
    x: Math.cos(angle) * comet.radiusX * comet.speed,
    y: Math.cos(angle * 0.7 + comet.phase) * 1.15 * 0.7 * comet.speed,
    z: -Math.sin(angle) * 1.8 * comet.speed,
  }
  const local = positiveMod(time + comet.offset, 84)
  const fade = local < comet.duration ? Math.sin((local / comet.duration) * Math.PI) ** 1.15 : 0

  return {
    head,
    velocity,
    fade,
    length: comet.length,
    thickness: comet.thickness,
  }
}

export function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

export function normalize(vector: Vec3): Vec3 {
  const length = Math.hypot(vector.x, vector.y, vector.z) || 1
  return { x: vector.x / length, y: vector.y / length, z: vector.z / length }
}

function acceptStar(layer: StarLayer, direction: Vec3, random: () => number): boolean {
  if (direction.z > (layer === 'near' ? -0.8 : -0.72)) {
    return false
  }

  if (layer === 'near') {
    const offCenter = Math.hypot(direction.x, direction.y)
    const overPlanets = direction.x > 0.22 && direction.y < -0.12
    return offCenter > 0.34 && !overPlanets
  }

  const latitude = Math.abs(dot(direction, GALACTIC_POLE))
  if (layer === 'galactic') {
    const band = Math.exp(-(latitude ** 2) * 90)
    const core = Math.max(0, dot(direction, GALACTIC_CORE))
    return random() < band * (0.35 + core * 0.9)
  }

  const band = Math.exp(-(latitude ** 2) * 14)
  const density = layer === 'deep' ? 0.28 + band * 0.72 : 0.42 + band * 0.58
  const offCenter = Math.hypot(direction.x, direction.y)
  if (layer === 'foreground' && offCenter < 0.2) {
    return false
  }
  return random() < density
}

function writeStar(
  layer: StarLayer,
  index: number,
  direction: Vec3,
  random: () => number,
  positions: Float32Array,
  colors: Float32Array,
  sizes: Float32Array,
  phases: Float32Array,
  speeds: Float32Array,
  twinkle: Float32Array,
  brightness: Float32Array,
): void {
  const radius =
    layer === 'deep'
      ? 31.5 + random() * 2.4
      : layer === 'galactic'
        ? 28.8 + random() * 2.1
        : layer === 'near'
          ? 12.4 + random() * 2.1
          : 20.4 + random() * 1.6
  const position = index * 3
  positions[position] = direction.x * radius
  positions[position + 1] = direction.y * radius
  positions[position + 2] = direction.z * radius

  const tint = starTint(random())
  colors[position] = tint[0]
  colors[position + 1] = tint[1]
  colors[position + 2] = tint[2]

  const roll = random()
  if (layer === 'near') {
    sizes[index] = 4.6 + roll * 1.7
    brightness[index] = 0.92 + random() * 0.08
    twinkle[index] = random() > 0.4 ? 1 : 0
  } else if (layer === 'foreground') {
    sizes[index] = 1.85 + roll * 0.7
    brightness[index] = 0.82 + random() * 0.18
    twinkle[index] = random() > 0.22 ? 1 : 0
  } else if (layer === 'galactic') {
    sizes[index] = 1.2 + roll * 0.75
    brightness[index] = 0.62 + random() * 0.34
    twinkle[index] = random() > 0.7 ? 1 : 0
  } else {
    sizes[index] = 0.95 + roll * 0.6
    brightness[index] = 0.42 + random() * 0.36
    twinkle[index] = random() > 0.82 ? 1 : 0
  }
  phases[index] = random() * Math.PI * 2
  speeds[index] =
    layer === 'near' && twinkle[index] > 0 ? 1.8 + random() * 2.4 : 0.45 + random() * 1.35
}

function starTint(roll: number): [number, number, number] {
  if (roll < 0.52) {
    return linearColor(0.74, 0.83, 1)
  }
  if (roll < 0.78) {
    return linearColor(0.95, 0.95, 0.93)
  }
  if (roll < 0.94) {
    return linearColor(1, 0.9, 0.76)
  }
  return linearColor(1, 0.8, 0.62)
}

function linearColor(red: number, green: number, blue: number): [number, number, number] {
  return [linearChannel(red), linearChannel(green), linearChannel(blue)]
}

function linearChannel(value: number): number {
  if (value <= 0.04045) {
    return value / 12.92
  }
  return ((value + 0.055) / 1.055) ** 2.4
}

function randomUnit(random: () => number): Vec3 {
  const y = random() * 2 - 1
  const theta = random() * Math.PI * 2
  const ring = Math.sqrt(Math.max(0, 1 - y * y))
  return { x: ring * Math.cos(theta), y, z: ring * Math.sin(theta) }
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }
}

function positiveMod(value: number, period: number): number {
  if (period <= 0) {
    return 0
  }
  return ((value % period) + period) % period
}

function lerpVec(start: Vec3, end: Vec3, amount: number): Vec3 {
  return {
    x: start.x + (end.x - start.x) * amount,
    y: start.y + (end.y - start.y) * amount,
    z: start.z + (end.z - start.z) * amount,
  }
}

function subtractVec(end: Vec3, start: Vec3): Vec3 {
  return { x: end.x - start.x, y: end.y - start.y, z: end.z - start.z }
}

function scaleVec(vector: Vec3, scale: number): Vec3 {
  return { x: vector.x * scale, y: vector.y * scale, z: vector.z * scale }
}
