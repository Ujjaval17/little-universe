import { describe, expect, it } from 'vitest'
import {
  ANDROMEDA_CENTER,
  GALACTIC_CORE,
  NEBULA_CENTER,
  PLANET_FACES,
  QUASAR_CENTER,
  createStarField,
  cometFlight,
  dot,
  galacticLatitude,
  normalize,
  phaseCosine,
  shootingStarFlight,
  starCount,
} from './universeLayout.ts'

describe('universe layout', () => {
  it('keeps every star behind the photo globe', () => {
    for (const layer of ['deep', 'galactic', 'foreground', 'near'] as const) {
      const field = createStarField(layer, true)
      expect(field.count).toBe(starCount(layer, true))
      for (let index = 0; index < field.count; index += 1) {
        expect(field.positions[index * 3 + 2] ?? 0).toBeLessThan(-4)
      }
    }
  })

  it('packs the galactic stars into the milky way plane', () => {
    const deep = createStarField('deep', true)
    const galactic = createStarField('galactic', true)
    expect(meanAbsLatitude(galactic.positions)).toBeLessThan(meanAbsLatitude(deep.positions) * 0.72)
  })

  it('places a few larger stars nearer than the field', () => {
    const near = createStarField('near', false)
    const foreground = createStarField('foreground', false)
    expect(near.count).toBe(starCount('near', false))
    expect(near.count).toBeLessThan(20)
    expect(meanRadius(near.positions)).toBeLessThan(meanRadius(foreground.positions) - 4)
    expect(meanValue(near.sizes)).toBeGreaterThan(meanValue(foreground.sizes) + 1)
    for (let index = 0; index < near.count; index += 1) {
      const x = near.positions[index * 3] ?? 0
      const y = near.positions[index * 3 + 1] ?? 0
      const z = near.positions[index * 3 + 2] ?? 0
      const radius = Math.hypot(x, y, z)
      expect(Math.hypot(x, y) / radius).toBeGreaterThan(0.3)
      expect(x > radius * 0.22 && y < radius * -0.12).toBe(false)
    }
  })

  it('places andromeda away from the milky way core', () => {
    expect(dot(ANDROMEDA_CENTER, GALACTIC_CORE)).toBeLessThan(0.84)
    expect(Math.abs(galacticLatitude(ANDROMEDA_CENTER))).toBeGreaterThan(0.12)
    const crest = normalize({ x: 0.02, y: 0.16, z: -0.96 })
    const center = normalize({ x: 0, y: 0, z: -1 })
    expect(Math.abs(galacticLatitude(crest))).toBeLessThan(Math.abs(galacticLatitude(center)))
  })

  it('keeps the nebula and quasar in the open sky', () => {
    for (const place of [NEBULA_CENTER, QUASAR_CENTER]) {
      expect(place.z).toBeLessThan(-0.8)
      expect(Math.hypot(place.x, place.y)).toBeGreaterThan(0.18)
      expect(dot(place, ANDROMEDA_CENTER)).toBeLessThan(0.98)
    }
    expect(NEBULA_CENTER.y).toBeGreaterThan(0.04)
    expect(QUASAR_CENTER.y).toBeGreaterThan(-0.02)
    expect(dot(NEBULA_CENTER, QUASAR_CENTER)).toBeLessThan(0.97)
  })

  it('shows two partial planet faces deep in the lower sky', () => {
    expect(PLANET_FACES).toHaveLength(2)
    for (const planet of PLANET_FACES) {
      const distance = Math.hypot(planet.position.x, planet.position.y, planet.position.z)
      expect(planet.lit).toBeGreaterThanOrEqual(0.18)
      expect(planet.lit).toBeLessThanOrEqual(0.32)
      expect(planet.position.z).toBeLessThan(-20)
      expect(planet.position.y).toBeLessThan(-6)
      expect(planet.position.x).toBeGreaterThan(6)
      expect(distance).toBeGreaterThan(30)
      expect(phaseCosine(planet.lit)).toBeLessThan(0)
    }
    const first = PLANET_FACES[0]
    const second = PLANET_FACES[1]
    expect(first).toBeDefined()
    expect(second).toBeDefined()
    if (!first || !second) {
      return
    }
    expect(Math.abs(first.position.x - second.position.x)).toBeGreaterThan(3)
    expect(Math.abs(first.lit - second.lit)).toBeGreaterThan(0.02)
  })

  it('staggers shooting stars onto different diagonals', () => {
    const midpoints = [0, 1, 2].map((index) => shootingStarFlight(index, peakTime(index)))
    for (const flight of midpoints) {
      expect(flight.fade).toBeGreaterThan(0.9)
      expect(Math.abs(flight.velocity.x)).toBeGreaterThan(0.4)
      expect(Math.abs(flight.velocity.y)).toBeGreaterThan(0.25)
    }
    const slopes = midpoints.map((flight) => Math.sign(flight.velocity.y / flight.velocity.x))
    expect(new Set(slopes).size).toBeGreaterThan(1)

    let crowded = 0
    for (let step = 0; step < 200; step += 1) {
      const time = step * 0.45
      const visible = [0, 1, 2].filter((index) => shootingStarFlight(index, time).fade > 0.15).length
      if (visible > 1) {
        crowded += 1
      }
    }
    expect(crowded).toBeLessThan(16)
  })

  it('shows two comets together and, less often, all three', () => {
    let pair = 0
    let trio = 0
    for (let step = 0; step < 180; step += 1) {
      const time = step * 0.8
      const flights = [0, 1, 2].map((index) => cometFlight(index, time))
      for (const flight of flights) {
        expect(Math.hypot(flight.velocity.x, flight.velocity.y, flight.velocity.z)).toBeGreaterThan(0.03)
      }
      const visible = flights.filter((flight) => flight.fade > 0.2).length
      if (visible >= 2) {
        pair += 1
      }
      if (visible === 3) {
        trio += 1
      }
    }
    expect(pair).toBeGreaterThan(20)
    expect(trio).toBeGreaterThan(4)
    expect(trio).toBeLessThan(pair)
  })
})

function meanRadius(positions: Float32Array): number {
  const count = positions.length / 3
  let total = 0
  for (let index = 0; index < count; index += 1) {
    total += Math.hypot(
      positions[index * 3] ?? 0,
      positions[index * 3 + 1] ?? 0,
      positions[index * 3 + 2] ?? 0,
    )
  }
  return total / count
}

function meanValue(values: Float32Array): number {
  let total = 0
  for (const value of values) {
    total += value
  }
  return total / values.length
}

function meanAbsLatitude(positions: Float32Array): number {
  const count = positions.length / 3
  let total = 0
  for (let index = 0; index < count; index += 1) {
    total += Math.abs(
      galacticLatitude({
        x: positions[index * 3] ?? 0,
        y: positions[index * 3 + 1] ?? 0,
        z: positions[index * 3 + 2] ?? 0,
      }),
    )
  }
  return total / count
}

function peakTime(index: number): number {
  for (let step = 0; step < 4000; step += 1) {
    const time = step * 0.02
    if (shootingStarFlight(index, time).fade > 0.98) {
      return time
    }
  }
  return 0
}
