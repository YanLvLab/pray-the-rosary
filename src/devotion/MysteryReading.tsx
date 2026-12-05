import {useEffect,useState} from 'react'
import type {Locale,MysteryContent} from '../types/content'
import {devotionCopy} from '../i18n/devotion'
import {prayerCopy} from '../i18n/prayer'
import {formatReference,meditationPrompts,passagesByMystery,scriptureText,simplifiedMysteryReadings,timerRemaining,timerToggle,visiblePrompt} from './model'
import {useDevotion} from './DevotionContext'
import englishReferences from './englishReferences.json'
import backgrounds from './backgrounds.json'
import hongKongReadings from './rosaryHongKong.json'

const traditionalReadings: Partial<Record<string,{text:string;reference:string;page:number;meditation:string}>> = hongKongReadings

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
  const simplified=language==='zh-Hans'?simplifiedMysteryReadings[mystery.id]:undefined
  const curated=booklet||simplified
  const english=language==='en'?englishReferences[mystery.id as keyof typeof englishReferences]:undefined
  const extra=mystery.additionalMeditation?.[language]?.trim()
  return <section className="prayer-mystery mystery-reading" data-focus={highlight} data-mystery={mystery.id} aria-label={t.reading}>
    <small>{prayer.groups[mystery.groupId]} · {decade}</small>
    <h3>{simplified?.title??mystery.title[language]}</h3>
    {prefs.scriptural&&!curated&&!english&&<p>{backgrounds[mystery.id as keyof typeof backgrounds]?.[language]}</p>}
    <small>{mystery.referenceType==='thematic'?t.thematic:t.context}</small>
    {english ? <div className="scripture-passage">
      <h4 className="reading-label">{english.thematic?'Scripture for thematic meditation':'Scripture'} · {english.scriptureReference}</h4>
      <p className="scripture-text">{english.scriptureText}</p>
      <small>Douay–Rheims Bible (1899)</small>
      <h4 className="reading-label meditation-label">Catechism excerpt · § {english.meditationParagraph}</h4>
      <blockquote className="mystery-meditation">{english.catechismExtract}</blockquote>
      <h4 className="reading-label meditation-label">SANCTUM Meditation</h4>
      <p className="mystery-meditation">{english.meditation}</p>
      <small>Original meditation based on Catechism § {english.meditationParagraph}</small>
    </div> : simplified ? <div className="scripture-passage">
      <h4 className="reading-label">圣经经文 · {simplified.reference}</h4>
      <p className="scripture-text">{simplified.text}</p>
      <h4 className="reading-label meditation-label">教理默想</h4>
      <p className="mystery-meditation">{simplified.meditation}</p>
      <small>《天主教教理》（1992）第 {simplified.article} 条</small>
    </div> : booklet ? <div className="scripture-passage">
      <h4 className="reading-label">聖經經文 · {booklet.reference}</h4>
      <p className="scripture-text">{booklet.text}</p>
      <h4 className="reading-label meditation-label">默想</h4>
      <p className="mystery-meditation">{booklet.meditation}</p>
      <small>來源 · 香港教區玫瑰經小冊 · 第 {booklet.page} 頁</small>
    </div> : passagesByMystery[mystery.id].map(p=>{
      const verified=scriptureText(p,language)
      return <div className="scripture-passage" key={p.scriptureId}>
        <strong>{formatReference(p,language)}</strong>
        {verified&&<details open={highlight||prefs.scriptural}>
          <summary>{verified.name}</summary>
          <p className="scripture-text">{verified.text}</p>
        </details>}
        {!verified && <small>{t.chapter}</small>}
      </div>
    })}
    {extra&&<section aria-label="延伸默想"><h4>延伸默想</h4><p>{extra}</p></section>}
    {prefs.scriptural&&<>
      {!curated && !english && <small>{prompt??t.pending}</small>}
      <label><input type="checkbox" checked={read} onChange={e=>setRead(e.target.checked)}/>{read?t.read:t.mark}</label>
      {prefs.seconds>0&&<SilentTimer key={prefs.seconds} seconds={prefs.seconds} language={language}/>}
    </>}
  </section>
}
