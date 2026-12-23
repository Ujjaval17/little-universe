import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { PlaneGeometry, type Mesh } from 'three'
import { createStreakMaterial } from './universeMaterials.ts'
import { createStreakScratch, placeStreak } from './placeStreak.ts'
import { cometFlight, shootingStarFlight, type StreakFlight } from './universeLayout.ts'

type CelestialStreaksProps = {
  kind: 'meteor' | 'comet'
  count: number
  reducedMotion: boolean
}

export function CelestialStreaks({ kind, count, reducedMotion }: CelestialStreaksProps) {
  const geometry = useMemo(() => new PlaneGeometry(1, 1), [])
  const streaks = useMemo(
    () => Array.from({ length: count }, () => createStreakMaterial(kind)),
    [count, kind],
  )
  const meshes = useRef<Array<Mesh | null>>([])
  const scratch = useMemo(() => createStreakScratch(), [])
  const sample = kind === 'comet' ? cometFlight : shootingStarFlight

  useEffect(() => {
    return () => {
      geometry.dispose()
      for (const streak of streaks) {
        streak.material.dispose()
      }
    }
  }, [geometry, streaks])

  useFrame(({ clock, camera }) => {
    if (reducedMotion) {
      return
    }
    const time = clock.elapsedTime
    for (let index = 0; index < streaks.length; index += 1) {
      const mesh = meshes.current[index]
      const streak = streaks[index]
      if (!mesh || !streak) {
        continue
      }
      const flight: StreakFlight = sample(index, time)
      streak.uniforms.uFade.value = flight.fade
      if (flight.fade <= 0.004) {
        mesh.visible = false
        continue
      }
      placeStreak(mesh, flight, camera.position, scratch)
    }
  })

  if (reducedMotion) {
    return null
  }

  return (
    <>
      {streaks.map((streak, index) => (
        <mesh
          key={index}
          ref={(node) => {
            meshes.current[index] = node
          }}
          geometry={geometry}
          material={streak.material}
          visible={false}
          renderOrder={2}
          frustumCulled={false}
        />
      ))}
    </>
  )
}
