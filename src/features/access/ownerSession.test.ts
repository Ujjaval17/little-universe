import { describe, expect, it } from 'vitest'
import {
  interpretPasswordSignInFailure,
  isOwnerClaim,
  isOwnerEmail,
} from './ownerSession.ts'

describe('owner password session helpers', () => {
  it('accepts a plain email address', () => {
    expect(isOwnerEmail('  Owner@Example.com ')).toBe(true)
    expect(isOwnerEmail('not-an-email')).toBe(false)
    expect(isOwnerEmail('')).toBe(false)
  })

  it('recognises only the owner role claim', () => {
    expect(isOwnerClaim({ role: 'owner' })).toBe(true)
    expect(isOwnerClaim({ role: 'guest' })).toBe(false)
    expect(isOwnerClaim({ provider: 'email' })).toBe(false)
    expect(isOwnerClaim(null)).toBe(false)
  })

  it('maps Supabase sign-in errors to clear states', () => {
    expect(interpretPasswordSignInFailure({ status: 429, code: 'over_request_rate_limit' })).toEqual({
      status: 'rate_limited',
    })
    expect(
      interpretPasswordSignInFailure({ status: 400, code: 'email_not_confirmed', message: 'Email not confirmed' }),
    ).toEqual({ status: 'email_not_confirmed' })
    expect(
      interpretPasswordSignInFailure({ status: 400, code: 'invalid_credentials', message: 'Invalid login credentials' }),
    ).toEqual({ status: 'invalid_credentials' })
    expect(interpretPasswordSignInFailure({ status: 500, message: 'timeout' })).toEqual({ status: 'failed' })
  })
})
