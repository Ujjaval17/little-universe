export const WISH_NAME_MAX = 40
export const WISH_MESSAGE_MIN = 2
export const WISH_MESSAGE_MAX = 500
export const WISH_RATE_LIMIT_COUNT = 5
export const WISH_RATE_LIMIT_MINUTES = 10

export const wishModeration = 'required' as const

export type WishField = 'name' | 'message'

export type WishFieldErrors = Partial<Record<WishField, string>>

export type WishDraft = {
  name: string
  message: string
  website: string
}

export type NormalizedWish = {
  name: string
  message: string
}

export function normalizeWishText(value: string): string {
  return value.trim()
}

export function characterCount(value: string): number {
  return Array.from(value).length
}

export function validateWish(draft: WishDraft): WishFieldErrors {
  const name = normalizeWishText(draft.name)
  const message = normalizeWishText(draft.message)
  const errors: WishFieldErrors = {}

  if (name.length === 0) {
    errors.name = 'Add your name.'
  } else if (characterCount(name) > WISH_NAME_MAX) {
    errors.name = `Use ${WISH_NAME_MAX} characters or fewer.`
  }

  if (message.length === 0) {
    errors.message = 'Write a wish.'
  } else if (characterCount(message) < WISH_MESSAGE_MIN) {
    errors.message = `Write at least ${WISH_MESSAGE_MIN} characters.`
  } else if (characterCount(message) > WISH_MESSAGE_MAX) {
    errors.message = `Use ${WISH_MESSAGE_MAX} characters or fewer.`
  }

  return errors
}

export function normalizeWish(draft: WishDraft): NormalizedWish | null {
  if (Object.keys(validateWish(draft)).length > 0) {
    return null
  }

  return {
    name: normalizeWishText(draft.name),
    message: normalizeWishText(draft.message),
  }
}

export function isHoneypotFilled(draft: WishDraft): boolean {
  return normalizeWishText(draft.website).length > 0
}
