import {useDevotion} from '../../devotion/DevotionContext'
import {MysteryReading} from '../../devotion/MysteryReading'
import {simplifiedMysteryReadings} from '../../devotion/model'
import {devotionCopy} from '../../i18n/devotion'
import { getMystery } from '../../data/mysteries'
import { recommendMysteries } from '../../data/mysteries/mysterySchedule'
import { getPrayer, prayerCatalogs } from '../../data/prayers'
import { prayerCopy } from '../../i18n/prayer'
import { cameraCopy } from '../../i18n/camera'
import { usePrayerSession } from '../../prayer/PrayerContext'
import { newSession } from '../../prayer/session'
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
  const active=state.sessionStatus==='praying' && !restoring
  function reset(){
    dispatch({type:'reset',session:{
      ...newSession(state.language),
      selectedMysteryId:state.mysterySelectionMode==='auto'?recommended:state.selectedMysteryId,
      mysterySelectionMode:state.mysterySelectionMode,
      fatimaPrayerEnabled:state.fatimaPrayerEnabled,
    }})
    resume()
  }
  const reading=mystery && (!focus||prefs.showMystery) && <MysteryReading key={mystery.id} mystery={mystery} language={state.language} highlight={visuals.focus?.kind==='mystery-panel'}/>
  return <aside className="prayer-panel session-panel" aria-label={t.current}>
    <div className="prayer-scroll">
      <div className="panel-kicker">{t.current}</div>
      {prefs.scriptural&&reading}
      <div className="prayer-reading" aria-live="polite">
        <small>{t.groups[state.selectedMysteryId]} · {step.decadeNumber ? cameraCopy[state.language].decade(step.decadeNumber) : t[step.phase]}</small>
        {mystery && <small>{(state.language==='zh-Hans'&&simplifiedMysteryReadings[mystery.id]?.title)||mystery.title[state.language]}</small>}
        <small className="step-caption">{t.step} {step.index+1} / {steps.length}</small>
        <h2>{entry?.title??(step.prayerId?t.current:t.announce)}</h2>
        <small>{state.sessionStatus==='completed'?t.finished:t[state.sessionStatus]}{state.completedStepIds.includes(step.id)?' · '+t.done:''}</small>
        {step.prayerId && <><p key={step.id} className="prayer-text">{prayer?.status==='available'?prayer.prayer.text:t.pending}</p>
          {entry?.sourceUrl && <small>{t.source} · {entry.sourceTitle}{prayer?.status!=='available' && <> · {t.review}</>}</small>}</>}
      </div>
      {!prefs.scriptural&&reading}
      {restoring && <p className="prayer-saved">{t.saved} · {new Date(state.updatedAt).toLocaleString(state.language)}</p>}
    </div>
    <div className="prayer-actions">
      {(restoring || state.sessionStatus==='idle') && <button type="button" className="primary start" onClick={()=>{resume();dispatch({type:'start'})}}>{restoring?t.resume:t.start}</button>}
      <button type="button" disabled={restoring||step.index===0} onClick={()=>dispatch({type:'previous'})}>{t.previous}</button>
      <button type="button" className="primary" disabled={!active} onClick={()=>dispatch({type:'next'})}>{t.next}</button>
      {state.sessionStatus==='completed'&&prefs.animate&&!reduced&&<button type="button" className="review-result" onClick={replay}>{d.replay}</button>}
      <button type="button" className="restart" onClick={()=>{if(window.confirm(t.confirmReset))reset()}}>{t.restart}</button>
    </div>
  </aside>
}
