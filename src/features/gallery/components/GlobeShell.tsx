import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  DoubleSide,
  MeshBasicMaterial,
  SphereGeometry,
  TorusGeometry,
  type Group,
  type Mesh,
} from 'three'
import { GLOBE_RADIUS } from '../utils/tileLayout.ts'

type GlobeShellProps = {
  burstRef: MutableRefObject<number>
  reducedMotion: boolean
}

export function GlobeShell({ burstRef, reducedMotion }: GlobeShellProps) {
  const groupRef = useRef<Group>(null)
  const sphereRef = useRef<Mesh>(null)
  const glowRef = useRef<Mesh>(null)
  const ringARef = useRef<Mesh>(null)
  const ringBRef = useRef<Mesh>(null)
  const sphereGeometry = useMemo(() => new SphereGeometry(GLOBE_RADIUS * 0.965, 48, 32), [])
  const glowGeometry = useMemo(() => new SphereGeometry(GLOBE_RADIUS * 1.04, 32, 24), [])
  const ringGeometry = useMemo(() => new TorusGeometry(GLOBE_RADIUS * 1.22, 0.008, 8, 96), [])
  const outerRingGeometry = useMemo(() => new TorusGeometry(GLOBE_RADIUS * 1.38, 0.005, 8, 96), [])
  const sphereMaterial = useMemo(
    () =>
      new MeshBasicMaterial({
        color: '#1a1424',
        transparent: true,
        toneMapped: false,
      }),
    [],
  )
  const glowMaterial = useMemo(
    () =>
      new MeshBasicMaterial({
        color: '#6d5a86',
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        toneMapped: false,
        side: DoubleSide,
      }),
    [],
  )
  const ringMaterial = useMemo(
    () =>
      new MeshBasicMaterial({
        color: '#f0d7b0',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        toneMapped: false,
        blending: AdditiveBlending,
      }),
    [],
  )
  const outerRingMaterial = useMemo(
    () =>
      new MeshBasicMaterial({
        color: '#d7c4f0',
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        toneMapped: false,
        blending: AdditiveBlending,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      sphereGeometry.dispose()
      glowGeometry.dispose()
      ringGeometry.dispose()
      outerRingGeometry.dispose()
      sphereMaterial.dispose()
      glowMaterial.dispose()
      ringMaterial.dispose()
      outerRingMaterial.dispose()
    }
  }, [
    glowGeometry,
    glowMaterial,
    outerRingGeometry,
    outerRingMaterial,
    ringGeometry,
    ringMaterial,
    sphereGeometry,
    sphereMaterial,
  ])

  useFrame((_, delta) => {
    const fade = Math.max(0, 1 - burstRef.current)
    setMeshOpacity(sphereRef.current, fade, fade < 0.999)
    setMeshOpacity(glowRef.current, 0.16 * fade)
    setMeshOpacity(ringARef.current, 0.55 * fade)
    setMeshOpacity(ringBRef.current, 0.32 * fade)
    if (groupRef.current) {
      groupRef.current.visible = fade > 0.02
    }
    if (!reducedMotion) {
      if (ringARef.current) {
        ringARef.current.rotation.z += delta * 0.08
      }
      if (ringBRef.current) {
        ringBRef.current.rotation.z -= delta * 0.05
      }
    }
  })

  return (
    <group ref={groupRef}>
      <mesh ref={glowRef} geometry={glowGeometry} material={glowMaterial} raycast={() => undefined} />
      <mesh
        ref={sphereRef}
        geometry={sphereGeometry}
        material={sphereMaterial}
        raycast={() => undefined}
      />
      <mesh
        ref={ringARef}
        geometry={ringGeometry}
        material={ringMaterial}
        rotation={[1.12, 0.18, 0.42]}
        raycast={() => undefined}
      />
      <mesh
        ref={ringBRef}
        geometry={outerRingGeometry}
        material={outerRingMaterial}
        rotation={[1.42, -0.36, -0.2]}
        raycast={() => undefined}
      />
    </group>
  )
}

function setMeshOpacity(mesh: Mesh | null, opacity: number, transparent = true) {
  if (!mesh || !(mesh.material instanceof MeshBasicMaterial)) {
    return
  }
  mesh.material.opacity = opacity
  mesh.material.transparent = transparent
}
