import { afterEach, describe, expect, it } from 'vitest'
import { musicSettings } from './musicConfig.ts'
import { readMutedPreference, writeMutedPreference } from './mutePreference.ts'

afterEach(() => {
  localStorage.clear()
})

describe('mute preference', () => {
  it('starts unmuted and persists the visitor choice', () => {
    expect(readMutedPreference()).toBe(false)
    writeMutedPreference(true)
    expect(localStorage.getItem(musicSettings.muteStorageKey)).toBe('muted')
    expect(readMutedPreference()).toBe(true)
    writeMutedPreference(false)
    expect(readMutedPreference()).toBe(false)
  })
})
