import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useMusic } from './useMusic.ts'

export function MusicRouteSync() {
  const { pathname } = useLocation()
  const { syncRoute } = useMusic()

  useEffect(() => {
    syncRoute(pathname)
  }, [pathname, syncRoute])

  return null
}
