import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Uint32BufferAttribute } from 'three'
import { createSkyMaterial } from './universeMaterials.ts'
import { QUASAR_CENTER, SKY_RADIUS, type Vec3 } from './universeLayout.ts'

type QuasarPatchProps = {
  compact: boolean
  reducedMotion: boolean
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }
}

function normalize(vector: Vec3): Vec3 {
  const length = Math.hypot(vector.x, vector.y, vector.z)
  return { x: vector.x / length, y: vector.y / length, z: vector.z / length }
}

function createPatchGeometry(columns: number, rows: number): BufferGeometry {
  const center = QUASAR_CENTER
  const up = Math.abs(center.y) > 0.92 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 }
  const tangent = normalize(cross(center, up))
  const bitangent = normalize(cross(center, tangent))
  const halfX = 0.42
  const halfY = 0.3
  const radius = SKY_RADIUS - 0.55
  const positions = new Float32Array((columns + 1) * (rows + 1) * 3)
  let offset = 0

  for (let row = 0; row <= rows; row += 1) {
    const ay = (row / rows - 0.5) * halfY * 2
    const sy = Math.sin(ay)
    const cy = Math.cos(ay)
    for (let column = 0; column <= columns; column += 1) {
      const ax = (column / columns - 0.5) * halfX * 2
      const dir = normalize({
        x: center.x * Math.cos(ax) * cy + tangent.x * Math.sin(ax) * cy + bitangent.x * sy,
        y: center.y * Math.cos(ax) * cy + tangent.y * Math.sin(ax) * cy + bitangent.y * sy,
        z: center.z * Math.cos(ax) * cy + tangent.z * Math.sin(ax) * cy + bitangent.z * sy,
      })
      positions[offset] = dir.x * radius
      positions[offset + 1] = dir.y * radius
      positions[offset + 2] = dir.z * radius
      offset += 3
    }
  }

  const indices = new Uint32Array(columns * rows * 6)
  const stride = columns + 1
  let index = 0
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * stride + column
      const b = a + 1
      const c = a + stride
      const d = c + 1
      indices[index] = a
      indices[index + 1] = c
      indices[index + 2] = b
      indices[index + 3] = b
      indices[index + 4] = c
      indices[index + 5] = d
      index += 6
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setIndex(new Uint32BufferAttribute(indices, 1))
  return geometry
}

export function QuasarPatch({ compact, reducedMotion }: QuasarPatchProps) {
  const geometry = useMemo(
    () => createPatchGeometry(compact ? 96 : 168, compact ? 140 : 280),
    [compact],
  )
  const patch = useMemo(() => {
    const material = createSkyMaterial(compact ? 3 : 4, true)
    material.material.transparent = true
    material.material.depthWrite = false
    material.material.depthTest = true
    material.material.side = DoubleSide
    material.material.blending = AdditiveBlending
    return material
  }, [compact])

  useEffect(() => {
    return () => {
      geometry.dispose()
      patch.material.dispose()
    }
  }, [geometry, patch.material])

  useFrame(({ clock }) => {
    patch.uniforms.uTime.value = clock.elapsedTime
    patch.uniforms.uMotion.value = reducedMotion ? 0 : 1
  })

  return (
    <mesh geometry={geometry} material={patch.material} frustumCulled={false} renderOrder={0} />
  )
}
