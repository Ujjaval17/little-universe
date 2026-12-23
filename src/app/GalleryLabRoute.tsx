import { lazy } from 'react'

export const GalleryLabRoute = lazy(() =>
  import('@/pages/GalleryLabPage.tsx').then((module) => ({
    default: module.GalleryLabPage,
  })),
)
