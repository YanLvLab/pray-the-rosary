const commonZones = [
  'UTC', 'Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Taipei', 'Asia/Singapore', 'Asia/Tokyo',
  'Asia/Kolkata', 'Europe/Rome', 'Europe/London', 'America/New_York', 'America/Los_Angeles', 'Australia/Sydney',
]
export const timeZones = [...new Set([...commonZones, ...(Intl.supportedValuesOf?.('timeZone') ?? [])])]

const formatters = new Map<string, Intl.DateTimeFormat>()
function formatter(zone: string) {
  let value = formatters.get(zone)
  if (!value) {
    value = new Intl.DateTimeFormat('en-GB', {
      timeZone:zone, calendar:'gregory', numberingSystem:'latn',
      year:'numeric', month:'numeric', day:'numeric', hour:'numeric', hourCycle:'h23',
    })
    formatters.set(zone,value)
  }
  return value
}

export function savedTimeZone(value: unknown) {
  if (typeof value !== 'string' || !timeZones.includes(value)) return 'device'
  try { formatter(value); return value } catch { return 'device' }
}

export function civilTime(date: Date, zone = 'device') {
  if (zone !== 'device' && Number.isFinite(date.getTime())) {
    try {
      const parts = formatter(zone).formatToParts(date)
      const read = (name: string) => Number(parts.find(part=>part.type===name)?.value)
      return {year:read('year'), month:read('month'), date:read('day'), hour:read('hour')}
    } catch { /* Use device time for an unsupported zone. */ }
  }
  return {year:date.getFullYear(), month:date.getMonth()+1, date:date.getDate(), hour:date.getHours()}
}
