import assert from 'node:assert/strict'
import test from 'node:test'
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
