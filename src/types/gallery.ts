export type GalleryPhotoRow = {
  id: string
  storage_path: string
  thumbnail_path: string | null
  alt_text: string
  caption: string | null
  taken_on: string | null
  sort_order: number
  is_published: boolean
  created_at: string
}

export type GalleryPhotoInsert = {
  id?: string
  storage_path: string
  thumbnail_path?: string | null
  alt_text: string
  caption?: string | null
  taken_on?: string | null
  sort_order?: number
  is_published?: boolean
  created_at?: string
}

export type GalleryPhotoUpdate = Partial<GalleryPhotoInsert>
