import type { PrayerStep } from '../../data/rosary/sequence'
import type { BeadVisualState } from '../../prayer/session'

export const beadGlowColor = '#ffb266'
export const fadeMs = 420
export const decadeGlowMs = 880
export const glowLevel: Record<Exclude<BeadVisualState,'inactive'>,number> = {
  completed:.115, active:.38, 'active-completed':.35,
}

export function completedDecades(steps:readonly PrayerStep[], completed:readonly string[]) {
  const done=new Set(completed)
  const results=new Set<number>()
  const unfinished=new Set<number>()
  for(const step of steps){
    if(step.decadeNumber===null)continue
    results.add(step.decadeNumber)
    if(!done.has(step.id))unfinished.add(step.decadeNumber)
  }
  for(const decade of unfinished)results.delete(decade)
  return results
}

export function lightLevel(from:number,to:number,elapsed:number,breathing:boolean,decadeElapsed:number) {
  const t=Math.min(1,Math.max(0,elapsed/fadeMs))
  const fade=t===1 ? to : from+(to-from)*t*t*(3-2*t)
  const breath=breathing?.035*Math.sin(Math.PI*2*elapsed/4400)*t:0
  const accent=decadeElapsed>=0&&decadeElapsed<decadeGlowMs?.075*Math.sin(Math.PI*decadeElapsed/decadeGlowMs):0
  return fade+breath+accent
}
