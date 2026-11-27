import type {MysteryGroup,PrayerId} from '../../types/content'
import { beadMapping } from './beadMapping'
export { physicalBeadOrder } from './beadMapping'
export type StepTarget={kind:'bead';id:string}|{kind:'crucifix'|'centerpiece'|'decade-marker'|'mystery-panel';decade?:number}
export interface PrayerStep {id:string;index:number;previousIndex:number|null;nextIndex:number|null;phase:'opening'|'decade'|'closing';prayerId:PrayerId|null;mysteryId:string|null;decade:number|null;decadeNumber:number|null;repetitionNumber?:number;target:StepTarget}
export type RosaryStep = PrayerStep
export interface SequenceOptions {mysteryGroup:MysteryGroup;includeFatima?:boolean}
export function createRosarySequence({mysteryGroup,includeFatima=true}:SequenceOptions):RosaryStep[]{
 const steps:Omit<RosaryStep,'index'|'previousIndex'|'nextIndex'>[]=[]
 const add=(id:string,phase:RosaryStep['phase'],prayerId:PrayerId|null,target:StepTarget,decade:number|null=null,mysteryId:string|null=null,repetitionNumber?:number)=>steps.push({id,phase,prayerId,target,decade,decadeNumber:decade,mysteryId,repetitionNumber})
 function addBeads(decade: number | null) {
  const phase = decade === null ? 'opening' : 'decade'
  const prefix = decade === null ? 'opening' : `decade-${decade}`
  let hail = 0
  for (const bead of beadMapping.filter(item => item.decadeNumber === decade)) {
   const repetition = bead.kind === 'small' ? ++hail : 1
   const suffix = bead.kind === 'small' ? `hail-${repetition}` : 'our-father'
   add(`${prefix}-${suffix}`, phase, bead.prayerId, {kind:'bead',id:bead.beadId}, decade, null, repetition)
  }
 }
 add('opening-sign-of-cross','opening','sign-of-cross',{kind:'crucifix'})
 add('opening-apostles-creed','opening','apostles-creed',{kind:'crucifix'})
 addBeads(null)
 add('opening-glory-be','opening','glory-be',{kind:'centerpiece'})
 for(let decade=1;decade<=5;decade++){
  add(`decade-${decade}-announce`,'decade',null,{kind:'mystery-panel',decade},decade,`${mysteryGroup}-${decade}`)
  addBeads(decade)
  add(`decade-${decade}-glory-be`,'decade','glory-be',{kind:'decade-marker',decade},decade)
  if(includeFatima)add(`decade-${decade}-fatima`,'decade','fatima-prayer',{kind:'decade-marker',decade},decade)
 }
 add('closing-hail-holy-queen','closing','hail-holy-queen',{kind:'centerpiece'})
 add('closing-final-prayer','closing','final-prayer',{kind:'centerpiece'})
 add('closing-sign-of-cross','closing','sign-of-cross',{kind:'crucifix'})
 return steps.map((step,index)=>({...step,index,previousIndex:index?index-1:null,nextIndex:index<steps.length-1?index+1:null}))
}
