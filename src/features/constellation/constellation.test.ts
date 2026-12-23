import { describe, expect, it } from 'vitest'
import { routes } from '@/types/routes.ts'
import { constellationLines, constellationStars, linesTouching } from './constellation.ts'

describe('constellation map', () => {
  it('points each star at an existing owner route', () => {
    expect(constellationStars.map((star) => star.to)).toEqual([
      routes.ownerHome,
      routes.gallery,
      routes.story,
      routes.wishes,
    ])
    expect(new Set(constellationStars.map((star) => star.id)).size).toBe(constellationStars.length)
  })

  it('joins the stars into one figure', () => {
    const ids = new Set<string>(constellationStars.map((star) => star.id))
    for (const line of constellationLines) {
      expect(ids.has(line.from)).toBe(true)
      expect(ids.has(line.to)).toBe(true)
    }
    expect(linesTouching('gallery')).toEqual(new Set(['home-gallery', 'gallery-story']))
    expect(linesTouching(null).size).toBe(0)
  })
})