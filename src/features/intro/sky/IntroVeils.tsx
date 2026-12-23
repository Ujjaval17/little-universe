import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { PlaneGeometry } from 'three'
import { INTRO_VEILS } from './introSkyLayout.ts'
import { createIntroVeilMaterial } from './introSkyMaterials.ts'

type IntroVeilsProps = {
  reducedMotion: boolean
}

export function IntroVeils({ reducedMotion }: IntroVeilsProps) {
  return (
    <>
      {INTRO_VEILS.map((veil) => (
        <IntroVeil key={veil.id} veilId={veil.id} reducedMotion={reducedMotion} />
      ))}
    </>
  )
}

type IntroVeilProps = {
  veilId: string
  reducedMotion: boolean
}

function IntroVeil({ veilId, reducedMotion }: IntroVeilProps) {
  const veil = INTRO_VEILS.find((entry) => entry.id === veilId)
  const geometry = useMemo(
    () => new PlaneGeometry(veil?.width ?? 16, veil?.height ?? 9),
    [veil?.height, veil?.width],
  )
  const painted = useMemo(() => {
    if (!veil) {
      return null
    }
    return createIntroVeilMaterial(veil.tint, veil.seed)
  }, [veil])

  useEffect(() => {
    return () => {
      geometry.dispose()
      painted?.material.dispose()
    }
  }, [geometry, painted])

  useFrame(({ clock }) => {
    if (!painted) {
      return
    }
    painted.uniforms.uTime.value = clock.elapsedTime
    painted.uniforms.uMotion.value = reducedMotion ? 0 : 1
  })

  if (!veil || !painted) {
    return null
  }

  return (
    <mesh
      geometry={geometry}
      material={painted.material}
      position={[0.4, veil.y, veil.z]}
      rotation={[0, 0, veil.rotation]}
      frustumCulled={false}
    />
  )
}
