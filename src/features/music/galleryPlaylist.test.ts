import { describe, expect, it } from 'vitest'
import { gallerySongs } from './musicConfig.ts'
import {
  advanceGalleryPlaylist,
  createGalleryPlaylist,
  currentGallerySong,
  peekNextGallerySong,
  shuffleGallerySongs,
} from './galleryPlaylist.ts'

describe('gallery playlist', () => {
  it('shuffles all three gallery songs', () => {
    const order = shuffleGallerySongs(() => 0)
    expect(order).toHaveLength(3)
    expect(new Set(order.map((song) => song.id)).size).toBe(3)
    expect(order.map((song) => song.src).sort()).toEqual(gallerySongs.map((song) => song.src).sort())
  })

  it('plays each shuffled song before reshuffling', () => {
    const playlist = createGalleryPlaylist(() => 0)
    const first = currentGallerySong(playlist)
    const second = currentGallerySong(advanceGalleryPlaylist(playlist, () => 0))
    const third = currentGallerySong(advanceGalleryPlaylist(advanceGalleryPlaylist(playlist, () => 0), () => 0))

    expect(new Set([first.id, second.id, third.id]).size).toBe(3)
  })

  it('does not start a new shuffle with the song that just finished', () => {
    let playlist = createGalleryPlaylist(() => 0)
    playlist = advanceGalleryPlaylist(playlist, () => 0)
    playlist = advanceGalleryPlaylist(playlist, () => 0)
    const finished = currentGallerySong(playlist)
    const reshuffled = advanceGalleryPlaylist(playlist, () => 0)

    expect(currentGallerySong(reshuffled).id).not.toBe(finished.id)
  })

  it('peeks the next song in the current shuffle without wrapping', () => {
    const playlist = createGalleryPlaylist(() => 0)
    expect(peekNextGallerySong(playlist)?.id).toBe(currentGallerySong(advanceGalleryPlaylist(playlist, () => 0)).id)
    const last = advanceGalleryPlaylist(advanceGalleryPlaylist(playlist, () => 0), () => 0)
    expect(peekNextGallerySong(last)).toBeNull()
  })
})
