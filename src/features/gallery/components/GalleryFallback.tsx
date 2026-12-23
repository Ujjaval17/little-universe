import { useCallback, useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion.ts'
import { samplePhotos } from '../samplePhotos.ts'
import { CAROUSEL_AUTOPLAY_SECONDS } from '../utils/galleryMotion.ts'
import { GalleryControls } from './GalleryControls.tsx'
import styles from './GalleryExperience.module.scss'
import { PhotoViewerDialog } from './PhotoViewerDialog.tsx'

export function GalleryFallback({ embedded = false }: { embedded?: boolean }) {
  const reducedMotion = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)
  const count = samplePhotos.length

  const show = useCallback((next: number) => {
    const wrapped = ((next % count) + count) % count
    setIndex(wrapped)
    const card = trackRef.current?.children.item(wrapped)
    if (card instanceof HTMLElement && typeof card.scrollIntoView === 'function') {
      card.scrollIntoView({ block: 'nearest', inline: 'center' })
    }
  }, [count])

  useEffect(() => {
    if (reducedMotion || open) {
      return
    }
    const timer = window.setInterval(() => {
      show(index + 1)
    }, CAROUSEL_AUTOPLAY_SECONDS * 1000)
    return () => {
      window.clearInterval(timer)
    }
  }, [index, open, reducedMotion, show])

  const photo = samplePhotos[index]

  return (
    <div className={styles.lab} data-stage="fallback">
      <a className={styles.skipLink} href="#gallery-content">
        Skip to content
      </a>
      {embedded ? null : <h1 className={styles.wordmark}>A Little Universe</h1>}
      <div className={styles.halo} />
      <div className={styles.glass} />
      <div id="gallery-content" className={styles.fallback} tabIndex={-1}>
        <div ref={trackRef} className={styles.track}>
          {samplePhotos.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              className={itemIndex === index ? `${styles.card} ${styles.cardActive}` : styles.card}
              onClick={() => {
                setIndex(itemIndex)
                setOpen(true)
              }}
            >
              <img src={item.src} alt={item.alt} />
            </button>
          ))}
        </div>
      </div>
      <GalleryControls
        stage="fallback"
        index={index}
        count={count}
        onExplore={() => undefined}
        onSkip={() => undefined}
        onPrevious={() => {
          show(index - 1)
        }}
        onNext={() => {
          show(index + 1)
        }}
      />
      {open && photo ? <PhotoViewerDialog photo={photo} onClose={() => setOpen(false)} /> : null}
    </div>
  )
}
