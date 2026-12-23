import { describe, expect, it } from 'vitest'
import { Texture } from 'three'
import { carouselTileSize, imageAspect, textureAspect, tileAspectRatio } from './photoAspect.ts'

describe('gallery photo aspect', () => {
  it('reads the original photograph proportions', () => {
    expect(imageAspect({ width: 1200, height: 1600 })).toBeCloseTo(0.75, 5)
    expect(imageAspect({ width: 900, height: 1600 })).toBeCloseTo(0.5625, 5)
    expect(imageAspect(null)).toBe(1)
  })

  it('prefers the stored source size when a compact copy is in use', () => {
    const texture = new Texture()
    texture.image = { width: 384, height: 512 }
    texture.userData.gallerySource = { width: 1200, height: 1600 }
    expect(textureAspect(texture)).toBeCloseTo(0.75, 5)
  })

  it('sizes carousel cards to the photograph instead of a square', () => {
    const card = carouselTileSize(1.34, 0.75)
    expect(card.height).toBe(1.34)
    expect(card.width).toBeCloseTo(1.005, 5)
    expect(tileAspectRatio(card.width, card.height)).toBeCloseTo(0.75, 5)
  })
})
