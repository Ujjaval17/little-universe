import { describe, expect, it } from 'vitest'
import { samplePhotoUrls, samplePhotos } from './samplePhotos.ts'

describe('gallery photographs', () => {
  it('binds the updated gallery images and skips exact duplicate files', () => {
    expect(samplePhotos.map((photo) => photo.src)).toEqual([
      '/images/gallery-lab/Img1.jpeg',
      '/images/gallery-lab/Img2.jpeg',
      '/images/gallery-lab/Img3.jpeg',
      '/images/gallery-lab/Img4.jpeg',
      '/images/gallery-lab/Img5.jpeg',
      '/images/gallery-lab/Img6.jpeg',
      '/images/gallery-lab/Img9.jpeg',
      '/images/gallery-lab/Img10.jpeg',
    ])
    expect(samplePhotoUrls).toEqual(samplePhotos.map((photo) => photo.src))
    expect(samplePhotos.every((photo) => photo.alt.length > 0)).toBe(true)
  })
})
