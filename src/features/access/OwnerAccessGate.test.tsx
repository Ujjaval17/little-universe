import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { accessCopy } from './ownerAccess.ts'
import { OwnerAccessGate } from './OwnerAccessGate.tsx'
import type { OwnerAuthApi } from './ownerAuth.ts'
import type { OwnerSession, PasswordSignInResult } from './ownerSession.ts'

function renderGate(auth: OwnerAuthApi) {
  render(
    <MemoryRouter>
      <OwnerAccessGate auth={auth}>
        <p>Owner home</p>
      </OwnerAccessGate>
    </MemoryRouter>,
  )
}

function authWith(
  session: OwnerSession | null,
  signIn: (email: string, password: string) => Promise<PasswordSignInResult> = async () => ({
    status: 'signed_in',
  }),
): OwnerAuthApi {
  const listeners = new Set<(next: OwnerSession | null) => void>()
  let current = session
  return {
    watch(listener) {
      listeners.add(listener)
      listener(current)
      return () => {
        listeners.delete(listener)
      }
    },
    async signInWithPassword(email, password) {
      const result = await signIn(email, password)
      if (result.status === 'signed_in') {
        current = { email }
        for (const listener of listeners) {
          listener(current)
        }
      }
      return result
    },
    async signOut() {
      current = null
      for (const listener of listeners) {
        listener(null)
      }
    },
  }
}

describe('owner login gate', () => {
  it('asks for email and password when nobody is signed in', () => {
    renderGate(authWith(null))
    expect(screen.getByRole('heading', { name: accessCopy.title })).toBeInTheDocument()
    expect(screen.getByLabelText(accessCopy.emailLabel)).toBeInTheDocument()
    expect(screen.getByLabelText(accessCopy.passwordLabel)).toBeInTheDocument()
    expect(screen.queryByText('Owner home')).not.toBeInTheDocument()
  })

  it('shows inline errors for invalid credentials', async () => {
    const signInWithPassword = vi.fn(async () => ({ status: 'invalid_credentials' as const }))
    renderGate(authWith(null, signInWithPassword))

    fireEvent.change(screen.getByLabelText(accessCopy.emailLabel), { target: { value: 'owner@example.com' } })
    fireEvent.change(screen.getByLabelText(accessCopy.passwordLabel), { target: { value: 'wrong' } })
    fireEvent.click(screen.getByRole('button', { name: accessCopy.submit }))

    expect(await screen.findByText(accessCopy.invalidCredentials)).toBeInTheDocument()
    expect(screen.queryByText('Owner home')).not.toBeInTheDocument()
  })

  it('opens the space after a valid login', async () => {
    renderGate(authWith(null))
    fireEvent.change(screen.getByLabelText(accessCopy.emailLabel), { target: { value: 'owner@example.com' } })
    fireEvent.change(screen.getByLabelText(accessCopy.passwordLabel), { target: { value: 'secret123' } })
    fireEvent.click(screen.getByRole('button', { name: accessCopy.submit }))

    expect(await screen.findByText('Owner home')).toBeInTheDocument()
  })

  it('opens the space when already signed in', () => {
    renderGate(authWith({ email: 'owner@example.com' }))
    expect(screen.getByText('Owner home')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: accessCopy.title })).not.toBeInTheDocument()
  })
})
