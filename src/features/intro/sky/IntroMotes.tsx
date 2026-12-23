import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { createIntroMotes } from './introSkyLayout.ts'
import { createIntroMoteMaterial } from './introSkyMaterials.ts'

type IntroMotesProps = {
  compact: boolean
  reducedMotion: boolean
}

export function IntroMotes({ compact, reducedMotion }: IntroMotesProps) {
  const geometry = useMemo(() => {
    const field = createIntroMotes(compact)
    const next = new BufferGeometry()
    next.setAttribute('position', new Float32BufferAttribute(field.positions, 3))
    next.setAttribute('aSize', new Float32BufferAttribute(field.sizes, 1))
    next.setAttribute('aPhase', new Float32BufferAttribute(field.phases, 1))
    next.setAttribute('aSpeed', new Float32BufferAttribute(field.speeds, 1))
    return next
  }, [compact])
  const motes = useMemo(() => createIntroMoteMaterial(), [])

  useEffect(() => {
    return () => {
      geometry.dispose()
      motes.material.dispose()
    }
  }, [geometry, motes.material])

  useFrame(({ clock, gl }) => {
    motes.uniforms.uTime.value = clock.elapsedTime
    motes.uniforms.uMotion.value = reducedMotion ? 0 : 1
    motes.uniforms.uPixelRatio.value = gl.getPixelRatio()
  })

  return <points geometry={geometry} material={motes.material} frustumCulled={false} />
}
