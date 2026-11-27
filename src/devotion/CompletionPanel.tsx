import {useDevotion} from './DevotionContext'
import {usePrayerSession} from '../prayer/PrayerContext'
import {devotionCopy} from '../i18n/devotion'
import {prayerCopy} from '../i18n/prayer'
import {newSession} from '../prayer/session'

export function CompletionPanel(){
  const {phase,completedAt,prefs,reduced,skip,replay,returnToPrayer,setFocus}=useDevotion()
  const {state,dispatch,resume}=usePrayerSession()
  const t=devotionCopy[state.language], prayer=prayerCopy[state.language]
  const playing=phase==='beads-illuminating'||phase==='crucifix-focus'
  return <aside className="prayer-panel session-panel completion-panel" data-phase={phase} aria-label={t.completed}>
    <div className="panel-kicker">SANCTUM</div>
    <div role="status">
      <h2>{t.completed}</h2>
      <p>{prayer.groups[state.selectedMysteryId]}</p>
      <small>{t.completedOn} · <time dateTime={completedAt}>{new Date(completedAt).toLocaleDateString(state.language)}</time></small>
      {playing&&<p>{phase==='beads-illuminating'?t.illuminating:t.approaching}</p>}
    </div>
    <div className="prayer-progress"><small>{prayer.progress} · {state.completedStepIds.length} / {state.fatimaPrayerEnabled?80:75}</small><small>{prayer.beads} · 59 / 59</small></div>
    <div className="completion-actions">
      {playing?<button type="button" onClick={skip}>{t.skip}</button>:<>
        <button type="button" disabled={reduced||!prefs.animate} onClick={replay}>{t.replay}</button>
        <button type="button" onClick={returnToPrayer}>{t.back}</button>
        <button type="button" onClick={()=>{
          if(!window.confirm(prayer.confirmReset))return
          dispatch({type:'reset',session:{...newSession(state.language),selectedMysteryId:state.selectedMysteryId,
            mysterySelectionMode:state.mysterySelectionMode,fatimaPrayerEnabled:state.fatimaPrayerEnabled}})
          resume()
        }}>{prayer.restart}</button>
        <a href="#top" onClick={()=>{setFocus(false);returnToPrayer();window.scrollTo(0,0)}}>{t.home}</a>
      </>}
    </div>
  </aside>
}
