import type {Locale,PrayerContent,PrayerId,PrayerTranslation} from '../../types/content'
import {enPrayers} from './en'
import {zhHansPrayers} from './zh-Hans'
import {zhHantPrayers} from './zh-Hant'
export const CORE_PRAYER_IDS:readonly PrayerId[]=['sign-of-cross','apostles-creed','our-father','hail-mary','glory-be','fatima-prayer','hail-holy-queen','final-prayer']
export const prayerCatalogs:Record<Locale,PrayerTranslation[]>={en:enPrayers,'zh-Hans':zhHansPrayers,'zh-Hant':zhHantPrayers}
export const prayers:PrayerContent[]=CORE_PRAYER_IDS.map(id=>({id,translations:{en:enPrayers.find(p=>p.id===id)!,'zh-Hans':zhHansPrayers.find(p=>p.id===id)!,'zh-Hant':zhHantPrayers.find(p=>p.id===id)!}}))
export type PrayerLookup = {status:'available';prayer:PrayerTranslation}|{status:'unavailable';id:PrayerId;locale:Locale;reason:'missing-translation'|'pending-text-review'}
const suppliedChinesePrayers = new Set<PrayerId>(['apostles-creed','our-father','hail-mary','glory-be','fatima-prayer','hail-holy-queen','final-prayer'])
export function canPublishPrayer(prayer: PrayerTranslation): boolean {
  if (!prayer.text?.trim() || prayer.reviewStatus !== 'verified' || !prayer.sourceUrl || !prayer.sourceTitle) return false
  // The project owner explicitly opted to publish this supplied text with its rights status intact.
  if ((prayer.language === 'zh-Hans' || prayer.language === 'zh-Hant') && suppliedChinesePrayers.has(prayer.id) && prayer.licenseStatus === 'permission-required') return true
  if (prayer.licenseStatus === 'traditional-formula') return prayer.id === 'sign-of-cross'
  return ['public-domain', 'permission-granted', 'user-provided'].includes(prayer.licenseStatus)
}

// Missing or withheld entries stay in their requested locale.
export function getPrayer(id: PrayerId, locale: Locale): PrayerLookup {
  const prayer = prayerCatalogs[locale].find(entry => entry.id === id)
  if (!prayer) return { status: 'unavailable', id, locale, reason: 'missing-translation' }
  if (!canPublishPrayer(prayer)) return { status: 'unavailable', id, locale, reason: 'pending-text-review' }
  return { status: 'available', prayer }
}

export const unavailablePrayerMessage: Record<Locale, string> = {
  en: 'This prayer text is not yet available in English.',
  'zh-Hans': '此祷文的简体中文正文待补充。',
  'zh-Hant': '此禱文的繁體中文正文待補充。',
}
