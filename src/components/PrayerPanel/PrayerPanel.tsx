import {useLayoutEffect,useRef} from 'react'
import {useDevotion} from '../../devotion/DevotionContext'
import {MysteryReading} from '../../devotion/MysteryReading'
import {simplifiedMysteryReadings} from '../../devotion/model'
import {devotionCopy} from '../../i18n/devotion'
import { getMystery } from '../../data/mysteries'
import { getPrayer, prayerCatalogs } from '../../data/prayers'
import { prayerCopy } from '../../i18n/prayer'
import { cameraCopy } from '../../i18n/camera'
import { usePrayerSession } from '../../prayer/PrayerContext'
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
  const waiting=restoring||state.sessionStatus==='idle'
  const active=state.sessionStatus==='praying' && !restoring
  const scroll=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{if(scroll.current)scroll.current.scrollTop=0},[step.id,state.selectedMysteryId])
  const reading=mystery && (!focus||prefs.showMystery) && <MysteryReading key={mystery.id} mystery={mystery} language={state.language} highlight={visuals.focus?.kind==='mystery-panel'}/>
  return <aside className="prayer-panel session-panel" aria-label={t.current}>
    <div className="prayer-scroll" ref={scroll} tabIndex={0} role="region" aria-label={t.current}>
      <div className="prayer-reading prayer-page" aria-live="polite" key={step.id+'-'+state.selectedMysteryId}>
        <div className="prayer-folio">
          <small className="panel-kicker">{t.groups[state.selectedMysteryId]} · {waiting ? (prefs.scriptural?d.scriptural:d.normal) : step.decadeNumber ? cameraCopy[state.language].decade(step.decadeNumber) : t[step.phase]}</small>
          {!waiting&&<small className="step-caption">{t.step} {step.index+1} / {steps.length}</small>}
        </div>
        {mystery && <small>{(state.language==='zh-Hans'&&simplifiedMysteryReadings[mystery.id]?.title)||mystery.title[state.language]}</small>}
        <h2>{entry?.title??(step.prayerId?t.current:t.announce)}</h2>
        {state.sessionStatus==='completed'&&<small>{t.finished}</small>}
        {step.prayerId && <><p key={step.id} className="prayer-text">{prayer?.status==='available'?prayer.prayer.text:t.pending}</p>
          {entry?.sourceUrl && <small>{t.source} · {entry.sourceTitle}{prayer?.status!=='available' && <> · {t.review}</>}</small>}</>}
      </div>
      {reading}
      {restoring && <p className="prayer-saved">{t.saved} · {new Date(state.updatedAt).toLocaleString(state.language)}</p>}
    </div>
    <div className="prayer-actions">
      {waiting ? <button type="button" className="primary start" onClick={()=>{resume();dispatch({type:'start'})}}>{restoring?t.resume:t.start}</button> : <>
      <button type="button" disabled={restoring||step.index===0} onClick={()=>dispatch({type:'previous'})}>{t.previous}</button>
      <button type="button" className="primary" disabled={!active} onClick={()=>dispatch({type:'next'})}>{t.next}</button>
      {state.sessionStatus==='completed'&&prefs.animate&&!reduced&&<button type="button" className="review-result" onClick={replay}>{d.replay}</button>}
      </>}
    </div>
  </aside>
}
