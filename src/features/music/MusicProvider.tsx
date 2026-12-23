import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AudioEngine, type AudioEngineSnapshot } from './audioEngine.ts'
import {
  advanceGalleryPlaylist,
  createGalleryPlaylist,
  currentGallerySong,
  peekNextGallerySong,
  type GalleryPlaylist,
} from './galleryPlaylist.ts'
import { MusicContext, type MusicContextValue } from './musicContext.ts'
import {
  isAutoPlayMusicPath,
  isGalleryMusicPath,
  isGallerySongId,
  musicTracks,
  trackForPath,
  type MusicTrack,
} from './musicConfig.ts'
import { readMutedPreference, writeMutedPreference } from './mutePreference.ts'
import { readPlayingPreference, writePlayingPreference } from './playPreference.ts'

type MusicProviderProps = {
  children: ReactNode
  engine?: AudioEngine
  random?: () => number
}

const idleSnapshot: AudioEngineSnapshot = {
  trackId: null,
  playing: false,
  muted: false,
  fading: false,
  error: null,
}

export function MusicProvider({ children, engine, random = Math.random }: MusicProviderProps) {
  const engineRef = useRef<AudioEngine | null>(engine ?? null)
  const unlockedRef = useRef(false)
  const playIntentRef = useRef(false)
  const galleryPathRef = useRef(false)
  const playlistRef = useRef<GalleryPlaylist | null>(null)
  const randomRef = useRef(random)
  const advanceGalleryRef = useRef<(shouldPlay: boolean) => void>(() => undefined)
  const trackRef = useRef<MusicTrack>(musicTracks.landing)
  const [unlocked, setUnlocked] = useState(false)
  const [track, setTrack] = useState<MusicTrack>(musicTracks.landing)
  const [canSkip, setCanSkip] = useState(false)
  const [silent, setSilent] = useState(false)
  const [snapshot, setSnapshot] = useState<AudioEngineSnapshot>(() => ({
    ...idleSnapshot,
    muted: readMutedPreference(),
  }))

  const applyTrack = useCallback((nextTrack: MusicTrack, shouldPlay: boolean) => {
    trackRef.current = nextTrack
    setSilent(false)
    setTrack(nextTrack)
    const current = engineRef.current
    if (!current) {
      return
    }
    void current.transitionTo(nextTrack, shouldPlay).catch(() => undefined)
  }, [])

  const applySilence = useCallback(() => {
    trackRef.current = musicTracks.landing
    setSilent(true)
    setTrack(musicTracks.landing)
    engineRef.current?.pause()
  }, [])

  const prefetchUpcomingGallerySong = useCallback(() => {
    if (!galleryPathRef.current || !playlistRef.current) {
      return
    }
    const upcoming = peekNextGallerySong(playlistRef.current)
    if (!upcoming) {
      return
    }
    void engineRef.current?.prefetch(upcoming).catch(() => undefined)
  }, [])

  const advanceGallery = useCallback(
    (shouldPlay: boolean) => {
      const playlist = playlistRef.current ?? createGalleryPlaylist(randomRef.current)
      const nextPlaylist = advanceGalleryPlaylist(playlist, randomRef.current)
      playlistRef.current = nextPlaylist
      applyTrack(currentGallerySong(nextPlaylist), shouldPlay)
      if (shouldPlay) {
        prefetchUpcomingGallerySong()
      }
    },
    [applyTrack, prefetchUpcomingGallerySong],
  )

  useEffect(() => {
    randomRef.current = random
  }, [random])

  useEffect(() => {
    advanceGalleryRef.current = advanceGallery
  }, [advanceGallery])

  useEffect(() => {
    const nextEngine = engine ?? new AudioEngine()
    engineRef.current = nextEngine
    nextEngine.setMuted(readMutedPreference())
    const unsubscribe = nextEngine.subscribe(setSnapshot)
    const unsubscribeEnded = nextEngine.onEnded((trackId) => {
      if (!playIntentRef.current || !galleryPathRef.current || !isGallerySongId(trackId)) {
        return
      }
      advanceGalleryRef.current(true)
    })
    if (playIntentRef.current) {
      void nextEngine.play(trackRef.current).then(() => {
        prefetchUpcomingGallerySong()
      })
    }

    return () => {
      unsubscribe()
      unsubscribeEnded()
      if (!engine) {
        nextEngine.dispose()
      }
      if (engineRef.current === nextEngine) {
        engineRef.current = null
      }
    }
  }, [engine, prefetchUpcomingGallerySong])

  const play = useCallback(async () => {
    const current = engineRef.current
    if (!current) {
      return
    }
    unlockedRef.current = true
    playIntentRef.current = true
    setUnlocked(true)
    writePlayingPreference(true)
    await current.play(trackRef.current)
    prefetchUpcomingGallerySong()
  }, [prefetchUpcomingGallerySong])

  useEffect(() => {
    const resumeFromGesture = (event: Event) => {
      if (!playIntentRef.current || engineRef.current?.getSnapshot().playing) {
        return
      }
      const target = event.target
      if (target instanceof Element && target.closest('[aria-label="Background music"]')) {
        return
      }
      void play()
    }

    window.addEventListener('pointerdown', resumeFromGesture)
    window.addEventListener('keydown', resumeFromGesture)

    return () => {
      window.removeEventListener('pointerdown', resumeFromGesture)
      window.removeEventListener('keydown', resumeFromGesture)
    }
  }, [play])

  const pause = useCallback(() => {
    playIntentRef.current = false
    writePlayingPreference(false)
    engineRef.current?.pause()
  }, [])

  const unlockAndPlay = useCallback(async () => {
    await play()
  }, [play])

  const togglePlay = useCallback(async () => {
    if (playIntentRef.current && snapshot.playing) {
      pause()
      return
    }
    await play()
  }, [pause, play, snapshot.playing])

  const toggleMute = useCallback(() => {
    const current = engineRef.current
    if (!current) {
      return
    }
    const nextMuted = !current.getSnapshot().muted
    current.setMuted(nextMuted)
    writeMutedPreference(nextMuted)
  }, [])

  const next = useCallback(async () => {
    if (!galleryPathRef.current) {
      return
    }
    const shouldPlay = unlockedRef.current && playIntentRef.current
    if (!playlistRef.current) {
      playlistRef.current = createGalleryPlaylist(randomRef.current)
    }
    advanceGallery(shouldPlay)
  }, [advanceGallery])

  const syncRoute = useCallback(
    (pathname: string) => {
      const galleryPath = isGalleryMusicPath(pathname)
      galleryPathRef.current = galleryPath
      setCanSkip(galleryPath)

      if (isAutoPlayMusicPath(pathname) || (galleryPath && readPlayingPreference())) {
        unlockedRef.current = true
        playIntentRef.current = true
        setUnlocked(true)
      }

      let nextTrack = trackForPath(pathname)
      if (galleryPath) {
        if (!playlistRef.current) {
          playlistRef.current = createGalleryPlaylist(randomRef.current)
        }
        nextTrack = currentGallerySong(playlistRef.current)
      }

      if (!nextTrack) {
        galleryPathRef.current = false
        setCanSkip(false)
        applySilence()
        return
      }

      if (trackRef.current.id === nextTrack.id) {
        trackRef.current = nextTrack
        setTrack(nextTrack)
        if (unlockedRef.current && playIntentRef.current) {
          void engineRef.current?.play(nextTrack).catch(() => undefined)
        }
        return
      }

      const shouldPlay = unlockedRef.current && playIntentRef.current
      applyTrack(nextTrack, shouldPlay)
    },
    [applyTrack, applySilence],
  )

  const value = useMemo<MusicContextValue>(
    () => ({
      unlocked,
      playing: snapshot.playing,
      muted: snapshot.muted,
      fading: snapshot.fading,
      error: snapshot.error,
      track,
      silent,
      canSkip,
      unlockAndPlay,
      play,
      pause,
      togglePlay,
      toggleMute,
      next,
      syncRoute,
    }),
    [
      canSkip,
      next,
      pause,
      play,
      snapshot.error,
      snapshot.fading,
      snapshot.muted,
      snapshot.playing,
      syncRoute,
      toggleMute,
      togglePlay,
      track,
      silent,
      unlockAndPlay,
      unlocked,
    ],
  )

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
}
