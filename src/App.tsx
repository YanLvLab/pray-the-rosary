import {DevotionProvider,useDevotion} from './devotion/DevotionContext'
import {DevotionSettings} from './devotion/DevotionSettings'
import {CompletionPanel} from './devotion/CompletionPanel'
import {devotionCopy} from './i18n/devotion'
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
const languages:{code:Locale;label:string}[]=[{code:'zh-Hans',label:'简'},{code:'zh-Hant',label:'繁'},{code:'en',label:'EN'}]
export default function App(){return <PrayerProvider><DevotionProvider><Site/></DevotionProvider></PrayerProvider>}
function Site(){const {state,dispatch}=usePrayerSession();const {focus,setFocus,showResult}=useDevotion();const locale=state.language;const d=devotionCopy[locale];const t=dictionaries[locale];return <div className={focus?"site is-focus":"site"}>
  <a className="skip-link" href="#rosary">{polishCopy[locale].skip}</a>
  <header className="site-header"><a className="wordmark" href="#top" aria-label={t.homeLabel}><span className="mark">✣</span><span>SANCTUM<small>PRAY THE ROSARY</small></span></a><nav aria-label={t.navLabel}><a href="#rosary">{t.navRosary}</a><a href="#about">{t.navAbout}</a></nav><div className="language-control" role="group" aria-label={t.language}>{languages.map(({code,label})=><button key={code} type="button" lang={code} aria-pressed={locale===code} className={locale===code?'active':''} onClick={()=>dispatch({type:'language',language:code})}>{label}</button>)}</div></header>
  <main id="top"><div className="intro"><div className="intro-line"/><p className="eyebrow">{t.eyebrow}</p><h1>{t.heroTitle}<em>{t.heroAccent}</em></h1><p className="intro-body">{t.heroBody}</p></div>
   <div className="devotion-toolbar"><button type="button" className="devotion-button" aria-pressed={focus} onClick={()=>setFocus(!focus)}>{focus?d.exit:d.focus}</button><DevotionSettings/></div>
   <section className="experience" id="rosary" tabIndex={-1} aria-label={t.navRosary}><div className="scene-column"><SceneBoundary locale={locale}><Suspense fallback={<ScenePlaceholder locale={locale}/>}><StableScene t={t}/></Suspense></SceneBoundary></div>{showResult?<CompletionPanel/>:<PrayerPanel/>}</section>
  </main><footer id="about"><div><span className="footer-mark">✣</span><p>{t.footerAbout}</p></div><small>© SANCTUM · {t.version}</small></footer>
 </div>}

