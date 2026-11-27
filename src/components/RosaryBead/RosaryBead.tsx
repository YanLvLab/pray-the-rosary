import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BeadData } from '../../utils/rosaryGeometry'

export const smallGeometry = new THREE.SphereGeometry(0.125, 20, 14)
export const largeGeometry = new THREE.SphereGeometry(0.172, 24, 16)
const capGeometry = new THREE.SphereGeometry(0.045, 10, 8)
const capMaterial = new THREE.MeshStandardMaterial({color:'#9b7842',metalness:0.9,roughness:0.32})

export function RosaryBead({bead}: {bead:BeadData}) {
  const ref=useRef<THREE.Mesh>(null)
  const material=useMemo(()=>new THREE.MeshPhysicalMaterial({color:bead.kind==='large'?'#591b27':'#48121f',metalness:0.05,roughness:0.2,clearcoat:1,clearcoatRoughness:0.13,transmission:0.12,thickness:0.65,ior:1.48,attenuationColor:'#5f081c',attenuationDistance:0.7}),[bead.kind])
  return <group position={bead.position} userData={{beadId:bead.id,kind:bead.kind,decade:bead.decade}}>
    <mesh ref={ref} name={bead.id} geometry={bead.kind==='large'?largeGeometry:smallGeometry} material={material} userData={{beadId:bead.id}} />
    <mesh geometry={capGeometry} material={capMaterial} position={[0,0,bead.kind==='large'?0.158:0.115]} scale={[1,1,0.27]} />
  </group>
}
