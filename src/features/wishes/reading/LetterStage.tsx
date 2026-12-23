import { Fragment, useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { Button } from '@/components/common/Button.tsx'
import type { OwnerWish } from '@/features/wishes/loadOwnerWishes.ts'
import { LetterConfetti } from './LetterConfetti.tsx'
import { letterMetricsFor, type LetterMetrics, type LetterPhase } from './letterSequence.ts'
import { useLetterReading } from './useLetterReading.ts'
import styles from './LetterStage.module.scss'

type LetterSceneProps = {
  phase: LetterPhase | 'resting'
  children?: ReactNode
  confetti?: boolean
  onConfettiDone?: () => void
}

export function LetterScene({ phase, children, confetti = false, onConfettiDone }: LetterSceneProps) {
  return (
    <div className={styles.stage} data-phase={phase} data-testid="letter-stage">
      <div className={styles.assembly}>
        <div className={styles.paper} aria-hidden="true">
          <div className={styles.back} />
          <div className={styles.lining} />
          <div className={styles.flap}>
            <span className={`${styles.flapFace} ${styles.flapOutside}`} />
          </div>
          <div className={styles.pocket} data-testid="letter-envelope">
            <span className={styles.pocketFace} />
            <span className={styles.pocketLip} />
          </div>
          <div className={styles.groundShadow} />
        </div>
        <div className={styles.letterRise}>{children}</div>
      </div>
      {confetti && onConfettiDone ? <LetterConfetti onDone={onConfettiDone} /> : null}
    </div>
  )
}

type LetterExperienceProps = {
  wish: OwnerWish
  reducedMotion: boolean
  onReady: () => void
}

export function LetterExperience({ wish, reducedMotion, onReady }: LetterExperienceProps) {
  const reading = useLetterReading(wish.message, reducedMotion)
  const bodyRef = useRef<HTMLDivElement>(null)
  const headingId = `wish-sender-${wish.id}`
  const metrics = useMemo<LetterMetrics>(() => letterMetricsFor(reading.graphemes.length), [reading.graphemes.length])
  const revealed =
    reading.phase === 'settling' || reading.phase === 'writing' || reading.phase === 'complete'
const scaleStyle = revealed
    ? ({
        '--letter-scale': String(metrics.scale),
        '--letter-body-max-svh': `${metrics.bodyMaxSvh}`,
        '--letter-max-height': '26rem',
      } as CSSProperties)
    : undefined

  useEffect(() => {
    void import('@fontsource/caveat/400.css')
  }, [])

  useEffect(() => {
    if (reading.phase === 'complete') {
      onReady()
    }
  }, [onReady, reading.phase])

  useEffect(() => {
    const body = bodyRef.current
    if (!body || reading.phase !== 'writing') {
      return
    }
    body.scrollTop = body.scrollHeight
  }, [reading.phase, reading.shown])

  return (
    <div className={styles.experience}>
      <div className={styles.skip}>
        {reading.phase === 'complete' ? null : (
          <Button variant="quiet" className={styles.skipButton} onClick={reading.skip}>
            Show the whole letter
          </Button>
        )}
      </div>
      <LetterScene
        phase={reading.phase}
        confetti={reading.celebrate}
        onConfettiDone={reading.dismissCelebration}
      >
        <article
          className={styles.letter}
          data-revealed={revealed ? 'true' : 'false'}
          style={scaleStyle}
          aria-labelledby={headingId}
          aria-busy={reading.phase !== 'complete'}
        >
            <div className={styles.body} ref={bodyRef}>
              <p className={styles.message} data-testid="wish-message">
                {reading.graphemes.map((grapheme, index) => (
                  <Fragment key={`${index}:${grapheme}`}>
                    <span className={index < reading.shown ? styles.ink : styles.unwritten}>{grapheme}</span>
                    {reading.phase === 'writing' && index === reading.shown - 1 ? (
                      <span className={styles.pen} aria-hidden="true" />
                    ) : null}
                  </Fragment>
                ))}
                {reading.phase === 'writing' && reading.shown === 0 ? (
                  <span className={styles.pen} aria-hidden="true" />
                ) : null}
              </p>
            </div>
            <footer className={styles.meta}>
              <h2 id={headingId} className={styles.signature}>
                <span aria-hidden="true">- </span>
                {wish.senderName}
              </h2>
            </footer>
        </article>
      </LetterScene>
    </div>
  )
}
