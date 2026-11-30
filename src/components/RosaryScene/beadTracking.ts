import { PerspectiveCamera, Vector3 } from 'three'
import type { StepTarget } from '../../data/rosary/sequence'

export const fullTarget = new Vector3(0, -.1, 0)
export const trackingDuration = 550

export function fullViewDistance(aspect: number, fov = 40) {
  const tangent = Math.tan(fov * Math.PI / 360)
  return Math.max(14, 3.1 / (tangent * aspect * .83) + .5)
}

export function focusObjectName(target: StepTarget | null) {
  if (target?.kind === 'bead') return target.id
  if (target?.kind === 'crucifix') return 'crucifix'
  if (target?.kind === 'centerpiece') return 'central-medal'
  // Announcements and decade markers belong to the panel, not to a physical mesh.
  return null
}

export function cameraOffset(camera: PerspectiveCamera, world: Vector3, force: boolean, radius = 0) {
  camera.updateMatrixWorld()
  const local = world.clone().applyMatrix4(camera.matrixWorldInverse)
  const depth = -local.z
  const safeDepth = Math.max(depth, radius * 4 + camera.near * 4)
  const projected = world.clone().project(camera)
  const horizontal = Math.min(.70, .62 + camera.aspect * .08)
  const vertical = camera.aspect < .85 ? .54 : .60
  const px = camera.projectionMatrix.elements[0]
  const py = camera.projectionMatrix.elements[5]
  const nearDepth = Math.max(camera.near, depth - radius)
  const marginX = radius * px / nearDepth
  const marginY = radius * py / nearDepth
  if (!force && depth === safeDepth && Math.abs(projected.x) + marginX <= horizontal && Math.abs(projected.y) + marginY <= vertical) return null
  return new Vector3(local.x, local.y - .18 * safeDepth / py, safeDepth - depth).applyQuaternion(camera.quaternion)
}

export function easeTracking(time: number) {
  return time < .5 ? 4 * time ** 3 : 1 - (-2 * time + 2) ** 3 / 2
}
