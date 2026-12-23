import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { accessCopy } from '@/features/access/ownerAccess.ts'
import { appRoutes } from './route-table.tsx'
import { pageTitles, routes } from '../types/routes.ts'

function renderAt(path: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

describe('app routes', () => {
  it('renders the public entry with Leave a wish and Login', () => {
    renderAt(routes.entry)
    expect(screen.getByRole('heading', { name: pageTitles.entry })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Leave a wish' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Private space' })).not.toBeInTheDocument()
    expect(document.title).toBe('A Little Universe')
  })

  it('renders the guest wish route publicly', () => {
    renderAt(routes.wish)
    expect(screen.getByRole('heading', { name: pageTitles.wish })).toBeInTheDocument()
  })

  it.each([routes.ownerHome, routes.gallery, routes.story, routes.wishes, '/gallery-lab'])(
    'requires login for %s',
    (path) => {
      renderAt(path)
      expect(screen.getByRole('heading', { name: accessCopy.title })).toBeInTheDocument()
      expect(screen.getByLabelText(accessCopy.emailLabel)).toBeInTheDocument()
      expect(screen.getByLabelText(accessCopy.passwordLabel)).toBeInTheDocument()
    },
  )

  it('renders a not-found page for an unknown path', () => {
    renderAt('/missing')
    expect(screen.getByRole('heading', { name: pageTitles.notFound })).toBeInTheDocument()
  })
})
