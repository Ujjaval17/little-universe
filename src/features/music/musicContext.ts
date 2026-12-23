import { createContext, useContext } from 'react'
import type { MusicTrack } from './musicConfig.ts'

export type MusicContextValue = {
  unlocked: boolean
  playing: boolean
  muted: boolean
  fading: boolean
  error: string | null
  track: MusicTrack
  silent: boolean
  canSkip: boolean
  unlockAndPlay: () => Promise<void>
  play: () => Promise<void>
  pause: () => void
  togglePlay: () => Promise<void>
  toggleMute: () => void
  next: () => Promise<void>
  syncRoute: (pathname: string) => void
}

export const MusicContext = createContext<MusicContextValue | null>(null)

export function useMusic(): MusicContextValue {
  const value = useContext(MusicContext)
  if (!value) {
    throw new Error('Music controls are only available inside MusicProvider.')
  }
  return value
}
