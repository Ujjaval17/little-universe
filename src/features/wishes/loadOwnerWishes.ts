import { isOwnerClaim } from '@/features/access/ownerSession.ts'
import type { WishStatus } from '@/types/wish.ts'
import { wishStatuses } from '@/types/wish.ts'

export type OwnerWish = {
  id: string
  senderName: string
  message: string
  status: WishStatus
  createdAt: string
}

export type OwnerWishList =
  | { status: 'unavailable' }
  | { status: 'private' }
  | { status: 'empty' }
  | { status: 'failed' }
  | { status: 'ready'; wishes: OwnerWish[] }

type WishReadError = {
  code?: string
  message?: string
} | null

type WishReadRow = {
  id: string
  sender_name: string
  message: string
  status: string
  created_at: string
}

export function interpretOwnerWishes(error: WishReadError, rows: WishReadRow[] | null): OwnerWishList {
  if (error) {
    const message = error.message ?? ''
    if (error.code === '42501' || /permission denied/i.test(message)) {
      return { status: 'private' }
    }
    return { status: 'failed' }
  }

  const wishes = (rows ?? []).flatMap((row) => {
    const wish = toOwnerWish(row)
    return wish ? [wish] : []
  })

  if (wishes.length === 0) {
    return { status: 'empty' }
  }

  return { status: 'ready', wishes }
}

export async function loadOwnerWishes(): Promise<OwnerWishList> {
  const { getSupabaseClient, isSupabaseConfigured } = await import('@/lib/supabase/client.ts')
  if (!isSupabaseConfigured()) {
    return { status: 'unavailable' }
  }

  const client = getSupabaseClient()
  const { data: sessionData, error: sessionError } = await client.auth.getSession()
  if (sessionError) {
    return { status: 'failed' }
  }
  if (!isOwnerClaim(sessionData.session?.user.app_metadata)) {
    return { status: 'private' }
  }

  const { data, error } = await client
    .from('wishes')
    .select('id, sender_name, message, status, created_at')
    .order('created_at', { ascending: false })

  return interpretOwnerWishes(error, data)
}

function toOwnerWish(row: WishReadRow): OwnerWish | null {
  if (!isWishStatus(row.status)) {
    return null
  }

  return {
    id: row.id,
    senderName: row.sender_name,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  }
}

function isWishStatus(value: string): value is WishStatus {
  return wishStatuses.some((status) => status === value)
}
