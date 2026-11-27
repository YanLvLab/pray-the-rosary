import {RosaryBead} from '../RosaryBead/RosaryBead'
import {Centerpiece} from '../Centerpiece/Centerpiece'
import {Crucifix} from '../Crucifix/Crucifix'
import {Link,Ring} from './Metalwork'
import {ROSARY_BEADS,LOOP_BEADS,INTRO_BEADS} from '../../utils/rosaryGeometry'
const point=(p:readonly number[]):[number,number,number]=>[p[0],p[1],p[2]]
export function RosaryModel(){return <group name="rosary-model">
  {LOOP_BEADS.map((b,i)=><Link key={`loop-link-${i}`} from={point(b.position)} to={point(LOOP_BEADS[(i+1)%LOOP_BEADS.length].position)} />)}
  <Link from={point(LOOP_BEADS[0].position)} to={[0,-0.78,0]}/><Link from={point(LOOP_BEADS[54].position)} to={[0,-0.78,0]}/><Ring position={[0,-0.78,0]} radius={0.09}/>
  <Link from={[0,-1.34,0]} to={point(INTRO_BEADS[0].position)}/>
  {INTRO_BEADS.slice(0,-1).map((b,i)=><Link key={`intro-link-${i}`} from={point(b.position)} to={point(INTRO_BEADS[i+1].position)}/>)}
  <Link from={point(INTRO_BEADS[3].position)} to={[0,-3.28,0]}/><Link from={[0,-3.28,0]} to={[0,-3.39,0]}/><Ring position={[0,-3.33,0]} radius={0.09}/>
  {ROSARY_BEADS.map(bead=><RosaryBead key={bead.id} bead={bead}/>)}
  <Centerpiece/><Crucifix/>
 </group>}
