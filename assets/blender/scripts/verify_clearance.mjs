// node assets/blender/scripts/verify_clearance.mjs WEB.glb REPORT.json [PROJECT_ROOT]
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const [input, output, project = process.cwd()] = process.argv.slice(2)
if (!input || !output) throw Error('Supply a GLB and report path.')
const require = createRequire(path.resolve(project, 'package.json'))
const imported = name => import(pathToFileURL(require.resolve(name)))
const { GLTFLoader } = await imported('three/examples/jsm/loaders/GLTFLoader.js')
const { MeshoptDecoder } = await imported('three/examples/jsm/libs/meshopt_decoder.module.js')
const { Vector3, Triangle } = require('three')
const bytes = await readFile(input)
const model = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
model.scene.updateMatrixWorld(true)
const gems = [], origin = new Vector3()
let chain
model.scene.traverse(o => {
  if (o.isMesh && o.userData.beadId) gems.push(o)
  if (o.isMesh && o.userData.linkCount) chain = o
})
assert.equal(gems.length, 59)
assert(chain, 'Missing chain batch')
const { position, uv } = chain.geometry.attributes
const vertices = Array.from({length:position.count}, (_, i) =>
  new Vector3().fromBufferAttribute(position, i).applyMatrix4(chain.matrixWorld))
const indexes = chain.geometry.index.array, facets = []

// Separate shells using index connectivity. The UV seam of each individual
// ring consists of duplicated vertices; weld it for the manifold test below.
const parent = vertices.map((_, index) => index)
function find(i) {
  while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i] }
  return i
}
for (let i = 0; i < indexes.length; i += 3) {
  const a = indexes[i], b = indexes[i+1], c = indexes[i+2]
  parent[find(b)] = find(a); parent[find(c)] = find(a)
  facets.push(new Triangle(vertices[a], vertices[b], vertices[c]))
}
const shells = new Map()
for (let i = 0; i < indexes.length; i += 3) {
  const id = find(indexes[i])
  if (!shells.has(id)) shells.set(id, {vertices:new Set(),faces:[]})
  const shell = shells.get(id)
  const tri = [indexes[i], indexes[i+1], indexes[i+2]]
  shell.faces.push(tri); tri.forEach(v => shell.vertices.add(v))
}
assert.equal(shells.size, chain.userData.linkCount)
const loops = []
for (const shell of shells.values()) {
  const ids = new Map(), welded = new Map(), edges = new Map(), circles = new Map()
  for (const index of shell.vertices) {
    const vertex = vertices[index]
    const key = vertex.toArray().join(',')
    if (!ids.has(key)) ids.set(key, ids.size)
    welded.set(index, ids.get(key))
    const u = uv.getX(index), v = uv.getY(index)
    if (u < .999 && v < .999) {
      if (!circles.has(u)) circles.set(u, [])
      circles.get(u).push(vertex)
    }
  }
  for (const tri of shell.faces) {
    for(let j=0; j<3; j++) {
      const a=welded.get(tri[j]), b=welded.get(tri[(j+1)%3])
      const key=a<b?a+','+b:b+','+a
      edges.set(key,(edges.get(key)??0)+1)
    }
  }
  assert([...edges.values()].every(n=>n===2), 'Open or non-manifold link')
  assert.equal(ids.size-edges.size+shell.faces.length, 0, 'Expected closed torus')
  loops.push([...circles.entries()].sort(([a],[b])=>a-b).map(([,section])=>
    section.reduce((sum,p)=>sum.add(p),new Vector3()).multiplyScalar(1/section.length)))
}

// Each actual faceted bead is inscribed in an analytic unit sphere in its
// own local coordinate system. Testing that larger sphere is conservative.
const tri = new Triangle(), closest = new Vector3()
let nearest = Infinity, nearestBead
for(const gem of gems) {
  const inverse=gem.matrixWorld.clone().invert()
  const local=vertices.map(p=>p.clone().applyMatrix4(inverse))
  for(let i=0;i<indexes.length;i+=3) {
    tri.set(local[indexes[i]],local[indexes[i+1]],local[indexes[i+2]])
    const distance=tri.closestPointToPoint(origin,closest).length()
    if(distance<nearest){nearest=distance;nearestBead=gem.name}
  }
}
assert(nearest>1.0001, 'Chain enters gemstone envelope')

// Interlinking with the four eyes is tested by the signed number of crossings
// of each eye aperture disk. Also sample the wire centerline against actual
// chain triangles, then subtract the wire radius and a half sample arc bound.
const medal=model.scene.getObjectByName('central-medal'), cross=model.scene.getObjectByName('crucifix')
const eyeTests=[
  ['medal-right',medal,[.165,.245,0],.029,.030,.007],['medal-left',medal,[-.165,.245,0],.029,.030,.007],
  ['medal-bottom',medal,[0,-.311,0],.029,.030,.007],['crucifix',cross,[0,.639,0],.032,.032,.0058],
]
const eyes={}
for(const [name,object,local,rxLocal,ryLocal,wireLocal] of eyeTests) {
  const center=object.localToWorld(new Vector3(...local)), scale=object.getWorldScale(new Vector3()).x
  const rx=rxLocal*scale,ry=ryLocal*scale,wire=wireLocal*scale
  const contacts=loops.filter(loop=>{
    let signed=0
    for(let i=0;i<loop.length;i++) {
      const a=loop[i],b=loop[(i+1)%loop.length]
      const plane=center.z+1e-7
      if((a.z>plane)===(b.z>plane))continue
      const t=(plane-a.z)/(b.z-a.z)
      const x=(a.x+t*(b.x-a.x)-center.x)/rx,y=(a.y+t*(b.y-a.y)-center.y)/ry
      if(x*x+y*y<1)signed+=b.z>a.z?1:-1
    }
    return Math.abs(signed)===1
  })
  assert.equal(contacts.length,1,'Expected exactly one linked ring at '+name)
  let min=Infinity
  const nearby=facets.filter(f=>Math.min(f.a.distanceTo(center),f.b.distanceTo(center),f.c.distanceTo(center))<.12)
  for(let i=0;i<360;i++) {
    const phi=2*Math.PI*i/360, sample=center.clone().add(new Vector3(rx*Math.cos(phi),ry*Math.sin(phi),0))
    for(const face of nearby)min=Math.min(min,face.closestPointToPoint(sample,closest).distanceTo(sample))
  }
  const clearance=min-wire-Math.PI*Math.max(rx,ry)/360
  assert(clearance>0, 'Design eye wire contacts link metal at '+name)
  eyes[name]={threadedLinks:contacts.length,designWireClearance:clearance}
}
const report={sha256:createHash('sha256').update(bytes).digest('hex'), independentBeads:gems.length,
  decodedChainTriangles:facets.length,closedTorusShells:shells.size,triangleBeadPairs:facets.length*gems.length,
  minNormalizedChainToBeadCenter:nearest,nearestBead,eyes,
  units:'Gem ellipsoid surface = 1. Eye clearances are scene units against the specified eye wire sweep; centerlines sampled at one degree.'}
await writeFile(output,JSON.stringify(report,null,2)+'\n')
console.log(report)
