import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { introCopy } from '../introState.ts'
import { OwnerIntro } from './OwnerIntro.tsx'

vi.mock('@/features/music/useMusic.ts', () => ({
  useMusic: () => ({
    unlockAndPlay: () => undefined,
  }),
}))

describe('owner introduction', () => {
  it('shows the Capricorn constellation and the Capricorn lines', () => {
    const { container } = render(<OwnerIntro onComplete={() => undefined} />)

    expect(screen.getByText(introCopy.kicker)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: introCopy.line })).toBeInTheDocument()
    expect(screen.getByText(introCopy.note)).toBeInTheDocument()
    expect(container.querySelector('[aria-hidden="true"] svg')).not.toBeNull()
    expect(container.querySelectorAll('line').length).toBeGreaterThanOrEqual(13)
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByRole('button', { name: introCopy.open })).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Skip' })).not.toBeInTheDocument()
  })

  it('keeps the introduction usable when the pointer moves across the sky', () => {
    render(<OwnerIntro onComplete={() => undefined} />)
    const intro = screen.getByRole('heading', { name: introCopy.line }).closest('section')
    expect(intro).not.toBeNull()
    if (!intro) {
      return
    }
    fireEvent.pointerMove(intro, { clientX: 120, clientY: 80 })
    expect(screen.getByRole('button', { name: introCopy.open })).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Skip' })).not.toBeInTheDocument()
  })
})
