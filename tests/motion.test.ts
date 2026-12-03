import assert from 'node:assert/strict'
import test from 'node:test'
import { completedDecades,decadeGlowMs,fadeMs,glowLevel,lightLevel } from '../src/components/RosaryScene/lightPath'
import { createRosarySequence } from '../src/data/rosary/sequence'

test('light feedback waits until the entire decade is completed in both sequences',()=>{
 for(const includeFatima of [true,false]){
  const sequence=createRosarySequence({mysteryGroup:'joyful',includeFatima})
  const ids=sequence.filter(step=>step.decadeNumber===1).map(step=>step.id)
  assert.deepEqual([...completedDecades(sequence,ids.slice(0,-1))],[])
  assert.deepEqual([...completedDecades(sequence,ids)],[1])
 }
})
test('bead light fades continuously and a decade accent returns to static afterglow',()=>{
 const {active,completed}=glowLevel
 assert.equal(lightLevel(active,completed,0,false,-1),active)
 assert.ok(lightLevel(active,completed,fadeMs/2,false,-1)<active)
 assert.equal(lightLevel(active,completed,fadeMs,false,-1),completed)
 assert.ok(lightLevel(completed,completed,fadeMs,false,decadeGlowMs/2)>completed)
 assert.equal(lightLevel(completed,completed,fadeMs,false,decadeGlowMs),completed)
})
import {parseMotionPreference,resolveMotion} from '../src/devotion/motion'

test('explicit motion choices override the system preference in both directions',()=>{
  for(const system of [true,false]){
    assert.equal(resolveMotion('reduce',system),true)
    assert.equal(resolveMotion('normal',system),false)
    assert.equal(resolveMotion('system',system),system)
  }
})
test('legacy and malformed preferences migrate to a supported motion choice',()=>{
  assert.equal(parseMotionPreference(undefined,true),'reduce')
  assert.equal(parseMotionPreference(undefined,false),'system')
  assert.equal(parseMotionPreference('normal',true),'normal')
  assert.equal(parseMotionPreference('bad',null),'system')
})
