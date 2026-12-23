import { describe, expect, it } from 'vitest'
import { fibonacciSphere } from './fibonacciSphere.ts'

describe('fibonacciSphere', () => {
  it('places every point on the unit sphere', () => {
    const points = fibonacciSphere(36)

    expect(points).toHaveLength(36)

    for (const point of points) {
      expect(Math.hypot(point.x, point.y, point.z)).toBeCloseTo(1, 5)
    }
  })

  it('stays centred and avoids clustering', () => {
    const points = fibonacciSphere(36)
    const average = points.reduce(
      (sum, point) => ({
        x: sum.x + point.x,
        y: sum.y + point.y,
        z: sum.z + point.z,
      }),
      { x: 0, y: 0, z: 0 },
    )
    const centre = Math.hypot(average.x, average.y, average.z) / points.length

    let nearest = Number.POSITIVE_INFINITY
    for (let index = 0; index < points.length; index += 1) {
      const point = points[index]
      if (!point) {
        continue
      }
      for (let other = index + 1; other < points.length; other += 1) {
        const candidate = points[other]
        if (!candidate) {
          continue
        }
        nearest = Math.min(
          nearest,
          Math.hypot(point.x - candidate.x, point.y - candidate.y, point.z - candidate.z),
        )
      }
    }

    expect(centre).toBeLessThan(0.05)
    expect(nearest).toBeGreaterThan(0.3)
  })
})
