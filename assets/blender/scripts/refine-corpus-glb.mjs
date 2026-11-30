import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const [original,refined,output]=process.argv.slice(2)
function read(path){
  const b=fs.readFileSync(path),size=b.readUInt32LE(12)
  return [JSON.parse(b.toString('utf8',20,20+size)),b.subarray(28+size)]
}
const [base,oldBin]=read(original),[candidate,newBin]=read(refined)
assert.deepEqual(base.materials,candidate.materials)
const name='Corpus thorax and abdomen / Corpus · worn silver'
const get=(doc)=>doc.meshes[doc.nodes.find(n=>n.name===name).mesh].primitives[0]
const oldPart=get(base),newPart=get(candidate),chunks=[oldBin]
let offset=oldBin.length
function copy(index){
  const accessor=structuredClone(candidate.accessors[index])
  const view=structuredClone(candidate.bufferViews[accessor.bufferView])
  const ext=view.extensions.EXT_meshopt_compression
  const block=newBin.subarray(ext.byteOffset,ext.byteOffset+ext.byteLength)
  const aligned=Buffer.alloc(Math.ceil(block.length/4)*4)
  block.copy(aligned)
  chunks.push(aligned)
  ext.byteOffset=offset
  offset+=aligned.length
  view.byteOffset=base.buffers[1].byteLength
  base.buffers[1].byteLength+=Math.ceil(view.byteLength/4)*4
  accessor.bufferView=base.bufferViews.push(view)-1
  return base.accessors.push(accessor)-1
}
for(const key of Object.keys(oldPart.attributes))oldPart.attributes[key]=copy(newPart.attributes[key])
oldPart.indices=copy(newPart.indices)
base.buffers[0].byteLength=offset
const json=Buffer.from(JSON.stringify(base)),jsonPad=Buffer.alloc(Math.ceil(json.length/4)*4,32)
json.copy(jsonPad)
const header=Buffer.alloc(20),binHeader=Buffer.alloc(8)
header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+jsonPad.length+offset,8)
header.writeUInt32LE(jsonPad.length,12);header.write('JSON',16)
binHeader.writeUInt32LE(offset);binHeader.write('BIN\0',4)
const result=Buffer.concat([header,jsonPad,binHeader,...chunks])
fs.writeFileSync(output,result,{flag:'wx'})
console.log(name,result.length,createHash('sha256').update(result).digest('hex'))
