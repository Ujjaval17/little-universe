import { Component, useMemo, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { useMediaQuery } from '@/hooks/useMediaQuery.ts'
import { useWebGLAvailable } from '@/features/gallery/hooks/useWebGLAvailable.ts'
import {
  COMPACT_MAX_DPR,
  COMPACT_STAGE_QUERY,
  galleryRendererOptions,
} from '@/features/gallery/utils/galleryPerformance.ts'
import { IntroNight } from '../sky/IntroNight.tsx'
import styles from './OwnerIntro.module.scss'

type IntroSkyProps = {
  reducedMotion: boolean
}

export function IntroSky({ reducedMotion }: IntroSkyProps) {
  const compact = useMediaQuery(COMPACT_STAGE_QUERY)
  const webgl = useWebGLAvailable()
  const renderer = useMemo(() => galleryRendererOptions(compact), [compact])

  if (!webgl) {
    return <div className={styles.skyFallback} aria-hidden="true" />
  }

  return (
    <SkyBoundary>
      <div className={styles.skyCanvas} aria-hidden="true">
        <Canvas
          dpr={[1, compact ? COMPACT_MAX_DPR : 1.25]}
          camera={{ position: [0, 0.18, 7.8], fov: 46, near: 0.1, far: 60 }}
          gl={renderer}
          frameloop={reducedMotion ? 'demand' : 'always'}
          onCreated={({ gl, invalidate }) => {
            gl.setClearColor(0x0c0a14, 1)
            invalidate()
          }}
        >
          <IntroNight compact={compact} reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </SkyBoundary>
  )
}

type SkyBoundaryProps = {
  children: ReactNode
}

type SkyBoundaryState = {
  failed: boolean
}

class SkyBoundary extends Component<SkyBoundaryProps, SkyBoundaryState> {
  override state: SkyBoundaryState = { failed: false }

  static getDerivedStateFromError(): SkyBoundaryState {
    return { failed: true }
  }

  override render(): ReactNode {
    if (this.state.failed) {
      return <div className={styles.skyFallback} aria-hidden="true" />
    }
    return this.props.children
  }
}
