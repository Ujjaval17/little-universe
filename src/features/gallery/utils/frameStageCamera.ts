import { PerspectiveCamera, type Camera } from 'three'
import { COMPACT_STAGE_WIDTH } from './galleryPerformance.ts'

const globePose = {
  wide: { position: [0, 0.1, 11.15] as const, fov: 30 },
  narrow: { position: [0, 0.05, 16.4] as const, fov: 44 },
  lookAt: [0, 0, 0] as const,
}

const carouselPose = {
  wide: { position: [0, 1.28, 8.4] as const, fov: 28 },
  narrow: { position: [0, 2.48, 19] as const, fov: 30 },
  lookAt: [0, 0.28, 0.25] as const,
}

export function frameStageCamera(camera: Camera, width: number, carousel = 0) {
  if (!(camera instanceof PerspectiveCamera)) {
    return
  }

  const narrow = width < COMPACT_STAGE_WIDTH
  const globe = narrow ? globePose.narrow : globePose.wide
  const ring = narrow ? carouselPose.narrow : carouselPose.wide
  const blend = smoothstep(carousel)

  camera.position.set(
    lerp(globe.position[0], ring.position[0], blend),
    lerp(globe.position[1], ring.position[1], blend),
    lerp(globe.position[2], ring.position[2], blend),
  )
  camera.fov = lerp(globe.fov, ring.fov, blend)
  camera.lookAt(
    lerp(globePose.lookAt[0], carouselPose.lookAt[0], blend),
    lerp(globePose.lookAt[1], carouselPose.lookAt[1], blend),
    lerp(globePose.lookAt[2], carouselPose.lookAt[2], blend),
  )
  camera.updateProjectionMatrix()
}

function smoothstep(value: number): number {
  const clamped = Math.min(1, Math.max(0, value))
  return clamped * clamped * (3 - 2 * clamped)
}

function lerp(start: number, end: number, amount: number): number {
  return start + (end - start) * amount
}
