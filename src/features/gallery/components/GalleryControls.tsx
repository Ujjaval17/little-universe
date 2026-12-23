import type { GalleryStage } from '../types.ts'
import styles from './GalleryExperience.module.scss'

type GalleryControlsProps = {
  stage: GalleryStage | 'fallback'
  index: number
  count: number
  onExplore: () => void
  onSkip: () => void
  onPrevious: () => void
  onNext: () => void
}

export function GalleryControls({
  stage,
  index,
  count,
  onExplore,
  onSkip,
  onPrevious,
  onNext,
}: GalleryControlsProps) {
  const browsing = stage === 'carousel' || stage === 'photo-view' || stage === 'fallback'

  return (
    <div className={styles.controls}>
      {stage === 'globe' ? (
        <button type="button" className={`${styles.button} ${styles.explore}`} onClick={onExplore}>
          Explore the memories
        </button>
      ) : null}
      {stage === 'bursting' ? (
        <button type="button" className={styles.button} onClick={onSkip}>
          Skip
        </button>
      ) : null}
      {browsing ? (
        <>
          <button type="button" className={styles.button} onClick={onPrevious}>
            Previous
          </button>
          <p className={styles.indicator}>
            {index + 1} of {count}
          </p>
          <button type="button" className={styles.button} onClick={onNext}>
            Next
          </button>
        </>
      ) : null}
    </div>
  )
}
