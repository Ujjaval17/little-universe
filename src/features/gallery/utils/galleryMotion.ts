export const CAROUSEL_AUTOPLAY_SECONDS = 1.5

export function shouldAdvanceCarousel(
  idleSeconds: number,
  autoplaySeconds = CAROUSEL_AUTOPLAY_SECONDS,
): boolean {
  return idleSeconds >= autoplaySeconds
}

/** CSS cubic-bezier(0.2, 0.8, 0.2, 1), solved for y at a given time. */
export function easeEnter(time: number): number {
  const clamped = clamp01(time)
  if (clamped === 0 || clamped === 1) {
    return clamped
  }

  let u = clamped
  for (let step = 0; step < 6; step += 1) {
    const slope = bezierDerivative(u, 0.2, 0.2)
    const error = bezierCoordinate(u, 0.2, 0.2) - clamped
    if (Math.abs(slope) < 1e-4) {
      break
    }
    u = clamp01(u - error / slope)
  }

  return bezierCoordinate(u, 0.8, 1)
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

export function tileProgress(globalProgress: number, index: number): number {
  const start = (index % 5) * 0.028
  const span = 0.84
  return easeEnter(clamp01((globalProgress - start) / span))
}

export function frontIndex(rotation: number, count: number): number {
  if (count <= 0) {
    return 0
  }

  const step = (Math.PI * 2) / count
  const raw = Math.round(-rotation / step)
  return ((raw % count) + count) % count
}

export function rotationForIndex(index: number, count: number): number {
  if (count <= 0) {
    return 0
  }

  return -index * ((Math.PI * 2) / count)
}

/** Shortest signed step so the ring never long-spins to an equivalent angle. */
export function nearestAngle(current: number, target: number): number {
  const tau = Math.PI * 2
  let delta = target - current
  delta = ((delta % tau) + tau) % tau
  if (delta > Math.PI) {
    delta -= tau
  }
  return current + delta
}

function bezierCoordinate(u: number, controlA: number, controlB: number): number {
  const inverse = 1 - u
  return (
    3 * inverse * inverse * u * controlA + 3 * inverse * u * u * controlB + u * u * u
  )
}

function bezierDerivative(u: number, controlA: number, controlB: number): number {
  const inverse = 1 - u
  return (
    3 * inverse * inverse * controlA +
    6 * inverse * u * (controlB - controlA) +
    3 * u * u * (1 - controlB)
  )
}
