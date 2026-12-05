import assert from 'node:assert/strict'
import test from 'node:test'
import {languageFromPreference} from '../src/i18n/preference'
import {homeCopy} from '../src/i18n/home'
import {newSession,sessionReducer} from '../src/prayer/session'

test('missing or invalid preference defaults to Simplified Chinese',()=>{
 for(const input of [null,'','en-US','fr','__proto__']) assert.equal(languageFromPreference(input),'zh-Hans')
})
test('saved languages survive reload and changing language preserves identity and progress',()=>{
 let state=sessionReducer(newSession('zh-Hans'),{type:'next'})
 for(const value of ['zh-Hant','zh-Hans','en']){
  const language=languageFromPreference(value)
  const updated=sessionReducer(state,{type:'language',language})
  assert.equal(updated.sessionId,state.sessionId)
  assert.equal(updated.currentStepId,state.currentStepId)
  assert.deepEqual(updated.completedStepIds,state.completedStepIds)
  assert.equal(updated.language,value)
  state=updated
 }
})
test('guide button and welcome labels exist in each locale',()=>{
 for(const copy of Object.values(homeCopy))assert.deepEqual(Object.keys(copy),Object.keys(homeCopy.en))
})
