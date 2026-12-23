import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { useMediaQuery } from '@/hooks/useMediaQuery.ts'
import {
  COMPACT_MAX_DPR,
  COMPACT_STAGE_QUERY,
  WIDE_MAX_DPR,
  galleryRendererOptions,
} from '../utils/galleryPerformance.ts'
import type { GallerySceneProps } from './GalleryScene.tsx'
import { GalleryScene } from './GalleryScene.tsx'

export function GalleryCanvas(props: GallerySceneProps) {
  const compact = useMediaQuery(COMPACT_STAGE_QUERY)
  const renderer = useMemo(() => galleryRendererOptions(compact), [compact])

  return (
    <Canvas
      key={compact ? 'compact' : 'wide'}
      dpr={[1, compact ? COMPACT_MAX_DPR : WIDE_MAX_DPR]}
      camera={{ position: [0, 0.1, 11.15], fov: 30, near: 0.1, far: 60 }}
      gl={renderer}
      onCreated={({ gl }) => {
        gl.setClearColor(0x07060a, 1)
      }}
    >
      <GalleryScene {...props} />
    </Canvas>
  )
}
