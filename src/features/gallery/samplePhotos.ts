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
  {
    id: 'img-11',
    src: '/images/gallery-lab/Img11.jpeg',
    alt: 'Gallery photograph Img11',
  },
  {
    id: 'img-12',
    src: '/images/gallery-lab/Img12.jpeg',
    alt: 'Gallery photograph Img12',
  },
  {
    id: 'img-13',
    src: '/images/gallery-lab/Img13.jpeg',
    alt: 'Gallery photograph Img13',
  },
  {
    id: 'img-14',
    src: '/images/gallery-lab/Img14.jpeg',
    alt: 'Gallery photograph Img14',
  },
  {
    id: 'img-15',
    src: '/images/gallery-lab/Img15.jpeg',
    alt: 'Gallery photograph Img15',
  },
  {
    id: 'img-16',
    src: '/images/gallery-lab/Img16.jpeg',
    alt: 'Gallery photograph Img16',
  },
  {
    id: 'img-17',
    src: '/images/gallery-lab/Img17.jpeg',
    alt: 'Gallery photograph Img17',
  },
  {
    id: 'img-18',
    src: '/images/gallery-lab/Img18.jpeg',
    alt: 'Gallery photograph Img18',
  },
  {
    id: 'img-19',
    src: '/images/gallery-lab/Img19.jpeg',
    alt: 'Gallery photograph Img19',
  },
  {
    id: 'img-20',
    src: '/images/gallery-lab/Img20.jpeg',
    alt: 'Gallery photograph Img20',
  },
  {
    id: 'img-21',
    src: '/images/gallery-lab/Img21.jpeg',
    alt: 'Gallery photograph Img21',
  },
  {
    id: 'img-22',
    src: '/images/gallery-lab/Img22.jpeg',
    alt: 'Gallery photograph Img22',
  },
  {
    id: 'img-23',
    src: '/images/gallery-lab/Img23.jpeg',
    alt: 'Gallery photograph Img23',
  },
  {
    id: 'img-24',
    src: '/images/gallery-lab/Img24.jpeg',
    alt: 'Gallery photograph Img24',
  },
  {
    id: 'img-25',
    src: '/images/gallery-lab/Img25.jpeg',
    alt: 'Gallery photograph Img25',
  },
  {
    id: 'img-26',
    src: '/images/gallery-lab/Img26.jpeg',
    alt: 'Gallery photograph Img26',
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
