import {useEffect,useRef,useState,type RefObject} from 'react'
import {usePrayerSession} from '../prayer/PrayerContext'
import {useReducedMotion} from './motion'
import {pilgrimInterruption,readingOffset,readingWindow,type PilgrimMode} from './pilgrimTiming'

type Status='off'|'running'|'paused'

export function useAutoPilgrim(book:RefObject<HTMLDivElement|null>,visible:boolean){
  const {state,steps,dispatch,restoring}=usePrayerSession()
  const step=steps[state.currentStepIndex]
  const reduced=useReducedMotion()
  const [mode,setMode]=useState<PilgrimMode>('standard')
  const [status,setStatus]=useState<Status>('off')
  const [scroll,setScroll]=useState(true)
  const [pauseAtEnd,setPauseAtEnd]=useState(false)
  const allowed=visible&&!restoring&&state.sessionStatus==='praying'
  const requested=useRef<Status>('off')
  const cursor=useRef({step:'',session:'',elapsed:0})
  const mobileReading=useRef(false)
  const sessionId=useRef(state.sessionId)

  function set(next:Status){
    requested.current=next
    setStatus(next)
  }
  function pause(){
    if(requested.current==='running')set('paused')
  }
  function stop(){
    cursor.current.elapsed=0
    set('off')
  }

  useEffect(()=>{
    if(sessionId.current!==state.sessionId){
      sessionId.current=state.sessionId
      stop()
    }else if(!allowed){pause()}
  },[allowed,state.sessionId])

  useEffect(()=>{
    const interruption=()=>pause()
    const visibility=()=>{if(document.hidden)pause()}
    window.addEventListener(pilgrimInterruption,interruption)
    document.addEventListener('visibilitychange',visibility)
    return ()=>{
      window.removeEventListener(pilgrimInterruption,interruption)
      document.removeEventListener('visibilitychange',visibility)
    }
  },[])

  useEffect(()=>{
    const element=book.current
    if(!element||!allowed||status!=='running')return
    if(cursor.current.step!==step.id||cursor.current.session!==state.sessionId){
      cursor.current={step:step.id,session:state.sessionId,elapsed:0}
      const portrait=matchMedia('(max-width:850px) and (orientation:portrait)').matches
      if(mobileReading.current||(portrait&&element.getBoundingClientRect().top<110)){
        element.scrollIntoView({block:'start',behavior:'instant'})
      }
      mobileReading.current=false
    }

    const modeScroll=scroll||mode==='scroll'
    const elementStart=element.scrollTop
    const internal=Math.max(0,element.scrollHeight-element.clientHeight-elementStart)
    const isMobile=matchMedia('(max-width:850px) and (orientation:portrait)').matches
    const target=element.getBoundingClientRect()
    const pageStart=window.scrollY
    const padding=24
    const pageTravel=isMobile&&target.height>window.innerHeight-130?Math.max(0,target.bottom-window.innerHeight+padding):0
    const usePage=internal<2&&pageTravel>0
    const travel=modeScroll?(usePage?pageTravel:internal):0
    const {duration,speed}=readingWindow(mode,element.innerText.length,travel,step.target.kind==='mystery-panel')
    const initial=cursor.current.elapsed
    const deadline=Math.max(duration,travel>0?initial+travel/speed*1000+1800:0)
    const start=performance.now()
    const id=window.setInterval(()=>{
      if(requested.current!=='running'||document.hidden)return
      const elapsed=initial+performance.now()-start
      cursor.current.elapsed=elapsed
      const offset=readingOffset(elapsed-initial,speed,travel,reduced)
      if(travel>0){
        if(usePage){
          if(offset>0){mobileReading.current=true;window.scrollTo({top:pageStart+offset,behavior:'instant'})}
        }else{
          element.scrollTop=elementStart+offset
        }
      }
      if(mode==='scroll'){
        if(elapsed>=deadline)pause()
        return
      }
      if(elapsed<deadline)return
      window.clearInterval(id)
      const following=step.nextIndex===null?null:steps[step.nextIndex]
      if(pauseAtEnd&&step.decadeNumber!==null&&following?.decadeNumber!==step.decadeNumber)pause()
      dispatch({type:'next'})
    },100)
    return ()=>window.clearInterval(id)
  },[allowed,status,mode,scroll,pauseAtEnd,step,steps,state.sessionId,book,reduced,dispatch])

  return {mode,status,scroll,pauseAtEnd,allowed,pause,stop,
    toggle:()=>{if(status==='running')pause();else if(allowed)set('running')},
    updateMode:(value:PilgrimMode)=>{pause();cursor.current.elapsed=0;setMode(value)},
    updateScroll:(value:boolean)=>{pause();setScroll(value)},
    updatePause:(value:boolean)=>{pause();setPauseAtEnd(value)},
  }
}
