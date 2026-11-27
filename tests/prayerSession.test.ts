import { test } from 'node:test'
import assert from 'node:assert/strict'
import { beadMapping } from '../src/data/rosary/beadMapping'
import { locales, newSession, restoreSession, sequenceFor, sessionReducer, sessionVisuals } from '../src/prayer/session'
import { prayerCopy } from '../src/i18n/prayer'

test('initialization, previous and revisiting without double counting',()=>{
  const initial=newSession('en',new Date(2026,10,23))
  assert.equal(initial.selectedMysteryId,'joyful')
  assert.equal(initial.sessionStatus,'idle')
  assert.equal(sessionVisuals(initial).focus,null)
  const started=sessionReducer(initial,{type:'start'})
  assert.equal(sessionVisuals(started).focus?.kind,'crucifix')
  const next=sessionReducer(started,{type:'next'})
  assert.equal(next.currentStepIndex,1)
  const previous=sessionReducer(next,{type:'previous'})
  assert.equal(previous.currentStepIndex,0)
  assert.deepEqual(sessionReducer(previous,{type:'next'}).completedStepIds,[initial.currentStepId])
})
test('all 59 bead IDs locate the mapped prayer with no implicit completion',()=>{
  const state=newSession('en')
  for(const bead of beadMapping){
    const jumped=sessionReducer(state,{type:'bead',id:bead.beadId})
    assert.equal(sequenceFor(jumped)[jumped.currentStepIndex].prayerId,bead.prayerId)
    assert.equal(sessionVisuals(jumped).beadStates.get(bead.beadId),'active')
    assert.equal(jumped.completedStepIds.length,0)
  }
})
test('bead progress, active-completed, and skipped steps wrap before completion',()=>{
  let state=newSession('en')
  state=sessionReducer(state,{type:'bead',id:'decade-5-hail-10'})
  state=sessionReducer(state,{type:'next'})
  assert.equal(sessionVisuals(state).beadsDone,1)
  state=sessionReducer(state,{type:'bead',id:'decade-5-hail-10'})
  assert.equal(sessionVisuals(state).beadStates.get('decade-5-hail-10'),'active-completed')
  for(let i=0;i<80;i++) state=sessionReducer(state,{type:'next'})
  assert.equal(state.sessionStatus,'completed')
  assert.equal(state.completedStepIds.length,80)
  assert.equal(sessionVisuals(state).beadsDone,59)
  assert.equal(sessionReducer(state,{type:'next'}),state)
})
test('rebuilding selects only one mystery group and respects the Fatima option',()=>{
  const state=newSession('en')
  assert.equal(sequenceFor(state).length,80)
  const reset=sessionReducer(sessionReducer(state,{type:'next'}),{type:'reset',session:{...newSession('en'),selectedMysteryId:'glorious',fatimaPrayerEnabled:false}})
  assert.equal(sequenceFor(reset).length,75)
  assert.equal(sequenceFor(reset).filter(s=>s.mysteryId?.startsWith('glorious-')).length,5)
  assert.equal(reset.completedStepIds.length,0)
  let active=sessionReducer(reset,{type:'start'})
  for(let i=0;i<6;i++) active=sessionReducer(active,{type:'next'})
  assert.equal(sessionVisuals(active).focus?.kind,'centerpiece')
  assert.equal(sessionVisuals(sessionReducer(active,{type:'next'})).focus?.kind,'mystery-panel')
})
test('versioned JSON round trip, stale IDs, incompatible and damaged storage',()=>{
  const initial=newSession('zh-Hant')
  const active=sessionReducer(sessionReducer(initial,{type:'next'}),{type:'bead',id:'intro-hail-1'})
  assert.deepEqual(restoreSession(JSON.stringify(active),initial),active)
  assert.equal(restoreSession('{broken',initial),initial)
  assert.equal(restoreSession(JSON.stringify({...active,version:2}),initial),initial)
  const recovered=restoreSession(JSON.stringify({...active,completedStepIds:['bad'],currentStepId:'bad',sessionStatus:'completed'}),initial)
  assert.equal(recovered.currentStepIndex,0)
  assert.equal(recovered.sessionStatus,'praying')
  assert.deepEqual(recovered.completedStepIds,[])
})
test('session labels and missing text messages exist in all three languages',()=>{
  for(const locale of locales){
    assert.deepEqual(Object.keys(prayerCopy[locale]),Object.keys(prayerCopy.en))
    assert.ok(prayerCopy[locale].pending.length>10)
    assert.ok(prayerCopy[locale].confirmReset)
  }
})
