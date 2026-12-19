import {polishCopy} from '../i18n/polish'
import { Settings } from 'lucide-react'
import type {MotionPreference} from './motion'
import {useRef} from 'react'
import {usePrayerSession} from '../prayer/PrayerContext'
import {newSession,groups} from '../prayer/session'
import {prayerCopy} from '../i18n/prayer'
import {devotionCopy} from '../i18n/devotion'
import type {Locale,MysteryGroup} from '../types/content'
import {recommendMysteries} from '../data/mysteries/mysterySchedule'
import {useDevotion} from './DevotionContext'
import {interruptPilgrim} from './pilgrimTiming'

import {AppearanceSettings} from '../appearance/AppearanceSettings'

export function DevotionSettings(){
  const dialog=useRef<HTMLDialogElement>(null)
  const {state,dispatch,resume,restoring}=usePrayerSession()
  const {prefs,setPrefs,focus,setFocus}=useDevotion()
  const t=devotionCopy[state.language], prayer=prayerCopy[state.language]
  function configure(group: MysteryGroup | 'auto',fatima:boolean,clear=false){
    if((clear||state.completedStepIds.length>0) && !window.confirm(clear?prayer.confirmReset:prayer.confirmChange))return
    const session=newSession(state.language)
    dispatch({type:'reset',session:{...session, selectedMysteryId:group==='auto'?recommendMysteries({date:new Date()}):group,
      mysterySelectionMode:group==='auto'?'auto':'manual',fatimaPrayerEnabled:fatima}})
    resume()
  }
  const polish=polishCopy[state.language]
  const selection=state.mysterySelectionMode==='auto'?'auto':state.selectedMysteryId
  return <>
    <button type="button" className="devotion-button settings-trigger" onClick={()=>{interruptPilgrim();dialog.current?.showModal()}}><Settings className="mobile-nav-icon" size={18} aria-hidden="true"/><span>{t.settings}</span></button>
    <dialog ref={dialog} className="devotion-settings" aria-label={t.settings}>
      <h2>{t.settings}</h2>
      <button type="button" aria-pressed={focus} onClick={()=>{setFocus(!focus);dialog.current?.close()}}>{focus?t.exit:t.focus}</button>
      <label>{t.mode}<select value={prefs.scriptural?'scriptural':'normal'} onChange={e=>setPrefs({...prefs,scriptural:e.target.value==='scriptural'})}>
        <option value="normal">{t.normal}</option><option value="scriptural">{t.scriptural}</option>
      </select></label>
      <label>{t.timer}<select value={prefs.seconds} onChange={e=>setPrefs({...prefs,seconds:Number(e.target.value) as typeof prefs.seconds})}>
        <option value={0}>{t.off}</option>{[30,60,120].map(n=><option key={n} value={n}>{n} {t.seconds}</option>)}
      </select></label>
      <label>{prayer.selected}<select value={selection} onChange={e=>configure(e.target.value as typeof selection,state.fatimaPrayerEnabled)}>
        <option value="auto">{prayer.auto}</option>{groups.map(g=><option key={g} value={g}>{prayer.groups[g]}</option>)}
      </select></label>
      <small>{prayer.recommended} · {prayer.groups[recommendMysteries({date:new Date()})]}</small>
      <label className="check"><input type="checkbox" checked={state.fatimaPrayerEnabled} onChange={e=>configure(selection,e.target.checked)}/>{prayer.fatima}</label>
      <label><span lang={state.language}>{polish.language}</span>
        <select value={state.language} onChange={e=>dispatch({type:'language',language:e.target.value as Locale})}>
          <option value="zh-Hans" lang="zh-Hans">简体中文</option><option value="zh-Hant" lang="zh-Hant">繁體中文</option><option value="en" lang="en">English</option>
        </select>
      </label>
      <div className="devotion-checks">{(['showMystery','focusDefault','animate'] as const).map(key=>
        <label className="check" key={key}><input type="checkbox" checked={prefs[key]} onChange={e=>setPrefs({...prefs,[key]:e.target.checked})}/>{t[key]}</label>)}
      </div>
      <label>{polish.motion}<select value={prefs.motion} onChange={e=>setPrefs({...prefs,motion:e.target.value as MotionPreference})}>
        {(['system','reduce','normal'] as const).map(choice=><option key={choice} value={choice}>{polish[choice]}</option>)}
      </select></label>
      <AppearanceSettings locale={state.language}/>
      {restoring&&<button type="button" onClick={()=>{resume();dialog.current?.close()}}>{t.restore}</button>}
      <button type="button" onClick={()=>configure(selection,state.fatimaPrayerEnabled,true)}>{prayer.restart}</button>
      <form method="dialog"><button type="submit">{polish.close}</button></form>
    </dialog>
  </>
}
