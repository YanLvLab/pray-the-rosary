import {createContext,useContext,useSyncExternalStore} from 'react'

export type MotionPreference='system'|'reduce'|'normal'
const query='(prefers-reduced-motion: reduce)'
function subscribe(callback:()=>void){
  const media=matchMedia(query)
  media.addEventListener('change',callback)
  return ()=>media.removeEventListener('change',callback)
}
function getSnapshot(){return matchMedia(query).matches}

export function parseMotionPreference(value:unknown,legacy:unknown):MotionPreference{
  if(value==='system'||value==='reduce'||value==='normal')return value
  return legacy===true?'reduce':'system'
}
export function resolveMotion(preference:MotionPreference,system:boolean){
  return preference==='reduce'||(preference==='system'&&system)
}
export function useSystemReducedMotion(){return useSyncExternalStore(subscribe,getSnapshot,()=>false)}
export const MotionContext=createContext(false)
export function useReducedMotion(){return useContext(MotionContext)}
