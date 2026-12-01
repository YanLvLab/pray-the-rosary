import {useEffect,useState} from 'react'
import type {Locale,MysteryContent} from '../types/content'
import {devotionCopy} from '../i18n/devotion'
import {prayerCopy} from '../i18n/prayer'
import {chapterUrl,formatReference,meditationPrompts,passagesByMystery,scriptureText,timerRemaining,timerToggle,visiblePrompt} from './model'
import {useDevotion} from './DevotionContext'
import backgrounds from './backgrounds.json'
import hongKongReadings from './rosaryHongKong.json'

const traditionalReadings: Partial<Record<string,{text:string;reference:string;page:number}>> = hongKongReadings

function SilentTimer({seconds,language}:{seconds:number;language:Locale}){
  const t=devotionCopy[language]
  const [timer,setTimer]=useState({remaining:seconds*1000,deadline:null as number|null})
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{
    if(timer.deadline===null)return
    const tick=()=>{
      const time=Date.now()
      setNow(time)
      if(time>=timer.deadline!)setTimer({remaining:0,deadline:null})
    }
    const id=window.setInterval(tick,200)
    return ()=>clearInterval(id)
  },[timer.deadline])
  const remaining=Math.ceil(timerRemaining(timer,now)/1000)
  return <div className="silent-timer" aria-label={t.timer}>
    <output role="timer" aria-live="off">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</output>
    <button type="button" disabled={!remaining} onClick={()=>{const time=Date.now();setNow(time);setTimer(current=>timerToggle(current,time))}}>{timer.deadline===null?t.run:t.pause}</button>
    <button type="button" onClick={()=>setTimer({remaining:seconds*1000,deadline:null})}>{t.reset}</button>
    {remaining===0&&<small role="status">{t.elapsed}</small>}
  </div>
}
export function MysteryReading({mystery,language,highlight}:{mystery:MysteryContent;language:Locale;highlight:boolean}){
  const {prefs}=useDevotion()
  const [read,setRead]=useState(false)
  const t=devotionCopy[language], prayer=prayerCopy[language]
  const decade=prayer.decade.includes('{n}')?prayer.decade.replace('{n}',String(mystery.order)):prayer.decade+' '+mystery.order
  const prompt=visiblePrompt(meditationPrompts[mystery.id],language)
  const booklet=language==='zh-Hant'?traditionalReadings[mystery.id]:undefined
  return <section className="prayer-mystery mystery-reading" data-focus={highlight} data-mystery={mystery.id} aria-label={t.reading}>
    <small>{prayer.groups[mystery.groupId]} · {decade}</small>
    <h3>{mystery.title[language]}</h3>
    {prefs.scriptural&&<p>{backgrounds[mystery.id as keyof typeof backgrounds]?.[language]}</p>}
    <small>{mystery.referenceType==='thematic'?t.thematic:t.context}</small>
    {booklet ? <div className="scripture-passage">
      <strong>{booklet.reference}</strong>
      <details open={highlight||prefs.scriptural}>
        <summary>香港教區玫瑰經小冊 · 第 {booklet.page} 頁</summary>
        <p className="scripture-text">{booklet.text}</p>
      </details>
    </div> : passagesByMystery[mystery.id].map(p=>{
      const verified=scriptureText(p,language)
      return <div className="scripture-passage" key={p.scriptureId}>
        <strong>{formatReference(p,language)}</strong>
        {verified&&<details open={highlight||prefs.scriptural}>
          <summary>{verified.name}</summary>
          <p className="scripture-text">{verified.text}</p>
        </details>}
        <a href={chapterUrl(p,language)} target="_blank" rel="noreferrer">{t.chapter}</a>
      </div>
    })}
    {prefs.scriptural&&<>
      <small>{prompt??t.pending}</small>
      <label><input type="checkbox" checked={read} onChange={e=>setRead(e.target.checked)}/>{read?t.read:t.mark}</label>
      {prefs.seconds>0&&<SilentTimer key={prefs.seconds} seconds={prefs.seconds} language={language}/>}
    </>}
  </section>
}
