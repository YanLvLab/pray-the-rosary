import {useLayoutEffect,useRef,useState} from 'react'
import {PrayerProvider,usePrayerSession} from '../../prayer/PrayerContext'
import {DevotionProvider} from '../../devotion/DevotionContext'
import {useSystemReducedMotion,MotionContext} from '../../devotion/motion'
import {useAutoPilgrim} from '../../devotion/useAutoPilgrim'
import {PrayerPageTransition} from '../../components/PrayerPanel/PrayerPageTransition'
import {newSession} from '../../prayer/session'
import {getMystery} from '../../data/mysteries'
import {getPrayer} from '../../data/prayers'
import {MysteryReading} from '../../devotion/MysteryReading'
import {SoftPageFlip} from '../../components/PrayerPanel/SoftPageFlip'
import './lab.css'

export default function PageFlipLab() {
  return <PrayerProvider storagePrefix="pageflip-lab:"><DevotionProvider storagePrefix="pageflip-lab:"><Comparison/></DevotionProvider></PrayerProvider>
}

function Comparison() {
  const {state,steps,dispatch,restoring,resume}=usePrayerSession()
  const [engine,setEngine]=useState<'soft'|'css'>(()=>new URLSearchParams(location.search).get('pageflip-lab')==='css'?'css':'soft')
  const [reduce,setReduce]=useState(false)
  const reduced=useSystemReducedMotion()||reduce
  const book=useRef<HTMLDivElement>(null)
  const auto=useAutoPilgrim(book,true)
  const step=steps[state.currentStepIndex]
  const prayer=step.prayerId?getPrayer(step.prayerId,state.language):null
  const content=prayer?.status==='available'?prayer.prayer:null
  const mystery=step.decadeNumber?getMystery(state.selectedMysteryId+'-'+step.decadeNumber):undefined
  const contentKey=JSON.stringify([content?.text,mystery?.id])
  const active=state.sessionStatus==='praying'&&!restoring
  const props={scroll:book,contentKey,index:step.index,edition:state.language,active,reduced}
  const pages=[0,1,2,3,6,7,8,9]
  const traditional=state.language==='zh-Hant'
  const next=traditional?'下一頁':'下一页'
  const previous=traditional?'上一頁':'上一页'
  useLayoutEffect(()=>{if(book.current)book.current.scrollTop=0},[step.id])
  function reset(){
    auto.stop()
    dispatch({type:'reset',session:{...newSession(state.language),selectedMysteryId:'joyful',sessionStatus:'praying'}})
    resume()
  }
  const reading=<div className="prayer-scroll" ref={book} tabIndex={0} onWheel={auto.pause} onTouchMove={auto.pause}>
    <div className="prayer-page" key={contentKey} aria-live="polite">
      {content&&<><p className="prayer-text">{content.text}</p><small>{content.sourceTitle}</small></>}
      {mystery&&<MysteryReading mystery={mystery} language={state.language} highlight={!step.prayerId}/>}
    </div>
  </div>
  return <MotionContext.Provider value={reduced}><main className="site page-flip-lab" data-engine={engine}>
    <header className="lab-tools">
      <h1>SANCTUM · {traditional?'翻頁實驗室':'翻页实验室'}</h1>
      <label>{traditional?'引擎':'引擎'} <select value={engine} onChange={e=>setEngine(e.target.value as typeof engine)}>
        <option value="soft">B · StPageFlip Soft Page</option><option value="css">A · CSS</option>
      </select></label>
      <label>{traditional?'語言':'语言'} <select value={state.language} onChange={e=>dispatch({type:'language',language:e.target.value==='zh-Hant'?'zh-Hant':'zh-Hans'})}>
        <option value="zh-Hans">简体中文</option><option value="zh-Hant">繁體中文</option>
      </select></label>
      <label><input type="checkbox" checked={reduce} onChange={e=>setReduce(e.target.checked)}/>{traditional?'減少動態效果':'减少动态效果'}</label>
      <button onClick={reset}>{traditional?'新測試會話':'新测试会话'}</button>
      <label>{traditional?'試閱':'试阅'} <select value={pages.includes(step.index)?step.index:''} onChange={e=>{
        if(e.target.value==='')return
        auto.stop()
        const index=Number(e.target.value)
        dispatch({type:'reset',session:{...state,currentStepIndex:index,currentStepId:steps[index].id,completedStepIds:[],sessionStatus:'praying'}})
        resume()
      }}>
        <option value="" disabled>—</option>
        {pages.map(i=><option key={i} value={i}>{i+1} · {steps[i].prayerId?getTitle(steps[i].prayerId,state.language): (traditional?'宣告奧跡':'宣告奥迹')}</option>)}
      </select></label>
    </header>
    <section className="experience lab-layout">
      <aside className="prayer-panel session-panel lab-book">
        <header className="book-heading prayer-reading">
          <div className="prayer-folio"><small className="step-caption">{step.index+1} / {steps.length}</small></div>
          <h2>{content?.title??(traditional?'宣告奧跡':'宣告奥迹')}</h2>
        </header>
        {engine==='soft'?<SoftPageFlip {...props}>{reading}</SoftPageFlip>:
          <PrayerPageTransition {...props} sessionId={state.sessionId} automatic={auto.status==='running'}>{reading}</PrayerPageTransition>}
        <div className="book-controls prayer-actions">
          <button disabled={!active||step.index===0} onClick={()=>{auto.pause();dispatch({type:'previous'})}}>{previous}</button>
          <button className="primary" onClick={()=>{auto.pause();resume();dispatch({type:active?'next':'start'})}}>{active?next:(traditional?'開始閱讀':'开始阅读')}</button>
          <button disabled={!auto.allowed} onClick={auto.toggle}>{auto.status==='running'?(traditional?'暫停':'暂停'):(traditional?'自動祈禱':'自动祈祷')}</button>
        </div>
      </aside>
    </section>
  </main></MotionContext.Provider>
}

function getTitle(id:Parameters<typeof getPrayer>[0], language:Parameters<typeof getPrayer>[1]) {
  const reading=getPrayer(id,language)
  return reading.status==='available'?reading.prayer.title:id
}
