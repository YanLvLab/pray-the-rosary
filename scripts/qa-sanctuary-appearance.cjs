const {chromium}=require(process.env.SANCTUM_PLAYWRIGHT || 'playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.SANCTUM_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900},timezoneId:'Asia/Shanghai'})
 const errors=[]
 page.on('pageerror', e=>errors.push(e.message))
 await page.clock.setFixedTime(new Date('2026-12-03T22:00:00Z'))
 await page.goto((process.env.SANCTUM_PREVIEW || 'http://localhost:5185/pray-the-rosary/')+'?model=refined')
 await page.locator('canvas').waitFor({state:'visible',timeout:45000})
 await page.locator('.cathedral-light').waitFor({state:'attached'})
 const root=page.locator('.site')
 const out=process.argv[2]
 const cases=[['dawn',6],['day',12],['dusk',18],['night',22]]
 for(const [label,hour] of cases){
   const time=new Date(Date.UTC(2026,11,4,hour-8))
   await page.clock.setFixedTime(time)
   await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
   await page.waitForFunction(label=>document.querySelector('.site').dataset.light===label,label)
   await page.screenshot({path:out+'/screenshots/light-'+label+'.png'})
 }
 assert.equal(await page.locator('.altar-candlelight').evaluate(e=>getComputedStyle(e).animationName),'altar-light')
 const settings=page.getByRole('button',{name:'设置',exact:true})
 const light=page.getByLabel('圣堂光线')
 const theme=page.getByLabel('主题色')
 const close=()=>page.locator('dialog form button').click()
 const dateColors=[['white','2026-12-25'],['red','2026-04-03'],['green','2026-07-07'],['violet','2026-12-04'],['rose','2026-12-13']]
 await settings.click()
 await light.selectOption('dusk')
 await close()
 for(const [color,date] of dateColors){
   await page.clock.setFixedTime(new Date(date+'T04:00:00Z'))
   await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
   await page.waitForFunction(color=>document.querySelector('.site').dataset.theme===color,color)
   assert.equal(await root.getAttribute('data-light'),'dusk')
   await page.screenshot({path:out+'/screenshots/theme-'+color+'.png'})
 }
 await settings.click()
 await theme.selectOption('classic')
 await close()
 await page.reload()
 assert.equal(await root.getAttribute('data-light'),'dusk')
 assert.equal(await root.getAttribute('data-theme'),'classic')
 await page.getByRole('button',{name:'设置',exact:true}).click()
 await theme.selectOption('green')
 await light.selectOption('night')
 await close()
 assert.equal(await root.getAttribute('data-theme'),'green')
 assert.equal(await root.getAttribute('data-light'),'night')
 await page.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await page.locator('.altar-candlelight').evaluate(e=>getComputedStyle(e).animationName),'none')
 assert.deepEqual(errors,[])
 fs.writeFileSync(out+'/appearance-browser.json',JSON.stringify({timeModes:cases,dateColors,persisted:true,manual:true,candleAndReducedMotion:true,errors},null,2))
 console.log('Four real browser time modes and five automatic calendar themes passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
