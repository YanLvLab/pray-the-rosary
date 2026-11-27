// Node 24+, from the repository root: node assets/blender/scripts/build_asset.mjs BASE_PATH
// Writes BASE_PATH.glb (web) and BASE_PATH-editable.glb (Blender import).
import fs from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { buildMedal } from './medal.mjs'
import { buildCrucifix } from './corpus.mjs'
import { buildStrand } from './strand.mjs'
import { shadeCastings } from './cast-patina.mjs'

const [output, repo = process.cwd()] = process.argv.slice(2)
if (!output) throw Error('Supply an unused output basename.')
const require = createRequire(path.resolve(repo,'package.json'))
const THREE = await import(pathToFileURL(require.resolve('three').replace(/three\.cjs$/, 'three.module.js')))
const { GLTFExporter } = await import(pathToFileURL(require.resolve('three/examples/jsm/exporters/GLTFExporter.js')))
const { MeshoptEncoder, MeshoptDecoder } = require('meshoptimizer')
const { MeshBVH } = require('three-mesh-bvh')
const { ROSARY_BEADS } = await import(pathToFileURL(path.resolve(repo, 'src/utils/rosaryGeometry.ts')))
for (const suffix of ['.glb', '-editable.glb', '-inventory.json']) {
  try { await fs.access(output + suffix); throw Error('Output exists: '+ output + suffix) }
  catch (error) { if (error.code !== 'ENOENT') throw error }
}

// The exporter reads Blob objects using the browser FileReader interface.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) { this.result = await blob.arrayBuffer(); this.onloadend?.() }
}
const root = new THREE.Scene()
root.name = 'refined-rosary'
const medal = buildMedal(THREE)
shadeCastings(THREE, MeshBVH, medal, .034)
medal.name = 'central-medal'
medal.position.set(-.09, -1.168, 0)
medal.scale.setScalar(.74)
const cross = buildCrucifix(THREE)
shadeCastings(THREE, MeshBVH, cross, .040)
cross.name = 'crucifix'
cross.position.set(0, -3.94, 0)
const eye = (part, local) => part.localToWorld(new THREE.Vector3(...local)).toArray()
const strand = buildStrand(THREE, ROSARY_BEADS, {
  right: eye(medal, [.165,.245,0]), left: eye(medal, [-.165,.245,0]),
  bottom: eye(medal, [0,-.311,0]), cross: eye(cross, [0,.639,0]),
  eyeRadius: {left:.022*.74, right:.022*.74, bottom:.022*.74, cross:.0262},
})
root.add(strand, medal, cross)
const objects = [], materials = new Set(), meshIds = new Set()
root.traverse(node => {
  if (!node.isMesh) return
  if (meshIds.has(node.name)) throw Error('Repeated mesh name: '+node.name)
  meshIds.add(node.name)
  materials.add(node.material)
  const count = node.geometry.index?.count ?? node.geometry.attributes.position.count
  objects.push({name:node.name,group:node.parent.name,triangles:count/3,material:node.material.name,...node.userData})
})
for (const bead of ROSARY_BEADS) {
  const obj=root.getObjectByName(bead.id)
  if (!obj?.isMesh || obj.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(...bead.position))>1e-6) {
    throw Error('Bead missing or relocated: '+bead.id)
  }
}
const raw = Buffer.from(await new GLTFExporter().parseAsync(root, {binary:true,trs:true}))
await fs.mkdir(path.dirname(path.resolve(output)),{recursive:true})
await fs.writeFile(output+'-editable.glb',raw,{flag:'wx'})

// Authoring keeps full precision. For the web file we bound precision loss
// for each stream and measure the actual error after decoding.
const jsonSize=raw.readUInt32LE(12)
const json=JSON.parse(raw.subarray(20,20+jsonSize).toString())
const bin=raw.subarray(28+jsonSize)
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready])
const semantics = new Map()
for (const mesh of json.meshes) {
  for (const primitive of mesh.primitives) {
    for (const [name, accessor] of Object.entries(primitive.attributes)) {
      semantics.set(json.accessors[accessor].bufferView, name)
    }
  }
}
const maxAttributeError = {}
const blocks=[]
let offset=0
for (const [i,view] of json.bufferViews.entries()) {
  const accessor=json.accessors.find(a=>a.bufferView===i)
  if (!accessor) throw Error('Unexpected empty stream: '+i)
  const isIndex=view.target===34963
  const components={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[accessor.type]
  const itemBytes={5121:1,5123:2,5125:4,5126:4}[accessor.componentType]
  const byteStride = view.byteStride ?? components*itemBytes
  const mode = isIndex ? 'TRIANGLES' : 'ATTRIBUTES'
  const source=bin.subarray(view.byteOffset??0,(view.byteOffset??0)+accessor.count*byteStride)
  const attribute = semantics.get(i)
  const bits = { POSITION: 19, NORMAL: 14, TEXCOORD_0: 16, COLOR_0: 15 }[attribute]
  const filter = bits && accessor.componentType === 5126 ? 'EXPONENTIAL' : 'NONE'
  const floats = filter === 'EXPONENTIAL'
    ? new Float32Array(source.buffer, source.byteOffset, source.byteLength / 4)
    : null
  const stream = floats
    ? MeshoptEncoder.encodeFilterExp(floats, accessor.count, byteStride, bits, 'SharedComponent')
    : source
  const compressed = Buffer.from(MeshoptEncoder.encodeGltfBuffer(stream,accessor.count,byteStride,mode))
  if (floats) {
    const decoded = new Uint8Array(source.length)
    MeshoptDecoder.decodeGltfBuffer(decoded, accessor.count, byteStride, compressed, mode, filter)
    const values = new Float32Array(decoded.buffer)
    const mins = Array(components).fill(Infinity), maxes = Array(components).fill(-Infinity)
    let error = 0
    for (let j = 0; j < values.length; j++) {
      error = Math.max(error, Math.abs(values[j] - floats[j]))
      mins[j % components] = Math.min(mins[j % components], values[j])
      maxes[j % components] = Math.max(maxes[j % components], values[j])
    }
    if (accessor.min) accessor.min = mins
    if (accessor.max) accessor.max = maxes
    if (attribute === 'POSITION' && error > .00004) throw Error('Position error ' + error)
    maxAttributeError[attribute] = Math.max(maxAttributeError[attribute] ?? 0, error)
  }
  view.buffer=1
  view.extensions={EXT_meshopt_compression:{buffer:0,byteOffset:offset,byteLength:compressed.length,byteStride,count:accessor.count,mode,filter}}
  blocks.push(compressed)
  const pad=(4-compressed.length%4)%4
  if(pad) blocks.push(Buffer.alloc(pad))
  offset+=compressed.length+pad
}
json.buffers=[{byteLength:offset},{byteLength:json.buffers[0].byteLength,extensions:{EXT_meshopt_compression:{fallback:true}}}]
json.extensionsUsed=[...(json.extensionsUsed??[]),'EXT_meshopt_compression']
json.extensionsRequired=[...(json.extensionsRequired??[]),'EXT_meshopt_compression']
const encoded=Buffer.from(JSON.stringify(json))
const jsonPadded=Buffer.alloc(Math.ceil(encoded.length/4)*4,32);encoded.copy(jsonPadded)
const header=Buffer.alloc(20)
header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+jsonPadded.length+offset,8)
header.writeUInt32LE(jsonPadded.length,12);header.write('JSON',16)
const chunk=Buffer.alloc(8);chunk.writeUInt32LE(offset,0);chunk.write('BIN\0',4)
const web=Buffer.concat([header,jsonPadded,chunk,...blocks])
await fs.writeFile(output+'.glb',web,{flag:'wx'})
const inventory={objects,materials:[...materials].map(m=>({name:m.name,color:'#'+m.color.getHexString(),roughness:m.roughness,metalness:m.metalness,vertexColors:m.vertexColors,clearcoat:m.clearcoat??0})),
  triangles:objects.reduce((sum,o)=>sum+o.triangles,0), bytes:web.length,editableBytes:raw.length,maxAttributeError}
await fs.writeFile(output+'-inventory.json',JSON.stringify(inventory,null,2)+'\n',{flag:'wx'})
console.log({objects:objects.length,materials:materials.size,triangles:inventory.triangles,webBytes:web.length,rawBytes:raw.length})
