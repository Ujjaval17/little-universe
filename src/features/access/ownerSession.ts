export type OwnerSession = {
  email: string
}

export type PasswordSignInResult =
  | { status: 'signed_in' }
  | { status: 'invalid_email' }
  | { status: 'invalid_password' }
  | { status: 'invalid_credentials' }
  | { status: 'email_not_confirmed' }
  | { status: 'rate_limited' }
  | { status: 'unavailable' }
  | { status: 'failed' }

type SignInFailure = {
  status?: number
  code?: string
  message?: string
}

export function normalizeOwnerEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function isOwnerEmail(value: string): boolean {
  const email = normalizeOwnerEmail(value)
  if (email.length > 254) {
    return false
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isOwnerClaim(metadata: unknown): boolean {
  if (!metadata || typeof metadata !== 'object') {
    return false
  }
  return 'role' in metadata && metadata.role === 'owner'
}

export function interpretPasswordSignInFailure(error: SignInFailure): PasswordSignInResult {
  if (error.status === 429 || error.code === 'over_request_rate_limit') {
    return { status: 'rate_limited' }
  }
  if (
    error.code === 'email_not_confirmed' ||
    /email not confirmed/i.test(error.message ?? '')
  ) {
    return { status: 'email_not_confirmed' }
  }
  if (
    error.code === 'invalid_credentials' ||
    error.status === 400 ||
    /invalid login credentials/i.test(error.message ?? '')
  ) {
    return { status: 'invalid_credentials' }
  }
  return { status: 'failed' }
}
