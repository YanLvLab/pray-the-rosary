import type {Locale} from '../types/content'

export const defaultLocale:Locale='zh-Hans'
export function languageFromPreference(value:string|null):Locale {
  return value==='en'||value==='zh-Hant'||value==='zh-Hans'?value:defaultLocale
}
