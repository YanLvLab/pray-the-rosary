import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { newSession, restoreSession, sequenceFor, sessionReducer, sessionVisuals, storageKey } from './session'
import {defaultLocale,languageFromPreference} from '../i18n/preference'

function loadSession() {
  const fallback=newSession(defaultLocale)
  try {
    const language=languageFromPreference(localStorage.getItem('sanctum-locale'))
    const restored=restoreSession(localStorage.getItem(storageKey),fallback)
    return {...restored,language}
  } catch {return fallback}
}
function useSessionState(){
  const [state,dispatch]=useReducer(sessionReducer,undefined,loadSession)
  const [restoring,setRestoring]=useState(()=>state.sessionStatus==='praying')
  const steps=useMemo(()=>sequenceFor(state),[state.selectedMysteryId,state.fatimaPrayerEnabled])
  const visuals=useMemo(()=>sessionVisuals(state,steps),[state.currentStepId,state.completedStepIds,state.sessionStatus,steps])
  useEffect(()=>{
    try {localStorage.setItem(storageKey,JSON.stringify(state));localStorage.setItem('sanctum-locale',state.language)} catch { /* storage unavailable */ }
    document.documentElement.lang=state.language
  },[state])
  return {state,dispatch,steps,visuals,restoring,resume:()=>setRestoring(false)}
}
const PrayerContext=createContext<ReturnType<typeof useSessionState>|null>(null)
export function PrayerProvider({children}:{children:ReactNode}){
  const session=useSessionState()
  return <PrayerContext.Provider value={session}>{children}</PrayerContext.Provider>
}
export function usePrayerSession(){
  const session=useContext(PrayerContext)
  if(!session) throw Error('PrayerProvider missing')
  return session
}
