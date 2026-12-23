import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { letterTiming, splitGraphemes } from './letterSequence.ts'
import { useLetterReading } from './useLetterReading.ts'

describe('useLetterReading', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('reveals the wish one grapheme at a time and celebrates only at the end', async () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useLetterReading('A.B', false))

    expect(result.current.phase).toBe('closed')
    expect(result.current.celebrate).toBe(false)

    await act(async () => {
      vi.advanceTimersByTime(letterTiming.closedMs)
    })
    expect(result.current.phase).toBe('opening')

    await act(async () => {
      vi.advanceTimersByTime(letterTiming.openingMs)
    })
    expect(result.current.phase).toBe('emerging')

    await act(async () => {
      vi.advanceTimersByTime(letterTiming.emergingMs)
    })
    expect(result.current.phase).toBe('settling')
    expect(result.current.celebrate).toBe(false)

    await act(async () => {
      vi.advanceTimersByTime(letterTiming.settlingMs)
    })
    expect(result.current.phase).toBe('writing')

    await act(async () => {
      vi.advanceTimersByTime(letterTiming.characterMs)
    })
    expect(result.current.shown).toBe(1)

    await act(async () => {
      vi.advanceTimersByTime(letterTiming.characterMs)
    })
    expect(result.current.shown).toBe(2)
    expect(result.current.phase).toBe('writing')

    await act(async () => {
      vi.advanceTimersByTime(letterTiming.characterMs + letterTiming.punctuationPauseMs - 1)
    })
    expect(result.current.shown).toBe(2)

    await act(async () => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current.shown).toBe(3)
    expect(result.current.phase).toBe('complete')
    expect(result.current.celebrate).toBe(true)
  })

  it('skips to the full wish and can dismiss the celebration', () => {
    const message = 'Hello 💌'
    const { result } = renderHook(() => useLetterReading(message, false))

    act(() => {
      result.current.skip()
    })

    expect(result.current.phase).toBe('complete')
    expect(result.current.shown).toBe(splitGraphemes(message).length)
    expect(result.current.celebrate).toBe(true)

    act(() => {
      result.current.dismissCelebration()
    })
    expect(result.current.celebrate).toBe(false)
  })

  it('shows the finished letter immediately when motion is reduced', () => {
    const { result } = renderHook(() => useLetterReading('Hi!', true))

    expect(result.current.phase).toBe('complete')
    expect(result.current.shown).toBe(3)
    expect(result.current.celebrate).toBe(false)
  })
})
