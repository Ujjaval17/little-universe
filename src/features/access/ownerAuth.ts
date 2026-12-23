import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client.ts'
import {
  interpretPasswordSignInFailure,
  isOwnerEmail,
  normalizeOwnerEmail,
  type OwnerSession,
  type PasswordSignInResult,
} from './ownerSession.ts'

export type OwnerAuthApi = {
  watch: (listener: (session: OwnerSession | null) => void) => () => void
  signInWithPassword: (email: string, password: string) => Promise<PasswordSignInResult>
  signOut: () => Promise<void>
}

type AuthUserSession = {
  user: {
    email?: string | null
  }
} | null

function toOwnerSession(session: AuthUserSession): OwnerSession | null {
  const email = session?.user.email?.trim()
  if (!email) {
    return null
  }
  return { email }
}

export const liveOwnerAuth: OwnerAuthApi = {
  watch(listener) {
    if (!isSupabaseConfigured()) {
      listener(null)
      return () => {}
    }

    const { data } = getSupabaseClient().auth.onAuthStateChange((_event, session) => {
      listener(toOwnerSession(session))
    })

    return () => {
      data.subscription.unsubscribe()
    }
  },

  async signInWithPassword(email, password) {
    const normalized = normalizeOwnerEmail(email)
    if (!isOwnerEmail(normalized)) {
      return { status: 'invalid_email' }
    }
    if (password.length === 0) {
      return { status: 'invalid_password' }
    }
    if (!isSupabaseConfigured()) {
      return { status: 'unavailable' }
    }

    const { error } = await getSupabaseClient().auth.signInWithPassword({
      email: normalized,
      password,
    })

    if (error) {
      return interpretPasswordSignInFailure(error)
    }
    return { status: 'signed_in' }
  },

  async signOut() {
    if (!isSupabaseConfigured()) {
      return
    }
    await getSupabaseClient().auth.signOut()
  },
}
