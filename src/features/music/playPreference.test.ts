import { afterEach, describe, expect, it } from 'vitest'
import { musicSettings } from './musicConfig.ts'
import { readPlayingPreference, writePlayingPreference } from './playPreference.ts'

afterEach(() => {
  sessionStorage.clear()
})

describe('playing preference', () => {
  it('remembers that music was playing for this visit', () => {
    expect(readPlayingPreference()).toBe(false)
    writePlayingPreference(true)
    expect(sessionStorage.getItem(musicSettings.playingStorageKey)).toBe('playing')
    expect(readPlayingPreference()).toBe(true)
    writePlayingPreference(false)
    expect(readPlayingPreference()).toBe(false)
  })
})
