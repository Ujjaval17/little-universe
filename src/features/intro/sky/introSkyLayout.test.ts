import { describe, expect, it } from 'vitest'
import { INTRO_VEILS, createIntroMotes, createIntroStars } from './introSkyLayout.ts'

describe('intro night layout', () => {
  it('builds a sparse winter star field and drifting motes', () => {
    const stars = createIntroStars(false)
    const motes = createIntroMotes(true)

    expect(stars.count).toBe(140)
    expect(stars.positions).toHaveLength(420)
    expect(motes.count).toBe(40)
    expect([...stars.positions].every((value) => Number.isFinite(value))).toBe(true)
    expect([...motes.positions].every((value) => Number.isFinite(value))).toBe(true)
  })

  it('keeps the silk veils in a stable depth order', () => {
    expect(INTRO_VEILS.map((veil) => veil.id)).toEqual(['far', 'mid', 'near'])
    expect(INTRO_VEILS[0]?.z).toBeLessThan(INTRO_VEILS[2]?.z ?? 0)
  })
})
