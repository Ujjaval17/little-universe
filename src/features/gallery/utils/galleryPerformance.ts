import type { Texture, WebGLRendererParameters } from 'three'
import type { GalleryStage } from '../types.ts'

export const COMPACT_STAGE_WIDTH = 760
export const COMPACT_STAGE_QUERY = `(max-width: ${COMPACT_STAGE_WIDTH - 1}px)`
export const COMPACT_MAX_DPR = 1.15
export const WIDE_MAX_DPR = 1.5
export const COMPACT_TEXTURE_SIZE = 512
export const COMPACT_ANISOTROPY = 2
export const WIDE_ANISOTROPY = 8
export const COMPACT_TILE_SEGMENTS = 8
export const WIDE_TILE_SEGMENTS = 16

const SOURCE_KEY = 'gallerySource'
const TILT_EPSILON = 0.001

export type FrameDemand = {
  paused: boolean
  reducedMotion: boolean
  stage: GalleryStage
  bursting: boolean
  snapping: boolean
  settling: boolean
  dragging: boolean
  tiltX: number
  tiltZ: number
  targetTiltX: number
  targetTiltZ: number
}

export function galleryNeedsFrames(demand: FrameDemand): boolean {
  if (demand.paused) {
    return false
  }
  if (demand.bursting || demand.snapping || demand.settling || demand.dragging) {
    return true
  }
  if (!demand.reducedMotion) {
    return true
  }
  const tilt = Math.max(
    Math.abs(demand.tiltX),
    Math.abs(demand.tiltZ),
    Math.abs(demand.targetTiltX),
    Math.abs(demand.targetTiltZ),
  )
  return tilt > TILT_EPSILON
}

export function galleryRendererOptions(compact: boolean): WebGLRendererParameters {
  return {
    alpha: true,
    antialias: !compact,
    powerPreference: compact ? 'low-power' : 'high-performance',
  }
}

export function prepareGalleryTexture(
  texture: Texture,
  compact: boolean,
  fullResolution = false,
): void {
  const stored = texture.userData[SOURCE_KEY] as Texture['image'] | undefined
  const source = stored ?? texture.image
  texture.userData[SOURCE_KEY] = source
  const useCompactCopy = compact && !fullResolution
  texture.anisotropy = useCompactCopy ? COMPACT_ANISOTROPY : WIDE_ANISOTROPY
  texture.image = useCompactCopy ? (downscale(source, COMPACT_TEXTURE_SIZE) ?? source) : source
  texture.needsUpdate = true
}

function downscale(source: Texture['image'], maxSize: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') {
    return null
  }
  const size = sourceSize(source)
  if (!size) {
    return null
  }
  const largest = Math.max(size.width, size.height)
  if (largest <= maxSize) {
    return null
  }
  const scale = maxSize / largest
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(size.width * scale))
  canvas.height = Math.max(1, Math.round(size.height * scale))
  const context = canvas.getContext('2d')
  if (!context) {
    return null
  }
  context.drawImage(source as CanvasImageSource, 0, 0, canvas.width, canvas.height)
  return canvas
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
