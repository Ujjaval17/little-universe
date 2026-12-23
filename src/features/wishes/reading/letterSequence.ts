import type { WishStatus } from '@/types/wish.ts'

export const letterPhases = ['closed', 'opening', 'emerging', 'settling', 'writing', 'complete'] as const

export type LetterPhase = (typeof letterPhases)[number]

/**
 * Tune the reading pace here.
 * characterMs is the gap before each new grapheme.
 * Punctuation adds a short breath without changing the wish text.
 */
export const letterTiming = {
  closedMs: 380,
  openingMs: 1280,
  emergingMs: 1480,
  settlingMs: 1240,
  characterMs: 140,
  punctuationPauseMs: 180,
  commaPauseMs: 90,
  linePauseMs: 140,
  confettiMs: 2300,
  autoAdvanceMs: 4000,
} as const

const statusLabel: Record<WishStatus, string> = {
  pending: 'Waiting to be read',
  approved: 'Ready to share',
  rejected: 'Set aside',
}

export function labelForWishStatus(status: WishStatus): string {
  return statusLabel[status]
}

export function formatWishWhen(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function formatLetterPosition(index: number, count: number): string {
  return `${padCount(index + 1)} of ${padCount(count)}`
}

export function splitGraphemes(value: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    return Array.from(segmenter.segment(value), (part) => part.segment)
  }
  return Array.from(value)
}

export function pauseAfter(grapheme: string): number {
  if (grapheme === '\n') {
    return letterTiming.linePauseMs
  }
  if (grapheme === '.' || grapheme === '!' || grapheme === '?' || grapheme === '…') {
    return letterTiming.punctuationPauseMs
  }
  if (grapheme === ',' || grapheme === ';' || grapheme === ':') {
    return letterTiming.commaPauseMs
  }
  return 0
}

export function phaseHoldMs(phase: LetterPhase): number | null {
  switch (phase) {
    case 'closed':
      return letterTiming.closedMs
    case 'opening':
      return letterTiming.openingMs
    case 'emerging':
      return letterTiming.emergingMs
    case 'settling':
      return letterTiming.settlingMs
    default:
      return null
  }
}

export function nextLetterPhase(phase: LetterPhase): LetterPhase | null {
  if (phase === 'writing' || phase === 'complete') {
    return null
  }
  const index = letterPhases.indexOf(phase)
  return letterPhases[index + 1] ?? null
}

export function shouldCelebrate(
  phase: LetterPhase,
  reducedMotion: boolean,
  alreadyCelebrated: boolean,
): boolean {
  return phase === 'complete' && !reducedMotion && !alreadyCelebrated
}

function padCount(value: number): string {
  return String(value).padStart(2, '0')
}

export type LetterMetrics = {
  scale: number
  bodyMaxSvh: number
}

const SHORT_MAX = 600
const LONG_MAX = 2200

export function letterMetricsFor(graphemeCount: number): LetterMetrics {
  const count = Math.max(graphemeCount, 0)
  if (count === 0) {
    return { scale: 1, bodyMaxSvh: 48 }
  }
  const ratio = Math.min(count, LONG_MAX) / SHORT_MAX
  const scale = 1 + 0.6 * (1 - Math.exp(-ratio))
  const bodyMaxSvh = 48 + Math.min(24, 40 * (1 - Math.exp(-ratio)))
  return {
    scale: Math.min(1.6, scale),
    bodyMaxSvh: Math.min(72, bodyMaxSvh),
  }
}
