import { useState, type CSSProperties, type PointerEvent } from 'react'
import { motion } from 'motion/react'
import { Button } from '@/components/common/Button.tsx'
import { useMusic } from '@/features/music/useMusic.ts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion.ts'
import { motionDuration, motionEase } from '@/styles/motion.ts'
import { formatDocumentTitle } from '@/utils/documentTitle.ts'
import { introCopy } from '../introState.ts'
import { CapricornSky, type IntroPointer } from './CapricornSky.tsx'
import { IntroSky } from './IntroSky.tsx'
import styles from './OwnerIntro.module.scss'

type OwnerIntroProps = {
  onComplete: () => void
}

const restTilt = { x: 0, y: 0 }
const restGlow = { x: 62, y: 34 }

export function OwnerIntro({ onComplete }: OwnerIntroProps) {
  const reducedMotion = usePrefersReducedMotion()
  const { unlockAndPlay } = useMusic()
  const [pointer, setPointer] = useState<IntroPointer | null>(null)
  const [tilt, setTilt] = useState(restTilt)
  const [glow, setGlow] = useState(restGlow)
  useDocumentTitle(formatDocumentTitle('Introduction'))

  const enterUniverse = () => {
    void unlockAndPlay()
    onComplete()
  }

  const trackPointer = (event: PointerEvent<HTMLElement>) => {
    setPointer({ clientX: event.clientX, clientY: event.clientY })
    const bounds = event.currentTarget.getBoundingClientRect()
    if (bounds.width === 0 || bounds.height === 0) {
      return
    }
    const nx = (event.clientX - bounds.left) / bounds.width
    const ny = (event.clientY - bounds.top) / bounds.height
    setGlow({ x: nx * 100, y: ny * 100 })
    if (reducedMotion) {
      return
    }
    setTilt({
      x: (0.5 - ny) * 11,
      y: (nx - 0.5) * 14,
    })
  }

  const resetPointer = () => {
    setPointer(null)
    setTilt(restTilt)
    setGlow(restGlow)
  }

  const copy = (
    <div
      className={styles.copy}
      style={
        {
          '--copy-shift-x': `${reducedMotion ? 0 : tilt.y * 0.55}px`,
          '--copy-shift-y': `${reducedMotion ? 0 : tilt.x * -0.45}px`,
        } as CSSProperties
      }
    >
      <p className={styles.kicker}>{introCopy.kicker}</p>
      <h1 id="owner-intro-title" className={styles.line}>
        {introCopy.line}
      </h1>
      <p className={styles.note}>{introCopy.note}</p>
    </div>
  )

  return (
    <section
      className={styles.intro}
      aria-labelledby="owner-intro-title"
      onPointerMove={trackPointer}
      onPointerLeave={resetPointer}
    >
      <IntroSky reducedMotion={reducedMotion} />
      <div
        className={styles.glow}
        aria-hidden="true"
        style={
          {
            '--glow-x': `${glow.x}%`,
            '--glow-y': `${glow.y}%`,
          } as CSSProperties
        }
      />
      <CapricornSky reducedMotion={reducedMotion} pointer={pointer} tilt={tilt} />
      <div className={styles.content}>
        {reducedMotion ? (
          copy
        ) : (
          <motion.div
            className={styles.copyMotion}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: motionDuration.cinematic, ease: motionEase.enter }}
          >
            {copy}
          </motion.div>
        )}
        <div className={styles.actions}>
          <Button className={styles.open} onClick={enterUniverse}>
            {introCopy.open}
          </Button>
        </div>
      </div>
    </section>
  )
}
