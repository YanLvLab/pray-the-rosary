import {useDevotion} from '../../devotion/DevotionContext'
import {MysteryReading} from '../../devotion/MysteryReading'
import {devotionCopy} from '../../i18n/devotion'
import { getMystery } from '../../data/mysteries'
import { recommendMysteries } from '../../data/mysteries/mysterySchedule'
import { getPrayer, prayerCatalogs } from '../../data/prayers'
import { prayerCopy } from '../../i18n/prayer'
import { usePrayerSession } from '../../prayer/PrayerContext'
import { groups, newSession } from '../../prayer/session'
import type { MysteryGroup } from '../../types/content'
import './prayerPanel.css'

export function PrayerPanel(){
  const {state,steps,visuals,dispatch,restoring,resume}=usePrayerSession()
  const {prefs,focus,replay,reduced}=useDevotion()
  const t=prayerCopy[state.language]
  const d=devotionCopy[state.language]
  const step=steps[state.currentStepIndex]
  const entry=step.prayerId?prayerCatalogs[state.language].find(p=>p.id===step.prayerId):undefined
  const prayer=step.prayerId?getPrayer(step.prayerId,state.language):null
  const mystery=step.decadeNumber?getMystery(state.selectedMysteryId+'-'+step.decadeNumber):undefined
  const recommended=recommendMysteries({date:new Date()})
  const progress=state.completedStepIds.length
  const active=state.sessionStatus==='praying' && !restoring
  function reset(group=state.selectedMysteryId, mode=state.mysterySelectionMode, fatima=state.fatimaPrayerEnabled){
    dispatch({type:'reset',session:{...newSession(state.language),selectedMysteryId:mode==='auto'?recommended:group,mysterySelectionMode:mode,fatimaPrayerEnabled:fatima}})
    resume()
  }
  function select(value:string){
    if(progress && !window.confirm(t.confirmChange)) return
    reset(value==='auto'?recommended:value as MysteryGroup,value==='auto'?'auto':'manual')
  }
  const reading=mystery && (!focus||prefs.showMystery) && <MysteryReading key={mystery.id} mystery={mystery} language={state.language} highlight={visuals.focus?.kind==='mystery-panel'}/>
  return <aside className="prayer-panel session-panel" aria-label={t.current}>
    <div className="panel-kicker">{t.current}</div>
    <div className="prayer-settings">
      <label>{t.selected}<select value={state.mysterySelectionMode==='auto'?'auto':state.selectedMysteryId} onChange={e=>select(e.target.value)}>
        <option value="auto">{t.auto}</option>
        {groups.map(group=><option key={group} value={group}>{t.groups[group]}</option>)}
      </select></label>
      <small>{t.recommended} · {t.groups[recommended]}</small>
      <small>{t.groups[state.selectedMysteryId]} · {t[state.mysterySelectionMode]}</small>
      <label className="fatima"><input type="checkbox" checked={state.fatimaPrayerEnabled} onChange={e=>{
        if(!progress || window.confirm(t.confirmChange)) reset(state.selectedMysteryId,state.mysterySelectionMode,e.target.checked)
      }}/>{t.fatima}</label>
    </div>
    {prefs.scriptural&&reading}
    <div className="prayer-reading" aria-live="polite">
      <small>{t.step} {step.index+1} / {steps.length} · {step.phase==='decade'?t.decadePhase:t[step.phase]}</small>
      <h2>{entry?.title??(step.prayerId?t.current:t.announce)}</h2>
      <small>{state.sessionStatus==='completed'?t.finished:t[state.sessionStatus]}{state.completedStepIds.includes(step.id)?' · '+t.done:''}</small>
      {step.prayerId && <><p>{prayer?.status==='available'?prayer.prayer.text:t.pending}</p>
        {entry?.sourceUrl && <small><a href={entry.sourceUrl} target="_blank" rel="noreferrer">{t.source} · {entry.sourceTitle}</a>{prayer?.status!=='available' && <> · {t.review}</>}</small>}</>}
    </div>
    {!prefs.scriptural&&reading}
    <div className={focus&&!prefs.showProgress?"prayer-progress devotion-hidden":"prayer-progress"}>
      {([[t.progress,progress,steps.length],[t.beads,visuals.beadsDone,59]] as const).map(([label,value,max])=>
        <label key={label}><span>{label}<strong>{value} / {max}</strong></span><progress value={value} max={max}/></label>)}
    </div>
    {restoring && <p className="prayer-saved">{t.saved} · {new Date(state.updatedAt).toLocaleString(state.language)}</p>}
    <div className="prayer-actions">
      {(restoring || state.sessionStatus==='idle') && <button type="button" className="primary start" onClick={()=>{resume();dispatch({type:'start'})}}>{restoring?t.resume:t.start}</button>}
      <button type="button" disabled={restoring||step.index===0} onClick={()=>dispatch({type:'previous'})}>{t.previous}</button>
      <button type="button" className="primary" disabled={!active} onClick={()=>dispatch({type:'next'})}>{t.next}</button>
      {state.sessionStatus==='completed'&&prefs.animate&&!reduced&&<button type="button" className="review-result" onClick={replay}>{d.replay}</button>}
      <button type="button" className="restart" onClick={()=>{if(window.confirm(t.confirmReset))reset()}}>{t.restart}</button>
    </div>
  </aside>
}
