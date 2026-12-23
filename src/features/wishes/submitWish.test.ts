import { describe, expect, it } from 'vitest'
import { interpretWishFailure, submitWish } from './submitWish.ts'

describe('wish submission', () => {
  it('does not call the server for an invalid wish', async () => {
    await expect(submitWish({ name: '', message: '', website: '' })).resolves.toEqual({ status: 'invalid' })
  })

  it('pretends a honeypot submission was received', async () => {
    await expect(
      submitWish({ name: 'A friend', message: 'With love', website: 'https://spam.test' }),
    ).resolves.toEqual({ status: 'sent' })
  })

  it('stays unavailable until Supabase is configured', async () => {
    await expect(submitWish({ name: 'A friend', message: 'With love', website: '' })).resolves.toEqual({
      status: 'unavailable',
    })
  })

  it('maps server failures without treating them as success', () => {
    expect(interpretWishFailure({ error: 'rate_limited' })).toEqual({ status: 'rate_limited' })
    expect(interpretWishFailure({ error: 'invalid_message' })).toEqual({ status: 'invalid' })
    expect(interpretWishFailure({ error: 'other' })).toEqual({ status: 'failed' })
    expect(interpretWishFailure(null)).toEqual({ status: 'failed' })
  })
})
