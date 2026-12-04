import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { newSession, restoreSession, sequenceFor, sessionReducer, sessionVisuals, storageKey } from './session'
import {defaultLocale,languageFromPreference} from '../i18n/preference'

function loadSession(storagePrefix: string) {
  const fallback=newSession(defaultLocale)
  try {
    const language=languageFromPreference(localStorage.getItem(storagePrefix+'sanctum-locale'))
    const restored=restoreSession(localStorage.getItem(storagePrefix+storageKey),fallback)
    return {...restored,language}
  } catch {return fallback}
}
function useSessionState(storagePrefix: string){
  const [state,dispatch]=useReducer(sessionReducer,storagePrefix,loadSession)
  const [restoring,setRestoring]=useState(()=>state.sessionStatus==='praying')
  const steps=useMemo(()=>sequenceFor(state),[state.selectedMysteryId,state.fatimaPrayerEnabled])
  const visuals=useMemo(()=>sessionVisuals(state,steps),[state.currentStepId,state.completedStepIds,state.sessionStatus,steps])
  useEffect(()=>{
    try {localStorage.setItem(storagePrefix+storageKey,JSON.stringify(state));localStorage.setItem(storagePrefix+'sanctum-locale',state.language)} catch { /* storage unavailable */ }
    document.documentElement.lang=state.language
  },[state,storagePrefix])
  return {state,dispatch,steps,visuals,restoring,resume:()=>setRestoring(false)}
}
const PrayerContext=createContext<ReturnType<typeof useSessionState>|null>(null)
export function PrayerProvider({children,storagePrefix=""}:{children:ReactNode;storagePrefix?:string}){
  const session=useSessionState(storagePrefix)
  return <PrayerContext.Provider value={session}>{children}</PrayerContext.Provider>
}
export function usePrayerSession(){
  const session=useContext(PrayerContext)
  if(!session) throw Error('PrayerProvider missing')
  return session
}
