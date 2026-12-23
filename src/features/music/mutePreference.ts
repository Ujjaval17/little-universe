import { musicSettings } from './musicConfig.ts'

function readStorage(): string | null {
  try {
    return localStorage.getItem(musicSettings.muteStorageKey)
  } catch {
    return null
  }
}

function writeStorage(value: string): void {
  try {
    localStorage.setItem(musicSettings.muteStorageKey, value)
  } catch {
    // Mute still applies for this visit if storage is blocked.
  }
}

export function readMutedPreference(): boolean {
  return readStorage() === 'muted'
}

export function writeMutedPreference(muted: boolean): void {
  writeStorage(muted ? 'muted' : 'unmuted')
}
