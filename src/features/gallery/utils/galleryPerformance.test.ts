import { describe, expect, it } from 'vitest'
import { Texture } from 'three'
import {
  COMPACT_TEXTURE_SIZE,
  galleryNeedsFrames,
  galleryRendererOptions,
  prepareGalleryTexture,
  type FrameDemand,
} from './galleryPerformance.ts'

const settled: FrameDemand = {
  paused: false,
  reducedMotion: false,
  stage: 'carousel',
  bursting: false,
  snapping: false,
  settling: false,
  dragging: false,
  tiltX: 0,
  tiltZ: 0,
  targetTiltX: 0,
  targetTiltZ: 0,
}

describe('gallery performance', () => {
  it('keeps drawing while the globe is turning or a move is in progress', () => {
    expect(galleryNeedsFrames({ ...settled, stage: 'globe' })).toBe(true)
    expect(galleryNeedsFrames({ ...settled, bursting: true })).toBe(true)
    expect(galleryNeedsFrames({ ...settled, snapping: true })).toBe(true)
    expect(galleryNeedsFrames({ ...settled, settling: true })).toBe(true)
    expect(galleryNeedsFrames({ ...settled, dragging: true })).toBe(true)
    expect(galleryNeedsFrames({ ...settled, targetTiltX: 0.02 })).toBe(true)
  })

  it('keeps the universe drawing after the carousel settles', () => {
    expect(galleryNeedsFrames(settled)).toBe(true)
  })

  it('stops drawing for reduced motion at rest and while a photo is open', () => {
    expect(galleryNeedsFrames({ ...settled, reducedMotion: true })).toBe(false)
    expect(galleryNeedsFrames({ ...settled, stage: 'globe', reducedMotion: true })).toBe(false)
    expect(galleryNeedsFrames({ ...settled, stage: 'globe', paused: true })).toBe(false)
  })

  it('turns smoothing off and prefers low power on a phone', () => {
    expect(galleryRendererOptions(true)).toMatchObject({
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    })
    expect(galleryRendererOptions(false).antialias).toBe(true)
  })

  it('keeps the original photograph on a compact carousel', () => {
    const texture = new Texture()
    texture.image = { width: 1200, height: 1600 }

    prepareGalleryTexture(texture, true, true)

    expect(texture.image).toEqual({ width: 1200, height: 1600 })
    expect(texture.userData.gallerySource).toEqual({ width: 1200, height: 1600 })
    expect(COMPACT_TEXTURE_SIZE).toBe(512)
  })
})
