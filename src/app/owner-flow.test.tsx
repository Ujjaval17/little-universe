import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { accessCopy } from '@/features/access/ownerAccess.ts'
import { hasSeenIntro, introCopy, markIntroSeen } from '@/features/intro/introState.ts'
import { pageTitles, routes } from '@/types/routes.ts'
import { appRoutes } from './route-table.tsx'

const auth = vi.hoisted(() => {
  const listeners = new Set<(session: { email: string } | null) => void>()
  return {
    session: null as { email: string } | null,
    listeners,
    signIn() {
      this.session = { email: 'owner@example.com' }
    },
    reset() {
      this.session = null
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

afterEach(() => {
  sessionStorage.clear()
  auth.reset()
})

function renderAt(path: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

describe('owner shell', () => {
  it('opens the introduction before the home shell', () => {
    auth.signIn()
    renderAt(routes.ownerHome)
    expect(screen.getByRole('heading', { name: introCopy.line })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: introCopy.open })).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Skip' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: introCopy.open }))
    expect(hasSeenIntro()).toBe(true)
    expect(screen.getByRole('heading', { name: pageTitles.ownerHome })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Owner' })).toBeInTheDocument()
  })

  it('keeps navigation available across owner routes after the introduction', async () => {
    auth.signIn()
    markIntroSeen()
    renderAt(routes.gallery)

    expect(screen.getByRole('heading', { name: pageTitles.gallery })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Open the gallery study' })).not.toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Next' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Star map' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Star map' }))
    fireEvent.click(screen.getByRole('link', { name: 'Wishes' }))
    expect(screen.getByRole('heading', { name: pageTitles.wishes })).toBeInTheDocument()
    expect(await screen.findByText('Wishes cannot be shown until this space is connected.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Star map' }))
    fireEvent.click(screen.getByRole('link', { name: 'Story' }))
    expect(screen.getByRole('heading', { name: pageTitles.story })).toBeInTheDocument()
  })

  it('can sign out without a replay introduction button', () => {
    auth.signIn()
    markIntroSeen()
    renderAt(routes.ownerHome)

    expect(screen.queryByRole('button', { name: introCopy.replay })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: accessCopy.end }))
    expect(screen.getByRole('dialog', { name: accessCopy.endTitle })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: pageTitles.ownerHome })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: accessCopy.end }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: accessCopy.end }))
    expect(screen.getByRole('heading', { name: accessCopy.title })).toBeInTheDocument()
  })
})
