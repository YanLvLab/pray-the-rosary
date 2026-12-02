import {useState} from 'react'
import {homeCopy} from '../../i18n/home'
import {guideKey,showFirstVisitGuide} from '../../i18n/preference'
import {usePrayerSession} from '../../prayer/PrayerContext'

export function FirstVisitGuide(){
  const {state}=usePrayerSession()
  const [open,setOpen]=useState(()=>{
    try{return showFirstVisitGuide(localStorage.getItem(guideKey))}catch{return true}
  })
  if(!open)return null
  const t=homeCopy[state.language]
  return <aside className="first-guide" aria-label={t.guide}>
    <div><strong>{t.guide}</strong><button type="button" className="devotion-button" onClick={()=>{
      setOpen(false)
      try{localStorage.setItem(guideKey,'1')}catch{/* storage unavailable */}
    }}>{t.close}</button></div>
    <ul>{[t.turn,t.zoom,t.jump,t.step].map(line=><li key={line}>{line}</li>)}</ul>
  </aside>
}
export function HomeFooter(){
  const {state}=usePrayerSession()
  const t=homeCopy[state.language]
  const repo='https://github.com/YanLvLab/pray-the-rosary'
  return <footer className="home-footer">
    <small>© YanLvLab · <a href={repo+'/blob/main/LICENSE'}>{t.code}</a> · <a href={repo+'/blob/main/ASSET_LICENSES.md'}>{t.art}</a> · <a href={import.meta.env.BASE_URL+'third-party-licenses.txt'}>{t.notices}</a></small>
  </footer>
}
