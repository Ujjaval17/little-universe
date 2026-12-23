import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { Group } from 'three'
import { CelestialStreaks } from './CelestialStreaks.tsx'
import { PlanetFaces } from './PlanetFaces.tsx'
import { StarField } from './StarField.tsx'
import { UniverseSky } from './UniverseSky.tsx'
import { QuasarPatch } from './QuasarPatch.tsx'

type UniverseBackgroundProps = {
  compact: boolean
  reducedMotion: boolean
}

export function UniverseBackground({ compact, reducedMotion }: UniverseBackgroundProps) {
  const farRef = useRef<Group>(null)
  const deepRef = useRef<Group>(null)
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
      const limit = event.pointerType === 'touch' ? 0.016 : 0.032
      pointer.current.x = clamp(ny * limit, -limit, limit)
      pointer.current.y = clamp(-nx * limit, -limit, limit)
    }
    const onRest = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        pointer.current.x = 0
        pointer.current.y = 0
      }
    }
    const onLeave = () => {
      pointer.current.x = 0
      pointer.current.y = 0
    }

    element.addEventListener('pointermove', onMove, { passive: true })
    element.addEventListener('pointerup', onRest)
    element.addEventListener('pointercancel', onRest)
    element.addEventListener('pointerleave', onLeave)
    return () => {
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerup', onRest)
      element.removeEventListener('pointercancel', onRest)
      element.removeEventListener('pointerleave', onLeave)
    }
  }, [gl, reducedMotion])

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    const ease = 1 - Math.exp(-2.4 * dt)
    current.current.x += (pointer.current.x - current.current.x) * ease
    current.current.y += (pointer.current.y - current.current.y) * ease
    const motion = reducedMotion ? 0 : 1
    const sway = Math.sin(clock.elapsedTime * 0.07) * 0.01 * motion

    if (farRef.current) {
      farRef.current.rotation.x = current.current.x * 0.42
      farRef.current.rotation.y = current.current.y * 0.42
    }
    if (deepRef.current) {
      deepRef.current.rotation.x = current.current.x * 0.16
      deepRef.current.rotation.y = current.current.y * 0.16
    }
    if (nearRef.current) {
      nearRef.current.rotation.x = current.current.x + sway * 0.35
      nearRef.current.rotation.y = current.current.y * 1.35 + sway
    }
  })

  return (
    <>
      <group ref={deepRef}>
        <PlanetFaces compact={compact} reducedMotion={reducedMotion} />
      </group>
      <group ref={farRef}>
        <UniverseSky compact={compact} reducedMotion={reducedMotion} />
        <StarField layer="deep" compact={compact} reducedMotion={reducedMotion} />
        <StarField layer="galactic" compact={compact} reducedMotion={reducedMotion} />
        <CelestialStreaks kind="meteor" count={5} reducedMotion={reducedMotion} />
        <CelestialStreaks kind="comet" count={3} reducedMotion={reducedMotion} />
      </group>
      <QuasarPatch compact={compact} reducedMotion={reducedMotion} />
      <group ref={nearRef}>
        <StarField layer="foreground" compact={compact} reducedMotion={reducedMotion} />
        <StarField layer="near" compact={compact} reducedMotion={reducedMotion} />
      </group>
    </>
  )
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
