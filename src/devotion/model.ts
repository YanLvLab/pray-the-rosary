import drafts from './meditationDrafts.json'
import { mysteryGroups } from '../data/mysteries'
import type { Locale, LocalizedText, LicenseStatus, ReviewStatus } from '../types/content'
import type { PrayerSessionState } from '../prayer/session'

const books = {
  Luke:['路加福音','路加福音'], Mark:['马尔谷福音','馬爾谷福音'],
  Matthew:['玛窦福音','瑪竇福音'], John:['若望福音','若望福音'],
  Acts:['宗徒大事录','宗徒大事錄'], Revelation:['默示录','默示錄'],
} as const
type Book = keyof typeof books
export interface ScripturePassage {
  scriptureId:string
  book:Book
  chapter:number
  verseStart:number
  verseEnd:number
  source:string
  translation:Partial<Record<Locale,{name:string;text?:string;source:string;licenseStatus:LicenseStatus;reviewStatus:ReviewStatus}>>
  licenseStatus:LicenseStatus
  reviewStatus:ReviewStatus
}
export const passagesByMystery = Object.fromEntries(Object.values(mysteryGroups).flat().map(mystery=>[
  mystery.id, mystery.scriptureReferences.map(reference=>{
    const parts=/^(\w+) (\d+):(\d+)(?:[-–](\d+))?$/.exec(reference)
    if(!parts || !Object.hasOwn(books,parts[1])) throw Error('Invalid scripture reference: '+reference)
    const [,name,chapter,start,end]=parts
    const book=name as Book
    return {scriptureId:reference.toLowerCase().replace(/[^a-z0-9]+/g,'-'),book,chapter:Number(chapter),verseStart:Number(start),verseEnd:Number(end??start),
      source:mystery.source,translation:{},licenseStatus:'unknown',reviewStatus:'verified'} satisfies ScripturePassage
  })
])) as Record<string,ScripturePassage[]>
export function chapterUrl(p:ScripturePassage){return 'https://bible.usccb.org/bible/'+p.book.toLowerCase()+'/'+p.chapter+'#'+p.verseStart}
export function formatReference(p:ScripturePassage,language:Locale){
  const book=language==='en'?p.book:books[p.book][language==='zh-Hans'?0:1]
  return book+' '+p.chapter+':'+p.verseStart+(p.verseStart===p.verseEnd?'':'–'+p.verseEnd)
}
export function scriptureText(p:ScripturePassage,language:Locale){
  const translation=p.translation[language]
  return translation?.reviewStatus==='verified' && ['permission-granted','public-domain','user-provided'].includes(translation.licenseStatus) && translation.text?.trim()
    ? translation : undefined
}
export type MeditationPrompt={text:LocalizedText;reviewStatus:ReviewStatus}
export const meditationPrompts = drafts as Record<string,MeditationPrompt>
export function visiblePrompt(prompt:MeditationPrompt|undefined,language:Locale){
  return prompt?.reviewStatus==='verified'?prompt.text[language]:undefined
}
export type CompletionPhase='idle'|'beads-illuminating'|'crucifix-focus'|'finished'
export const beadCueMs=65
export const beadFadeMs=500
export const illuminationMs=58*beadCueMs+beadFadeMs
export const focusMs=3100
export function eligibleForCeremony(status:PrayerSessionState['sessionStatus'], completed:readonly string[], required:readonly string[], beadsDone:number){
  return status==='completed' && beadsDone===59 && required.length>0 && required.every(id=>completed.includes(id))
}
export function ceremonyPhase(elapsed:number):CompletionPhase{
  return elapsed<illuminationMs?'beads-illuminating':elapsed<illuminationMs+focusMs?'crucifix-focus':'finished'
}
export function cueStrength(elapsed:number,index:number){
  const ratio=Math.min(1,Math.max(0,(elapsed-index*beadCueMs)/beadFadeMs))
  return ratio*ratio*(3-2*ratio)
}
export type TimerState={remaining:number;deadline:number|null}
export function timerRemaining(timer:TimerState,now:number){return timer.deadline===null?timer.remaining:Math.max(0,timer.deadline-now)}
export function timerToggle(timer:TimerState,now:number):TimerState{
  const remaining=timerRemaining(timer,now)
  return {remaining,deadline:timer.deadline===null && remaining>0?now+remaining:null}
}
