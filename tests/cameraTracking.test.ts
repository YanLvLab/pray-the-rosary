import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { beadMapping } from '../src/data/rosary/beadMapping'
import { ROSARY_BEADS } from '../src/utils/rosaryGeometry'
import { cameraOffset, easeTracking, focusObjectName, fullViewDistance } from '../src/components/RosaryScene/beadTracking'

test('the camera follows every mapped bead forwards and backwards without changing orbit distance or angle', () => {
  const positions = new Map(ROSARY_BEADS.map(bead => [bead.id, new Vector3(...bead.position)]))
  for (const aspect of [.58, .8, 1.2, 1.65, 2.1]) {
    for (const flipped of [false, true]) {
      const camera = new PerspectiveCamera(40, aspect, .025, 100)
      const target = new Vector3(0, -3, 0)
      camera.position.copy(target).add(new Vector3(flipped ? 1.1 : .4, .25, flipped ? -1.7 : 2.6))
      camera.lookAt(target)
      const startDistance = camera.position.distanceTo(target)
      const startRotation = camera.quaternion.clone()
      const forward = beadMapping.map(bead => bead.beadId)
      for (const id of [...forward, ...forward.slice().reverse()]) {
        const world = positions.get(id)!
        assert.equal(focusObjectName({kind:'bead',id}),id)
        const offset = cameraOffset(camera, world, false, .19)
        if (offset) {
          camera.position.add(offset)
          target.add(offset)
          camera.lookAt(target)
          camera.updateMatrixWorld()
        }
        const projected = world.clone().project(camera)
        assert.ok(Math.abs(projected.x) < .71 && Math.abs(projected.y) <= .60 && Math.abs(projected.z) <= 1, id)
        assert.ok(Math.abs(camera.position.distanceTo(target)-startDistance) < 1e-12, id)
        assert.ok(1-Math.abs(camera.quaternion.dot(startRotation)) < 1e-12, id)
      }
    }
  }
})

test('safe targets do not move the camera, but explicit focus uses the upper focal point', () => {
  const camera = new PerspectiveCamera(40, 1.2, .025, 100)
  camera.position.z = 3
  camera.lookAt(0, 0, 0)
  const point = new Vector3(.15, 0, 0)
  assert.equal(cameraOffset(camera, point, false, .19), null)
  const offset = cameraOffset(camera, point, true, .19)!
  camera.position.add(offset)
  camera.updateMatrixWorld()
  assert.ok(point.clone().project(camera).distanceTo(new Vector3(0,.18,point.clone().project(camera).z)) < 1e-12)
  assert.equal(focusObjectName({kind:'centerpiece'}),'central-medal')
  assert.equal(focusObjectName({kind:'crucifix'}),'crucifix')
  assert.equal(focusObjectName({kind:'mystery-panel',decade:1}),null)
  assert.equal(focusObjectName({kind:'decade-marker',decade:1}),null)
  assert.equal(easeTracking(0),0)
  assert.equal(easeTracking(.5),.5)
  assert.equal(easeTracking(1),1)
  assert.ok(fullViewDistance(.55) > fullViewDistance(1.4))
})
