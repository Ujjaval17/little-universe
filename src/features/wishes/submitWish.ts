import { isHoneypotFilled, normalizeWish, type WishDraft } from './wishRules.ts'

export type WishSubmission =
  | { status: 'sent' }
  | { status: 'unavailable' }
  | { status: 'invalid' }
  | { status: 'rate_limited' }
  | { status: 'failed' }

type WishResponse = {
  ok?: boolean
  error?: string
}

export async function submitWish(draft: WishDraft): Promise<WishSubmission> {
  if (isHoneypotFilled(draft)) {
    return { status: 'sent' }
  }

  const wish = normalizeWish(draft)
  if (!wish) {
    return { status: 'invalid' }
  }

  const { getSupabaseClient, isSupabaseConfigured } = await import('@/lib/supabase/client.ts')
  if (!isSupabaseConfigured()) {
    return { status: 'unavailable' }
  }

  const { data, error } = await getSupabaseClient().functions.invoke('submit-wish', {
    body: {
      senderName: wish.name,
      message: wish.message,
      website: '',
    },
  })

  if (!error) {
    return { status: 'sent' }
  }

  return interpretWishFailure(await readErrorBody(error, data))
}

export function interpretWishFailure(body: unknown): WishSubmission {
  const record = isRecord(body) ? body : undefined
  const code = typeof record?.error === 'string' ? record.error : ''

  if (code === 'invalid_name' || code === 'invalid_message') {
    return { status: 'invalid' }
  }
  if (code === 'rate_limited') {
    return { status: 'rate_limited' }
  }
  return { status: 'failed' }
}

async function readErrorBody(error: unknown, data: unknown): Promise<unknown> {
  if (isWishResponse(data) && data.error) {
    return data
  }
  if (!isRecord(error) || !('context' in error)) {
    return null
  }
  const context = error.context
  if (context instanceof Response) {
    return context.json().catch(() => null)
  }
  return null
}

function isWishResponse(value: unknown): value is WishResponse {
  return isRecord(value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
