import { useLayoutEffect, useRef, type ComponentRef, type RefObject } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Box3, Mesh, PerspectiveCamera, Vector3 } from 'three'
import { usePrayerSession } from '../../prayer/PrayerContext'
import { useDevotion } from '../../devotion/DevotionContext'
import { cameraOffset, easeTracking, focusObjectName, fullTarget, fullViewDistance, trackingDuration } from './beadTracking'

export type ViewMode = 'smart' | 'full' | 'focus'
type Controls = ComponentRef<typeof OrbitControls>
type Pose = { position: Vector3; target: Vector3 }
type Transition = { from: Pose; to: Pose; start: number }

export function RosaryCameraController({ controlsRef, mode, command }: {
  controlsRef: RefObject<Controls | null>
  mode: ViewMode
  command: number
}) {
  const { camera, scene, invalidate, size } = useThree()
  const { visuals, restoring, state } = usePrayerSession()
  const { reduced, startedAt } = useDevotion()
  const transition = useRef<Transition | null>(null)
  const interacting = useRef(false)
  const manualZoom = useRef(false)
  const gestureDistance = useRef(0)
  const retry = useRef<(() => void) | null>(null)
  const previous = useRef({ command: -1, width: 0, height: 0 })
  const name = restoring ? null : focusObjectName(visuals.focus)
  const step = state.currentStepIndex

  useLayoutEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const start = () => {
      gestureDistance.current = camera.position.distanceTo(controls.target)
      interacting.current = true
      transition.current = null
      retry.current = null
    }
    const end = () => {
      if (Math.abs(camera.position.distanceTo(controls.target) - gestureDistance.current) > .01) {
        manualZoom.current = true
      }
      interacting.current = false
      const pending = retry.current
      retry.current = null
      pending?.()
    }
    controls.addEventListener('start', start)
    controls.addEventListener('end', end)
    return () => {
      controls.removeEventListener('start', start)
      controls.removeEventListener('end', end)
      transition.current = null
      retry.current = null
    }
  }, [controlsRef,camera])

  useLayoutEffect(() => {
    const controls = controlsRef.current
    if (!controls || !(camera instanceof PerspectiveCamera)) return
    const first = previous.current.command === -1
    const requested = previous.current.command !== command
    const resized = previous.current.width !== size.width || previous.current.height !== size.height
    const compact = window.matchMedia('(max-width:850px), (orientation:landscape) and (max-height:540px)').matches
    if (requested || !compact || !state.currentStepIndex) manualZoom.current = false
    previous.current = { command, width: size.width, height: size.height }
    transition.current = null
    retry.current = null
    if (startedAt !== null) return

    const follow = () => {
      if (!controls.enabled) return
      const overview = () => ({
        position: fullTarget.clone().add(new Vector3(0, 0, fullViewDistance(camera.aspect, camera.fov))),
        target: fullTarget.clone(),
      })
      if (first) {
        camera.position.copy(overview().position)
        controls.target.copy(fullTarget)
        controls.update()
        invalidate()
      }
      let to: Pose
      if ((mode === 'full' && (requested || resized)) || (compact && state.sessionStatus === 'idle')) {
        to = overview()
      } else {
        if (mode === 'full' || !name) return
        const object = scene.getObjectByName(name)
        if (!object) return
        object.updateWorldMatrix(true, true)
        const world = object instanceof Mesh ? object.getWorldPosition(new Vector3()) : new Box3().setFromObject(object).getCenter(new Vector3())
        const radius = object instanceof Mesh && visuals.focus?.kind === 'bead' ? .19 : 0
        const explicit=mode==='focus'&&requested
        if (compact) {
          // Translate along the chain without resetting the user's orbit or pinch distance.
          const orbit = camera.position.clone().sub(controls.target)
          if (!manualZoom.current) {
            const span = visuals.focus?.kind === 'bead' ? 3.15 : 3.9
            orbit.setLength(span / (2 * Math.tan(camera.fov * Math.PI / 360)))
          }
          to = {position: world.clone().add(orbit), target: world}
        } else {
          if(!explicit&&visuals.focus?.kind!=='bead')return
          const offset = cameraOffset(camera, world, explicit, radius)
          if (!offset) return
          to = { position: camera.position.clone().add(offset), target: controls.target.clone().add(offset) }
        }
      }
      if (reduced || first) {
        camera.position.copy(to.position)
        controls.target.copy(to.target)
        controls.update()
      } else {
        transition.current = { from: { position: camera.position.clone(), target: controls.target.clone() }, to, start: performance.now() }
      }
      invalidate()
    }
    if (interacting.current) retry.current = follow
    else follow()
  }, [camera, scene, controlsRef, invalidate, mode, command, name, step, reduced, startedAt, size.width, size.height, visuals.focus?.kind, state.sessionStatus])

  useFrame(() => {
    const animation = transition.current
    const controls = controlsRef.current
    if (!animation || !controls?.enabled) return
    const time = Math.min(1, (performance.now() - animation.start) / trackingDuration)
    const mix = easeTracking(time)
    camera.position.lerpVectors(animation.from.position, animation.to.position, mix)
    controls.target.lerpVectors(animation.from.target, animation.to.target, mix)
    camera.lookAt(controls.target)
    if (time === 1) transition.current = null
    else invalidate()
  })
  return null
}
