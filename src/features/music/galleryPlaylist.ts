import { firstGallerySong, gallerySongs, type GallerySongId, type MusicTrack } from './musicConfig.ts'

export type GalleryPlaylist = {
  order: readonly MusicTrack[]
  index: number
}

export function shuffleGallerySongs(
  random: () => number = Math.random,
  avoidFirstId?: GallerySongId,
): MusicTrack[] {
  const next = [...gallerySongs]
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    const current = next[index]
    const swap = next[swapIndex]
    if (!current || !swap) {
      continue
    }
    next[index] = swap
    next[swapIndex] = current
  }

  const first = next[0]
  const second = next[1]
  if (avoidFirstId && first?.id === avoidFirstId && second) {
    next[0] = second
    next[1] = first
  }

  return next
}

export function createGalleryPlaylist(
  random: () => number = Math.random,
  avoidFirstId?: GallerySongId,
): GalleryPlaylist {
  return {
    order: shuffleGallerySongs(random, avoidFirstId),
    index: 0,
  }
}

export function currentGallerySong(playlist: GalleryPlaylist): MusicTrack {
  return playlist.order[playlist.index] ?? firstGallerySong()
}

export function peekNextGallerySong(playlist: GalleryPlaylist): MusicTrack | null {
  return playlist.order[playlist.index + 1] ?? null
}

export function advanceGalleryPlaylist(
  playlist: GalleryPlaylist,
  random: () => number = Math.random,
): GalleryPlaylist {
  const nextIndex = playlist.index + 1
  if (nextIndex < playlist.order.length) {
    return {
      order: playlist.order,
      index: nextIndex,
    }
  }

  const finished = currentGallerySong(playlist)
  const avoidFirstId = finished.id === 'gallery-1' || finished.id === 'gallery-2' || finished.id === 'gallery-3'
    ? finished.id
    : undefined
  return createGalleryPlaylist(random, avoidFirstId)
}
