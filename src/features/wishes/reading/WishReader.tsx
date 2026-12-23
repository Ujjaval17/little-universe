import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/common/Button.tsx'
import { Text } from '@/components/common/Text.tsx'
import type { OwnerWish } from '@/features/wishes/loadOwnerWishes.ts'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion.ts'
import { LetterExperience, LetterScene } from './LetterStage.tsx'
import { formatLetterPosition, letterTiming } from './letterSequence.ts'
import styles from './WishReader.module.scss'

type WishReaderProps = {
  wishes: readonly OwnerWish[]
  reducedMotion?: boolean
}

export function WishReader({ wishes, reducedMotion }: WishReaderProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const reduced = reducedMotion ?? prefersReducedMotion
  const [index, setIndex] = useState(0)
  const [ready, setReady] = useState(false)
  const regionRef = useRef<HTMLDivElement>(null)
  const lock = useRef(false)
  const opened = useRef(false)

  const count = wishes.length
  const safeIndex = count === 0 ? 0 : Math.min(index, count - 1)
  const wish = wishes[safeIndex]

  useEffect(() => {
    if (ready) {
      lock.current = false
    }
  }, [ready])

  useEffect(() => {
    if (!wish) {
      return
    }
    if (!opened.current) {
      opened.current = true
      return
    }
    regionRef.current?.focus()
  }, [wish])

  const markReady = useCallback(() => {
    setReady(true)
  }, [])

  const step = useCallback(
    (delta: number) => {
      if (lock.current || !ready || count < 2) {
        return false
      }
      const next = Math.min(count - 1, Math.max(0, safeIndex + delta))
      if (next === safeIndex) {
        return false
      }
      lock.current = true
      setReady(false)
      setIndex(next)
      return true
    },
    [count, ready, safeIndex],
  )

  useEffect(() => {
    if (!ready || safeIndex >= count - 1) {
      return
    }
    const timer = window.setTimeout(() => {
      step(1)
    }, letterTiming.autoAdvanceMs)
    return () => {
      window.clearTimeout(timer)
    }
  }, [count, ready, safeIndex, step])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) {
        return
      }
      const target = event.target
      if (
        target instanceof HTMLElement &&
        target.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return
      }
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
        return
      }
      const moved = step(event.key === 'ArrowRight' ? 1 : -1)
      if (moved) {
        event.preventDefault()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [step])

  if (!wish) {
    return null
  }

  return (
    <div ref={regionRef} className={styles.reader} tabIndex={-1} aria-label={`Letter from ${wish.senderName}`}>
      <LetterExperience key={wish.id} wish={wish} reducedMotion={reduced} onReady={markReady} />
      <nav className={styles.nav} aria-label="Wish letters">
        {count > 1 ? (
          <Button
            variant="quiet"
            className={styles.navButton}
            aria-label="Previous wish"
            disabled={!ready || safeIndex === 0}
            onClick={() => {
              step(-1)
            }}
          >
            Previous
          </Button>
        ) : null}
        <p className={styles.position} aria-live="polite">
          {formatLetterPosition(safeIndex, count)}
        </p>
        {count > 1 ? (
          <Button
            variant="quiet"
            className={styles.navButton}
            aria-label="Next wish"
            disabled={!ready || safeIndex >= count - 1}
            onClick={() => {
              step(1)
            }}
          >
            Next
          </Button>
        ) : null}
      </nav>
    </div>
  )
}

export function EmptyLetter() {
  return (
    <div className={styles.reader}>
      <LetterScene phase="resting" />
      <Text tone="muted" className={styles.emptyText}>
        No wishes yet.
      </Text>
    </div>
  )
}
