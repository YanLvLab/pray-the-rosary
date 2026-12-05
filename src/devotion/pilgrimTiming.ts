export const pilgrimInterruption='sanctum:pilgrim-interruption'

export function interruptPilgrim(){
  window.dispatchEvent(new Event(pilgrimInterruption))
}

export type PilgrimMode='standard'|'slow'|'silent'|'scroll'

export function readingWindow(mode:PilgrimMode, characters:number, travel:number, mystery:boolean, englishWords?:number){
  const slow=mode==='slow'
  const speed=slow?15:23
  const reading=Math.max(slow?6500:4200,englishWords===undefined?characters*(slow?145:95):englishWords*(slow?440:310),travel/speed*1000+1800)
  return {speed,duration:reading+(mode==='silent'&&mystery?12000:0)}
}

export function readingOffset(elapsed:number,speed:number,travel:number,reduced:boolean){
  const usable=Math.max(0,elapsed-900)
  const progress=reduced?Math.floor(usable/1200)*1200:usable
  return Math.min(travel,progress*speed/1000)
}
