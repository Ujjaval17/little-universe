import { describe, expect, it } from 'vitest'
import { routes } from '@/types/routes.ts'
import { gallerySongs, musicTracks, trackForPath, trackIdForPath } from './musicConfig.ts'

describe('music route mapping', () => {
  it('maps each planned section to a configurable track', () => {
    expect(trackIdForPath(routes.entry)).toBe('landing')
    expect(trackIdForPath(routes.ownerHome)).toBe('constellation')
    expect(trackIdForPath(routes.gallery)).toBe('gallery')
    expect(trackIdForPath(routes.wishes)).toBe('wishes')
    expect(trackIdForPath('/her/closing')).toBe('closing')
    expect(musicTracks.universe.src).toBe('/audio/placeholder-universe.wav')
    expect(musicTracks.wishes.src).toBe('/audio/wishes.mp3')
    expect(gallerySongs.map((song) => song.src)).toEqual([
      '/audio/gallery1.mp3',
      '/audio/gallery2.mp3',
      '/audio/gallery3.mp3',
    ])
    expect(trackForPath(routes.gallery)!.src).toMatch(/\/audio\/gallery[123]\.mp3/)
  })

  it('keeps guest, story and unknown paths on the nearest planned track', () => {
    expect(trackIdForPath(routes.wish)).toBe('landing')
    expect(trackIdForPath(routes.story)).toBe('constellation')
    expect(trackIdForPath('/gallery-lab')).toBe('gallery')
    expect(trackForPath('/missing')!.id).toBe('landing')
  })

  it('returns no music for silent paths', () => {
    expect(trackForPath(routes.entry)).toBeNull()
    expect(trackForPath(routes.wish)).toBeNull()
    expect(trackForPath(routes.story)).toBeNull()
  })
})
