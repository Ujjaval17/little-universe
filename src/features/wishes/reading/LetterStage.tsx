import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { Button } from '@/components/common/Button.tsx'
import type { OwnerWish } from '@/features/wishes/loadOwnerWishes.ts'
import { LetterConfetti } from './LetterConfetti.tsx'
import {
  letterMetricsFor,
  type LetterMetrics,
  type LetterPhase,
} from './letterSequence.ts'
import { useLetterReading } from './useLetterReading.ts'
import styles from './LetterStage.module.scss'

type LetterSceneProps = {
  phase: LetterPhase | 'resting'
  children?: ReactNode
  confetti?: boolean
  onConfettiDone?: () => void
}

export function LetterScene({
  phase,
  children,
  confetti = false,
  onConfettiDone,
}: LetterSceneProps) {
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
  const fullscreenBodyRef = useRef<HTMLDivElement>(null)
  const headingId = `wish-sender-${wish.id}`
  const metrics = useMemo<LetterMetrics>(() => letterMetricsFor(reading.graphemes.length), [reading.graphemes.length])
  const revealed =
    reading.phase === 'settling' || reading.phase === 'writing' || reading.phase === 'complete'
  const scaleStyle = revealed
    ? ({
        '--letter-scale': String(metrics.scale),
        '--letter-width': '36rem',
        '--letter-body-max-svh': `${metrics.bodyMaxSvh}`,
        '--letter-max-height': '26rem',
        '--letter-fullscreen-scale': String(Math.min(1.4, Math.max(1, metrics.scale * 1.35))),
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

  const scrollToBottom = useCallback((element: HTMLElement | null) => {
    if (!element) return
    const nearBottom = element.scrollHeight - element.scrollTop - element.clientHeight < 60
    if (nearBottom) element.scrollTop = element.scrollHeight
  }, [])

  useEffect(() => {
    scrollToBottom(bodyRef.current)
  }, [reading.shown, scrollToBottom])

  useEffect(() => {
    scrollToBottom(fullscreenBodyRef.current)
  }, [reading.shown, scrollToBottom])

  const [fullscreen, setFullscreen] = useState(false)

  const openFullscreen = useCallback(() => setFullscreen(true), [])
  const closeFullscreen = useCallback(() => setFullscreen(false), [])

  useEffect(() => {
    if (!fullscreen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeFullscreen()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [fullscreen, closeFullscreen])

  useEffect(() => {
    if (!fullscreen) return
    const body = fullscreenBodyRef.current
    if (body) body.scrollTop = body.scrollHeight
  }, [fullscreen])

  return (
    <div className={styles.experience}>
      <div className={styles.skip}>
        {reading.phase === 'complete' ? null : (
          <div className={styles.skipRow}>
            <Button variant="quiet" className={styles.skipButton} onClick={reading.skip}>
              Show the whole letter
            </Button>
            <Button
              variant="quiet"
              className={styles.fullscreenButton}
              aria-label={fullscreen ? 'Exit full screen' : 'Open letter in full screen'}
              onClick={fullscreen ? closeFullscreen : openFullscreen}
            >
              {fullscreen ? 'Close' : 'Full screen'}
            </Button>
          </div>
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
          data-fullscreen={fullscreen ? 'true' : 'false'}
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
      {fullscreen ? (
        <div
          className={styles.fullscreenLayer}
          role="dialog"
          aria-modal="true"
          aria-label={`Letter from ${wish.senderName}`}
        >
          <div className={styles.fullscreenTop}>
            <Button variant="quiet" className={styles.fullscreenButton} onClick={closeFullscreen}>
              Close
            </Button>
          </div>
          <div className={styles.fullscreenScroll}>
            <article
              className={styles.fullscreenLetter}
              aria-labelledby={headingId}
              aria-busy={reading.phase !== 'complete'}
            >
              <div className={styles.fullscreenBody} ref={fullscreenBodyRef}>
                <p className={styles.fullscreenMessage} data-testid="wish-message-fullscreen">
                  {reading.graphemes.map((grapheme, index) => (
                    <Fragment key={`${index}:${grapheme}`}>
                      <span className={index < reading.shown ? styles.ink : styles.unwritten}>{grapheme}</span>
                      {reading.phase === 'writing' && index === reading.shown - 1 ? (
                        <span className={styles.pen} aria-hidden="true" />
                      ) : null}
                    </Fragment>
                  ))}
                </p>
              </div>
              <footer className={styles.fullscreenMeta}>
                <h2 id={headingId} className={styles.fullscreenSignature}>
                  <span aria-hidden="true">- </span>
                  {wish.senderName}
                </h2>
              </footer>
            </article>
          </div>
        </div>
      ) : null}
    </div>
  )
}