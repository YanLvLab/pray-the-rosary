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
import { cameraCopy } from '../../i18n/camera'
import { usePrayerSession } from '../../prayer/PrayerContext'
import { useDevotion } from '../../devotion/DevotionContext'
import { focusObjectName } from './beadTracking'
import { RosaryCameraController, type ViewMode } from './RosaryCameraController'
import { ViewIcon } from './ViewIcon'

const initialTarget: [number,number,number] = [0,-.1,0]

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
  const [initialCamera] = useState(() => ({position:[0,-.1,14] as [number,number,number],fov:40,near:.025,far:100}))
  const {state, visuals, restoring} = usePrayerSession()
  const {startedAt} = useDevotion()
  const copy = cameraCopy[state.language]
  const [view, setView] = useState<{mode:ViewMode; command:number}>({mode:'smart',command:0})
  const fallback = <OriginalDisplay/>
  return <div className="scene-shell">
    <div className="cathedral-atmosphere" aria-hidden="true">
      <span className="cathedral-light"/><span className="stained-rays"><i/><i/><i/></span><span className="altar-candlelight"/>
    </div>
    {available ? <Canvas frameloop="demand"
      camera={initialCamera}
      dpr={[1, classic ? 1 : window.innerWidth <= 520 ? 1.5 : 1.75]} gl={{antialias:true,powerPreference:'high-performance'}}
      onCreated={({gl})=>{ gl.setClearColor('#160b12',0); gl.outputColorSpace=SRGBColorSpace; gl.toneMapping=ACESFilmicToneMapping }}>
      {classic ? fallback : <AssetBoundary fallback={fallback}>
        <Suspense fallback={fallback}><RefinedRosary/></Suspense>
      </AssetBoundary>}
      <OrbitControls ref={controlsRef} enablePan={false} enableDamping={!reduced} dampingFactor={.08} minDistance={1} maxDistance={19}
        minPolarAngle={.22} maxPolarAngle={Math.PI-.22} target={initialTarget} zoomToCursor autoRotate={false}/>
      <RosaryCameraController controlsRef={controlsRef} {...view}/>
      <CeremonyScene controlsRef={controlsRef}/>
    </Canvas> : <div className="webgl-fallback"><div className="fallback-cross">✧</div><h3>{t.fallbackTitle}</h3><p>{t.fallbackBody}</p></div>}
    <div className="scene-top"><span className="scene-dot"/>{t.sceneLabel}</div>
    {available && <div className="scene-view-controls" role="group" aria-label={copy.controls}>
      {(['smart','full','focus'] as const).map(mode=><button key={mode} type="button"
        title={copy[mode]} aria-label={copy[mode]} aria-pressed={mode === 'focus' ? undefined : mode === view.mode || (mode === 'smart' && view.mode === 'focus')}
        disabled={startedAt!==null || (mode==='focus' && (restoring || !focusObjectName(visuals.focus)))}
        onClick={()=>setView(previous=>({mode,command:previous.command+1}))}><ViewIcon mode={mode}/></button>)}
    </div>}
  </div>
}
