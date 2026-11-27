import type {MysteryContent,MysteryGroup} from '../../types/content'
import joyful from './joyful.json'
import luminous from './luminous.json'
import sorrowful from './sorrowful.json'
import glorious from './glorious.json'
export const mysteryGroups:Record<MysteryGroup,MysteryContent[]>={joyful,luminous,sorrowful,glorious} as Record<MysteryGroup,MysteryContent[]>
export function getMystery(id:string):MysteryContent|undefined {return Object.values(mysteryGroups).flat().find(m=>m.id===id)}
