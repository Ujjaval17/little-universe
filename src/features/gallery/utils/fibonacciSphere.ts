export type SpherePoint = {
  x: number
  y: number
  z: number
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/** Even points on the unit sphere. Index 0 is the north pole. */
export function fibonacciSphere(count: number): SpherePoint[] {
  if (count <= 0) {
    return []
  }

  const points: SpherePoint[] = []

  for (let index = 0; index < count; index += 1) {
    const y = count === 1 ? 0 : 1 - (index / (count - 1)) * 2
    const ring = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = GOLDEN_ANGLE * index

    points.push({
      x: Math.cos(theta) * ring,
      y,
      z: Math.sin(theta) * ring,
    })
  }

  return points
}
