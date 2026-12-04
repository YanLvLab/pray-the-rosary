import {MotionContext,parseMotionPreference,resolveMotion,useSystemReducedMotion,type MotionPreference} from './motion'
import {createContext,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from 'react'
import {usePrayerSession} from '../prayer/PrayerContext'
import {ceremonyPhase,eligibleForCeremony,focusMs,illuminationMs,type CompletionPhase} from './model'

type Preferences={scriptural:boolean;seconds:0|30|60|120;focusDefault:boolean;showMystery:boolean;animate:boolean;motion:MotionPreference}
const defaults:Preferences={scriptural:false,seconds:0,focusDefault:false,showMystery:true,animate:true,motion:'system'}
function load(storagePrefix: string){
  try{
    const saved=JSON.parse(localStorage.getItem(storagePrefix+'sanctum-devotion-v1')??'null')
    const settings={...defaults}
    for(const key of ['scriptural','focusDefault','showMystery','animate'] as const)
      if(typeof saved?.[key]==='boolean')settings[key]=saved[key]
    if([0,30,60,120].includes(saved?.seconds)) settings.seconds=saved.seconds
    settings.motion=parseMotionPreference(saved?.motion,saved?.reduce)
    return settings
  }catch{return defaults}
}
function useDevotionState(storagePrefix: string){
  const {state,steps,visuals}=usePrayerSession()
  const [prefs,setPrefs]=useState(()=>load(storagePrefix))
  const [focus,setFocus]=useState(()=>prefs.focusDefault)
  const reduced=resolveMotion(prefs.motion,useSystemReducedMotion())
  useEffect(()=>{document.documentElement.dataset.reducedMotion=String(reduced)},[reduced])
  const eligible=useMemo(()=>eligibleForCeremony(state.sessionStatus,state.completedStepIds,steps.map(step=>step.id),visuals.beadsDone),[state.sessionStatus,state.completedStepIds,steps,visuals.beadsDone])
  const seenCompletion=useRef(eligible?state.sessionId:null)
  const [startedAt,setStartedAt]=useState<number|null>(null)
  const [stage,setStage]=useState<CompletionPhase>('idle')
  const [resultHidden,setResultHidden]=useState(false)
  const [completedAt,setCompletedAt]=useState(()=>{
    try {const saved=JSON.parse(localStorage.getItem(storagePrefix+'sanctum-completion-v1')??'null');if(saved?.id===state.sessionId && Number.isFinite(Date.parse(saved.at)))return saved.at as string} catch {/* invalid data */}
    return state.updatedAt
  })
  useEffect(()=>{try{localStorage.setItem(storagePrefix+'sanctum-devotion-v1',JSON.stringify(prefs))}catch{/* unavailable */}},[prefs,storagePrefix])
  useEffect(()=>{
    if(!eligible){setStartedAt(null);setStage('idle');setResultHidden(false);seenCompletion.current=null;return}
    if(seenCompletion.current!==state.sessionId){
      seenCompletion.current=state.sessionId
      setCompletedAt(state.updatedAt)
      try{localStorage.setItem(storagePrefix+'sanctum-completion-v1',JSON.stringify({id:state.sessionId,at:state.updatedAt}))}catch{/* unavailable */}
      setResultHidden(false)
      if(prefs.animate&&!reduced){setStartedAt(performance.now());setStage('beads-illuminating')}
      else setStage('finished')
    }
  },[eligible,state.sessionId,state.updatedAt,prefs.animate,reduced])
  useEffect(()=>{
    if(startedAt===null)return
    if(reduced||!prefs.animate){setStartedAt(null);setStage('finished');return}
    const tick=()=>{const phase=ceremonyPhase(performance.now()-startedAt);setStage(phase);if(phase==='finished')setStartedAt(null)}
    const elapsed=performance.now()-startedAt
    const a=window.setTimeout(tick,Math.max(1,illuminationMs-elapsed+10))
    const b=window.setTimeout(tick,Math.max(1,illuminationMs+focusMs-elapsed+10))
    return ()=>{clearTimeout(a);clearTimeout(b)}
  },[startedAt,prefs.animate,reduced])
  const phase:CompletionPhase=eligible?(stage==='idle'?'finished':stage):'idle'
  return {prefs,setPrefs,focus,setFocus,reduced,phase,startedAt,completedAt,
    showResult:eligible&&!resultHidden,
    skip:()=>{setStartedAt(null);setStage('finished')},
    replay:()=>{if(eligible&&prefs.animate&&!reduced){setResultHidden(false);setStartedAt(performance.now());setStage('beads-illuminating')}},
    returnToPrayer:()=>{setResultHidden(true);setStartedAt(null);setStage('finished')}}
}
const DevotionContext=createContext<ReturnType<typeof useDevotionState>|null>(null)
export function DevotionProvider({children,storagePrefix=""}:{children:ReactNode;storagePrefix?:string}){
  const value=useDevotionState(storagePrefix)
  return <DevotionContext.Provider value={value}><MotionContext.Provider value={value.reduced}>{children}</MotionContext.Provider></DevotionContext.Provider>
}
export function useDevotion(){
  const value=useContext(DevotionContext)
  if(!value) throw Error('DevotionProvider missing')
  return value
}
