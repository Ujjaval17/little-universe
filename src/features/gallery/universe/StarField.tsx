import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { createStarMaterial } from './universeMaterials.ts'
import { createStarField, type StarLayer } from './universeLayout.ts'

type StarFieldProps = {
  layer: StarLayer
  compact: boolean
  reducedMotion: boolean
}

export function StarField({ layer, compact, reducedMotion }: StarFieldProps) {
  const geometry = useMemo(() => buildGeometry(layer, compact), [compact, layer])
  const stars = useMemo(() => createStarMaterial(), [])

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

  return (
    <points geometry={geometry} material={stars.material} renderOrder={1} frustumCulled={false} />
  )
}

function buildGeometry(layer: StarLayer, compact: boolean): BufferGeometry {
  const field = createStarField(layer, compact)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(field.positions, 3))
  geometry.setAttribute('aColor', new Float32BufferAttribute(field.colors, 3))
  geometry.setAttribute('aSize', new Float32BufferAttribute(field.sizes, 1))
  geometry.setAttribute('aPhase', new Float32BufferAttribute(field.phases, 1))
  geometry.setAttribute('aSpeed', new Float32BufferAttribute(field.speeds, 1))
  geometry.setAttribute('aTwinkle', new Float32BufferAttribute(field.twinkle, 1))
  geometry.setAttribute('aBrightness', new Float32BufferAttribute(field.brightness, 1))
  return geometry
}
