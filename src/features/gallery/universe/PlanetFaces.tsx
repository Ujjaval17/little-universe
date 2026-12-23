import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SphereGeometry, type Group } from 'three'
import { createPlanetHazeMaterial, createPlanetMaterial } from './universeMaterials.ts'
import { PLANET_FACES } from './universeLayout.ts'

const SEED = [2.4, 9.7]

type PlanetFacesProps = {
  compact: boolean
  reducedMotion: boolean
}

function skipRaycast(): void {}

export function PlanetFaces({ compact, reducedMotion }: PlanetFacesProps) {
  const geometry = useMemo(() => new SphereGeometry(1, compact ? 48 : 72, compact ? 32 : 52), [compact])
  const planets = useMemo(
    () =>
      PLANET_FACES.map((planet, index) => {
        const style = index === 0 ? 0 : 1
        return {
          surface: createPlanetMaterial(planet.lit, planet.side, SEED[index] ?? 1, style),
          haze: createPlanetHazeMaterial(planet.lit, planet.side, style),
        }
      }),
    [],
  )
  const groups = useRef<Array<Group | null>>([])

  useEffect(() => {
    return () => {
      geometry.dispose()
      for (const planet of planets) {
        planet.surface.material.dispose()
        planet.haze.dispose()
      }
    }
  }, [geometry, planets])

  useFrame(({ clock }) => {
    const motion = reducedMotion ? 0 : 1
    for (let index = 0; index < planets.length; index += 1) {
      const group = groups.current[index]
      if (!group) {
        continue
      }
      const base = index === 0 ? 0.4 : 1.7
      group.rotation.y = base + clock.elapsedTime * (index === 0 ? 0.018 : 0.012) * motion
    }
  })

  return (
    <>
      {PLANET_FACES.map((planet, index) => {
        const body = planets[index]
        if (!body) {
          return null
        }
        const scale = planet.radius * (compact ? 0.86 : 1)
        return (
          <group
            key={index}
            ref={(node) => {
              groups.current[index] = node
            }}
            position={[planet.position.x, planet.position.y, planet.position.z]}
            scale={scale}
          >
            <mesh geometry={geometry} material={body.haze} scale={1.05} raycast={skipRaycast} />
            <mesh geometry={geometry} material={body.surface.material} raycast={skipRaycast} />
          </group>
        )
      })}
    </>
  )
}
