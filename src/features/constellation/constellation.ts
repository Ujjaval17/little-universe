import { routes, type AppPath } from '@/types/routes.ts'

export type ConstellationTone = 'warm' | 'cool' | 'violet' | 'blush'

export type ConstellationStar = {
  id: string
  label: string
  to: AppPath
  end: boolean
  x: number
  y: number
  scale: number
  tone: ConstellationTone
}

export type ConstellationLine = {
  id: string
  from: string
  to: string
}

/**
 * A loose kite in the quieter left and upper sky.
 * The right side is left open for the quasar, and the lower right for the planets.
 */
export const constellationStars = [
  { id: 'home', label: 'Home', to: routes.ownerHome, end: true, x: 28, y: 58, scale: 1.18, tone: 'warm' },
  { id: 'gallery', label: 'Gallery', to: routes.gallery, end: false, x: 46, y: 30, scale: 0.84, tone: 'cool' },
  { id: 'story', label: 'Story', to: routes.story, end: false, x: 58, y: 42, scale: 0.96, tone: 'violet' },
  { id: 'wishes', label: 'Wishes', to: routes.wishes, end: false, x: 36, y: 72, scale: 1.06, tone: 'blush' },
] as const satisfies readonly ConstellationStar[]

const linePairs = [
  ['home', 'gallery'],
  ['gallery', 'story'],
  ['story', 'wishes'],
  ['wishes', 'home'],
] as const

export const constellationLines: readonly ConstellationLine[] = linePairs.map(([from, to]) => ({
  id: `${from}-${to}`,
  from,
  to,
}))

export function starById(id: string): ConstellationStar | undefined {
  return constellationStars.find((star) => star.id === id)
}

export function linesTouching(id: string | null): ReadonlySet<string> {
  if (!id) {
    return new Set()
  }
  return new Set(constellationLines.filter((line) => line.from === id || line.to === id).map((line) => line.id))
}
