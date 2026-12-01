import assert from 'node:assert/strict'
import test from 'node:test'
import hongKongReadings from '../src/devotion/rosaryHongKong.json'
import suppliedReadings from '../src/devotion/rosarySimplified.json'

test('Simplified Chinese readings cover each mystery with the supplied scripture and catechism excerpts',()=>{
  assert.deepEqual(Object.keys(suppliedReadings).sort(),Object.values(mysteryGroups).flat().map(m=>m.id).sort())
  assert.equal(suppliedReadings['sorrowful-2'].reference,'若19:1-3')
  assert.equal(suppliedReadings['glorious-1'].reference,'路24:1-6')
  for(const reading of Object.values(suppliedReadings)){
    assert.ok(reading.title && reading.text && reading.meditation && reading.article > 0)
    assert.match(reading.reference,/^[路若谷瑪玛宗默]\d+:/)
  }
})

test('the Traditional Chinese booklet has one source-marked reading per mystery',()=>{
  assert.deepEqual(Object.keys(hongKongReadings).sort(),Object.values(mysteryGroups).flat().map(m=>m.id).sort())
  assert.deepEqual(Object.values(hongKongReadings).map(p=>p.page),Array.from({length:20},(_,i)=>i+6))
  for(const p of Object.values(hongKongReadings)){
    assert.match(p.reference,/^[路若谷瑪依宗詠]\d+:/)
    assert.match(p.text,/^「.+」$/u)
    assert.ok(p.meditation.trim().length > 30)
  }
})
import {mysteryGroups} from '../src/data/mysteries'
import {physicalBeadOrder} from '../src/data/rosary/beadMapping'
import {prayerCopy} from '../src/i18n/prayer'
import {devotionCopy} from '../src/i18n/devotion'
import {locales,newSession,sequenceFor,sessionReducer,sessionVisuals,restoreSession} from '../src/prayer/session'
import {chapterUrl,ceremonyPhase,cueStrength,eligibleForCeremony,focusMs,formatReference,illuminationMs,meditationPrompts,passagesByMystery,scriptureText,timerRemaining,timerToggle,visiblePrompt} from '../src/devotion/model'

test('all twenty mysteries have exact sourced references and draft-only prompts',()=>{
  const mysteries=Object.values(mysteryGroups).flat()
  assert.equal(mysteries.length,20)
  for(const mystery of mysteries){
    const passages=passagesByMystery[mystery.id]
    assert.equal(passages.length,mystery.scriptureReferences.length)
    assert.deepEqual(passages.map(p=>formatReference(p,'en').replace('–','-')),mystery.scriptureReferences)
    for(const lang of locales){
      assert.ok(meditationPrompts[mystery.id].text[lang])
      assert.equal(visiblePrompt(meditationPrompts[mystery.id],lang),undefined)
      for(const p of passages){
        const translation=scriptureText(p,lang)
        if (lang==='zh-Hans') {
          assert.equal(translation?.licenseStatus,'user-provided')
          const numbers=translation?.text?.split('\n').map(verse=>Number(verse.split(' ')[0]))
          assert.deepEqual(numbers,Array.from({length:p.verseEnd-p.verseStart+1},(_,index)=>p.verseStart+index))
        } else {
          assert.equal(translation,undefined)
        }
        assert.match(formatReference(p,lang),/\d+:\d+/)
        assert.equal(new URL(chapterUrl(p,lang)).hostname,lang==='en'?'bible.usccb.org':'sbbible.dsbiblecentre.org')
      }
    }
  }
})
test('licensed verified text is locale specific and pending text is withheld',()=>{
  const p=passagesByMystery['joyful-1'][0]
  const allowed={name:'Test',text:'Test',source:p.source,licenseStatus:'permission-granted',reviewStatus:'verified'} as const
  assert.equal(scriptureText({...p,translation:{en:allowed}},'en'),allowed)
  assert.equal(scriptureText({...p,translation:{en:allowed}},'zh-Hant'),undefined)
  assert.equal(scriptureText({...p,translation:{en:{...allowed,licenseStatus:'unknown'}}},'en'),undefined)
})
test('silent timer starts, pauses, resumes, resets and ends without advancing a prayer',()=>{
  const session=newSession('en')
  const start=timerToggle({remaining:30000,deadline:null},1000)
  assert.equal(timerRemaining(start,11000),20000)
  const paused=timerToggle(start,11000)
  assert.equal(timerRemaining(paused,99999),20000)
  const resumed=timerToggle(paused,20000)
  assert.equal(timerRemaining(resumed,41000),0)
  assert.equal(timerRemaining({remaining:30000,deadline:null},41000),30000)
  assert.equal(session.currentStepIndex,0)
})
test('ceremony gate requires all steps and beads with both configurations',()=>{
  for(const enabled of [true,false]){
    let state={...newSession('zh-Hant'),fatimaPrayerEnabled:enabled}
    const steps=sequenceFor(state), ids=steps.map(s=>s.id)
    state=sessionReducer(state,{type:'bead',id:'decade-5-hail-10'})
    assert.equal(eligibleForCeremony('completed',[],ids,1),false)
    assert.equal(eligibleForCeremony('completed',ids.slice(1),ids,59),false)
    assert.equal(eligibleForCeremony('completed',ids,ids,58),false)
    for(let i=0;i<steps.length;i++)state=sessionReducer(state,{type:'next'})
    assert.equal(eligibleForCeremony(state.sessionStatus,state.completedStepIds,ids,sessionVisuals(state).beadsDone),true)
    assert.equal(restoreSession(JSON.stringify(state),newSession('en')).sessionStatus,'completed')
  }
})
test('first through last cue follow the physical bead order before camera focus',()=>{
  assert.equal(physicalBeadOrder.length,59)
  assert.equal(physicalBeadOrder[0],'intro-our-father')
  assert.equal(physicalBeadOrder[58],'decade-5-hail-10')
  for(let i=0;i<58;i++)assert.ok(cueStrength(i*65+30,i)>cueStrength(i*65+30,i+1))
  assert.equal(cueStrength(illuminationMs,58),1)
  assert.equal(ceremonyPhase(illuminationMs-1),'beads-illuminating')
  assert.equal(ceremonyPhase(illuminationMs),'crucifix-focus')
  assert.equal(ceremonyPhase(illuminationMs+focusMs),'finished')
})
test('all new controls have nonempty labels in all locales',()=>{
  for(const lang of locales){
    assert.deepEqual(Object.keys(devotionCopy[lang]),Object.keys(devotionCopy.en))
    assert.ok(Object.values(devotionCopy[lang]).every(value=>value.trim()))
    assert.ok(prayerCopy[lang].pending)
  }
})
