import {useReducedMotion} from '../../devotion/motion'
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Group, Mesh, MeshStandardMaterial, Raycaster, Vector2 } from 'three'
import { ROSARY_BEADS } from '../../utils/rosaryGeometry'
import { usePrayerSession } from '../../prayer/PrayerContext'
import type { BeadVisualState } from '../../prayer/session'

type Lighting = {base:MeshStandardMaterial; lit:MeshStandardMaterial; state:Exclude<BeadVisualState,'inactive'>}
function staticIntensity(status:Lighting['state']){
  return status==='completed'?.23:status==='active-completed'?.44:.52
}
export function PrayerVisuals({children}:{children:ReactNode}){
  const root=useRef<Group>(null)
  const {state,visuals,dispatch,restoring,resume}=usePrayerSession()
  const session=useRef({restoring,resume})
  useLayoutEffect(()=>{session.current={restoring,resume}},[restoring,resume])
  const {gl,camera,invalidate}=useThree()
  const beads=useRef(new Map<string,Mesh>())
  const focusMeshes=useRef(new Map<string,Mesh[]>())
  const lighting=useRef(new Map<Mesh,Lighting>())
  const animated=useRef<Lighting[]>([])
  const reduced=useReducedMotion()
  useLayoutEffect(()=>{invalidate()},[reduced,invalidate])
  useLayoutEffect(()=>{
    const group=root.current!
    const sockets=new Map<string,Mesh[]>()
    const objects=new Map<string,Mesh>()
    for(const {id} of ROSARY_BEADS){
      const object=group.getObjectByName(id)
      if(object instanceof Mesh) objects.set(id,object)
    }
    for(const [kind,name] of [['crucifix','crucifix'],['centerpiece','central-medal']]){
      const meshes:Mesh[]=[]
      group.getObjectByName(name)?.traverse(object=>{if(object instanceof Mesh) meshes.push(object)})
      sockets.set(kind,meshes)
    }
    beads.current=objects
    focusMeshes.current=sockets
    const installed=lighting.current
    return ()=>{
      for(const [mesh,item] of installed){mesh.material=item.base;item.lit.dispose()}
      installed.clear()
      animated.current=[]
    }
  },[])
  useLayoutEffect(()=>{
    const desired=new Map<Mesh,Exclude<BeadVisualState,'inactive'>>()
    for(const [id,status] of visuals.beadStates){
      const mesh=beads.current.get(id)
      if(mesh && status!=='inactive') desired.set(mesh,status)
    }
    const focus=visuals.focus?.kind
    if(focus) for(const mesh of focusMeshes.current.get(focus)??[]) desired.set(mesh,state.sessionStatus==='completed'?'completed':'active')
    for(const [mesh,item] of lighting.current){
      if(!desired.has(mesh)){mesh.material=item.base;item.lit.dispose();lighting.current.delete(mesh)}
    }
    animated.current=[]
    for(const [mesh,status] of desired){
      let item=lighting.current.get(mesh)
      if(!item){
        if(!(mesh.material instanceof MeshStandardMaterial)) continue
        const clone=mesh.material.clone()
        clone.emissive.set('#ffb266')
        clone.emissiveIntensity=staticIntensity(status)
        item={base:mesh.material,lit:clone,state:status}
        lighting.current.set(mesh,item)
        mesh.material=clone
      }else if(item.state!==status){
        item.state=status
        item.lit.emissiveIntensity=staticIntensity(status)
      }
      if(status!=='completed') animated.current.push(item)
    }
    invalidate()
  },[visuals,state.sessionStatus,invalidate])
  useFrame(({clock})=>{
    if(!animated.current.length) return
    for(const item of animated.current){
      const pulse=reduced?0:.13*Math.sin(clock.elapsedTime*1.65)
      item.lit.emissiveIntensity=staticIntensity(item.state)+pulse
    }
    if(!reduced) invalidate()
  })
  useEffect(()=>{
    const canvas=gl.domElement
    const raycaster=new Raycaster()
    const points=new Vector2()
    const pointers=new Set<number>()
    let gesture:{id:number;x:number;y:number;moved:boolean}|null=null
    function down(event:PointerEvent){
      pointers.add(event.pointerId)
      if(pointers.size===1 && event.button===0) gesture={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false}
      else if(gesture) gesture.moved=true
    }
    function move(event:PointerEvent){
      if(gesture?.id===event.pointerId && Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>5) gesture.moved=true
    }
    function finish(event:PointerEvent){
      pointers.delete(event.pointerId)
      if(gesture?.id!==event.pointerId) return
      const click=!gesture.moved && Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<=5 && event.type==='pointerup'
      gesture=null
      if(!click || session.current.restoring) return
      const box=canvas.getBoundingClientRect()
      if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) return
      points.set((event.clientX-box.left)/box.width*2-1,1-(event.clientY-box.top)/box.height*2)
      raycaster.setFromCamera(points,camera)
      const hit=raycaster.intersectObjects([...beads.current.values()],false)[0]
      if(hit) dispatch({type:'bead',id:hit.object.name})
    }
    canvas.addEventListener('pointerdown',down)
    window.addEventListener('pointermove',move,true)
    window.addEventListener('pointerup',finish,true)
    window.addEventListener('pointercancel',finish,true)
    return ()=>{
      canvas.removeEventListener('pointerdown',down)
      window.removeEventListener('pointermove',move,true)
      window.removeEventListener('pointerup',finish,true)
      window.removeEventListener('pointercancel',finish,true)
    }
  },[gl,camera,dispatch])
  return <group ref={root}>{children}</group>
}
