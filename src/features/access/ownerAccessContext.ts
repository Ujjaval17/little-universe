import { createContext, useContext } from 'react'

export type OwnerAccessContextValue = {
  email: string
  signOut: () => Promise<void>
}

export const OwnerAccessContext = createContext<OwnerAccessContextValue | null>(null)

export function useOwnerAccess(): OwnerAccessContextValue {
  const value = useContext(OwnerAccessContext)
  if (!value) {
    throw new Error('Owner access is only available inside the owner gate.')
  }
  return value
}
