import { createRosarySequence } from '../data/rosary/sequence'
import { recommendMysteries } from '../data/mysteries/mysterySchedule'
import type { Locale, MysteryGroup } from '../types/content'

export const storageKey = 'sanctum-prayer-session'
export const groups = ['joyful', 'luminous', 'sorrowful', 'glorious'] as const
export const locales = ['en', 'zh-Hans', 'zh-Hant'] as const
export interface PrayerSessionState {
  version: 1
  sessionId: string
  currentStepId: string
  currentStepIndex: number
  completedStepIds: string[]
  selectedMysteryId: MysteryGroup
  mysterySelectionMode: 'auto' | 'manual'
  fatimaPrayerEnabled: boolean
  language: Locale
  sessionStatus: 'idle' | 'praying' | 'completed'
  updatedAt: string
}
export type BeadVisualState = 'inactive' | 'active' | 'completed' | 'active-completed'
export function sequenceFor(state: PrayerSessionState) {
  return createRosarySequence({mysteryGroup:state.selectedMysteryId, includeFatima:state.fatimaPrayerEnabled})
}
export function newSession(language: Locale, date = new Date()): PrayerSessionState {
  return {version:1, sessionId:crypto.randomUUID?.() ?? String(Date.now()), currentStepId:'opening-sign-of-cross', currentStepIndex:0,
    completedStepIds:[], selectedMysteryId:recommendMysteries({date}), mysterySelectionMode:'auto', fatimaPrayerEnabled:true,
    language, sessionStatus:'idle', updatedAt:date.toISOString()}
}
type Action =
  | {type:'next'|'previous'|'start'}
  | {type:'bead';id:string}
  | {type:'language';language:Locale}
  | {type:'reset';session:PrayerSessionState}

export function sessionReducer(state: PrayerSessionState, action: Action): PrayerSessionState {
  const update = (value: Partial<PrayerSessionState>) => ({...state,...value,updatedAt:new Date().toISOString()})
  if (action.type==='reset') return action.session
  if (action.type==='language') return update({language:action.language})
  if (action.type==='start') return state.sessionStatus==='idle' ? update({sessionStatus:'praying'}) : state
  const steps=sequenceFor(state)
  const move=(index:number)=>update({currentStepIndex:index,currentStepId:steps[index].id,sessionStatus:state.sessionStatus==='completed'?'completed':'praying'})
  if (action.type==='previous') return state.currentStepIndex===0 ? state : move(state.currentStepIndex-1)
  if (action.type==='bead') {
    const index=steps.findIndex(s=>s.target.kind==='bead' && s.target.id===action.id)
    return index<0 ? state : move(index)
  }
  if (state.sessionStatus==='completed') return state
  const done = new Set([...state.completedStepIds,state.currentStepId])
  const next=steps.slice(state.currentStepIndex+1).find(s=>!done.has(s.id)) ?? steps.find(s=>!done.has(s.id))
  return update({completedStepIds:[...done], currentStepIndex:next?.index??state.currentStepIndex, currentStepId:next?.id??state.currentStepId,
    sessionStatus:next?'praying':'completed'})
}

export function restoreSession(raw:string|null, fallback:PrayerSessionState):PrayerSessionState {
  try {
    const saved=JSON.parse(raw??'null') as PrayerSessionState|null
    if (!saved || saved.version!==1 || !groups.includes(saved.selectedMysteryId) || !locales.includes(saved.language) ||
      typeof saved.sessionId!=='string' || !['auto','manual'].includes(saved.mysterySelectionMode) ||
      typeof saved.fatimaPrayerEnabled!=='boolean' || !Array.isArray(saved.completedStepIds) ||
      !['idle','praying','completed'].includes(saved.sessionStatus) || typeof saved.updatedAt!=='string' || !Number.isFinite(Date.parse(saved.updatedAt))) return fallback
    const state = {...fallback, sessionId:saved.sessionId, language:saved.language, fatimaPrayerEnabled:saved.fatimaPrayerEnabled,
      mysterySelectionMode:saved.mysterySelectionMode, selectedMysteryId:saved.selectedMysteryId, updatedAt:saved.updatedAt}
    if (saved.sessionStatus==='idle' && saved.mysterySelectionMode==='auto') state.selectedMysteryId=fallback.selectedMysteryId
    const steps=sequenceFor(state)
    const completedStepIds=steps.filter(s=>saved.completedStepIds.includes(s.id)).map(s=>s.id)
    const current=steps.find(s=>s.id===saved.currentStepId)??steps[0]
    const sessionStatus=completedStepIds.length===steps.length?'completed':saved.sessionStatus==='idle' && !completedStepIds.length && current.index===0?'idle':'praying'
    return {...state,completedStepIds,currentStepId:current.id,currentStepIndex:current.index,sessionStatus}
  } catch { return fallback }
}
export function sessionVisuals(state:PrayerSessionState, steps=sequenceFor(state)) {
  const done=new Set(state.completedStepIds)
  const beadStates=new Map<string,BeadVisualState>()
  let beadsDone=0
  for(const step of steps){
    if(step.target.kind!=='bead') continue
    const complete=done.has(step.id)
    const active=state.sessionStatus!=='idle' && step.id===state.currentStepId
    if(complete) beadsDone++
    beadStates.set(step.target.id,active?(complete?'active-completed':'active'):complete?'completed':'inactive')
  }
  return {beadStates, beadsDone, focus:state.sessionStatus==='idle'?null:steps[state.currentStepIndex].target}
}
