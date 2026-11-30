import type {Locale} from '../types/content'

export const defaultLocale:Locale='zh-Hans'
export function languageFromPreference(value:string|null):Locale {
  return value==='zh-Hant'||value==='en'||value==='zh-Hans'?value:defaultLocale
}
export const guideKey='sanctum-guide-dismissed-v1'
export function showFirstVisitGuide(value:string|null){return value!=='1'}
