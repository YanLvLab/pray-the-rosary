import type {MysteryGroup} from '../../types/content'
export type LiturgicalSeason = 'advent'|'christmas'|'lent'|'ordinary'|null
export interface ScheduleContext { date:Date; manualOverride?:MysteryGroup|null; liturgicalSeason?:LiturgicalSeason }
export const WEEKDAY_MYSTERIES:readonly MysteryGroup[]=['glorious','joyful','sorrowful','glorious','luminous','sorrowful','joyful']
export function recommendMysteries(context:ScheduleContext):MysteryGroup {return resolveMysterySelection(context).selected}

export function resolveMysterySelection({date, manualOverride = null}: ScheduleContext) {
  const automatic = WEEKDAY_MYSTERIES[date.getDay()]
  return { automatic, manualOverride, selected: manualOverride ?? automatic }
}
