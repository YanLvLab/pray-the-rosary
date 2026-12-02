import {FirstVisitGuide,HomeFooter} from './components/Home/Home'
import './styles/home.css'
import {RosaryKnowledge} from './components/Home/RosaryKnowledge'
import {devotionCopy} from './i18n/devotion'
import {DevotionProvider,useDevotion} from './devotion/DevotionContext'
import {DevotionSettings} from './devotion/DevotionSettings'
import {CompletionPanel} from './devotion/CompletionPanel'
import './devotion/devotion.css'
import {SceneBoundary,ScenePlaceholder} from './components/RosaryScene/ScenePlaceholder'
import {polishCopy} from './i18n/polish'
import './styles/polish.css'
import { PrayerProvider, usePrayerSession } from './prayer/PrayerContext'
import { PrayerPanel } from './components/PrayerPanel/PrayerPanel'
import { dictionaries } from './i18n/dictionaries'
import { lazy, memo, Suspense } from 'react'
const StableScene = memo(lazy(()=>import('./components/RosaryScene/RosaryScene').then(module=>({default:module.RosaryScene}))))
import type {Locale} from './types/content'
const languages:{code:Locale;label:string}[]=[{code:'zh-Hans',label:'简'},{code:'zh-Hant',label:'繁'}]
export default function App(){return <PrayerProvider><DevotionProvider><Site/></DevotionProvider></PrayerProvider>}
function Site(){const {state,dispatch}=usePrayerSession();const {focus,showResult,setFocus}=useDevotion();const locale=state.language;const t=dictionaries[locale];return <div className={focus?"site is-focus":"site"}>
  <a className="skip-link" href="#rosary">{polishCopy[locale].skip}</a>
  <header className="site-header"><a className="wordmark" href="#top" aria-label={t.homeLabel}><span className="mark">✣</span><span>SANCTUM<small>{locale==='zh-Hant'?'一起念玫瑰經':'一起念玫瑰经'}</small></span></a><div className="language-control" role="group" aria-label={t.language}>{languages.map(({code,label})=><button key={code} type="button" lang={code} aria-pressed={locale===code} className={locale===code?'active':''} onClick={()=>dispatch({type:'language',language:code})}>{label}</button>)}</div>{focus&&<button type="button" className="devotion-button" onClick={()=>setFocus(false)}>{devotionCopy[locale].exit}</button>}<DevotionSettings/></header>
  <main id="top">
   <section className="experience" id="rosary" tabIndex={-1} aria-label={t.navRosary}><div className="scene-column"><SceneBoundary locale={locale}><Suspense fallback={<ScenePlaceholder locale={locale}/>}><StableScene t={t}/></Suspense></SceneBoundary></div>{showResult?<CompletionPanel/>:<PrayerPanel/>}</section>
   {!focus&&<><div className="guide-section"><FirstVisitGuide/></div><RosaryKnowledge/></>}
  </main>{!focus&&<HomeFooter/>}
 </div>}

