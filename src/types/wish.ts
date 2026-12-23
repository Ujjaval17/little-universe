export const wishStatuses = ['pending', 'approved', 'rejected'] as const

export type WishStatus = (typeof wishStatuses)[number]

export type WishRow = {
  id: string
  sender_name: string
  message: string
  status: WishStatus
  created_at: string
  approved_at: string | null
  attachment_path: string | null
}

export type WishInsert = {
  id?: string
  sender_name: string
  message: string
  status?: WishStatus
  created_at?: string
  approved_at?: string | null
  attachment_path?: string | null
}

export type WishUpdate = Partial<WishInsert>
