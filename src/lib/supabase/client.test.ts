import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

async function loadClient() {
  vi.resetModules()
  return import('./client.ts')
}

describe('supabase client', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('stays unconfigured until public env vars are present', async () => {
    const { isSupabaseConfigured } = await loadClient()
    expect(isSupabaseConfigured()).toBe(false)
  })

  it('refuses to create a client without public env vars', async () => {
    const { getSupabaseClient } = await loadClient()
    expect(() => getSupabaseClient()).toThrow(/VITE_SUPABASE_URL/)
  })

  it('accepts the dashboard publishable key', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')
    const { getSupabaseClient, isSupabaseConfigured } = await loadClient()
    expect(isSupabaseConfigured()).toBe(true)
    expect(getSupabaseClient()).toBe(getSupabaseClient())
  })

  it('still accepts the legacy anon key name', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_test')
    const { isSupabaseConfigured } = await loadClient()
    expect(isSupabaseConfigured()).toBe(true)
  })
})
