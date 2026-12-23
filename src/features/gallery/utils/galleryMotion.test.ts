import { describe, expect, it } from 'vitest'
import {
  CAROUSEL_AUTOPLAY_SECONDS,
  easeEnter,
  frontIndex,
  nearestAngle,
  rotationForIndex,
  shouldAdvanceCarousel,
  tileProgress,
} from './galleryMotion.ts'
import { samplePhotos } from '../samplePhotos.ts'
import { CAROUSEL_Y, RING_RADIUS, carouselPose, photoIndexForTile, quadraticBezier } from './tileLayout.ts'

describe('gallery motion', () => {
  it('eases from the start to the end without stepping backwards', () => {
    expect(easeEnter(0)).toBeCloseTo(0, 4)
    expect(easeEnter(1)).toBeCloseTo(1, 4)

    let previous = 0
    for (let step = 1; step <= 10; step += 1) {
      const value = easeEnter(step / 10)
      expect(value).toBeGreaterThanOrEqual(previous)
      previous = value
    }
  })

  it('keeps the burst stagger inside the timeline', () => {
    expect(tileProgress(0, 4)).toBe(0)
    expect(tileProgress(1, 4)).toBeCloseTo(1, 4)
  })

  it('brings the requested carousel tile to the front by the short path', () => {
    const count = 16
    for (const index of [0, 1, 7, 15]) {
      const rotation = nearestAngle(0.2, rotationForIndex(index, count))
      expect(frontIndex(rotation, count)).toBe(index)
      expect(Math.abs(rotation - 0.2)).toBeLessThanOrEqual(Math.PI + 0.001)
    }
  })

  it('keeps the carousel on a compact ring that turns back into depth', () => {
    const front = carouselPose(0, 36, 0)
    const side = carouselPose(9, 36, 0)
    const back = carouselPose(18, 36, 0)

    expect(front.position.z).toBeGreaterThan(back.position.z)
    expect(front.position.z).toBeGreaterThan(RING_RADIUS)
    expect(back.position.z).toBeLessThan(0)
    expect(Math.abs(side.position.x)).toBeCloseTo(RING_RADIUS, 4)
    expect(Math.abs(side.position.x)).toBeLessThan(2.4)
    expect(front.depth).toBeGreaterThan(side.depth)
    expect(side.depth).toBeGreaterThan(back.depth)
    expect(Math.abs(side.yaw)).toBeGreaterThan(0.6)
    expect(Math.abs(side.yaw)).toBeLessThan(Math.PI / 2)
    expect(Math.abs(back.yaw)).toBeLessThan(Math.PI * 0.6)
    expect(Math.cos(front.yaw)).toBeCloseTo(1, 5)
    expect(front.position.y).toBe(CAROUSEL_Y)
    expect(side.position.y).toBe(CAROUSEL_Y)
  })

  it('travels from the globe point to the carousel point', () => {
    const start = { x: 0, y: 0, z: 1 }
    const control = { x: 0, y: 1, z: 1 }
    const end = { x: 2, y: 0, z: 0 }

    expect(quadraticBezier(start, control, end, 0)).toEqual(start)
    expect(quadraticBezier(start, control, end, 1)).toEqual(end)
  })

  it('advances the carousel only after the idle hold', () => {
    expect(CAROUSEL_AUTOPLAY_SECONDS).toBe(1.5)
    expect(shouldAdvanceCarousel(CAROUSEL_AUTOPLAY_SECONDS - 0.01)).toBe(false)
    expect(shouldAdvanceCarousel(CAROUSEL_AUTOPLAY_SECONDS)).toBe(true)
  })

  it('gives neighbouring tiles different sample photographs', () => {
    expect(photoIndexForTile(0, 8)).not.toBe(photoIndexForTile(1, 8))
    expect(photoIndexForTile(3, 8)).toBe(1)
  })

  it('uses every gallery photograph across the globe tiles', () => {
    const photoCount = samplePhotos.length
    const used = new Set(
      Array.from({ length: 50 }, (_, tileIndex) => photoIndexForTile(tileIndex, photoCount)),
    )

    expect(used.size).toBe(photoCount)
    expect(photoIndexForTile(0, photoCount)).not.toBe(photoIndexForTile(1, photoCount))
  })

  it('gives each of the fifty gallery photographs its own globe tile', () => {
    const used = new Set(Array.from({ length: 50 }, (_, tileIndex) => photoIndexForTile(tileIndex, 50)))
    expect(used.size).toBe(50)
  })
})
