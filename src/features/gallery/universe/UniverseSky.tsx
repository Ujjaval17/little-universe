import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { SphereGeometry } from 'three'
import { createSkyMaterial } from './universeMaterials.ts'
import { SKY_RADIUS } from './universeLayout.ts'

type UniverseSkyProps = {
  compact: boolean
  reducedMotion: boolean
}

export function UniverseSky({ compact, reducedMotion }: UniverseSkyProps) {
  const geometry = useMemo(
    () => new SphereGeometry(SKY_RADIUS, compact ? 96 : 320, compact ? 68 : 210),
    [compact],
  )
  const sky = useMemo(() => createSkyMaterial(compact ? 3 : 5), [compact])

  useEffect(() => {
    return () => {
      geometry.dispose()
      sky.material.dispose()
    }
  }, [geometry, sky.material])

  useFrame(({ clock }) => {
    sky.uniforms.uTime.value = clock.elapsedTime
    sky.uniforms.uMotion.value = reducedMotion ? 0 : 1
  })

  return <mesh geometry={geometry} material={sky.material} frustumCulled={false} />
}
