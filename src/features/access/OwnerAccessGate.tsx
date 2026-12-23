import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { LoadingState } from '@/components/feedback/LoadingState.tsx'
import { liveOwnerAuth, type OwnerAuthApi } from './ownerAuth.ts'
import { OwnerAccessContext, type OwnerAccessContextValue } from './ownerAccessContext.ts'
import { OwnerSignIn } from './OwnerSignIn.tsx'
import type { OwnerSession } from './ownerSession.ts'
import styles from './OwnerAccessGate.module.scss'

type OwnerAccessGateProps = {
  children: ReactNode
  auth?: OwnerAuthApi
}

export function OwnerAccessGate({ children, auth = liveOwnerAuth }: OwnerAccessGateProps) {
  const [session, setSession] = useState<OwnerSession | null | undefined>(undefined)

  useEffect(() => {
    return auth.watch((next) => {
      setSession(next)
    })
  }, [auth])

  const value = useMemo<OwnerAccessContextValue | null>(() => {
    if (!session) {
      return null
    }
    return {
      email: session.email,
      signOut: () => auth.signOut(),
    }
  }, [auth, session])

  if (session === undefined || !value) {
    if (session === undefined) {
      return (
        <div className={styles.locked}>
          <LoadingState />
        </div>
      )
    }
    return <OwnerSignIn auth={auth} />
  }

  return <OwnerAccessContext.Provider value={value}>{children}</OwnerAccessContext.Provider>
}
