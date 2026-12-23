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
      '/images/gallery-lab/Img11.jpeg',
      '/images/gallery-lab/Img12.jpeg',
      '/images/gallery-lab/Img13.jpeg',
      '/images/gallery-lab/Img14.jpeg',
      '/images/gallery-lab/Img15.jpeg',
      '/images/gallery-lab/Img16.jpeg',
      '/images/gallery-lab/Img17.jpeg',
      '/images/gallery-lab/Img18.jpeg',
      '/images/gallery-lab/Img19.jpeg',
      '/images/gallery-lab/Img20.jpeg',
      '/images/gallery-lab/Img21.jpeg',
      '/images/gallery-lab/Img22.jpeg',
      '/images/gallery-lab/Img23.jpeg',
      '/images/gallery-lab/Img24.jpeg',
      '/images/gallery-lab/Img25.jpeg',
      '/images/gallery-lab/Img26.jpeg',
    ])
    expect(samplePhotoUrls).toEqual(samplePhotos.map((photo) => photo.src))
    expect(samplePhotos.every((photo) => photo.alt.length > 0)).toBe(true)
    expect(new Set(samplePhotos.map((photo) => photo.src)).size).toBe(samplePhotos.length)
  })

  it('skips exact duplicate files', () => {
    const sources = samplePhotos.map((photo) => photo.src)
    expect(sources).not.toContain('/images/gallery-lab/Img7.jpeg')
    expect(sources).not.toContain('/images/gallery-lab/Img8.jpeg')
  })
})
