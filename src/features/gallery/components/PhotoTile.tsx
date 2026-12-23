import { useLayoutEffect, useMemo, useRef } from 'react'
import { type BufferGeometry, type Group, type Mesh, type Texture } from 'three'
import { FrameMaterial, PhotoMaterial } from '../materials/createPhotoMaterial.ts'
import type { TileUniform } from '../materials/tileUniforms.ts'
import { textureAspect } from '../utils/photoAspect.ts'
import { tileBlur } from '../utils/tileLayout.ts'

export type TileBinding = {
  group: Group | null
  blur: TileUniform
  curve: TileUniform
  tileAspect: TileUniform
  frame: Mesh | null
}

type PhotoTileProps = {
  index: number
  texture: Texture
  geometry: BufferGeometry
  onRegister: (index: number, binding: TileBinding | null) => void
}

export function PhotoTile({ index, texture, geometry, onRegister }: PhotoTileProps) {
  const groupRef = useRef<Group>(null)
  const frameRef = useRef<Mesh>(null)
  const blur = useMemo<TileUniform>(() => ({ value: tileBlur(0, 0) }), [])
  const curve = useMemo<TileUniform>(() => ({ value: 1 }), [])
  const tileAspect = useMemo<TileUniform>(() => ({ value: 1 }), [])
  const imageAspect = useMemo<TileUniform>(() => ({ value: textureAspect(texture) }), [texture])
  const photoMaterial = useMemo(
    () => new PhotoMaterial(texture, blur, curve, tileAspect, imageAspect),
    [blur, curve, imageAspect, texture, tileAspect],
  )
  const frameMaterial = useMemo(() => new FrameMaterial(curve, tileAspect), [curve, tileAspect])

  useLayoutEffect(() => {
    onRegister(index, {
      group: groupRef.current,
      blur,
      curve,
      tileAspect,
      frame: frameRef.current,
    })

    return () => {
      onRegister(index, null)
      photoMaterial.dispose()
      frameMaterial.dispose()
    }
  }, [blur, curve, frameMaterial, index, onRegister, photoMaterial, tileAspect])

  return (
    <group ref={groupRef} userData={{ tileIndex: index }}>
      <mesh ref={frameRef} geometry={geometry} material={frameMaterial} scale={1.075} />
      <mesh geometry={geometry} material={photoMaterial} position={[0, 0, 0.02]} />
    </group>
  )
}
