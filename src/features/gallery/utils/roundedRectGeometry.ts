import { PlaneGeometry } from 'three'

export function createTileGeometry(segments = 16): PlaneGeometry {
  return new PlaneGeometry(1, 1, segments, segments)
}
