import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  letterTiming,
  nextLetterPhase,
  pauseAfter,
  phaseHoldMs,
  shouldCelebrate,
  splitGraphemes,
  type LetterPhase,
} from './letterSequence.ts'

export type LetterReading = {
  phase: LetterPhase
  graphemes: readonly string[]
  shown: number
  celebrate: boolean
  skip: () => void
  dismissCelebration: () => void
}

export function useLetterReading(message: string, reducedMotion: boolean): LetterReading {
  const graphemes = useMemo(() => splitGraphemes(message), [message])
  const [phase, setPhase] = useState<LetterPhase>(reducedMotion ? 'complete' : 'closed')
  const [shown, setShown] = useState(() => (reducedMotion ? splitGraphemes(message).length : 0))
  const [celebrationDismissed, setCelebrationDismissed] = useState(false)

  if (reducedMotion) {
    if (phase !== 'complete') {
      setPhase('complete')
    }
    if (shown !== graphemes.length) {
      setShown(graphemes.length)
    }
  } else if (phase === 'writing' && graphemes.length === 0) {
    setPhase('complete')
  }

  useEffect(() => {
    if (reducedMotion) {
      return
    }
    const wait = phaseHoldMs(phase)
    if (wait === null) {
      return
    }
    const timer = window.setTimeout(() => {
      setPhase((current) => nextLetterPhase(current) ?? current)
    }, wait)
    return () => {
      window.clearTimeout(timer)
    }
  }, [phase, reducedMotion])

  useEffect(() => {
    if (reducedMotion || phase !== 'writing' || graphemes.length === 0) {
      return
    }

    let index = 0
    let timer = 0
    const writeNext = () => {
      index += 1
      setShown(index)
      if (index >= graphemes.length) {
        setPhase('complete')
        return
      }
      const written = graphemes[index - 1] ?? ''
      timer = window.setTimeout(writeNext, letterTiming.characterMs + pauseAfter(written))
    }

    timer = window.setTimeout(writeNext, letterTiming.characterMs)
    return () => {
      window.clearTimeout(timer)
    }
  }, [graphemes, phase, reducedMotion])

  const skip = useCallback(() => {
    setShown(graphemes.length)
    setPhase('complete')
  }, [graphemes.length])

  const dismissCelebration = useCallback(() => {
    setCelebrationDismissed(true)
  }, [])

  return {
    phase,
    graphemes,
    shown,
    celebrate: shouldCelebrate(phase, reducedMotion, celebrationDismissed),
    skip,
    dismissCelebration,
  }
}
