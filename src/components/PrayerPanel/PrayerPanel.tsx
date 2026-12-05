import {useLayoutEffect,useRef} from 'react'
import {useAutoPilgrim} from '../../devotion/useAutoPilgrim'
import type {PilgrimMode} from '../../devotion/pilgrimTiming'
import {useDevotion} from '../../devotion/DevotionContext'
import {MysteryReading} from '../../devotion/MysteryReading'
import {simplifiedMysteryReadings} from '../../devotion/model'
import {devotionCopy} from '../../i18n/devotion'
import { getMystery } from '../../data/mysteries'
import { getPrayer, prayerCatalogs } from '../../data/prayers'
import { prayerCopy } from '../../i18n/prayer'
import { cameraCopy } from '../../i18n/camera'
import { usePrayerSession } from '../../prayer/PrayerContext'
import { newSession } from '../../prayer/session'
import { SoftPageFlip } from './SoftPageFlip'
import './prayerPanel.css'

export function PrayerPanel({visible=true}:{visible?:boolean}){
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
  const auto=useAutoPilgrim(scroll,visible)
  const traditional=state.language==='zh-Hant'
  const words=state.language==='en'
    ? {auto:'Auto prayer',pause:'Pause',resume:'Resume',manual:'Take over',pace:'Auto settings',mode:'Pace',standard:'Standard',slow:'Slow',silent:'Auto with silence',scroll:'Scroll only',autoScroll:'Auto-scroll text',decade:'Pause after each decade',running:'Auto prayer running',paused:'Auto prayer paused'}
    : traditional
    ? {auto:'自動祈禱',pause:'暫停',resume:'繼續自動',manual:'手動接管',pace:'自動設定',mode:'節奏',standard:'標準',slow:'慢速',silent:'自動＋靜默',scroll:'只捲動正文',autoScroll:'自動捲動正文',decade:'每端完成時暫停',running:'自動祈禱中',paused:'自動祈禱已暫停'}
    : {auto:'自动祈祷',pause:'暂停',resume:'继续自动',manual:'手动接管',pace:'自动设置',mode:'节奏',standard:'标准',slow:'慢速',silent:'自动＋静默',scroll:'只滚动正文',autoScroll:'自动滚动正文',decade:'每端完成时暂停',running:'自动祈祷中',paused:'自动祈祷已暂停'}
  useLayoutEffect(()=>{if(scroll.current)scroll.current.scrollTop=0},[step.id,state.selectedMysteryId])
  const visibleMystery=(!focus||prefs.showMystery)?mystery:undefined
  const prayerText=step.prayerId?(prayer?.status==='available'?prayer.prayer.text:t.pending):''
  const contentKey=JSON.stringify([prayerText,visibleMystery?.id])
  const reading=visibleMystery && <MysteryReading key={visibleMystery.id} mystery={visibleMystery} language={state.language} highlight={visuals.focus?.kind==='mystery-panel'}/>
  function restart() {
    if(!window.confirm(t.confirmReset))return
    auto.stop()
    const session=newSession(state.language)
    dispatch({type:'reset',session:{
      ...session,
      selectedMysteryId:state.mysterySelectionMode==='manual'?state.selectedMysteryId:session.selectedMysteryId,
      mysterySelectionMode:state.mysterySelectionMode,
      fatimaPrayerEnabled:state.fatimaPrayerEnabled,
      sessionStatus:'praying',
    }})
    resume()
  }
  return <aside className="prayer-panel session-panel" aria-label={t.current}>
    <header className="prayer-reading book-heading" key={step.id+state.selectedMysteryId}>
        <div className="prayer-folio">
          <small className="panel-kicker">{t.groups[state.selectedMysteryId]} · {waiting ? (prefs.scriptural?d.scriptural:d.normal) : step.decadeNumber ? cameraCopy[state.language].decade(step.decadeNumber) : t[step.phase]}</small>
          {!waiting&&<small className="step-caption">{t.step} {step.index+1} / {steps.length}</small>}
        </div>
        {mystery && <small>{(state.language==='zh-Hans'&&simplifiedMysteryReadings[mystery.id]?.title)||mystery.title[state.language]}</small>}
        <h2>{entry?.title??(step.prayerId?t.current:t.announce)}</h2>
        {state.sessionStatus==='completed'&&<small>{t.finished}</small>}
    </header>
    <SoftPageFlip scroll={scroll} contentKey={contentKey} index={step.index}
      edition={state.sessionId + state.language + state.selectedMysteryId}
      active={active && visible} reduced={reduced}>
      <div className="prayer-scroll" ref={scroll} onWheel={auto.pause} onTouchMove={auto.pause} onPointerDown={auto.pause}
        onKeyDown={event=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key))auto.pause()}} tabIndex={0} role="region" aria-label={t.current}>
        <div className="prayer-page" data-mystery-page={!step.prayerId} aria-live="polite" key={contentKey}>
          {step.prayerId && <><p className="prayer-text">{prayerText}</p>
            {entry?.sourceUrl && <small>{t.source} · {entry.sourceTitle}{prayer?.status!=='available' && <> · {t.review}</>}</small>}</>}
          {reading}
          {restoring && <p className="prayer-saved">{t.saved} · {new Date(state.updatedAt).toLocaleString(state.language)}</p>}
        </div>
      </div>
    </SoftPageFlip>
    <div className="book-controls">
      <div className="prayer-actions">
        {waiting ? <button type="button" className="primary start" onClick={()=>{resume();dispatch({type:'start'})}}>{restoring?t.resume:t.start}</button> : <>
        <button type="button" disabled={restoring||step.index===0} onClick={()=>{auto.pause();dispatch({type:'previous'})}}>{t.previous}</button>
        <button type="button" className="primary" disabled={!active} onClick={()=>{auto.pause();dispatch({type:'next'})}}>{t.next}</button>
        {state.sessionStatus==='completed'&&prefs.animate&&!reduced&&<button type="button" className="review-result" onClick={replay}>{d.replay}</button>}
        </>}
        {(restoring||active)&&<button type="button" className="restart" onClick={restart}>{t.restart}</button>}
      </div>
      {auto.allowed&&<div className="pilgrim-controls">
        <div className="pilgrim-buttons">
          <button type="button" onClick={auto.toggle}>{auto.status==='running'?words.pause:auto.status==='paused'?words.resume:words.auto}</button>
          {auto.status!=='off'&&<button type="button" onClick={auto.stop}>{words.manual}</button>}
          <small className="pilgrim-status" data-status={auto.status} role="status">
            {auto.status==='off' ? (state.language==='en'?'Manual prayer':traditional?'手動祈禱':'手动祈祷') : auto.status==='paused' ? words.paused : auto.mode==='scroll' ? words.scroll : words.running}
            {auto.status==='running' && auto.mode!=='scroll' && auto.scroll && <> · {words.autoScroll}</>}
          </small>
        </div>
        <details className="pilgrim-settings">
          <summary>{words.pace}</summary>
          <label>{words.mode}<select value={auto.mode} onChange={event=>auto.updateMode(event.target.value as PilgrimMode)}>
            {(['standard','slow','silent','scroll'] as const).map(mode=><option key={mode} value={mode}>{words[mode]}</option>)}
          </select></label>
          <label><input type="checkbox" checked={auto.scroll||auto.mode==='scroll'} disabled={auto.mode==='scroll'} onChange={event=>auto.updateScroll(event.target.checked)}/>{words.autoScroll}</label>
          <label><input type="checkbox" checked={auto.pauseAtEnd} disabled={auto.mode==='scroll'} onChange={event=>auto.updatePause(event.target.checked)}/>{words.decade}</label>
        </details>
      </div>}
    </div>
  </aside>
}
