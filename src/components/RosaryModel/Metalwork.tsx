import * as THREE from 'three'
export const gold=new THREE.MeshStandardMaterial({color:'#9b7440',metalness:0.84,roughness:0.35})
export const brightGold=new THREE.MeshStandardMaterial({color:'#c8a66b',metalness:0.8,roughness:0.27})
export function Link({from,to,radius=0.018}: {from:[number,number,number];to:[number,number,number];radius?:number}) {
 const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),d=new THREE.Vector3().subVectors(b,a)
 const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())
 return <mesh position={a.add(b).multiplyScalar(0.5)} quaternion={q} material={gold}><cylinderGeometry args={[radius,radius,d.length(),6]} /></mesh>
}
export function Ring({position,radius=0.14}: {position:[number,number,number];radius?:number}) {return <mesh position={position} material={brightGold}><torusGeometry args={[radius,0.025,7,20]}/></mesh>}
