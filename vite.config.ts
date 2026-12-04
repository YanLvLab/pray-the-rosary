import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function releaseAssets():Plugin {
  return {
    name:'sanctum-release-assets',
    apply:'build',
    generateBundle(_,bundle){
      // Only these reviewed candidates are part of the Pages artifact.
      for(const fileName of ['.nojekyll','favicon.svg','images/cathedral/stained-oratory.webp','models/sanctum-corpus-refined.glb']){
        this.emitFile({type:'asset',fileName,source:readFileSync(resolve('public',fileName))})
      }
      const packages=new Set<string>()
      for(const part of Object.values(bundle)){
        if(part.type!=='chunk')continue
        for(const [id,module] of Object.entries(part.modules)){
          if(module.renderedLength===0)continue
          const match=/.*\/node_modules\/((?:@[^/]+\/)?[^/]+)/.exec(id.replaceAll('\\','/'))
          if(match)packages.add(match[1])
        }
      }
      const notices=['SANCTUM third-party licenses for the browser bundle']
      const missing:string[]=[]
      for(const name of [...packages].sort()){
        const folder=resolve('node_modules',name)
        const metadata=JSON.parse(readFileSync(resolve(folder,'package.json'),'utf8'))
        const files=readdirSync(folder).filter(file=>/^(licen[sc]e|copying|notice)([._-].*)?$/i.test(file))
        const texts=files.map(file=>file+'\n'+readFileSync(resolve(folder,file),'utf8').trim())
        if(!texts.length && name==='@react-three/fiber' && metadata.version==='9.8.2'){
          texts.push(readFileSync('licenses/react-three-fiber-9.8.2.txt','utf8').trim())
        }
        if(!texts.length)missing.push(name+'@'+metadata.version)
        notices.push([name+' '+metadata.version+' — '+(metadata.license??'See LICENSE'),...texts].join('\n\n'))
      }
      if(missing.length)this.error('Missing distributed license notices: '+missing.join(', '))
      this.emitFile({type:'asset',fileName:'third-party-licenses.txt',source:notices.join('\n\n'+ '—'.repeat(32)+'\n\n')+'\n'})
    },
  }
}
const modelRevision = createHash('sha256')
  .update(readFileSync(resolve('public/models/sanctum-corpus-refined.glb')))
  .digest('hex').slice(0,16)

export default defineConfig({define:{__ROSARY_MODEL_REVISION__:JSON.stringify(modelRevision)},base:'/pray-the-rosary/',build:{copyPublicDir:false},plugins:[react(),releaseAssets()]})
