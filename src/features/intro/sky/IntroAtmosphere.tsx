import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { SphereGeometry } from 'three'
import { createIntroAtmosphereMaterial } from './introSkyMaterials.ts'

type IntroAtmosphereProps = {
  compact: boolean
  reducedMotion: boolean
}

export function IntroAtmosphere({ compact, reducedMotion }: IntroAtmosphereProps) {
  const geometry = useMemo(
    () => new SphereGeometry(28, compact ? 48 : 80, compact ? 32 : 56),
    [compact],
  )
  const sky = useMemo(() => createIntroAtmosphereMaterial(), [])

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
