import { describe, expect, it } from 'vitest'
import {
  formatLetterPosition,
  letterMetricsFor,
  letterPhases,
  nextLetterPhase,
  pauseAfter,
  shouldCelebrate,
  splitGraphemes,
  letterTiming,
} from './letterSequence.ts'

describe('letter sequence', () => {
  it('preserves the original text, including emoji and line breaks', () => {
    const message = 'Hello 💌\nCafé — “you”'
    const parts = splitGraphemes(message)

    expect(parts.join('')).toBe(message)
    expect(parts).toContain('\n')
    expect(parts).toContain('💌')
    for (const part of parts) {
      expect(part).not.toMatch(/[\uD800-\uDBFF]$/)
    }
  })

  it('keeps a joined emoji sequence together when segmentation is available', () => {
    const family = '👨‍👩‍👧‍👦'
    const parts = splitGraphemes(family)

    expect(parts.join('')).toBe(family)
    if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
      expect(parts).toEqual([family])
    }
  })

  it('grows the letter and body for longer messages and caps them', () => {
    const short = letterMetricsFor(10)
    const medium = letterMetricsFor(600)
    const long = letterMetricsFor(3000)

    expect(short.scale).toBe(1)
    expect(medium.scale).toBe(1)
    expect(long.scale).toBe(1)
    expect(medium.bodyMaxSvh).toBeGreaterThan(short.bodyMaxSvh)
    expect(medium.bodyMaxSvh).toBe(60)
    expect(long.bodyMaxSvh).toBe(60)
    expect(medium.stageHeight).not.toBe(short.stageHeight)
    expect(long.stageHeight).toBe(medium.stageHeight)
    expect(long.long).toBe(true)
    expect(short.long).toBe(false)
    expect(short.bodyMaxSvh).toBeGreaterThanOrEqual(48)
  })

  it('pauses briefly after punctuation and line breaks', () => {
    expect(pauseAfter('.')).toBe(letterTiming.punctuationPauseMs)
    expect(pauseAfter('!')).toBe(letterTiming.punctuationPauseMs)
    expect(pauseAfter(',')).toBe(letterTiming.commaPauseMs)
    expect(pauseAfter('\n')).toBe(letterTiming.linePauseMs)
    expect(pauseAfter('a')).toBe(0)
  })

  it('walks the envelope phases and stops before the handwriting finishes itself', () => {
    expect(nextLetterPhase('closed')).toBe('opening')
    expect(nextLetterPhase('settling')).toBe('writing')
    expect(nextLetterPhase('writing')).toBeNull()
    expect(nextLetterPhase('complete')).toBeNull()
    expect(letterPhases).toContain('emerging')
  })

  it('numbers the current letter', () => {
    expect(formatLetterPosition(0, 24)).toBe('01 of 24')
  })

  it('celebrates once, only after the letter is complete', () => {
    expect(shouldCelebrate('writing', false, false)).toBe(false)
    expect(shouldCelebrate('complete', false, false)).toBe(true)
    expect(shouldCelebrate('complete', true, false)).toBe(false)
    expect(shouldCelebrate('complete', false, true)).toBe(false)
  })
})
