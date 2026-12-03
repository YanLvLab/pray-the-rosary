import {useLayoutEffect,useRef,type RefObject} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {Mesh,MeshStandardMaterial,PointLight,Vector3} from 'three'
import {beadMapping} from '../data/rosary/beadMapping'
import {useDevotion} from './DevotionContext'
import {cueStrength,illuminationMs} from './model'
import {beadGlowColor} from '../components/RosaryScene/lightPath'

type CameraControls={enabled:boolean;target:Vector3;update():unknown}
type AnimatedBead={mesh:Mesh;base:MeshStandardMaterial;glow:MeshStandardMaterial}
export function CeremonyScene({controlsRef}:{controlsRef:RefObject<CameraControls|null>}){
  const {startedAt}=useDevotion()
  const {scene,camera,gl,invalidate}=useThree()
  const light=useRef<PointLight>(null)
  const running=useRef<{beads:(AnimatedBead|null)[];from:Vector3;target:Vector3;controls:CameraControls;enabled:boolean}|null>(null)
  useLayoutEffect(()=>{
    const controls=controlsRef.current
    if(startedAt===null||!controls)return
    const beads=beadMapping.map(({beadId})=>{
      const mesh=scene.getObjectByName(beadId)
      if(!(mesh instanceof Mesh)||!(mesh.material instanceof MeshStandardMaterial))return null
      const base=mesh.material
      const glow=base.clone()
      glow.emissive.set('#ffbe75')
      glow.emissiveIntensity=.055
      mesh.material=glow
      return {mesh,base,glow}
    })
    const animation={beads,from:camera.position.clone(),target:controls.target.clone(),controls,enabled:controls.enabled}
    const crossMaterials=new Map<MeshStandardMaterial,number>()
    scene.getObjectByName('crucifix')?.traverse(object=>{
      if(object instanceof Mesh && object.material instanceof MeshStandardMaterial && object.material.emissive.getHexString()===beadGlowColor.slice(1))
        crossMaterials.set(object.material,object.material.emissiveIntensity)
    })
    for(const material of crossMaterials.keys())material.emissiveIntensity=.07
    const pointerEvents=gl.domElement.style.pointerEvents
    gl.domElement.style.pointerEvents='none'
    running.current=animation
    controls.enabled=false
    invalidate()
    return ()=>{
      for(const bead of beads)if(bead){
        if(bead.mesh.material===bead.glow)bead.mesh.material=bead.base
        bead.glow.dispose()
      }
      camera.position.copy(animation.from)
      controls.target.copy(animation.target)
      controls.update()
      controls.enabled=animation.enabled
      gl.domElement.style.pointerEvents=pointerEvents
      for(const [material,intensity] of crossMaterials)material.emissiveIntensity=intensity
      if(light.current)light.current.intensity=0
      running.current=null
      invalidate()
    }
  },[startedAt,scene,camera,gl,controlsRef,invalidate])
  const goal=useRef(new Vector3(.22,-3.86,2.65))
  const cross=useRef(new Vector3(0,-3.94,0))
  useFrame(()=>{
    const animation=running.current
    if(!animation||startedAt===null)return
    const elapsed=performance.now()-startedAt
    for(let i=0;i<animation.beads.length;i++){
      const bead=animation.beads[i]
      if(bead)bead.glow.emissiveIntensity=.055+.34*cueStrength(elapsed,i)
    }
    if(elapsed>=illuminationMs){
      const progress=Math.min(1,(elapsed-illuminationMs)/2100)
      const ease=progress*progress*(3-2*progress)
      camera.position.lerpVectors(animation.from,goal.current,ease)
      animation.controls.target.lerpVectors(animation.target,cross.current,ease)
      camera.lookAt(animation.controls.target)
      if(light.current)light.current.intensity=.65*ease
    }
    invalidate()
  })
  return <pointLight ref={light} position={[.38,-3.59,.42]} color="#ffcd89" intensity={0} distance={1.8}/>
}
