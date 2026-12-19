import { RosaryGuide, HomeFooter } from './components/Home/Home'
import './styles/home.css'
import { RosaryKnowledge } from './components/Home/RosaryKnowledge'
import { devotionCopy } from './i18n/devotion'
import { DevotionProvider,useDevotion } from './devotion/DevotionContext'
import { DevotionSettings } from './devotion/DevotionSettings'
import { CompletionPanel } from './devotion/CompletionPanel'
import './devotion/devotion.css'
import { SceneBoundary,ScenePlaceholder } from './components/RosaryScene/ScenePlaceholder'
import { polishCopy } from './i18n/polish'
import './styles/polish.css'
import { PrayerProvider,usePrayerSession } from './prayer/PrayerContext'
import { PrayerPanel } from './components/PrayerPanel/PrayerPanel'
import { dictionaries } from './i18n/dictionaries'
import {AppearanceProvider,useAppearance} from './appearance/Appearance'
import { lazy,memo,Suspense,useState } from 'react'
import { BookOpen } from 'lucide-react'

const StableScene=memo(lazy(()=>import('./components/RosaryScene/RosaryScene').then(module=>({default:module.RosaryScene}))))
const languages=[{code:'zh-Hans',label:'简'},{code:'zh-Hant',label:'繁'},{code:'en',label:'EN'}] as const

export default function App(){
  return <PrayerProvider><DevotionProvider><AppearanceProvider><Site/></AppearanceProvider></DevotionProvider></PrayerProvider>
}

function Site(){
  const {state,dispatch}=usePrayerSession()
  const {light,theme}=useAppearance()
  const {focus,showResult,setFocus}=useDevotion()
  const [view,setView]=useState<'prayer'|'knowledge'>('prayer')
  const locale=state.language
  const t=dictionaries[locale]
  const traditional=locale==='zh-Hant'
  const reading=focus||view==='prayer'
  function open(next:typeof view){
    setView(next)
    window.scrollTo({top:0,behavior:'instant'})
  }
  return <div className={focus?'site is-focus':'site'} data-light={light} data-theme={theme} data-reading={reading && !showResult}>
    <a className="skip-link" href={reading?'#rosary':'#about'}>{polishCopy[locale].skip}</a>
    <header className="site-header">
      <a className="wordmark" href="#top" onClick={()=>open('prayer')} aria-label={t.homeLabel}>
        <span className="mark">✣</span><span>SANCTUM<small>{locale==='en'?'Pray the Rosary':traditional?'一起念玫瑰經':'一起念玫瑰经'}</small></span>
      </a>
      {!focus&&<nav className="living-nav" aria-label={locale==='en'?'Main navigation':traditional?'網站導覽':'网站导航'}>
        <button type="button" aria-current={view==='prayer'?'page':undefined} onClick={()=>open('prayer')}>{locale==='en'?'Prayer':traditional?'祈禱':'祈祷'}</button>
        <button type="button" aria-current={view==='knowledge'?'page':undefined} onClick={()=>open('knowledge')}><BookOpen className="mobile-nav-icon" size={18} aria-hidden="true"/><span>{locale==='en'?'About the Rosary':traditional?'認識玫瑰經':'认识玫瑰经'}</span></button>
      </nav>}
      <div className="language-control" role="group" aria-label={t.language}>
        {languages.map(({code,label})=><button key={code} type="button" lang={code} aria-pressed={locale===code} className={locale===code?'active':''} onClick={()=>dispatch({type:'language',language:code})}>{label}</button>)}
      </div>
      {focus&&<button type="button" className="devotion-button" onClick={()=>{setFocus(false);open('prayer')}}>{devotionCopy[locale].exit}</button>}
      {reading&&!focus&&<RosaryGuide/>}
      <DevotionSettings/>
    </header>
    <main id="top">
      <section className="experience" id="rosary" tabIndex={-1} aria-label={t.navRosary} hidden={!reading}>
        {reading&&<div className="scene-column">
          <SceneBoundary locale={locale}><Suspense fallback={<ScenePlaceholder locale={locale}/>}><StableScene t={t}/></Suspense></SceneBoundary>
        </div>}
        {showResult?<CompletionPanel/>:<PrayerPanel visible={reading}/>}
      </section>
      {!reading&&<RosaryKnowledge/>}
    </main>
    {!focus&&!reading&&<HomeFooter/>}
  </div>
}
