import { routes } from '@/types/routes.ts'

export const sectionTrackIds = [
  'landing',
  'universe',
  'constellation',
  'gallery',
  'wishes',
  'closing',
] as const

export const gallerySongIds = ['gallery-1', 'gallery-2', 'gallery-3'] as const

export type SectionTrackId = (typeof sectionTrackIds)[number]
export type GallerySongId = (typeof gallerySongIds)[number]
export type MusicTrackId = SectionTrackId | GallerySongId

export type MusicTrack = {
  id: MusicTrackId
  title: string
  src: string
  loop: boolean
}

export const musicSettings = {
  defaultVolume: 0.42,
  crossfadeMs: 1200,
  muteStorageKey: 'little-universe-music-muted',
  playingStorageKey: 'little-universe-music-playing',
} as const

export const musicCopy = {
  region: 'Background music',
  play: 'Play music',
  pause: 'Pause music',
  mute: 'Mute music',
  unmute: 'Unmute music',
  next: 'Next song',
  expand: 'Show music details',
  collapse: 'Hide music details',
  playing: 'Playing',
  paused: 'Paused',
  muted: 'Muted',
  unavailable: 'This track could not be loaded.',
} as const

export const musicTracks = {
  landing: {
    id: 'landing',
    title: 'Landing',
    src: '/audio/home.mp3',
    loop: true,
  },
  universe: {
    id: 'universe',
    title: 'Universe',
    src: '/audio/placeholder-universe.wav',
    loop: true,
  },
  constellation: {
    id: 'constellation',
    title: 'Constellation',
    src: '/audio/home.mp3',
    loop: true,
  },
  wishes: {
    id: 'wishes',
    title: 'Wishes',
    src: '/audio/wishes.mp3',
    loop: true,
  },
  closing: {
    id: 'closing',
    title: 'Closing',
    src: '/audio/placeholder-closing.wav',
    loop: true,
  },
} as const satisfies Record<Exclude<SectionTrackId, 'gallery'>, MusicTrack>

export const gallerySongs = [
  {
    id: 'gallery-1',
    title: 'Gallery 1',
    src: '/audio/gallery1.mp3',
    loop: false,
  },
  {
    id: 'gallery-2',
    title: 'Gallery 2',
    src: '/audio/gallery2.mp3',
    loop: false,
  },
  {
    id: 'gallery-3',
    title: 'Gallery 3',
    src: '/audio/gallery3.mp3',
    loop: false,
  },
] as const satisfies readonly MusicTrack[]

const exactRouteTracks: Readonly<Record<string, SectionTrackId>> = {
  [routes.entry]: 'landing',
  [routes.wish]: 'landing',
  [routes.ownerHome]: 'constellation',
  [routes.gallery]: 'gallery',
  [routes.story]: 'constellation',
  [routes.wishes]: 'wishes',
  '/gallery-lab': 'gallery',
  '/her/closing': 'closing',
}

export function trackIdForPath(pathname: string): SectionTrackId {
  const exact = exactRouteTracks[pathname]
  if (exact) {
    return exact
  }
  if (pathname.startsWith(`${routes.ownerHome}/`)) {
    return 'constellation'
  }
  return 'landing'
}

export function firstGallerySong(): MusicTrack {
  const song = gallerySongs[0]
  if (!song) {
    throw new Error('Gallery songs are not configured.')
  }
  return song
}

export function trackForPath(pathname: string): MusicTrack | null {
  if (isSilentMusicPath(pathname)) {
    return null
  }
  const section = trackIdForPath(pathname)
  if (section === 'gallery') {
    return firstGallerySong()
  }
  return musicTracks[section]
}

export function isGalleryMusicPath(pathname: string): boolean {
  return trackIdForPath(pathname) === 'gallery'
}

const silentPaths = new Set<string>([routes.entry, routes.wish, routes.story])

export function isSilentMusicPath(pathname: string): boolean {
  return silentPaths.has(pathname)
}

export function isAutoPlayMusicPath(pathname: string): boolean {
  return pathname === routes.ownerHome || pathname === routes.wishes
}

export function isGallerySongId(id: MusicTrackId | null): id is GallerySongId {
  return id === 'gallery-1' || id === 'gallery-2' || id === 'gallery-3'
}

export function isSkyMusicPath(pathname: string): boolean {
  return (
    pathname === routes.ownerHome ||
    pathname === routes.gallery ||
    pathname === routes.wishes ||
    pathname === '/gallery-lab'
  )
}
