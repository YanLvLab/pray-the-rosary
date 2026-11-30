import {useState,type MouseEvent} from 'react'
import {homeCopy} from '../../i18n/home'
import {guideKey,showFirstVisitGuide} from '../../i18n/preference'
import {usePrayerSession} from '../../prayer/PrayerContext'

export function Welcome(){
  const {state,dispatch,restoring,resume}=usePrayerSession()
  const t=homeCopy[state.language]
  const label=restoring?t.resume:state.sessionStatus==='idle'?t.start:state.sessionStatus==='completed'?t.result:t.return
  function enter(event:MouseEvent<HTMLAnchorElement>){
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    resume()
    if(state.sessionStatus==='idle')dispatch({type:'start'})
  }
  return <div className="intro home-welcome">
    <div className="intro-line" aria-hidden="true"/>
    <h1>{t.title}</h1>
    <p className="intro-body">{t.body}</p>
    <div className="home-entry">
      <a className="home-primary" href="#rosary" onClick={enter}>{label}</a>
      <a href="#about">{t.about}</a>
    </div>
  </div>
}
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
  return <footer id="about" className="home-footer">
    <div><h2>{t.about}</h2><p>{t.explanation}</p></div>
    <small>© YanLvLab · <a href={repo+'/blob/main/LICENSE'}>{t.code}</a> · <a href={repo+'/blob/main/ASSET_LICENSES.md'}>{t.art}</a> · <a href={import.meta.env.BASE_URL+'third-party-licenses.txt'}>{t.notices}</a></small>
  </footer>
}
