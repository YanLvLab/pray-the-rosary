import {civilTime} from './timeZone'

export const lightModes = ['dawn', 'day', 'dusk', 'night'] as const
export type LightMode = typeof lightModes[number]
export const liturgicalColors = ['white', 'red', 'green', 'violet', 'rose'] as const
export type LiturgicalColor = typeof liturgicalColors[number]
export type Season = 'advent' | 'christmas' | 'ordinary' | 'lent' | 'triduum' | 'easter'

export function lightAt(date: Date, zone?: string): LightMode {
  const {hour} = civilTime(date,zone)
  if (!Number.isFinite(hour)) return 'day'
  if (hour >= 20 || hour < 5) return 'night'
  if (hour < 8) return 'dawn'
  return hour < 17 ? 'day' : 'dusk'
}

const day = 86_400_000
const civil = (year: number, month: number, date: number) => Date.UTC(year, month - 1, date)
const weekday = (date: number) => new Date(date).getUTCDay()
const sundayOnOrAfter = (date: number) => date + ((7 - weekday(date)) % 7) * day

// Gregorian computus. UTC here represents a civil date, independent of DST.
export function easterDay(year: number) {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return civil(year, Math.floor(n / 31), n % 31 + 1)
}

const fixedFeasts: readonly [number, number, LiturgicalColor][] = [
  [1,25,'white'], [2,2,'white'], [2,22,'white'], [4,25,'red'], [5,3,'red'], [5,14,'red'],
  [5,31,'white'], [7,3,'red'], [7,22,'white'], [7,25,'red'], [8,6,'white'],
  [8,10,'red'], [8,24,'red'], [8,29,'red'], [9,8,'white'], [9,14,'red'], [9,21,'red'],
  [9,29,'white'], [10,18,'red'], [10,28,'red'], [11,9,'white'], [11,30,'red'],
  [12,26,'red'], [12,27,'white'], [12,28,'red'],
]

export function liturgyAt(date: Date, zone?: string): {season: Season; color: LiturgicalColor} {
  const {year,month,date:dayOfMonth} = civilTime(date,zone)
  if (!Number.isFinite(year)) return {season:'ordinary', color:'green'}
  const t = civil(year,month,dayOfMonth)
  const fixed = (month: number, date: number) => civil(year, month, date)
  const easter = easterDay(year)
  const fromEaster = (t - easter) / day
  const advent = sundayOnOrAfter(fixed(11,27))
  const baptism = sundayOnOrAfter(fixed(1,7))
  const season: Season =
    t >= fixed(12,25) || t <= baptism ? 'christmas' :
    t >= advent ? 'advent' :
    fromEaster >= -46 && fromEaster <= -4 ? 'lent' :
    fromEaster >= -3 && fromEaster < 0 ? 'triduum' :
    fromEaster >= 0 && fromEaster <= 49 ? 'easter' : 'ordinary'

  const result = (color: LiturgicalColor) => ({season,color})
  if (fromEaster === -7 || fromEaster === -2 || fromEaster === 49) return result('red')
  if (fromEaster === -3) return result('white')
  if (fromEaster === -1) return result('violet')
  if (fromEaster === -21 || t === advent + 14 * day) return result('rose')

  const transfer = (date: number) => weekday(date) === 0 ? date + day : date
  const joseph = fixed(3,19)
  const annunciation = fixed(3,25)
  const immaculate = fixed(12,8)
  const john = fixed(6,24)
  const solemnities = [
    joseph >= easter - 7 * day && joseph < easter ? easter - 8 * day : transfer(joseph),
    annunciation >= easter - 7 * day && annunciation <= easter + 7 * day ? easter + 8 * day : transfer(annunciation),
    john === easter + 68 * day ? john - day : john,
    transfer(immaculate),
    fixed(8,15), fixed(11,1), advent - 7 * day,
    easter + 39 * day, easter + 56 * day, easter + 60 * day, easter + 68 * day,
  ]
  if (t === fixed(6,29)) return result('red')
  if (solemnities.includes(t)) return result('white')
  if (t === fixed(11,2)) return result('violet')

  const feast = fixedFeasts.find(([month,date]) => t === fixed(month,date))
  const privileged = fromEaster >= -6 && fromEaster <= 7 || fromEaster === -46 ||
    (t === fixed(1,6) || t === baptism)
  if (feast && !privileged && (weekday(t) !== 0 ||
    (season === 'ordinary' || season === 'christmas') && [[2,2],[8,6],[9,14],[11,9]].some(([m,d])=>t===fixed(m,d)))) {
    return result(feast[2])
  }
  return result(season === 'ordinary' ? 'green' : season === 'advent' || season === 'lent' ? 'violet' : 'white')
}
