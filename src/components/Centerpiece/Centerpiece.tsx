import * as THREE from 'three'
import {brightGold,gold,Ring} from '../RosaryModel/Metalwork'
const dark=new THREE.MeshStandardMaterial({color:'#2b1720',metalness:0.48,roughness:0.47})
export function Centerpiece(){return <group position={[0,-1.06,0]} name="central-medal">
  <mesh rotation={[Math.PI/2,0,0]} material={gold}><cylinderGeometry args={[0.28,0.28,0.075,32]}/></mesh>
  <mesh position={[0,0,0.044]} material={dark}><sphereGeometry args={[0.238,28,16,0,Math.PI*2,0,Math.PI]}/></mesh>
  <Ring position={[0,0,0.075]} radius={0.235}/>
  {/* A restrained Marian silhouette in shallow relief: halo, veiled head, and mantle. */}
  <mesh position={[0,0.084,0.115]} material={brightGold}><sphereGeometry args={[0.095,16,12]}/></mesh>
  <mesh position={[0,-0.081,0.117]} scale={[0.13,0.17,0.05]} material={brightGold}><sphereGeometry args={[1,20,14]}/></mesh>
  <mesh position={[0,0.039,0.146]} scale={[0.066,0.078,0.028]} material={dark}><sphereGeometry args={[1,16,12]}/></mesh>
  <Ring position={[0,0.28,0]} radius={0.075}/><Ring position={[0,-0.28,0]} radius={0.075}/>
 </group>}
