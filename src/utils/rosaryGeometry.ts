export type BeadKind = 'small' | 'large'
export interface BeadData { id:string; kind:BeadKind; position:[number,number,number]; decade?:number }
const loop: BeadData[]=[]
// Each decade occupies one fifth of an oval. Its larger Our Father bead begins the segment.
for(let decade=1;decade<=5;decade++) for(let step=0;step<=10;step++) {
  const index=(decade-1)*11+step
  const theta=-Math.PI/2 + (index/55)*Math.PI*2
  const ripple=Math.sin(theta*5)*0.055
  loop.push({id:step===0?`decade-${decade}-our-father`:`decade-${decade}-hail-${step}`,kind:step===0?'large':'small',position:[Math.cos(theta)*(2.72+ripple),Math.sin(theta)*(2.55+ripple)+1.72,0],decade})
}
// Traditional opening strand descends from the center medal to the crucifix.
const intro: BeadData[]=[
  {id:'intro-hail-3',kind:'small',position:[0,-1.55,0]},
  {id:'intro-hail-2',kind:'small',position:[0,-1.95,0]},
  {id:'intro-hail-1',kind:'small',position:[0,-2.35,0]},
  {id:'intro-our-father',kind:'large',position:[0,-2.95,0]},
]
export const ROSARY_BEADS: BeadData[]=[...loop,...intro]
export const LOOP_BEADS=loop
export const INTRO_BEADS=intro
if(ROSARY_BEADS.length!==59 || ROSARY_BEADS.filter(b=>b.kind==='large').length!==6 || new Set(ROSARY_BEADS.map(b=>b.id)).size!==59) throw new Error('Invalid rosary bead structure')
