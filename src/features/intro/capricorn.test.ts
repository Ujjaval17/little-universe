import { describe, expect, it } from 'vitest'
import {
  capricornLines,
  capricornStars,
  linesTouchingStar,
  nearestCapricornStar,
  starById,
  starRadius,
} from './capricorn.ts'

describe('Capricorn constellation', () => {
  it('places Deneb Algedi on the left and Algedi on the right', () => {
    expect(capricornStars.map((star) => star.id)).toEqual([
      'deneb',
      'nashira',
      'iota',
      'zeta',
      'theta',
      'omega',
      'psi',
      'eta',
      'iotaHorn',
      'dabih',
      'algedi',
    ])
    expect(starById('deneb')?.x).toBeLessThan(starById('algedi')?.x ?? 0)
    expect(starById('omega')?.y).toBeGreaterThan(starById('theta')?.y ?? 100)
    expect(starById('algedi')?.y).toBeLessThan(starById('dabih')?.y ?? 0)

    for (const star of capricornStars) {
      expect(star.x).toBeGreaterThanOrEqual(10)
      expect(star.x).toBeLessThanOrEqual(90)
      expect(star.y).toBeGreaterThanOrEqual(10)
      expect(star.y).toBeLessThanOrEqual(90)
    }
  })

  it('joins the stars into the charted sea-goat figure', () => {
    const ids = new Set<string>(capricornStars.map((star) => star.id))
    for (const line of capricornLines) {
      expect(ids.has(line.from)).toBe(true)
      expect(ids.has(line.to)).toBe(true)
    }
    expect(capricornLines.map((line) => line.id)).toEqual([
      'algedi-dabih',
      'algedi-theta',
      'dabih-iotaHorn',
      'iotaHorn-eta',
      'eta-psi',
      'psi-omega',
      'omega-theta',
      'omega-iota',
      'iota-nashira',
      'nashira-deneb',
      'deneb-zeta',
      'zeta-iota',
      'zeta-theta',
      'dabih-theta',
    ])
    expect(capricornLines.find((line) => line.id === 'dabih-theta')?.dashed).toBe(true)
    expect(starById('deneb')?.magnitude).toBeLessThan(starById('algedi')?.magnitude ?? 0)
    expect(starRadius(2.85)).toBeGreaterThan(starRadius(4.28))
  })

  it('finds the nearest star and the lines that touch it', () => {
    expect(nearestCapricornStar(90, 10)?.id).toBe('algedi')
    expect(nearestCapricornStar(50, 10)).toBeUndefined()
    expect(linesTouchingStar('theta')).toEqual(
      new Set(['algedi-theta', 'omega-theta', 'zeta-theta', 'dabih-theta']),
    )
    expect(linesTouchingStar(null).size).toBe(0)
  })
})
