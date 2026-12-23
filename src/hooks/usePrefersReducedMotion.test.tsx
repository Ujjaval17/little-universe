import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { usePrefersReducedMotion } from './usePrefersReducedMotion.ts'

function MotionProbe() {
  const prefersReducedMotion = usePrefersReducedMotion()
  return <span>{prefersReducedMotion ? 'reduced' : 'full'}</span>
}

describe('usePrefersReducedMotion', () => {
  it('reads the reduced-motion media query', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    )

    render(<MotionProbe />)

    expect(screen.getByText('reduced')).toBeInTheDocument()
    vi.unstubAllGlobals()
  })
})
