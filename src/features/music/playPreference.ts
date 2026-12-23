import { musicSettings } from './musicConfig.ts'

function readStorage(): string | null {
  try {
    return sessionStorage.getItem(musicSettings.playingStorageKey)
  } catch {
    return null
  }
}

function writeStorage(value: string | null): void {
  try {
    if (value === null) {
      sessionStorage.removeItem(musicSettings.playingStorageKey)
      return
    }
    sessionStorage.setItem(musicSettings.playingStorageKey, value)
  } catch {
    // Playback can still continue for this visit if storage is blocked.
  }
}

export function readPlayingPreference(): boolean {
  return readStorage() === 'playing'
}

export function writePlayingPreference(playing: boolean): void {
  writeStorage(playing ? 'playing' : null)
}
