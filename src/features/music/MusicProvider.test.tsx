import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { appRoutes } from '@/app/route-table.tsx'
import { introCopy } from '@/features/intro/introState.ts'
import { routes } from '@/types/routes.ts'
import { musicCopy, musicSettings } from './musicConfig.ts'

const auth = vi.hoisted(() => {
  const listeners = new Set<(session: { email: string } | null) => void>()
  return {
    session: { email: 'owner@example.com' } as { email: string } | null,
    listeners,
    reset() {
      this.session = { email: 'owner@example.com' }
      this.listeners.clear()
    },
  }
})

vi.mock('@/features/access/ownerAuth.ts', () => ({
  liveOwnerAuth: {
    watch(listener: (session: { email: string } | null) => void) {
      auth.listeners.add(listener)
      listener(auth.session)
      return () => {
        auth.listeners.delete(listener)
      }
    },
    async signInWithPassword() {
      return { status: 'signed_in' as const }
    },
    async signOut() {
      auth.session = null
      for (const listener of auth.listeners) {
        listener(null)
      }
    },
  },
}))

const createdAudio: HTMLAudioElement[] = []
const OriginalAudio = window.Audio

const originalPlay = window.HTMLMediaElement.prototype.play

afterEach(() => {
  sessionStorage.clear()
  localStorage.clear()
  auth.reset()
  createdAudio.length = 0
  window.Audio = OriginalAudio
  window.HTMLMediaElement.prototype.play = originalPlay
})

function captureAudioElements() {
  createdAudio.length = 0
  window.Audio = class CapturingAudio extends OriginalAudio {
    constructor(src?: string) {
      super(src)
      createdAudio.push(this)
    }
  } as typeof Audio
}

function renderAt(path: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('global music playback', () => {
  it('shows no player and starts no music when the site first loads on a silent route', () => {
    const play = vi.spyOn(window.HTMLMediaElement.prototype, 'play')
    renderAt(routes.entry)

    expect(screen.queryByRole('button', { name: musicCopy.play })).not.toBeInTheDocument()
    expect(play).not.toHaveBeenCalled()
  })

  it('shows no player on the wish page', () => {
    renderAt(routes.wish)
    expect(screen.queryByRole('button', { name: musicCopy.play })).not.toBeInTheDocument()
  })

  it('starts the constellation track after the introduction is opened', async () => {
    const play = vi.spyOn(window.HTMLMediaElement.prototype, 'play')
    renderAt(routes.ownerHome)

    fireEvent.click(screen.getByRole('button', { name: introCopy.open }))

    expect(await screen.findByRole('button', { name: musicCopy.pause })).toBeInTheDocument()
    expect(play).toHaveBeenCalled()
    expect(screen.queryByText('Constellation')).not.toBeInTheDocument()
  })

  it('auto-plays wishes.mp3 when opening the wishes page', async () => {
    captureAudioElements()
    sessionStorage.setItem('little-universe-intro-seen', 'seen')
    renderAt(routes.wishes)

    expect(await screen.findByRole('button', { name: musicCopy.pause })).toBeInTheDocument()
    await waitFor(() => {
      expect(createdAudio.some((audio) => audio.src.includes('/audio/wishes.mp3') && !audio.paused)).toBe(true)
    })
  })

  it('starts wishes.mp3 on the next tap if the browser blocked autoplay', async () => {
    captureAudioElements()
    sessionStorage.setItem('little-universe-intro-seen', 'seen')
    let blocked = true
    window.HTMLMediaElement.prototype.play = function play() {
      if (blocked) {
        return Promise.reject(new DOMException('Autoplay blocked', 'NotAllowedError'))
      }
      Object.defineProperty(this, 'paused', { configurable: true, get: () => false })
      return Promise.resolve()
    }

    renderAt(routes.wishes)
    expect(screen.getByRole('button', { name: musicCopy.play })).toBeInTheDocument()

    blocked = false
    fireEvent.pointerDown(document.body)

    expect(await screen.findByRole('button', { name: musicCopy.pause })).toBeInTheDocument()
    await waitFor(() => {
      expect(createdAudio.some((audio) => audio.src.includes('/audio/wishes.mp3') && !audio.paused)).toBe(true)
    })
  })

  it('changes the track when the route uses a different song', async () => {
    captureAudioElements()
    sessionStorage.setItem('little-universe-intro-seen', 'seen')
    const router = renderAt(routes.ownerHome)

    fireEvent.click(screen.getByRole('button', { name: musicCopy.play }))
    expect(await screen.findByRole('button', { name: musicCopy.pause })).toBeInTheDocument()

    await router.navigate(routes.wishes)
    await waitFor(() => {
      expect(createdAudio.some((audio) => audio.src.includes('/audio/wishes.mp3'))).toBe(true)
    })
    expect(screen.getByRole('button', { name: musicCopy.pause })).toBeInTheDocument()
  })

  it('continues gallery music when arriving from a page that was already playing', async () => {
    captureAudioElements()
    sessionStorage.setItem('little-universe-intro-seen', 'seen')
    const router = renderAt(routes.ownerHome)

    fireEvent.click(screen.getByRole('button', { name: musicCopy.play }))
    expect(await screen.findByRole('button', { name: musicCopy.pause })).toBeInTheDocument()

    await router.navigate('/gallery-lab')
    expect(await screen.findByRole('button', { name: musicCopy.next })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: musicCopy.pause })).toBeInTheDocument()
    expect(screen.queryByText(/Gallery [123]/)).not.toBeInTheDocument()
    await waitFor(() => {
      expect(createdAudio.some((audio) => audio.src.includes('/audio/gallery') && !audio.paused)).toBe(true)
    })
  })

  it('does not download gallery audio when the gallery page first opens', async () => {
    captureAudioElements()
    renderAt('/gallery-lab')

    expect(await screen.findByRole('button', { name: musicCopy.next })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: musicCopy.play })).toBeInTheDocument()
    expect(createdAudio.filter((audio) => audio.src.includes('/audio/gallery'))).toHaveLength(0)
  })

  it('does not start gallery music after a fresh gallery load', async () => {
    const play = vi.spyOn(window.HTMLMediaElement.prototype, 'play')
    renderAt('/gallery-lab')

    expect(await screen.findByRole('button', { name: musicCopy.next })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: musicCopy.play })).toBeInTheDocument()
    expect(play).not.toHaveBeenCalled()
  })

  it('resumes gallery music after a refresh if it was already playing', async () => {
    captureAudioElements()
    sessionStorage.setItem(musicSettings.playingStorageKey, 'playing')
    renderAt('/gallery-lab')

    expect(await screen.findByRole('button', { name: musicCopy.next })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: musicCopy.pause })).toBeInTheDocument()
    await waitFor(() => {
      expect(createdAudio.some((audio) => audio.src.includes('/audio/gallery') && !audio.paused)).toBe(true)
    })
  })

  it('starts gallery music on the next tap if the browser blocked autoplay', async () => {
    captureAudioElements()
    sessionStorage.setItem(musicSettings.playingStorageKey, 'playing')
    let blocked = true
    window.HTMLMediaElement.prototype.play = function play() {
      if (blocked) {
        return Promise.reject(new DOMException('Autoplay blocked', 'NotAllowedError'))
      }
      Object.defineProperty(this, 'paused', { configurable: true, get: () => false })
      return Promise.resolve()
    }

    renderAt('/gallery-lab')

    expect(await screen.findByRole('button', { name: musicCopy.next })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: musicCopy.play })).toBeInTheDocument()

    blocked = false
    fireEvent.pointerDown(screen.getByRole('heading', { name: 'A Little Universe' }))

    expect(await screen.findByRole('button', { name: musicCopy.pause })).toBeInTheDocument()
    await waitFor(() => {
      expect(createdAudio.some((audio) => audio.src.includes('/audio/gallery') && !audio.paused)).toBe(true)
    })
  })

  it('plays gallery songs in order and continues after one finishes until paused', async () => {
    captureAudioElements()
    sessionStorage.setItem('little-universe-intro-seen', 'seen')
    renderAt('/gallery-lab')

    expect(await screen.findByRole('button', { name: musicCopy.play })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: musicCopy.next })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: musicCopy.play }))
    expect(await screen.findByRole('button', { name: musicCopy.pause })).toBeInTheDocument()

    const galleryAudio = createdAudio.find((audio) => audio.src.includes('/audio/gallery') && !audio.paused)
    expect(galleryAudio).toBeDefined()
    const firstSrc = galleryAudio?.src
    galleryAudio?.dispatchEvent(new Event('ended'))

    await waitFor(() => {
      const playing = createdAudio.find((audio) => audio.src.includes('/audio/gallery') && !audio.paused)
      expect(playing?.src).not.toBe(firstSrc)
    })
    expect(screen.getByRole('button', { name: musicCopy.pause })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: musicCopy.pause }))
    const pausedSrc = createdAudio.find((audio) => audio.src.includes('/audio/gallery'))?.src
    createdAudio.find((audio) => audio.src.includes('/audio/gallery'))?.dispatchEvent(new Event('ended'))
    expect(createdAudio.find((audio) => audio.src.includes('/audio/gallery'))?.src).toBe(pausedSrc)
  })
})
