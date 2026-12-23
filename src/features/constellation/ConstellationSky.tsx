import { Component, useMemo, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { useMediaQuery } from '@/hooks/useMediaQuery.ts'
import { useWebGLAvailable } from '@/features/gallery/hooks/useWebGLAvailable.ts'
import { UniverseBackground } from '@/features/gallery/universe/UniverseBackground.tsx'
import {
  COMPACT_MAX_DPR,
  COMPACT_STAGE_QUERY,
  galleryRendererOptions,
} from '@/features/gallery/utils/galleryPerformance.ts'
import styles from './ConstellationMap.module.scss'

type ConstellationSkyProps = {
  reducedMotion: boolean
}

export function ConstellationSky({ reducedMotion }: ConstellationSkyProps) {
  const compact = useMediaQuery(COMPACT_STAGE_QUERY)
  const webgl = useWebGLAvailable()
  const renderer = useMemo(() => galleryRendererOptions(compact), [compact])

  if (!webgl) {
    return null
  }

  return (
    <SkyBoundary>
      <Canvas
        className={styles.skyCanvas}
        dpr={[1, compact ? COMPACT_MAX_DPR : 1.25]}
        camera={{ position: [0, 0.2, 12.4], fov: 42, near: 0.1, far: 80 }}
        gl={renderer}
        frameloop={reducedMotion ? 'demand' : 'always'}
        onCreated={({ gl, invalidate }) => {
          gl.setClearColor(0x07060a, 0)
          invalidate()
        }}
      >
        <UniverseBackground compact={compact} reducedMotion={reducedMotion} />
      </Canvas>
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
      return null
    }
    return this.props.children
  }
}
