import type { Texture } from 'three'

const SOURCE_KEY = 'gallerySource'

export function textureAspect(texture: Texture): number {
  const stored = texture.userData[SOURCE_KEY] as Texture['image'] | undefined
  return imageAspect(stored ?? texture.image)
}

export function imageAspect(source: Texture['image']): number {
  const size = sourceSize(source)
  if (!size) {
    return 1
  }
  return size.width / size.height
}

export function carouselTileSize(
  height: number,
  aspect: number,
): { width: number; height: number } {
  const safeAspect = aspect > 0 ? aspect : 1
  return {
    width: height * safeAspect,
    height,
  }
}

export function tileAspectRatio(width: number, height: number): number {
  if (height <= 0) {
    return 1
  }
  return width / height
}

function sourceSize(source: Texture['image']): { width: number; height: number } | null {
  if (!source || typeof source !== 'object' || !('width' in source) || !('height' in source)) {
    return null
  }
  const { width, height } = source
  if (typeof width !== 'number' || typeof height !== 'number' || width < 1 || height < 1) {
    return null
  }
  return { width, height }
}
