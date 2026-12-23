import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { createIntroStars } from './introSkyLayout.ts'
import { createIntroStarMaterial } from './introSkyMaterials.ts'

type IntroStarsProps = {
  compact: boolean
  reducedMotion: boolean
}

export function IntroStars({ compact, reducedMotion }: IntroStarsProps) {
  const geometry = useMemo(() => {
    const field = createIntroStars(compact)
    const next = new BufferGeometry()
    next.setAttribute('position', new Float32BufferAttribute(field.positions, 3))
    next.setAttribute('aColor', new Float32BufferAttribute(field.colors, 3))
    next.setAttribute('aSize', new Float32BufferAttribute(field.sizes, 1))
    next.setAttribute('aPhase', new Float32BufferAttribute(field.phases, 1))
    return next
  }, [compact])
  const stars = useMemo(() => createIntroStarMaterial(), [])

  useEffect(() => {
    return () => {
      geometry.dispose()
      stars.material.dispose()
    }
  }, [geometry, stars.material])

  useFrame(({ clock, gl }) => {
    stars.uniforms.uTime.value = clock.elapsedTime
    stars.uniforms.uMotion.value = reducedMotion ? 0 : 1
    stars.uniforms.uPixelRatio.value = gl.getPixelRatio()
  })

  return <points geometry={geometry} material={stars.material} frustumCulled={false} />
}
