import { Component, Suspense, useCallback, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion.ts'
import { formatDocumentTitle } from '@/utils/documentTitle.ts'
import { useWebGLAvailable } from '../hooks/useWebGLAvailable.ts'
import { photoForTile } from '../samplePhotos.ts'
import type { GalleryStage } from '../types.ts'
import { GLOBE_TILE_COUNT } from '../utils/tileLayout.ts'
import { GalleryCanvas } from './GalleryCanvas.tsx'
import { GalleryControls } from './GalleryControls.tsx'
import { GalleryFallback } from './GalleryFallback.tsx'
import styles from './GalleryExperience.module.scss'
import { PhotoViewerDialog } from './PhotoViewerDialog.tsx'
import type { GalleryApi } from './GalleryScene.tsx'

type GalleryExperienceProps = {
  embedded?: boolean
}

export function GalleryExperience({ embedded = false }: GalleryExperienceProps) {
  const reducedMotion = usePrefersReducedMotion()
  const webgl = useWebGLAvailable()
  useDocumentTitle(formatDocumentTitle('Gallery'))

  if (!webgl) {
    return <GalleryFallback embedded={embedded} />
  }

  return (
    <GalleryErrorBoundary fallback={<GalleryFallback embedded={embedded} />}>
      <WebGLGallery reducedMotion={reducedMotion} embedded={embedded} />
    </GalleryErrorBoundary>
  )
}

function WebGLGallery({ reducedMotion, embedded }: { reducedMotion: boolean; embedded: boolean }) {
  const [stage, setStage] = useState<GalleryStage>(reducedMotion ? 'carousel' : 'globe')
  const [activeIndex, setActiveIndex] = useState(0)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [ready, setReady] = useState(false)
  const apiRef = useRef<GalleryApi | null>(null)
  const markReady = useCallback(() => {
    setReady(true)
  }, [])

  const closePhoto = useCallback(() => {
    setOpenIndex(null)
    setStage((current) => (current === 'photo-view' ? 'carousel' : current))
  }, [])

  const openTile = useCallback((index: number) => {
    setActiveIndex(index)
    setOpenIndex(index)
    setStage('photo-view')
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (openIndex !== null) {
        return
      }
      const target = event.target
      if (target instanceof HTMLElement && target.closest('button, a, input, textarea')) {
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        apiRef.current?.step(1)
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        apiRef.current?.step(-1)
      }
      if (event.key === 'Escape' && stage === 'bursting') {
        event.preventDefault()
        apiRef.current?.skip()
      }
      if (event.key === 'Enter' && stage === 'carousel') {
        event.preventDefault()
        openTile(activeIndex)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [activeIndex, openIndex, openTile, stage])

  const openPhoto = openIndex === null ? null : photoForTile(openIndex)

  return (
    <div className={styles.lab} data-stage={stage} data-ready={ready ? 'true' : 'false'}>
      <a className={styles.skipLink} href="#gallery-content">
        Skip to content
      </a>
      {embedded ? null : <h1 className={styles.wordmark}>A Little Universe</h1>}
      <div className={styles.halo} />
      <div className={styles.glass} />
      <div id="gallery-content" className={styles.viewport} tabIndex={-1} aria-busy={!ready}>
        <Suspense fallback={null}>
          <GalleryCanvas
            stage={stage === 'photo-view' ? 'carousel' : stage}
            reducedMotion={reducedMotion}
            paused={openIndex !== null}
            apiRef={apiRef}
            onStage={setStage}
            onActiveIndex={setActiveIndex}
            onOpenTile={openTile}
            onReady={markReady}
          />
        </Suspense>
      </div>
      {ready ? null : (
        <p className={styles.arrival} role="status">
          Opening the gallery
        </p>
      )}
      {ready ? (
        <GalleryControls
          stage={stage}
          index={activeIndex}
          count={GLOBE_TILE_COUNT}
          onExplore={() => {
            apiRef.current?.explore()
          }}
          onSkip={() => {
            apiRef.current?.skip()
          }}
          onPrevious={() => {
            apiRef.current?.step(-1)
          }}
          onNext={() => {
            apiRef.current?.step(1)
          }}
        />
      ) : null}
      {openPhoto ? <PhotoViewerDialog photo={openPhoto} onClose={closePhoto} /> : null}
    </div>
  )
}

type GalleryErrorBoundaryProps = {
  children: ReactNode
  fallback: ReactNode
}

type GalleryErrorBoundaryState = {
  failed: boolean
}

class GalleryErrorBoundary extends Component<GalleryErrorBoundaryProps, GalleryErrorBoundaryState> {
  override state: GalleryErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): GalleryErrorBoundaryState {
    return { failed: true }
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack)
  }

  override render(): ReactNode {
    if (this.state.failed) {
      return this.props.fallback
    }
    return this.props.children
  }
}
