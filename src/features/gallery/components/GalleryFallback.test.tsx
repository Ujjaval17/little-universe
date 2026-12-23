import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CAROUSEL_AUTOPLAY_SECONDS } from '../utils/galleryMotion.ts'
import { isWebGLAvailable } from '../hooks/useWebGLAvailable.ts'
import { samplePhotos } from '../samplePhotos.ts'
import { GalleryFallback } from './GalleryFallback.tsx'

describe('gallery fallback', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('treats a canvas without a WebGL context as unavailable', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    expect(isWebGLAvailable()).toBe(false)
  })

  it('browses the sample photographs and opens one', () => {
    render(<GalleryFallback />)

    expect(screen.getAllByRole('img')).toHaveLength(samplePhotos.length)
    expect(screen.getByText(`1 of ${samplePhotos.length}`)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText(`2 of ${samplePhotos.length}`)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: samplePhotos[1]?.alt ?? '' }))
    expect(screen.getByRole('dialog', { name: samplePhotos[1]?.alt ?? '' })).toBeInTheDocument()
  })

  it('advances the fallback carousel on its own until a photo is open', () => {
    vi.useFakeTimers()
    render(<GalleryFallback />)

    expect(screen.getByText(`1 of ${samplePhotos.length}`)).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(CAROUSEL_AUTOPLAY_SECONDS * 1000)
    })
    expect(screen.getByText(`2 of ${samplePhotos.length}`)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: samplePhotos[1]?.alt ?? '' }))
    act(() => {
      vi.advanceTimersByTime(CAROUSEL_AUTOPLAY_SECONDS * 1000)
    })
    expect(screen.getByText(`2 of ${samplePhotos.length}`)).toBeInTheDocument()
    vi.useRealTimers()
  })
})
