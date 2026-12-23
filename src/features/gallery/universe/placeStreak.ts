import { Matrix4, Vector3, type Mesh, type Vector3 as Vector3Type } from 'three'
import type { StreakFlight } from './universeLayout.ts'

export type StreakScratch = {
  forward: Vector3
  toCamera: Vector3
  side: Vector3
  normal: Vector3
  basis: Matrix4
}

export function createStreakScratch(): StreakScratch {
  return {
    forward: new Vector3(),
    toCamera: new Vector3(),
    side: new Vector3(),
    normal: new Vector3(),
    basis: new Matrix4(),
  }
}

export function placeStreak(
  mesh: Mesh,
  flight: StreakFlight,
  cameraPosition: Vector3Type,
  scratch: StreakScratch,
): void {
  scratch.forward.set(flight.velocity.x, flight.velocity.y, flight.velocity.z)
  const speed = scratch.forward.length()
  if (speed < 1e-4 || flight.length < 1e-4) {
    mesh.visible = false
    return
  }

  scratch.forward.multiplyScalar(1 / speed)
  scratch.toCamera.set(
    cameraPosition.x - flight.head.x,
    cameraPosition.y - flight.head.y,
    cameraPosition.z - flight.head.z,
  )
  if (scratch.toCamera.lengthSq() < 1e-6) {
    scratch.toCamera.set(0, 0, 1)
  } else {
    scratch.toCamera.normalize()
  }

  scratch.normal.copy(scratch.toCamera)
  scratch.normal.addScaledVector(scratch.forward, -scratch.toCamera.dot(scratch.forward))
  if (scratch.normal.lengthSq() < 1e-6) {
    scratch.normal.set(0, 1, 0)
  }
  scratch.normal.normalize()
  scratch.side.crossVectors(scratch.normal, scratch.forward).normalize()
  scratch.basis.makeBasis(scratch.forward, scratch.side, scratch.normal)
  mesh.quaternion.setFromRotationMatrix(scratch.basis)

  const half = flight.length * 0.5
  mesh.position.set(
    flight.head.x - scratch.forward.x * half,
    flight.head.y - scratch.forward.y * half,
    flight.head.z - scratch.forward.z * half,
  )
  mesh.scale.set(flight.length, flight.thickness, 1)
  mesh.visible = true
}
