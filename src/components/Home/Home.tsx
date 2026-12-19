import {homeCopy} from '../../i18n/home'
import { CircleHelp } from 'lucide-react'
import {usePrayerSession} from '../../prayer/PrayerContext'

export function RosaryGuide(){
  const {state}=usePrayerSession()
  const t=homeCopy[state.language]
  return <details className="rosary-guide">
    <summary><CircleHelp className="mobile-nav-icon" size={18} aria-hidden="true"/><span>{t.guideButton}</span></summary>
    <div className="rosary-guide-panel">
      <strong>{t.guide}</strong>
      <ul>{[t.turn,t.zoom,t.jump,t.step].map(line=><li key={line}>{line}</li>)}</ul>
    </div>
  </details>
}
export function HomeFooter(){
  const {state}=usePrayerSession()
  const t=homeCopy[state.language]
  const repo='https://github.com/YanLvLab/pray-the-rosary'
  return <footer className="home-footer">
    <small>© YanLvLab · <a href={repo+'/blob/main/LICENSE'}>{t.code}</a> · <a href={repo+'/blob/main/ASSET_LICENSES.md'}>{t.art}</a> · <a href={import.meta.env.BASE_URL+'third-party-licenses.txt'}>{t.notices}</a></small>
  </footer>
}
