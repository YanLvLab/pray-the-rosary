import {useReducedMotion} from '../../devotion/motion'
import { CeremonyScene } from '../../devotion/CeremonyScene'
import { PrayerVisuals } from './PrayerVisuals'
import { Suspense, useRef, useState, type ComponentRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import { RosaryModel } from '../RosaryModel/RosaryModel'
import { AssetBoundary, preferOriginalModel, RefinedRosary } from './RefinedRosary'
import type { Dictionary } from '../../i18n/dictionaries'

function webglAvailable() {
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(context)
  } catch { return false }
}

function OriginalDisplay() {
  return <>
    <ambientLight intensity={1.45} color="#e7c7a0"/>
    <directionalLight position={[-3,5,7]} intensity={3.3} color="#ffd6a0"/>
    <pointLight position={[3,-2,4]} intensity={32} distance={13} color="#b56240"/>
    <PrayerVisuals><RosaryModel/></PrayerVisuals>
  </>
}

export function RosaryScene({t}: {t: Dictionary}) {
  const reduced=useReducedMotion()
  const [available] = useState(webglAvailable)
  const [classic] = useState(preferOriginalModel)
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  function resetView() {
    const controls = controlsRef.current
    if (!controls) return
    controls.enableDamping = false
    controls.update()
    controls.target0.set(0, -.1, 0)
    controls.reset()
    controls.enableDamping = !reduced
  }
  const fallback = <OriginalDisplay/>
  return <div className="scene-shell">
    {available ? <Canvas frameloop="demand"
      camera={{position:[0,-.1,window.innerWidth<=520?16.4:14],fov:40,near:.025,far:100}}
      dpr={[1, classic ? 1 : window.innerWidth <= 520 ? 1.5 : 1.75]} gl={{antialias:true,powerPreference:'high-performance'}}
      onCreated={({gl})=>{ gl.setClearColor('#160b12',0); gl.outputColorSpace=SRGBColorSpace; gl.toneMapping=ACESFilmicToneMapping }}>
      {classic ? fallback : <AssetBoundary fallback={fallback}>
        <Suspense fallback={fallback}><RefinedRosary/></Suspense>
      </AssetBoundary>}
      <OrbitControls ref={controlsRef} enablePan={false} enableDamping={!reduced} dampingFactor={.08} minDistance={1} maxDistance={19}
        minPolarAngle={.22} maxPolarAngle={Math.PI-.22} target={[0,-.1,0]} zoomToCursor autoRotate={false}/>
      <CeremonyScene controlsRef={controlsRef}/>
    </Canvas> : <div className="webgl-fallback"><div className="fallback-cross">✧</div><h3>{t.fallbackTitle}</h3><p>{t.fallbackBody}</p></div>}
    <div className="scene-top"><span className="scene-dot"/>{t.sceneLabel}</div>
    <div className="scene-bottom"><span>{t.sceneHint}</span>{available&&<button type="button" onClick={resetView}>{t.viewReset} ↗</button>}</div>
  </div>
}
