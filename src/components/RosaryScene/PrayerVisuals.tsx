import {glow,useAppearance} from '../../appearance/Appearance'
import {useReducedMotion} from '../../devotion/motion'
import { useEffect, useLayoutEffect, useRef, useMemo, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CanvasTexture, Group, Mesh, MeshStandardMaterial, Raycaster, Sprite, Vector2, Vector3 } from 'three'
import { ROSARY_BEADS } from '../../utils/rosaryGeometry'
import { usePrayerSession } from '../../prayer/PrayerContext'
import type { BeadVisualState } from '../../prayer/session'
import {useDevotion} from '../../devotion/DevotionContext'
import {interruptPilgrim} from '../../devotion/pilgrimTiming'
import {completedDecades,decadeGlowMs,fadeMs,glowLevel,lightLevel} from './lightPath'

type Lighting = {base:MeshStandardMaterial; lit:MeshStandardMaterial; state:Exclude<BeadVisualState,'inactive'>; from:number; start:number}
const beadDecades=new Map(ROSARY_BEADS.map(bead=>[bead.id,bead.decade]))

function createHalo() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(64,64,0,64,64,64)
  for (const [stop, alpha] of [[0,0],[.20,0],[.32,.4],[.39,.25],[.42,1],[.47,1],[.5,.35],[1,0]]) {
    gradient.addColorStop(stop, `rgba(255,255,255,${alpha})`)
  }
  ctx.fillStyle = gradient
  ctx.fillRect(0,0,128,128)
  return new CanvasTexture(canvas)
}

export function PrayerVisuals({children}:{children:ReactNode}){
  const {theme}=useAppearance()
  const root=useRef<Group>(null)
  const halo=useRef<Sprite>(null)
  const haloMap=useMemo(createHalo,[])
  const haloPoint=useMemo(()=>new Vector3(),[])
  const haloSize=useRef(.76)
  useEffect(()=>()=>haloMap.dispose(),[haloMap])
  const {state,steps,visuals,dispatch,restoring,resume}=usePrayerSession()
  const {startedAt}=useDevotion()
  const session=useRef({restoring,resume})
  useLayoutEffect(()=>{session.current={restoring,resume}},[restoring,resume])
  const {gl,camera,invalidate}=useThree()
  const beads=useRef(new Map<string,Mesh>())
  const focusMeshes=useRef(new Map<string,Mesh[]>())
  const lighting=useRef(new Map<Mesh,Lighting>())
  const previous=useRef<{id:string;group:string;decades:Set<number>}|null>(null)
  const decadePulse=useRef(new Map<number,number>())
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
      previous.current=null
      decadePulse.current.clear()
    }
  },[])
  useLayoutEffect(()=>{
    if(startedAt!==null)return
    const now=performance.now()
    const decades=completedDecades(steps,state.completedStepIds)
    const prior=previous.current
    if(prior?.id!==state.sessionId||prior.group!==state.selectedMysteryId||reduced||restoring){
      decadePulse.current.clear()
    }else{
      for(const decade of decades){
        if(!prior.decades.has(decade))decadePulse.current.set(decade,now)
      }
    }
    previous.current={id:state.sessionId,group:state.selectedMysteryId,decades}
    const desired=new Map<Mesh,Exclude<BeadVisualState,'inactive'>>()
    for(const [id,status] of visuals.beadStates){
      const mesh=beads.current.get(id)
      if(mesh && status!=='inactive') desired.set(mesh,status)
    }
    const focus=visuals.focus?.kind
    const active = visuals.focus?.kind === 'bead' ? beads.current.get(visuals.focus.id) : undefined
    if (halo.current) {
      halo.current.visible = !!active && !restoring && state.sessionStatus === 'praying'
      if (active) {
        active.getWorldPosition(halo.current.position)
        root.current!.worldToLocal(halo.current.position)
        haloSize.current = active.name.endsWith('our-father') ? .94 : .76
        halo.current.material.opacity = .95
      }
    }
    if(focus) for(const mesh of focusMeshes.current.get(focus)??[]) desired.set(mesh,state.sessionStatus==='completed'?'completed':'active')
    for(const [mesh,item] of lighting.current){
      if(!desired.has(mesh)){mesh.material=item.base;item.lit.dispose();lighting.current.delete(mesh)}
    }
    for(const [mesh,status] of desired){
      let item=lighting.current.get(mesh)
      if(!item){
        if(!(mesh.material instanceof MeshStandardMaterial)) continue
        const clone=mesh.material.clone()
        clone.emissive.set(glow[theme])
        const from=reduced||status==='completed'?glowLevel[status]:0
        clone.emissiveIntensity=from
        item={base:mesh.material,lit:clone,state:status,from,start:now}
        lighting.current.set(mesh,item)
        mesh.material=clone
      }else if(item.state!==status){
        item.from=item.lit.emissiveIntensity
        item.start=now
        item.state=status
      }
      item.lit.emissive.set(glow[theme])
      if(reduced)item.lit.emissiveIntensity=glowLevel[status]
    }
    invalidate()
  },[visuals,steps,state.sessionId,state.selectedMysteryId,state.completedStepIds,state.sessionStatus,startedAt,restoring,reduced,theme,invalidate])
  useFrame(({size})=>{
    // Even in full view the luminous ring needs a readable screen-space diameter.
    if (halo.current?.visible && size.height > 0) {
      halo.current.getWorldPosition(haloPoint)
      const depth = -haloPoint.applyMatrix4(camera.matrixWorldInverse).z
      const unitsPerPixel = 2 * depth / (size.height * camera.projectionMatrix.elements[5])
      halo.current.scale.setScalar(Math.max(haloSize.current, 34 * unitsPerPixel))
    }
    if(reduced||startedAt!==null)return
    const now=performance.now()
    if (halo.current?.visible) halo.current.material.opacity = .9 + .1 * Math.sin(now / 550)
    for(const [decade,start] of decadePulse.current){
      if(now-start>=decadeGlowMs)decadePulse.current.delete(decade)
    }
    let moving=false
    for(const [mesh,item] of lighting.current){
      const start=decadePulse.current.get(beadDecades.get(mesh.name)??0)
      const elapsed=now-item.start
      const breathe=item.state!=='completed'
      const level=lightLevel(item.from,glowLevel[item.state],elapsed,breathe,start===undefined?-1:now-start)
      if(item.lit.emissiveIntensity!==level)item.lit.emissiveIntensity=level
      moving ||= breathe||elapsed<fadeMs||start!==undefined
    }
    if(moving)invalidate()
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
      if(hit){
        interruptPilgrim()
        dispatch({type:'bead',id:hit.object.name})
      }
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
  return <group ref={root}>
    {children}
    <sprite ref={halo} visible={false} renderOrder={3}>
      <spriteMaterial map={haloMap} color="#ffe59d" transparent depthWrite={false} toneMapped={false}/>
    </sprite>
  </group>
}
