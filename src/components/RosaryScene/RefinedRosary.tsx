import { PrayerVisuals } from './PrayerVisuals'
import { Component, type ReactNode } from 'react'
import { useLoader } from '@react-three/fiber'
import { Mesh } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { ROSARY_BEADS } from '../../utils/rosaryGeometry'
import { JewelryStudio } from './JewelryStudio'

export class AssetBoundary extends Component<{children: ReactNode; fallback: ReactNode}, {failed: boolean}> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export function preferOriginalModel() {
  const override = new URLSearchParams(window.location.search).get('model')
  if (override === 'classic') return true
  const device = navigator as Navigator & {deviceMemory?: number; connection?: {saveData?: boolean}}
  return override !== 'refined' && (device.connection?.saveData === true || (device.deviceMemory ?? 8) <= 2)
}

export function RefinedRosary() {
  const {scene} = useLoader(GLTFLoader, import.meta.env.BASE_URL + 'models/sanctum-corpus-refined.glb',
    loader => loader.setMeshoptDecoder(MeshoptDecoder))
  for (const {id} of ROSARY_BEADS) {
    if (!(scene.getObjectByName(id) instanceof Mesh)) throw Error('Missing GLB bead: '+id)
  }
  return <>
    <PrayerVisuals><primitive object={scene} dispose={null}/></PrayerVisuals>
    <JewelryStudio/>
  </>
}
