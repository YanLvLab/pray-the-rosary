const {chromium}=require(process.env.SANCTUM_PLAYWRIGHT || 'playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict')
const out=process.argv[2],url='http://127.0.0.1:5183/pray-the-rosary/',data={views:[],errors:[]}
const executablePath=process.env.SANCTUM_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('sanctum-prayer-session')))
const next=p=>p.locator('.prayer-actions .primary:not(.start)').evaluate(el=>el.click())
const start=p=>p.locator('.prayer-actions .start').click()
const shot=(p,name)=>p.screenshot({path:out+'/'+name+'.png'})
const auto=p=>p.getByRole('button',{name:'自动祈祷',exact:true})
const configure=async(p)=>{await p.locator('.pilgrim-settings summary').click()}
function errors(p){p.on('pageerror',e=>data.errors.push(e.message));p.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')data.errors.push(r.url()+' '+r.failure()?.errorText)})}
;(async()=>{
const b=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'})
 errors(p)
 await p.goto(url+'?model=refined')
 await p.locator('canvas').waitFor()
 await p.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('.glb')&&r.decodedBodySize>0))
 await p.waitForTimeout(600)
 for(const [w,h] of [[1440,900],[1024,768],[768,1024],[430,932],[390,844],[375,812],[360,800],[844,390]]){
  await p.setViewportSize({width:w,height:h})
  await p.waitForFunction(()=>{const c=document.querySelector('canvas'),s=c?.closest('.scene-shell');return c&&Math.abs(c.getBoundingClientRect().height-s.clientHeight)<2})
  const m=await p.evaluate(()=>{
    const c=document.querySelector('canvas'),key=Object.keys(c).find(k=>k.startsWith('__reactFiber'))
    let st
    for(let f=c[key];f;f=f.return)for(let h=f.memoizedState;h;h=h.next){const v=h.memoizedState?.current;if(v?.get&&v.camera&&v.scene)st=v.get()}
    const {scene,camera}=st
    let model=scene.getObjectByName('intro-our-father')
    while(model.parent!==scene)model=model.parent
    model.updateWorldMatrix(true,true);camera.updateMatrixWorld()
    let extent=0,count=0
    model.traverse(o=>{
      if(!o.isMesh)return
      if(/^(intro|decade)-/.test(o.name))count++
      o.geometry.computeBoundingBox()
      const {min,max}=o.geometry.boundingBox
      for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
        const a=camera.position.clone().set(x,y,z).applyMatrix4(o.matrixWorld).project(camera)
        extent=Math.max(extent,Math.abs(a.x),Math.abs(a.y))
      }
    })
    return {w:innerWidth,h:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth,extent,count}
  })
  assert.equal(m.overflow,false);assert.equal(m.count,59);assert.ok(m.extent<1,JSON.stringify(m))
  if(w===1440)await shot(p,'complete-rosary')
  if(w===390)await p.screenshot({path:out+'/mobile.png',fullPage:true})
  if(w===844)await shot(p,'landscape')
  data.views.push(m)
 }
 data.resources=await p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js')||r.name.endsWith('.glb')).map(r=>({file:r.name.split('/').pop(),ms:r.duration,bytes:r.decodedBodySize})))
 await p.setViewportSize({width:1440,height:900})
 await start(p)
 for(let i=1;i<4;i++)await next(p)
 await p.waitForTimeout(500)
 await shot(p,'bead-light')
 for(let i=4;i<8;i++)await next(p)
 await p.locator('.prayer-page').evaluate(e=>{for(const a of e.getAnimations()){a.pause();a.currentTime=125}})
 await shot(p,'page-transition')
 assert.ok(await p.locator('.scripture-text').innerText())
 assert.ok(await p.locator('.mystery-meditation').innerText())
 await p.locator('.prayer-page').evaluate(e=>{for(const a of e.getAnimations())a.finish()})
 await shot(p,'prayer-book')
 const fixed=async()=>await p.evaluate(()=>['.book-heading','.book-controls'].map(s=>document.querySelector(s).getBoundingClientRect().top))
 const beforeScroll=await fixed()
 await p.locator('.prayer-scroll').evaluate(e=>e.scrollTop=e.scrollHeight)
 assert.deepEqual(await fixed(),beforeScroll)
 await shot(p,'reading-scrolled')
 await p.locator('.prayer-scroll').evaluate(e=>e.scrollTop=0)
 await auto(p).click();await shot(p,'auto-running')
 await p.getByRole('button',{name:'暂停',exact:true}).click();await shot(p,'auto-paused')
 await p.getByRole('button',{name:'继续自动',exact:true}).click()
 await p.getByRole('button',{name:'设置',exact:true}).click()
 await p.locator('dialog form button').click()
 assert.equal(await p.getByRole('button',{name:'继续自动',exact:true}).isVisible(),true)
 await p.getByRole('button',{name:'完整念珠',exact:true}).click()
 await p.waitForTimeout(620)
 const point=await p.evaluate(()=>{
  const c=document.querySelector('canvas'),key=Object.keys(c).find(k=>k.startsWith('__reactFiber'))
  let st
  for(let f=c[key];f;f=f.return)for(let h=f.memoizedState;h;h=h.next){
   const v=h.memoizedState?.current;if(v?.get&&v.camera&&v.scene)st=v.get()
  }
  const {camera,scene}=st
  const v=scene.getObjectByName('intro-hail-1').getWorldPosition(camera.position.clone()).project(camera)
  const r=c.getBoundingClientRect()
  return [r.left+(1+v.x)*r.width/2,r.top+(1-v.y)*r.height/2]
 })
 await p.getByRole('button',{name:'继续自动',exact:true}).click()
 await p.mouse.click(...point)
 assert.equal((await saved(p)).currentStepId,'opening-hail-1')
 assert.equal(await p.getByRole('button',{name:'继续自动',exact:true}).isVisible(),true)
 data.beadClickPause=true
 data.settingsPause=true
 await p.getByRole('button',{name:'手动接管',exact:true}).click()
 await p.getByRole('button',{name:'认识玫瑰经',exact:true}).click()
 await shot(p,'knowledge')
 await p.getByRole('button',{name:'祈祷',exact:true}).click()
 await p.getByRole('button',{name:'设置',exact:true}).click()
 await p.locator('dialog button[aria-pressed]').click()
 assert.equal(await p.locator('.living-nav').count(),0)
 await shot(p,'focus')
 await p.close()
}finally{await b.close()}
const text=await chromium.launch({executablePath,args:['--disable-webgl']})
try{
 for(const total of [75,80]){
 const p=await text.newPage({viewport:{width:1120,height:600},reducedMotion:'reduce'})
 errors(p)
 await p.clock.install()
 await p.goto(url)
 if(total===75){
  await p.getByRole('button',{name:'设置',exact:true}).click()
  await p.getByRole('checkbox',{name:/法蒂玛/}).uncheck()
  await p.locator('dialog form button').click()
 }
 await start(p)
 await auto(p).click()
 for(let i=0;i<total;i++){
  await p.clock.fastForward(210000)
  await p.waitForFunction(n=>JSON.parse(localStorage.getItem('sanctum-prayer-session')).completedStepIds.length===n,i+1)
 }
 await p.locator('.completion-panel').waitFor()
 assert.equal((await saved(p)).completedStepIds.length,total)
 console.log('automatic completion',total)
 await p.close()
 }
 const manual=await text.newPage({reducedMotion:'no-preference'})
 errors(manual)
 await manual.clock.install()
 await manual.goto(url)
 await start(manual)
 await next(manual)
 await manual.locator('.prayer-actions button').first().click()
 assert.equal((await saved(manual)).currentStepIndex,0)
 while((await saved(manual)).sessionStatus!=='completed')await next(manual)
 assert.equal((await saved(manual)).completedStepIds.length,80)
 await manual.locator('.completion-panel[data-phase="beads-illuminating"]').waitFor()
 await manual.clock.fastForward(4500)
 await manual.locator('.completion-panel[data-phase="crucifix-focus"]').waitFor()
 await manual.clock.fastForward(8000)
 await manual.locator('.completion-panel[data-phase="finished"]').waitFor()
 data.manualAndCeremony=true
 await manual.close()
 const p=await text.newPage({viewport:{width:1120,height:580},reducedMotion:'reduce'})
 errors(p)
 await p.clock.install();await p.goto(url);await start(p)
 for(let i=1;i<8;i++)await next(p)
 const book=p.locator('.prayer-scroll')
 const initial=(await saved(p)).currentStepId
 await configure(p)
 await p.locator('.pilgrim-settings select').selectOption('scroll')
 await p.locator('.pilgrim-settings summary').click()
 await auto(p).click()
 await p.clock.runFor(4800)
 assert.ok(await book.evaluate(e=>e.scrollTop)>0)
 await book.dispatchEvent('wheel',{deltaY:70})
 assert.equal(await p.getByRole('button',{name:'继续自动',exact:true}).isVisible(),true)
 await p.clock.fastForward(210000)
 assert.equal((await saved(p)).currentStepId,initial)
 await p.getByRole('button',{name:'手动接管',exact:true}).click()
 await configure(p)
 await p.locator('.pilgrim-settings select').selectOption('standard')
 await p.getByRole('checkbox',{name:'每端完成时暂停'}).check()
 await p.locator('.pilgrim-settings summary').click()
 await auto(p).click()
 for(let i=7;i<21;i++){
   await p.clock.fastForward(210000)
   await p.waitForFunction(n=>JSON.parse(localStorage.getItem('sanctum-prayer-session')).completedStepIds.length===n,i+1)
 }
 assert.equal(await p.getByRole('button',{name:'继续自动',exact:true}).isVisible(),true)
 await p.getByRole('button',{name:'继续自动',exact:true}).click()
 await p.locator('.prayer-actions .primary:not(.start)').click()
 assert.equal(await p.getByRole('button',{name:'继续自动',exact:true}).isVisible(),true)
 const before=await saved(p)
 await p.getByRole('button',{name:'繁',exact:true}).click()
 await p.reload()
 assert.equal((await saved(p)).currentStepId,before.currentStepId)
 assert.equal(await p.locator('html').getAttribute('lang'),'zh-Hant')
 data.auto={sequences:[75,80],reducedScroll:true,wheelPause:true,decadePause:true,resume:true,manualNextPause:true,reloadTraditional:true}
 await p.close()
}finally{await text.close()}
fs.writeFileSync(out+'/../browser-results.json',JSON.stringify(data,null,2)+'\n')
assert.deepEqual(data.errors,[])
console.log(JSON.stringify(data))
})().catch(e=>{console.error(e);process.exit(1)})
