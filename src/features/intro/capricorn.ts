export type CapricornStar = {
  id: string
  name: string
  x: number
  y: number
  magnitude: number
}

export type CapricornLine = {
  id: string
  from: string
  to: string
  dashed?: boolean
}

/**
 * Star positions traced from the supplied Capricorn chart:
 * Deneb Algedi on the left, Algedi on the right, Omega and Psi at the bottom.
 */
export const capricornStars = [
  { id: 'deneb', name: 'Deneb Algedi', x: 10.0, y: 31.91, magnitude: 2.85 },
  { id: 'nashira', name: 'Nashira', x: 15.25, y: 43.53, magnitude: 3.68 },
  { id: 'iota', name: 'Iota Capricorni', x: 29.19, y: 67.56, magnitude: 4.28 },
  { id: 'zeta', name: 'Zeta Capricorni', x: 32.44, y: 34.82, magnitude: 3.74 },
  { id: 'theta', name: 'Theta Capricorni', x: 47.1, y: 36.4, magnitude: 4.07 },
  { id: 'omega', name: 'Omega Capricorni', x: 59.77, y: 89.47, magnitude: 4.11 },
  { id: 'psi', name: 'Psi Capricorni', x: 61.58, y: 90.0, magnitude: 4.14 },
  { id: 'eta', name: 'Eta Capricorni', x: 65.75, y: 79.7, magnitude: 4.84 },
  { id: 'iotaHorn', name: 'Iota Capricorni', x: 80.05, y: 40.63, magnitude: 4.28 },
  { id: 'dabih', name: 'Dabih', x: 85.84, y: 22.41, magnitude: 3.08 },
  { id: 'algedi', name: 'Algedi', x: 90.0, y: 10.0, magnitude: 3.57 },
] as const satisfies readonly CapricornStar[]

const linePairs = [
  ['algedi', 'dabih'],
  ['algedi', 'theta'],
  ['dabih', 'iotaHorn'],
  ['iotaHorn', 'eta'],
  ['eta', 'psi'],
  ['psi', 'omega'],
  ['omega', 'theta'],
  ['omega', 'iota'],
  ['iota', 'nashira'],
  ['nashira', 'deneb'],
  ['deneb', 'zeta'],
  ['zeta', 'iota'],
  ['zeta', 'theta'],
] as const

export const capricornLines: readonly CapricornLine[] = [
  ...linePairs.map(([from, to]) => ({
    id: `${from}-${to}`,
    from,
    to,
  })),
  { id: 'dabih-theta', from: 'dabih', to: 'theta', dashed: true },
]

export const capricornFieldStars = [
  { x: 8, y: 18, r: 0.28 },
  { x: 18, y: 22, r: 0.22 },
  { x: 27, y: 14, r: 0.2 },
  { x: 46, y: 12, r: 0.26 },
  { x: 61, y: 22, r: 0.18 },
  { x: 78, y: 16, r: 0.24 },
  { x: 92, y: 38, r: 0.2 },
  { x: 14, y: 78, r: 0.22 },
  { x: 42, y: 78, r: 0.18 },
  { x: 86, y: 70, r: 0.26 },
  { x: 38, y: 52, r: 0.16 },
  { x: 71, y: 58, r: 0.2 },
] as const

export function starById(id: string): CapricornStar | undefined {
  return capricornStars.find((star) => star.id === id)
}

export function starRadius(magnitude: number): number {
  return Math.max(0.62, 1.42 - magnitude * 0.18)
}

export function nearestCapricornStar(x: number, y: number, maxDistance = 7): CapricornStar | undefined {
  let nearest: CapricornStar | undefined
  let nearestDistance = maxDistance

  for (const star of capricornStars) {
    const distance = Math.hypot(star.x - x, star.y - y)
    if (distance <= nearestDistance) {
      nearest = star
      nearestDistance = distance
    }
  }

  return nearest
}

export function linesTouchingStar(id: string | null): ReadonlySet<string> {
  if (!id) {
    return new Set()
  }
  return new Set(capricornLines.filter((line) => line.from === id || line.to === id).map((line) => line.id))
}
