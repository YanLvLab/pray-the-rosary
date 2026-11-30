import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { canPublishPrayer, prayerCatalogs } from '../src/data/prayers/index.ts'

const finalModel='models/sanctum-corpus-refined.glb'
const original=readFileSync(join('public',finalModel))
const deployed=readFileSync(join('dist',finalModel))
const expected='4e89caf258f1eb64a62dbcf2bbbc855a01b0205168b2b99a8c43bd52ee48b18a'
assert.equal(createHash('sha256').update(original).digest('hex'),expected)
assert.ok(original.equals(deployed),'Production model differs from the original')
const gltf=JSON.parse(original.toString('utf8',20,20+original.readUInt32LE(12)))
assert.equal((gltf.images??[]).length,0,'Unexpected embedded or external image')
assert.equal((gltf.textures??[]).length,0,'Unexpected texture')
assert.deepEqual(readdirSync('dist/models'),['sanctum-corpus-refined.glb'])
for(const name of ['.nojekyll','favicon.svg','index.html','third-party-licenses.txt'])assert.ok(existsSync(join('dist',name)),name)
assert.match(readFileSync('dist/index.html','utf8'),/href="\/pray-the-rosary\/favicon\.svg"/)

const sourceCandidates=execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8'}).split('\0').filter(Boolean)
const bundle=readdirSync('dist/assets').filter(f=>/\.(js|css)$/.test(f)).map(f=>join('dist/assets',f))
const scan=[...new Set([...sourceCandidates,...bundle])]
const secret=/(?:gh[pousr]_[A-Za-z0-9]{25,}|github_pat_[A-Za-z0-9_]{25,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|[A-Za-z]:[\\/]Users[\\/][^\\/\s"']+[\\/]|\/(?:home|Users)\/[^/\s"']+\/)/i
let scanned=0
for(const file of scan){
  assert.ok(!/(^|\/)\.env(?:\.|$)/.test(file) || file.endsWith('.env.example'),'Unexpected environment file: '+file)
  if(!/\.(?:txt|md|json|ts|tsx|mjs|css|yml|yaml|py|html|svg)$/.test(file))continue
  assert.ok(!secret.test(readFileSync(file,'utf8')),'Potential secret or private path: '+file)
  scanned++
}
for (const entries of Object.values(prayerCatalogs)) {
  for (const prayer of entries) {
    assert.ok(prayer.sourceUrl && prayer.sourceTitle && prayer.reviewNotes, 'Missing prayer provenance: '+prayer.id)
    if (prayer.text !== null) {
      assert.ok(canPublishPrayer(prayer), 'Uncleared prayer body: '+prayer.language+'/'+prayer.id)
    }
  }
}
const {passagesByMystery,scriptureText}=await import('../src/devotion/model.ts')
const passages=Object.values(passagesByMystery).flat()
assert.equal(passages.length,20)
for(const passage of passages){
  assert.equal(scriptureText(passage,'zh-Hans')?.licenseStatus,'user-provided')
  assert.equal(scriptureText(passage,'zh-Hant'),undefined)
  assert.equal(scriptureText(passage,'en'),undefined)
}
console.log('Release scan passed', {scannedTextFiles:scanned, modelSha256:expected, embeddedImages:0, deployedModels:1})
