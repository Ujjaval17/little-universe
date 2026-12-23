import { useCallback, useSyncExternalStore } from 'react'

function readMediaQuery(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }

  return window.matchMedia(query).matches
}

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window.matchMedia !== 'function') {
        return () => undefined
      }

      const media = window.matchMedia(query)
      media.addEventListener('change', onStoreChange)

      return () => {
        media.removeEventListener('change', onStoreChange)
      }
    },
    [query],
  )

  return useSyncExternalStore(subscribe, () => readMediaQuery(query), () => false)
}
