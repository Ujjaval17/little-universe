import { Outlet } from 'react-router-dom'
import { MusicPlayer } from '@/features/music/components/MusicPlayer.tsx'
import { MusicProvider } from '@/features/music/MusicProvider.tsx'
import { MusicRouteSync } from '@/features/music/MusicRouteSync.tsx'

export function RootLayout() {
  return (
    <MusicProvider>
      <MusicRouteSync />
      <Outlet />
      <MusicPlayer />
    </MusicProvider>
  )
}
