import { describe, expect, it } from 'vitest'
import { resolveServiceCredential } from './serviceCredential.ts'

describe('submit-wish service credential', () => {
  it('uses the legacy service role key as a bearer token', () => {
    expect(
      resolveServiceCredential({
        legacyKey: ' eyJlegacy ',
        secretKeys: JSON.stringify({ default: 'sb_secret_new' }),
      }),
    ).toEqual({
      apikey: 'eyJlegacy',
      authorization: 'Bearer eyJlegacy',
    })
  })

  it('uses the injected secret key without a bearer header', () => {
    expect(resolveServiceCredential({ secretKeys: JSON.stringify({ default: ' sb_secret_new ' }) })).toEqual({
      apikey: 'sb_secret_new',
    })
  })

  it('stays unavailable when neither key is present', () => {
    expect(resolveServiceCredential({ secretKeys: '{', legacyKey: '  ' })).toBeNull()
  })
})
