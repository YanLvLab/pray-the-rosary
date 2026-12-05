import {readFileSync} from 'node:fs'
import {Matrix4,Quaternion,Vector3} from 'three'
import {resolveMysterySelection} from '../src/data/mysteries/mysterySchedule'
import test from 'node:test'
import assert from 'node:assert/strict'
import {mysteryGroups,getMystery} from '../src/data/mysteries'
import {CORE_PRAYER_IDS,prayerCatalogs,getPrayer,canPublishPrayer} from '../src/data/prayers'
import {createRosarySequence,physicalBeadOrder} from '../src/data/sequence/rosarySequence'
import {recommendMysteries,WEEKDAY_MYSTERIES} from '../src/data/mysteries/mysterySchedule'
import {ROSARY_BEADS} from '../src/utils/rosaryGeometry'
import type {Locale,MysteryGroup} from '../src/types/content'

const locales:Locale[]=['en','zh-Hans','zh-Hant']
const groups:MysteryGroup[]=['joyful','luminous','sorrowful','glorious']
test('four mystery groups have five ordered unique mysteries',()=>{
 const all=groups.flatMap(group=>{const items=mysteryGroups[group];assert.equal(items.length,5);assert.deepEqual(items.map(x=>x.order),[1,2,3,4,5]);items.forEach(item=>{assert.equal(item.id,`${group}-${item.order}`);assert.equal(getMystery(item.id),item);assert.ok(item.source.startsWith('https://www.vatican.va/'));assert.ok(item.scriptureReferences.length);assert.equal(item.meditationSummary,null);locales.forEach(locale=>assert.ok(item.title[locale]))});return items})
 assert.equal(new Set(all.map(x=>x.id)).size,20)
 assert.equal(mysteryGroups.glorious[3].referenceType,'thematic');assert.equal(mysteryGroups.glorious[4].referenceType,'thematic')
})
test('all language catalogs have identical eight core IDs and audit metadata',()=>{
 for(const locale of locales){const entries=prayerCatalogs[locale];assert.equal(entries.length,8);assert.deepEqual(entries.map(p=>p.id),CORE_PRAYER_IDS);assert.equal(new Set(entries.map(p=>p.id)).size,8);entries.forEach(p=>{assert.ok(p.title);assert.ok(p.sourceUrl);assert.ok(p.sourceTitle);assert.ok(p.reviewStatus);assert.ok(p.licenseStatus);assert.ok(p.text?.trim())})}
})
test('published prayer texts are complete and stay in the requested language',()=>{
 for (const locale of locales) {
  const sign = getPrayer('sign-of-cross', locale)
  assert.equal(sign.status, 'available')
  if (sign.status !== 'available') throw new Error('Missing verified traditional formula')
  assert.equal(sign.prayer.language, locale)
  assert.ok(sign.prayer.text)
  assert.equal(canPublishPrayer({...sign.prayer, id:'our-father'}), false)
  assert.equal(canPublishPrayer({...sign.prayer, reviewStatus:'needs-review'}), false)
  assert.equal(canPublishPrayer({...sign.prayer, licenseStatus:'permission-required'}), false)
  assert.equal(canPublishPrayer({...sign.prayer, sourceUrl:null}), false)
  for (const id of CORE_PRAYER_IDS.filter(id => id !== 'sign-of-cross')) {
   const result = getPrayer(id,locale)
   assert.equal(result.status, 'available')
   if (result.status !== 'available') throw new Error('Missing supplied prayer')
   assert.equal(result.prayer.language,locale)
   assert.equal(result.prayer.licenseStatus, 'permission-required')
   assert.ok(result.prayer.text?.trim())
   if (id === 'final-prayer' && locale === 'en') assert.match(result.prayer.text!, /Through the same Christ our Lord\. Amen\./)
   if (id === 'final-prayer' && locale !== 'en') {
    const ending = /因我[们們]的主基督。阿[们們]。/g
    assert.equal(result.prayer.text?.match(ending)?.length, 2)
   }
  }
 }
})
test('all 59 physical beads exist once and match six large, 53 small',()=>{
 assert.equal(ROSARY_BEADS.length,59);assert.equal(new Set(ROSARY_BEADS.map(b=>b.id)).size,59)
 assert.equal(physicalBeadOrder.length,59);assert.equal(new Set(physicalBeadOrder).size,59)
 assert.deepEqual(new Set(physicalBeadOrder),new Set(ROSARY_BEADS.map(b=>b.id)))
 assert.equal(ROSARY_BEADS.filter(b=>b.kind==='large').length,6)
 assert.equal(ROSARY_BEADS.filter(b=>b.kind==='small').length,53)
})
test('sequence maps each bead exactly once with correct prayer and bead size',()=>{
 const steps=createRosarySequence({mysteryGroup:'joyful'})
 const mapped=steps.filter(s=>s.target.kind==='bead')
 assert.equal(mapped.length,59)
 assert.deepEqual(mapped.map(s=>s.target.kind==='bead'?s.target.id:''),physicalBeadOrder)
 for(const step of mapped){if(step.target.kind!=='bead')throw new Error('Invalid target');const bead=ROSARY_BEADS.find(b=>b.id===step.target.id)!;assert.equal(step.prayerId,bead.kind==='large'?'our-father':'hail-mary')}
 assert.equal(mapped.filter(s=>s.prayerId==='our-father').length,6)
 assert.equal(mapped.filter(s=>s.prayerId==='hail-mary').length,53)
})
test('opening has three Hail Marys; every decade has ten',()=>{
 const steps=createRosarySequence({mysteryGroup:'luminous'})
 assert.equal(steps.filter(s=>s.phase==='opening'&&s.prayerId==='hail-mary').length,3)
 for(let decade=1;decade<=5;decade++){
  const segment=steps.filter(s=>s.decade===decade)
  assert.equal(segment.filter(s=>s.prayerId==='hail-mary').length,10)
  assert.equal(segment.filter(s=>s.prayerId==='our-father').length,1)
  assert.equal(segment.filter(s=>s.prayerId==='glory-be').length,1)
  assert.equal(segment.filter(s=>s.prayerId==='fatima-prayer').length,1)
  assert.equal(segment.find(s=>s.target.kind==='mystery-panel')?.mysteryId,`luminous-${decade}`)
 }
})
test('Fatima prayer can be disabled without changing bead assignments',()=>{
 const withFatima=createRosarySequence({mysteryGroup:'joyful'})
 const withoutFatima=createRosarySequence({mysteryGroup:'joyful',includeFatima:false})
 assert.equal(withFatima.length,80)
 assert.equal(withoutFatima.length,75)
 assert.equal(withFatima.length-withoutFatima.length,5)
 assert.equal(withoutFatima.filter(s=>s.prayerId==='fatima-prayer').length,0)
 assert.deepEqual(withFatima.filter(s=>s.target.kind==='bead').map(s=>s.target),withoutFatima.filter(s=>s.target.kind==='bead').map(s=>s.target))
})
test('step IDs and previous/next indices are complete and consistent',()=>{
 for(const includeFatima of [true,false]){const steps=createRosarySequence({mysteryGroup:'sorrowful',includeFatima});assert.equal(new Set(steps.map(s=>s.id)).size,steps.length);steps.forEach((s,i)=>{assert.equal(s.index,i);assert.equal(s.previousIndex,i?i-1:null);assert.equal(s.nextIndex,i<steps.length-1?i+1:null)})}
})
test('weekday recommendation and manual override follow the specified schedule',()=>{
 assert.deepEqual(WEEKDAY_MYSTERIES,['glorious','joyful','sorrowful','glorious','luminous','sorrowful','joyful'])
 const sunday=new Date(2026,10,22,12)
 WEEKDAY_MYSTERIES.forEach((group,day)=>{const date=new Date(sunday);date.setDate(22+day);assert.equal(recommendMysteries({date}),group);assert.equal(recommendMysteries({date,manualOverride:'luminous'}),'luminous')})
})

test('full prayer order and repetition metadata are preserved across options', () => {
 const opening = ['sign-of-cross','apostles-creed','our-father','hail-mary','hail-mary','hail-mary','glory-be']
 const closing = ['hail-holy-queen','final-prayer','sign-of-cross']
 for (const includeFatima of [true,false]) {
  const steps = createRosarySequence({mysteryGroup:'joyful',includeFatima})
  assert.deepEqual(steps.slice(0,7).map(s=>s.prayerId),opening)
  assert.deepEqual(steps.slice(-3).map(s=>s.prayerId),closing)
  for(let decade=1;decade<=5;decade++){
   const segment=steps.filter(s=>s.decadeNumber===decade)
   assert.deepEqual(segment.map(s=>s.prayerId),[null,'our-father',...Array(10).fill('hail-mary'),'glory-be',...(includeFatima?['fatima-prayer']:[])])
   assert.deepEqual(segment.filter(s=>s.prayerId==='hail-mary').map(s=>s.repetitionNumber),Array.from({length:10},(_,i)=>i+1))
  }
 }
})

test('locale metadata and content gates keep incomplete or unlicensed text unavailable', () => {
 for(const locale of locales) for(const entry of prayerCatalogs[locale]){
  assert.equal(entry.language,locale)
  if(entry.reviewStatus==='verified') assert.ok(entry.text?.trim())
 }
 const entry=prayerCatalogs['zh-Hant'].find(p=>p.id==='hail-mary')!
 assert.equal(getPrayer('hail-mary','zh-Hant').status,'available')
 const list=prayerCatalogs['zh-Hant']
 const index=list.indexOf(entry)
 try {
  list.splice(index,1)
  assert.deepEqual(getPrayer('hail-mary','zh-Hant'),{status:'unavailable',id:'hail-mary',locale:'zh-Hant',reason:'missing-translation'})
 } finally { list.splice(index,0,entry) }
})

test('production GLB names, metadata and bead positions match the geometry and sequence', () => {
 const bytes=readFileSync(new URL('../public/models/sanctum-corpus-refined.glb',import.meta.url))
 const {nodes, scenes, scene=0}=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
 const modelBeads=new Map()
 function visit(index:number,parent:Matrix4){
  const node=nodes[index]
  const local=node.matrix ? new Matrix4().fromArray(node.matrix) : new Matrix4().compose(
   new Vector3().fromArray(node.translation??[0,0,0]),new Quaternion().fromArray(node.rotation??[0,0,0,1]),new Vector3().fromArray(node.scale??[1,1,1]))
  const world=parent.clone().multiply(local)
  if(node.mesh!==undefined && (node.extras?.beadId || /^(intro|decade)-/.test(node.name??''))){
   assert.equal(node.name,node.extras.beadId)
   assert.ok(!modelBeads.has(node.name))
   modelBeads.set(node.name,{position:new Vector3().setFromMatrixPosition(world),kind:node.extras.kind})
  }
  for(const child of node.children??[])visit(child,world)
 }
 for(const index of scenes[scene].nodes)visit(index,new Matrix4())
 assert.deepEqual(new Set(modelBeads.keys()),new Set(physicalBeadOrder))
 for(const bead of ROSARY_BEADS){
  const asset=modelBeads.get(bead.id)
  assert.equal(asset.kind,bead.kind)
  assert.ok(asset.position.distanceTo(new Vector3(...bead.position))<1e-6,bead.id)
 }
})

test('mystery group metadata and manual selection are independent of local weekday', () => {
 for(const group of groups)for(const mystery of mysteryGroups[group])assert.equal(mystery.groupId,group)
 assert.deepEqual(resolveMysterySelection({date:new Date(2026,10,23),manualOverride:'luminous'}),{automatic:'joyful',manualOverride:'luminous',selected:'luminous'})
 assert.deepEqual(resolveMysterySelection({date:new Date(2026,10,24),manualOverride:'luminous'}),{automatic:'sorrowful',manualOverride:'luminous',selected:'luminous'})
})

test('All twenty supplied DRA readings have complete numbered ranges and matching Catechism numbers', async()=>{
 const {default:english}=await import('../src/devotion/englishReferences.json')
 const {default:chinese}=await import('../src/devotion/rosarySimplified.json')
 const books:Record<string,string>={'路':'Luke','玛':'Matthew','谷':'Mark','若':'John','宗':'Acts','默':'Revelation'}
 assert.deepEqual(Object.keys(english).sort(),Object.keys(chinese).sort())
 for(const id of Object.keys(chinese) as (keyof typeof chinese)[]){
  const entry=chinese[id]
  assert.equal(english[id].catechismParagraph,entry.article,id)
  assert.ok(english[id].catechismExtract.trim(),id)
  assert.ok(english[id].meditation.trim(),id)
  assert.ok(Number.isInteger(english[id].meditationParagraph),id)
  const reference=english[id].scriptureReference
  assert.equal(reference,id==='glorious-1'?'Luke 24:1-5':books[entry.reference[0]]+' '+entry.reference.slice(1),id)
  const [first,last=first]=reference.split(':')[1].split('-').map(Number)
  assert.deepEqual(english[id].scriptureText.split('\n').map(line=>Number(line.split(' ')[0])),Array.from({length:last-first+1},(_,i)=>first+i),id)
  assert.equal(english[id].thematic,id==='glorious-4'||id==='glorious-5',id)
 }
})
