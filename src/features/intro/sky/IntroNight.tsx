import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { Group } from 'three'
import { IntroAtmosphere } from './IntroAtmosphere.tsx'
import { IntroMotes } from './IntroMotes.tsx'
import { IntroStars } from './IntroStars.tsx'
import { IntroVeils } from './IntroVeils.tsx'

type IntroNightProps = {
  compact: boolean
  reducedMotion: boolean
}

export function IntroNight({ compact, reducedMotion }: IntroNightProps) {
  const skyRef = useRef<Group>(null)
  const veilRef = useRef<Group>(null)
  const nearRef = useRef<Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })
  const { gl } = useThree()

  useEffect(() => {
    if (reducedMotion) {
      pointer.current.x = 0
      pointer.current.y = 0
      return
    }

    const element = gl.domElement
    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) {
        return
      }
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
      pointer.current.x = ny * 0.08
      pointer.current.y = -nx * 0.1
    }
    const onLeave = () => {
      pointer.current.x = 0
      pointer.current.y = 0
    }

    element.addEventListener('pointermove', onMove, { passive: true })
    element.addEventListener('pointerleave', onLeave)
    return () => {
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerleave', onLeave)
    }
  }, [gl, reducedMotion])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const ease = 1 - Math.exp(-2.2 * dt)
    current.current.x += (pointer.current.x - current.current.x) * ease
    current.current.y += (pointer.current.y - current.current.y) * ease

    if (skyRef.current) {
      skyRef.current.rotation.x = current.current.x * 0.22
      skyRef.current.rotation.y = current.current.y * 0.22
    }
    if (veilRef.current) {
      veilRef.current.position.x = current.current.y * 1.6
      veilRef.current.position.y = current.current.x * -0.8
    }
    if (nearRef.current) {
      nearRef.current.position.x = current.current.y * 2.4
      nearRef.current.position.y = current.current.x * -1.1
    }
  })

  return (
    <>
      <group ref={skyRef}>
        <IntroAtmosphere compact={compact} reducedMotion={reducedMotion} />
        <IntroStars compact={compact} reducedMotion={reducedMotion} />
      </group>
      <group ref={veilRef}>
        <IntroVeils reducedMotion={reducedMotion} />
      </group>
      <group ref={nearRef}>
        <IntroMotes compact={compact} reducedMotion={reducedMotion} />
      </group>
    </>
  )
}
