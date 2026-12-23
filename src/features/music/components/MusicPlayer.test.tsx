import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { musicCopy } from '../musicConfig.ts'
import { MusicProvider } from '../MusicProvider.tsx'
import { MusicRouteSync } from '../MusicRouteSync.tsx'
import { MusicPlayer } from './MusicPlayer.tsx'

afterEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

function renderPlayer(path = '/missing') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <MusicProvider>
        <MusicRouteSync />
        <MusicPlayer />
      </MusicProvider>
    </MemoryRouter>,
  )
}

describe('music player', () => {
  it('stays paused until the visitor presses play', async () => {
    renderPlayer()

    expect(screen.getByRole('complementary', { name: musicCopy.region })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: musicCopy.play })).toBeEnabled()

    fireEvent.click(screen.getByRole('button', { name: musicCopy.play }))
    expect(await screen.findByRole('button', { name: musicCopy.pause })).toBeInTheDocument()
  })

  it('toggles mute and remembers the preference', () => {
    renderPlayer()

    fireEvent.click(screen.getByRole('button', { name: musicCopy.mute }))
    expect(screen.getByRole('button', { name: musicCopy.unmute })).toBeInTheDocument()
    expect(localStorage.getItem('little-universe-music-muted')).toBe('muted')
  })

  it('keeps song names hidden and offers next only on the gallery player', async () => {
    const { unmount } = renderPlayer('/missing')
    expect(screen.queryByText('Constellation')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: musicCopy.next })).not.toBeInTheDocument()
    unmount()

    renderPlayer('/gallery-lab')
    expect(await screen.findByRole('button', { name: musicCopy.next })).toBeInTheDocument()
    expect(screen.queryByText(/Gallery [123]/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: musicCopy.play })).toBeInTheDocument()
  })
})
