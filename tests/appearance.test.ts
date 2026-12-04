import assert from 'node:assert/strict'
import {test} from 'node:test'
import {easterDay,lightAt,liturgyAt} from '../src/appearance/calendar'

test('local time selects four light states and handles an invalid clock',()=>{
  for(const [hour,mode] of [[0,'night'],[5,'dawn'],[7,'dawn'],[8,'day'],[16,'day'],[17,'dusk'],[19,'dusk'],[20,'night']] as const)
    assert.equal(lightAt(new Date(2026,11,4,hour)),mode)
  assert.equal(lightAt(new Date(NaN)),'day')
})

test('Gregorian Easter handles year changes and early and late dates',()=>{
  assert.equal(easterDay(2024),Date.UTC(2024,2,31))
  assert.equal(easterDay(2026),Date.UTC(2026,3,5))
  assert.equal(easterDay(2027),Date.UTC(2027,2,28))
  assert.equal(easterDay(2038),Date.UTC(2038,3,25))
})

test('universal calendar prioritizes major celebrations and observes both rose Sundays',()=>{
  const cases = [
    [1,11,'christmas','white'],[1,12,'ordinary','green'],[2,18,'lent','violet'],
    [3,15,'lent','rose'],[3,19,'lent','white'],[3,29,'lent','red'],
    [4,2,'triduum','white'],[4,3,'triduum','red'],[4,4,'triduum','violet'],[4,5,'easter','white'],
    [5,14,'easter','white'],[5,24,'easter','red'],[6,4,'ordinary','white'],[6,29,'ordinary','red'],
    [9,14,'ordinary','red'],[11,22,'ordinary','white'],[11,29,'advent','violet'],
    [12,8,'advent','white'],[12,13,'advent','rose'],[12,25,'christmas','white'],[12,26,'christmas','red'],
  ] as const
  for(const [month,date,season,color] of cases)
    assert.deepEqual(liturgyAt(new Date(2026,month-1,date,12)),{season,color},`${month}/${date}`)
  assert.equal(liturgyAt(new Date(2024,3,8,12)).color,'white')
})
