import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './types.ts'

/**
 * Browser Supabase client.
 * Uses only the public publishable key from Vite env vars.
 * The service-role key must never be added here or to any VITE_ variable.
 */
let client: SupabaseClient<Database> | undefined

function normalizeEnv(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function publicKey(): string | undefined {
  return (
    normalizeEnv(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) ??
    normalizeEnv(import.meta.env.VITE_SUPABASE_ANON_KEY)
  )
}

export function isSupabaseConfigured(): boolean {
  return normalizeEnv(import.meta.env.VITE_SUPABASE_URL) !== undefined && publicKey() !== undefined
}

export function getSupabaseClient(): SupabaseClient<Database> {
  if (client) {
    return client
  }

  const url = normalizeEnv(import.meta.env.VITE_SUPABASE_URL)
  const key = publicKey()

  if (!url || !key) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
    )
  }

  client = createClient<Database>(url, key, {
    auth: {
      // The default magic-link email uses the implicit redirect.
      flowType: 'implicit',
      detectSessionInUrl: true,
      persistSession: true,
    },
  })
  return client
}
