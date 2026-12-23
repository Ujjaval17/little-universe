import { describe, expect, it } from 'vitest'
import {
  GLOBE_GAP_PX,
  GLOBE_RADIUS,
  GLOBE_TILE_COUNT,
  createGlobeLayout,
  createGlobePoints,
  globeGapWorld,
  globeNeighbourGaps,
  globeRowCounts,
  globeTileAxes,
  globeTileHeight,
  tileBlur,
} from './tileLayout.ts'

describe('globe layout', () => {
  it('keeps the photo globe at the reduced radius', () => {
    expect(GLOBE_RADIUS).toBeCloseTo(2.46 * 0.8, 5)

    const gap = globeGapWorld(800, 9.18, 30)
    const points = createGlobePoints(GLOBE_TILE_COUNT, gap)
    expect(points).toHaveLength(GLOBE_TILE_COUNT)

    for (const point of points) {
      const radius = Math.hypot(point.x, point.y, point.z)
      expect(radius).toBeCloseTo(GLOBE_RADIUS, 5)
    }
  })

  it('places fifty photographs in horizontal rows', () => {
    expect(GLOBE_TILE_COUNT).toBe(50)
    const gap = globeGapWorld(800, 9.18, 30)
    const layout = createGlobeLayout(gap)
    expect(layout.rows.reduce((sum, count) => sum + count, 0)).toBe(50)
    expect(globeRowCounts(50, gap).reduce((sum, count) => sum + count, 0)).toBe(50)

    const rows = new Map<number, number>()
    for (const point of layout.points) {
      const key = Number(point.y.toFixed(5))
      rows.set(key, (rows.get(key) ?? 0) + 1)
    }

    expect(rows.size).toBe(layout.rows.length)
    expect([...rows.values()].reduce((sum, count) => sum + count, 0)).toBe(50)
  })

  it('keeps globe photographs upright', () => {
    const point = createGlobePoints(50)[8]
    expect(point).toBeDefined()
    if (!point) {
      return
    }

    const axes = globeTileAxes(point)
    expect(axes.up.y).toBeGreaterThan(0.2)
    expect(Math.hypot(axes.normal.x, axes.normal.y, axes.normal.z)).toBeCloseTo(1, 5)
  })

  it('keeps neighbouring globe photographs equidistant with a small gap', () => {
    expect(GLOBE_GAP_PX).toBe(10)
    const gap = globeGapWorld(800, 9.18, 30)
    const layout = createGlobeLayout(gap)
    const height = globeTileHeight(gap)
    const gaps = globeNeighbourGaps(layout)
    const minGap = Math.min(...gaps)
    const maxGap = Math.max(...gaps)
    const meanGap = gaps.reduce((sum, value) => sum + value, 0) / gaps.length

    expect(gap).toBeGreaterThan(0.05)
    expect(gap).toBeLessThan(0.08)
    expect(height).toBeGreaterThan(0.8)
    expect(height).toBeLessThan(1.15)
    expect(layout.width).toBeGreaterThan(0.6)
    expect(minGap).toBeGreaterThan(gap * 0.7)
    expect(maxGap).toBeLessThan(gap * 1.6)
    expect(meanGap).toBeGreaterThan(gap * 0.85)
    expect(meanGap).toBeLessThan(gap * 1.2)
    expect(maxGap - minGap).toBeLessThan(gap * 0.75)
  })

  it('softens globe photographs and sharpens the carousel front', () => {
    expect(tileBlur(0, 0)).toBeGreaterThan(2.2)
    expect(tileBlur(0, 0)).toBeGreaterThan(1.485)
    expect(tileBlur(1, 1)).toBe(0)
    expect(tileBlur(0.2, 1)).toBeGreaterThan(0)
  })
})
