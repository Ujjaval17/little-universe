import { beforeEach, describe, expect, it, vi } from 'vitest'

const signInWithPassword = vi.fn<
  (...args: unknown[]) => Promise<{ error: { status?: number; code?: string; message?: string } | null }>
>(async () => ({ error: null }))

vi.mock('@/lib/supabase/client.ts', () => ({
  isSupabaseConfigured: () => true,
  getSupabaseClient: () => ({
    auth: {
      signInWithPassword,
    },
  }),
}))

describe('owner password sign-in request', () => {
  beforeEach(() => {
    signInWithPassword.mockClear()
    signInWithPassword.mockResolvedValue({ error: null })
  })

  it('signs in via Supabase with normalized email and password', async () => {
    const { liveOwnerAuth } = await import('./ownerAuth.ts')
    await expect(liveOwnerAuth.signInWithPassword('  Owner@Example.com ', 'secret123')).resolves.toEqual({
      status: 'signed_in',
    })
    expect(signInWithPassword).toHaveBeenCalledWith({
      email: 'owner@example.com',
      password: 'secret123',
    })
  })

  it('does not contact Supabase for an invalid email or empty password', async () => {
    const { liveOwnerAuth } = await import('./ownerAuth.ts')
    await expect(liveOwnerAuth.signInWithPassword('not-an-email', 'secret123')).resolves.toEqual({
      status: 'invalid_email',
    })
    await expect(liveOwnerAuth.signInWithPassword('owner@example.com', '')).resolves.toEqual({
      status: 'invalid_password',
    })
    expect(signInWithPassword).not.toHaveBeenCalled()
  })
})
