export type IntroStarField = {
  positions: Float32Array
  colors: Float32Array
  sizes: Float32Array
  phases: Float32Array
  count: number
}

export type IntroMoteField = {
  positions: Float32Array
  sizes: Float32Array
  phases: Float32Array
  speeds: Float32Array
  count: number
}

export type IntroVeilSpec = {
  id: string
  z: number
  y: number
  width: number
  height: number
  rotation: number
  seed: number
  tint: readonly [number, number, number]
}

export const INTRO_VEILS: readonly IntroVeilSpec[] = [
  {
    id: 'far',
    z: -9.4,
    y: 0.6,
    width: 22,
    height: 12,
    rotation: -0.18,
    seed: 1.4,
    tint: [0.62, 0.5, 0.82],
  },
  {
    id: 'mid',
    z: -6.2,
    y: -0.2,
    width: 18,
    height: 10,
    rotation: 0.22,
    seed: 3.1,
    tint: [0.82, 0.56, 0.64],
  },
  {
    id: 'near',
    z: -3.8,
    y: 0.8,
    width: 14,
    height: 8.4,
    rotation: -0.08,
    seed: 5.6,
    tint: [0.74, 0.68, 0.9],
  },
]

export function createIntroStars(compact: boolean): IntroStarField {
  const count = compact ? 80 : 140
  const random = mulberry32(0x51f15e)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)

  for (let index = 0; index < count; index += 1) {
    const theta = random() * Math.PI * 2
    const phi = random() * Math.PI
    const radius = 16 + random() * 9
    positions[index * 3] = Math.cos(theta) * Math.sin(phi) * radius
    positions[index * 3 + 1] = Math.cos(phi) * radius * 0.78
    positions[index * 3 + 2] = -Math.abs(Math.sin(theta) * Math.sin(phi) * radius) - 3.2

    const warm = random()
    colors[index * 3] = 0.92 + warm * 0.08
    colors[index * 3 + 1] = 0.86 + warm * 0.08
    colors[index * 3 + 2] = 0.9 - warm * 0.08
    sizes[index] = 1.3 + random() * 2.6
    phases[index] = random() * Math.PI * 2
  }

  return { positions, colors, sizes, phases, count }
}

export function createIntroMotes(compact: boolean): IntroMoteField {
  const count = compact ? 40 : 72
  const random = mulberry32(0xa11ce)
  const positions = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const speeds = new Float32Array(count)

  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = (random() - 0.5) * 16
    positions[index * 3 + 1] = (random() - 0.5) * 9
    positions[index * 3 + 2] = -2.2 - random() * 8
    sizes[index] = 1.1 + random() * 2.2
    phases[index] = random() * Math.PI * 2
    speeds[index] = 0.08 + random() * 0.16
  }

  return { positions, sizes, phases, speeds, count }
}

function mulberry32(seed: number): () => number {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let next = Math.imul(state ^ (state >>> 15), 1 | state)
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}
