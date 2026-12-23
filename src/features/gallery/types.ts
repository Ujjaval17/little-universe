/** Explicit gallery sequence from the technical architecture. */
export const galleryStages = ['globe', 'bursting', 'carousel', 'photo-view'] as const

export type GalleryStage = (typeof galleryStages)[number]
