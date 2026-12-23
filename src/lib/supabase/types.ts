import type { GalleryPhotoInsert, GalleryPhotoRow, GalleryPhotoUpdate } from '../../types/gallery.ts'
import type { WishInsert, WishRow, WishUpdate } from '../../types/wish.ts'

/**
 * Hand-written contract for the tables in DATABASE_SCHEMA.md.
 * Replace this with generated Supabase types once the project exists.
 */
export type Database = {
  public: {
    Tables: {
      wishes: {
        Row: WishRow
        Insert: WishInsert
        Update: WishUpdate
        Relationships: []
      }
      gallery_photos: {
        Row: GalleryPhotoRow
        Insert: GalleryPhotoInsert
        Update: GalleryPhotoUpdate
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
  }
}

export type {
  GalleryPhotoInsert,
  GalleryPhotoRow,
  GalleryPhotoUpdate,
  WishInsert,
  WishRow,
  WishUpdate,
}
