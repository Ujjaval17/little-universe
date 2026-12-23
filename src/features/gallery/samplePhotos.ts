import { photoIndexForTile } from './utils/tileLayout.ts'

export type SamplePhoto = {
  id: string
  src: string
  alt: string
}

export const samplePhotos = [
  {
    id: 'img-1',
    src: '/images/gallery-lab/Img1.jpeg',
    alt: 'Standing on a wooden walkway beside palm trees and a garden',
  },
  {
    id: 'img-2',
    src: '/images/gallery-lab/Img2.jpeg',
    alt: 'Standing on a roadside with green trees behind',
  },
  {
    id: 'img-3',
    src: '/images/gallery-lab/Img3.jpeg',
    alt: 'Standing by a metal railing on a covered walkway',
  },
  {
    id: 'img-4',
    src: '/images/gallery-lab/Img4.jpeg',
    alt: 'Sitting at a balcony table overlooking water and hills',
  },
  {
    id: 'img-5',
    src: '/images/gallery-lab/Img5.jpeg',
    alt: 'Holding a small chocolate cake with a lit candle',
  },
  {
    id: 'img-6',
    src: '/images/gallery-lab/Img6.jpeg',
    alt: 'Standing on a boat deck overlooking a lake',
  },
  {
    id: 'img-9',
    src: '/images/gallery-lab/Img9.jpeg',
    alt: 'Standing in a restaurant beneath hanging plants',
  },
  {
    id: 'img-10',
    src: '/images/gallery-lab/Img10.jpeg',
    alt: 'Standing beside a railing with misty green hills behind',
  },
] as const satisfies readonly SamplePhoto[]

export const samplePhotoUrls = samplePhotos.map((photo) => photo.src)

export function photoForTile(tileIndex: number, photoCount = samplePhotos.length): SamplePhoto {
  const photo = samplePhotos[photoIndexForTile(tileIndex, photoCount)]
  const fallback = samplePhotos[0]
  if (photo) {
    return photo
  }
  if (!fallback) {
    throw new Error('Gallery photographs are not configured.')
  }
  return fallback
}
