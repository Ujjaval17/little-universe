export const INTRO_SEEN_KEY = 'little-universe-intro-seen'

export const introCopy = {
  kicker: 'Capricorn',
  line: 'Steady as the mountain. Soft as the winter sky.',
  note: 'You climb with patience, keep the people you love, and leave a light that lasts.',
  open: 'Open your surprise',
  replay: 'Replay introduction',
} as const

function readStorage(key: string): string | null {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value)
  } catch {
    // The intro can still close for this render if storage is blocked.
  }
}

function removeStorage(key: string): void {
  try {
    sessionStorage.removeItem(key)
  } catch {
    // Replay still opens from component state.
  }
}

export function hasSeenIntro(): boolean {
  return readStorage(INTRO_SEEN_KEY) === 'seen'
}

export function markIntroSeen(): void {
  writeStorage(INTRO_SEEN_KEY, 'seen')
}

export function clearIntroSeen(): void {
  removeStorage(INTRO_SEEN_KEY)
}
