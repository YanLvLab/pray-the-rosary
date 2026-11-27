import * as THREE from 'three'
import {brightGold,gold,Ring,Link} from '../RosaryModel/Metalwork'
const ivory=new THREE.MeshStandardMaterial({color:'#bba788',metalness:0.16,roughness:0.67})
export function Crucifix(){return <group position={[0,-3.94,0]} name="crucifix">
  <Ring position={[0,0.66,0]} radius={0.085}/>
  <mesh material={gold}><boxGeometry args={[0.19,1.22,0.09]}/></mesh>
  <mesh position={[0,0.18,0]} material={gold}><boxGeometry args={[0.76,0.17,0.09]}/></mesh>
  <mesh position={[0,0.54,0.057]} material={brightGold}><boxGeometry args={[0.27,0.1,0.02]}/></mesh>
  {/* Corpus: visible head, torso, outstretched arms, loincloth and crossed feet. */}
  <mesh position={[0,0.285,0.115]} material={ivory}><sphereGeometry args={[0.082,12,10]}/></mesh>
  <mesh position={[0,0.02,0.118]} scale={[0.105,0.24,0.065]} material={ivory}><sphereGeometry args={[1,16,12]}/></mesh>
  <Link from={[-0.32,0.16,0.115]} to={[0,0.105,0.135]} radius={0.037}/><Link from={[0,0.105,0.135]} to={[0.32,0.16,0.115]} radius={0.037}/>
  <mesh position={[0,-0.175,0.155]} material={brightGold}><boxGeometry args={[0.21,0.075,0.045]}/></mesh>
  <Link from={[-0.065,-0.2,0.12]} to={[0.015,-0.45,0.12]} radius={0.035}/><Link from={[0.065,-0.2,0.12]} to={[-0.015,-0.45,0.14]} radius={0.035}/>
 </group>}
