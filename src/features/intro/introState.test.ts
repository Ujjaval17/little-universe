import { afterEach, describe, expect, it } from 'vitest'
import { clearIntroSeen, hasSeenIntro, INTRO_SEEN_KEY, introCopy, markIntroSeen } from './introState.ts'

afterEach(() => {
  sessionStorage.clear()
})

describe('intro state', () => {
  it('shows the introduction until it has been opened', () => {
    expect(hasSeenIntro()).toBe(false)
    markIntroSeen()
    expect(sessionStorage.getItem(INTRO_SEEN_KEY)).toBe('seen')
    expect(hasSeenIntro()).toBe(true)
    clearIntroSeen()
    expect(hasSeenIntro()).toBe(false)
  })

  it('keeps the introduction copy about Capricorn', () => {
    expect(introCopy.kicker).toBe('Capricorn')
    expect(introCopy.line.length).toBeGreaterThan(0)
    expect(introCopy.note.length).toBeGreaterThan(0)
  })
})
