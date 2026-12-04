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

declare const __ROSARY_MODEL_REVISION__: string

export function RefinedRosary() {
  const {scene} = useLoader(GLTFLoader, import.meta.env.BASE_URL + 'models/sanctum-corpus-refined.glb?v=' + __ROSARY_MODEL_REVISION__,
    loader => loader.setMeshoptDecoder(MeshoptDecoder))
  for (const {id} of ROSARY_BEADS) {
    if (!(scene.getObjectByName(id) instanceof Mesh)) throw Error('Missing GLB bead: '+id)
  }
  return <>
    <PrayerVisuals><primitive object={scene} dispose={null}/></PrayerVisuals>
    <JewelryStudio/>
  </>
}
