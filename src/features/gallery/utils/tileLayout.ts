import { type SpherePoint } from './fibonacciSphere.ts'

export const GLOBE_TILE_COUNT = 50
export const GLOBE_RADIUS = 1.968
export const RING_RADIUS = 2
export const CAROUSEL_Y = 0.62
export const BURST_SECONDS = 1.5
export const GLOBE_GAP_PX = 10
export const GLOBE_CARD_ASPECT = 0.75
export const FRAME_SCALE = 1.075
export const TILE_SIZE = 0.99

export type GlobeLayout = {
  width: number
  height: number
  gap: number
  rows: number[]
  points: SpherePoint[]
}

export function photoIndexForTile(tileIndex: number, photoCount: number): number {
  if (photoCount <= 0) {
    return 0
  }

  return (tileIndex * photoStride(photoCount)) % photoCount
}

function photoStride(photoCount: number): number {
  let stride = Math.min(3, Math.max(photoCount - 1, 1))
  while (stride > 1 && greatestCommonDivisor(stride, photoCount) !== 1) {
    stride -= 1
  }
  return stride
}

function greatestCommonDivisor(left: number, right: number): number {
  let a = Math.abs(left)
  let b = Math.abs(right)
  while (b !== 0) {
    const next = a % b
    a = b
    b = next
  }
  return a
}

export function globeRowCounts(count: number, gapWorld = defaultGlobeGap()): number[] {
  return createGlobeLayout(gapWorld, count).rows
}

export function createGlobeLayout(
  gapWorld: number,
  count = GLOBE_TILE_COUNT,
): GlobeLayout {
  const safeCount = Math.max(count, 0)
  const gap = Math.max(gapWorld, 0)
  if (safeCount === 0) {
    return { width: 0, height: 0, gap, rows: [], points: [] }
  }

  let best: PackedGlobe | null = null
  const minRows = safeCount < 8 ? 1 : 4
  const maxRows = Math.min(8, Math.max(minRows, safeCount))

  for (let rowCount = minRows; rowCount <= maxRows; rowCount += 1) {
    for (let step = 45; step <= 130; step += 1) {
      const height = step / 100
      const packed = packGlobeRows(safeCount, rowCount, height, gap)
      if (!packed) {
        continue
      }
      if (!best || packed.score < best.score) {
        best = packed
      }
    }
  }

  const packed = best ?? packGlobeRows(safeCount, Math.min(5, safeCount), TILE_SIZE, gap)
  if (!packed) {
    return fallbackGlobeLayout(safeCount, gap)
  }

  return {
    width: packed.height * GLOBE_CARD_ASPECT,
    height: packed.height,
    gap,
    rows: packed.rows,
    points: globePointsFromRows(packed.latitudes, packed.rows),
  }
}

export function createGlobePoints(
  count: number,
  gapWorld = defaultGlobeGap(),
): SpherePoint[] {
  return createGlobeLayout(gapWorld, count).points
}

export function globeGapWorld(
  viewportHeight: number,
  cameraDistance: number,
  fovDegrees: number,
): number {
  const visibleHeight =
    2 * Math.max(cameraDistance, 0.1) * Math.tan((Math.max(fovDegrees, 1) * Math.PI) / 360)
  return (GLOBE_GAP_PX / Math.max(viewportHeight, 1)) * visibleHeight
}

export function globeTileHeight(gapWorld: number, count = GLOBE_TILE_COUNT): number {
  return createGlobeLayout(gapWorld, count).height
}

export function globeNeighbourGaps(layout: GlobeLayout): number[] {
  const framedWidth = layout.width * FRAME_SCALE
  const framedHeight = layout.height * FRAME_SCALE
  const rows: SpherePoint[][] = []

  for (const point of layout.points) {
    const row = rows.find((group) => Math.abs((group[0]?.y ?? 0) - point.y) < 1e-5)
    if (row) {
      row.push(point)
    } else {
      rows.push([point])
    }
  }

  rows.sort((left, right) => (right[0]?.y ?? 0) - (left[0]?.y ?? 0))
  const gaps: number[] = []

  for (const row of rows) {
    const ordered = [...row].sort(
      (left, right) => Math.atan2(left.z, left.x) - Math.atan2(right.z, right.x),
    )
    for (let index = 0; index < ordered.length; index += 1) {
      const current = ordered[index]
      const next = ordered[(index + 1) % ordered.length]
      if (!current || !next || ordered.length < 2) {
        continue
      }
      const ring = Math.hypot(current.x, current.z)
      const angle = Math.atan2(next.z, next.x) - Math.atan2(current.z, current.x)
      const wrapped = Math.atan2(Math.sin(angle), Math.cos(angle))
      gaps.push(Math.abs(wrapped) * ring - framedWidth)
    }
  }

  for (let index = 1; index < rows.length; index += 1) {
    const upper = rows[index - 1]?.[0]
    const lower = rows[index]?.[0]
    if (!upper || !lower) {
      continue
    }
    const upperLat = Math.asin(Math.min(1, Math.max(-1, upper.y / GLOBE_RADIUS)))
    const lowerLat = Math.asin(Math.min(1, Math.max(-1, lower.y / GLOBE_RADIUS)))
    gaps.push(Math.abs(upperLat - lowerLat) * GLOBE_RADIUS - framedHeight)
  }

  return gaps
}

export function globeTileAxes(point: SpherePoint): {
  right: SpherePoint
  up: SpherePoint
  normal: SpherePoint
} {
  const length = Math.hypot(point.x, point.y, point.z) || 1
  const normal = {
    x: point.x / length,
    y: point.y / length,
    z: point.z / length,
  }
  let right = {
    x: normal.z,
    y: 0,
    z: -normal.x,
  }
  let rightLength = Math.hypot(right.x, right.y, right.z)
  if (rightLength < 1e-5) {
    right = { x: 1, y: 0, z: 0 }
    rightLength = 1
  }
  right = {
    x: right.x / rightLength,
    y: right.y / rightLength,
    z: right.z / rightLength,
  }
  const up = {
    x: normal.y * right.z - normal.z * right.y,
    y: normal.z * right.x - normal.x * right.z,
    z: normal.x * right.y - normal.y * right.x,
  }

  return { right, up, normal }
}

export function rotateY(point: SpherePoint, angle: number): SpherePoint {
  const cosine = Math.cos(angle)
  const sine = Math.sin(angle)
  return {
    x: point.x * cosine + point.z * sine,
    y: point.y,
    z: -point.x * sine + point.z * cosine,
  }
}

export function tileVariation(index: number): number {
  return 0.99 + unitHash(index) * 0.02
}

export function tileTwist(index: number): number {
  return (unitHash(index + 19) - 0.5) * 0.1
}

export function carouselPose(index: number, count: number, rotation: number): {
  angle: number
  emphasis: number
  depth: number
  yaw: number
  position: SpherePoint
} {
  const angle = rotation + (index / Math.max(count, 1)) * Math.PI * 2
  const wrapped = Math.atan2(Math.sin(angle), Math.cos(angle))
  const facing = Math.cos(wrapped)
  const emphasis = Math.exp(-((wrapped / 0.32) ** 2))
  const depth = (facing + 1) / 2

  return {
    angle,
    emphasis,
    depth,
    yaw: Math.sin(wrapped) * 0.78,
    position: {
      x: Math.sin(wrapped) * RING_RADIUS,
      y: CAROUSEL_Y,
      z: Math.cos(wrapped) * RING_RADIUS + emphasis * 0.55,
    },
  }
}

export function outwardControl(point: SpherePoint, lift: number): SpherePoint {
  const length = Math.hypot(point.x, point.y, point.z) || 1
  return {
    x: point.x + (point.x / length) * lift,
    y: point.y + (point.y / length) * lift,
    z: point.z + (point.z / length) * lift,
  }
}

export function quadraticBezier(
  start: SpherePoint,
  control: SpherePoint,
  end: SpherePoint,
  progress: number,
): SpherePoint {
  const inverse = 1 - progress
  return {
    x: inverse * inverse * start.x + 2 * inverse * progress * control.x + progress * progress * end.x,
    y: inverse * inverse * start.y + 2 * inverse * progress * control.y + progress * progress * end.y,
    z: inverse * inverse * start.z + 2 * inverse * progress * control.z + progress * progress * end.z,
  }
}

export const GLOBE_BLUR = 2.7

export function tileFocus(emphasis: number, progress: number): number {
  const revealed = 0.45 + emphasis * 0.55
  return 0.1 + (revealed - 0.1) * progress
}

export function tileBlur(emphasis: number, progress: number): number {
  return (1 - tileFocus(emphasis, progress)) * GLOBE_BLUR
}

export function frameOpacity(progress: number): number {
  const globeFrame = 0.5
  const carouselFrame = 0.72
  if (progress <= 0) {
    return globeFrame
  }
  const reveal = Math.max(0, (progress - 0.42) / 0.58)
  return globeFrame + (carouselFrame - globeFrame) * reveal
}

type PackedGlobe = {
  height: number
  rows: number[]
  latitudes: number[]
  score: number
}

function defaultGlobeGap(): number {
  return globeGapWorld(800, 11.15 - GLOBE_RADIUS, 30)
}

function packGlobeRows(
  count: number,
  rowCount: number,
  height: number,
  gap: number,
): PackedGlobe | null {
  const framedHeight = height * FRAME_SCALE
  const framedWidth = height * GLOBE_CARD_ASPECT * FRAME_SCALE
  const pitch = framedHeight + gap
  const latitudes = rowLatitudesForPitch(rowCount, pitch)
  if (!latitudes) {
    return null
  }

  const rows = assignRowCounts(count, latitudes, framedWidth + gap)
  if (!rows) {
    return null
  }

  const gaps = packedGaps(latitudes, rows, framedWidth, framedHeight)
  if (gaps.length === 0) {
    return null
  }

  const minGap = Math.min(...gaps)
  const maxGap = Math.max(...gaps)
  const mean = gaps.reduce((sum, value) => sum + value, 0) / gaps.length
  const variance = gaps.reduce((sum, value) => sum + (value - mean) ** 2, 0) / gaps.length
  const overlap = minGap < gap * 0.45 ? 8 : 0
  const span = Math.max(rowCount - 1, 0) * pitch
  const coverage = span / (Math.PI * GLOBE_RADIUS)
  const score =
    variance * 40 +
    Math.abs(mean - gap) * 2 +
    (maxGap - minGap) * 1.5 +
    overlap +
    Math.abs(coverage - 0.78) * 0.2

  return { height, rows, latitudes, score }
}

function rowLatitudesForPitch(rowCount: number, pitch: number): number[] | null {
  if (rowCount <= 1) {
    return [0]
  }

  const span = (rowCount - 1) * pitch
  if (span > Math.PI * GLOBE_RADIUS * 0.98) {
    return null
  }

  const start = span / 2
  const latitudes: number[] = []
  for (let row = 0; row < rowCount; row += 1) {
    const latitude = (start - row * pitch) / GLOBE_RADIUS
    if (Math.abs(latitude) > 1.38) {
      return null
    }
    latitudes.push(latitude)
  }
  return latitudes
}

function assignRowCounts(count: number, latitudes: number[], slotTarget: number): number[] | null {
  const rings = latitudes.map((latitude) => GLOBE_RADIUS * Math.cos(latitude))
  const rows = rings.map((ring) =>
    Math.max(3, Math.round((Math.PI * 2 * ring) / Math.max(slotTarget, 0.08))),
  )
  let assigned = rows.reduce((sum, value) => sum + value, 0)
  let guard = 0

  while (assigned !== count && guard < 200) {
    const direction = assigned < count ? 1 : -1
    let best = 0
    let bestScore = direction > 0 ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY

    for (let index = 0; index < rows.length; index += 1) {
      const tiles = rows[index] ?? 0
      const ring = rings[index] ?? 0
      if (tiles <= 0) {
        continue
      }
      const slot = (Math.PI * 2 * ring) / tiles
      const error = slot - slotTarget
      if (direction > 0) {
        if (error > bestScore) {
          best = index
          bestScore = error
        }
      } else if (tiles > 3 && error < bestScore) {
        best = index
        bestScore = error
      }
    }

    const current = rows[best]
    if (current === undefined || (direction < 0 && current <= 3)) {
      break
    }
    rows[best] = current + direction
    assigned += direction
    guard += 1
  }

  return assigned === count ? rows : null
}

function packedGaps(
  latitudes: number[],
  rows: number[],
  framedWidth: number,
  framedHeight: number,
): number[] {
  const gaps: number[] = []
  for (let index = 0; index < rows.length; index += 1) {
    const tiles = rows[index] ?? 0
    const latitude = latitudes[index] ?? 0
    if (tiles <= 0) {
      continue
    }
    const ring = GLOBE_RADIUS * Math.cos(latitude)
    gaps.push((Math.PI * 2 * ring) / tiles - framedWidth)
  }

  for (let index = 1; index < latitudes.length; index += 1) {
    const upper = latitudes[index - 1] ?? 0
    const lower = latitudes[index] ?? 0
    gaps.push(Math.abs(upper - lower) * GLOBE_RADIUS - framedHeight)
  }

  return gaps
}

function globePointsFromRows(latitudes: number[], rows: number[]): SpherePoint[] {
  const points: SpherePoint[] = []
  for (let row = 0; row < rows.length; row += 1) {
    const latitude = latitudes[row] ?? 0
    const tiles = rows[row] ?? 0
    const ring = Math.cos(latitude) * GLOBE_RADIUS
    const y = Math.sin(latitude) * GLOBE_RADIUS
    for (let index = 0; index < tiles; index += 1) {
      const theta = tiles === 0 ? 0 : (index / tiles) * Math.PI * 2
      points.push({
        x: Math.cos(theta) * ring,
        y,
        z: Math.sin(theta) * ring,
      })
    }
  }
  return points
}

function fallbackGlobeLayout(count: number, gap: number): GlobeLayout {
  const height = TILE_SIZE
  const width = height * GLOBE_CARD_ASPECT
  const rows = [count]
  return {
    width,
    height,
    gap,
    rows,
    points: globePointsFromRows([0], rows),
  }
}

function unitHash(index: number): number {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}
