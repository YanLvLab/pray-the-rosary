const { chromium } = require(process.env.SANCTUM_PLAYWRIGHT || 'playwright-core')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const dir = process.argv[2]
const url = 'http://localhost:5187/pray-the-rosary/?pageflip-lab='
const next = page => page.getByRole('button',{name:'下一页',exact:true})
const previous = page => page.getByRole('button',{name:'上一页',exact:true})
const scroller = page => page.locator('.prayer-scroll')
const step = page => page.locator('.step-caption').innerText()
const evidence = {engines:[],errors:[]}

;(async()=>{
  const browser = await chromium.launch({executablePath:process.env.SANCTUM_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  try {
    for (const engine of ['css','soft']) {
      const context=await browser.newContext({viewport:{width:960,height:850},recordVideo:{dir,size:{width:960,height:850}}})
      const page=await context.newPage()
      page.on('pageerror',error=>evidence.errors.push(error.message))
      await page.goto(url+engine)
      const video=page.video()
      await page.getByRole('button',{name:'新测试会话'}).click()
      const overlay = page.locator(engine==='soft'?'.soft-page-overlay':'.prayer-turn')
      if(engine==='soft'){
        await overlay.evaluate(host=>{
          const sample=()=>{
            const frame=[...host.querySelectorAll('.stf__item')].map(e=>({clip:e.style.clipPath,transform:e.style.transform})).find(e=>e.clip.startsWith('polygon(')&&Math.abs(Number(e.transform.split('rotate(')[1]?.split('rad')[0]))>.15)
            if(frame)host.dataset.frame=JSON.stringify(frame)
            else requestAnimationFrame(sample)
          }
          requestAnimationFrame(sample)
        })
      }
      await next(page).click()
      assert.match(await step(page),/^2\s*\//)
      const result={engine,forward:true}
      if(engine==='soft'){
        await page.waitForFunction(()=>document.querySelector('.soft-page-overlay').dataset.orientation==='portrait')
        const density=await overlay.locator('.soft-page-paper').evaluateAll(nodes=>nodes.map(node=>node.dataset.density))
        assert.ok(density.length>=2&&density.every(value=>value==='soft'))
        await page.waitForFunction(()=>document.querySelector('.soft-page-overlay').dataset.frame)
        result.softFrame=JSON.parse(await overlay.getAttribute('data-frame'))
      }
      await page.waitForTimeout(800)
      await previous(page).click()
      assert.equal(await overlay.getAttribute('data-turn'),'previous')
      await page.waitForTimeout(800)
      await page.getByLabel('试阅').selectOption('0')
      for(let i=0;i<3;i++){
        await next(page).click()
        await page.waitForTimeout(105)
      }
      assert.match(await step(page),/^4\s*\//)
      await page.waitForTimeout(800)
      await page.getByLabel('试阅').selectOption('7')
      assert.ok(await scroller(page).evaluate(e=>e.scrollHeight>e.clientHeight))
      await scroller(page).hover()
      await page.mouse.wheel(0,450)
      await page.waitForFunction(()=>document.querySelector('.prayer-scroll').scrollTop>0)
      await page.screenshot({path:path.join(dir,engine+'-long-reading.png')})
      await page.mouse.wheel(0,-2000)
      await page.waitForFunction(()=>document.querySelector('.prayer-scroll').scrollTop===0)
      await page.getByRole('button',{name:'自动祈祷',exact:true}).click()
      const before=await scroller(page).evaluate(e=>e.scrollTop)
      await page.waitForFunction(offset=>document.querySelector('.prayer-scroll').scrollTop>offset,before)
      await page.getByRole('button',{name:'暂停',exact:true}).click()
      await page.getByLabel('试阅').selectOption('0')
      await page.getByRole('button',{name:'自动祈祷',exact:true}).click()
      await page.waitForFunction(()=>document.querySelector('.step-caption').textContent.trim().startsWith('2 /'))
      assert.equal(await overlay.getAttribute('data-turn'),'next')
      await page.waitForTimeout(850)
      await page.getByRole('button',{name:'暂停',exact:true}).click()
      await page.getByLabel('语言').selectOption('zh-Hant')
      assert.equal(await page.locator('html').getAttribute('lang'),'zh-Hant')
      await page.getByLabel('語言').selectOption('zh-Hans')
      await page.getByLabel('减少动态效果').check()
      await previous(page).click()
      if(engine==='soft') assert.equal(await overlay.getAttribute('data-turn'),null)
      else assert.equal(await overlay.getAttribute('data-motion'),'fade')
      evidence.engines.push({...result,backward:true,rapid:true,longReading:true,autoScroll:true,autoAdvance:true,traditional:true,reduced:true})
      await context.close()
      await video.saveAs(path.join(dir,engine+'-comparison.webm'))
      await video.delete()
    }
    const mobile=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
    const p=await mobile.newPage()
    await p.goto(url+'soft')
    await p.getByRole('button',{name:'新测试会话'}).tap()
    await p.locator('.soft-page-overlay').evaluate(el=>{
      new MutationObserver(records=>{
        if(el.dataset.turn==='next'||records.some(record=>record.oldValue==='next'))el.dataset.sawTurn='next'
      }).observe(el,{attributes:true,attributeFilter:['data-turn'],attributeOldValue:true})
    })
    await next(p).tap()
    assert.match(await step(p),/^2\s*\//)
    assert.equal(await p.locator('.soft-page-overlay').getAttribute('data-saw-turn'),'next')
    await p.waitForTimeout(750)
    await p.getByLabel('试阅').selectOption('7')
    const rect=await scroller(p).boundingBox()
    const client=await mobile.newCDPSession(p)
    const x=Math.round(rect.x+rect.width/2), y=Math.round(Math.min(rect.y+rect.height-35,810))
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
    for(let offset=25;offset<=175;offset+=25)await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-offset}]})
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await p.waitForFunction(()=>document.querySelector('.prayer-scroll').scrollTop>0)
    await p.screenshot({path:path.join(dir,'soft-mobile.png')})
    evidence.mobileTouch=true
  } finally {await browser.close()}
  assert.deepEqual(evidence.errors,[])
  fs.writeFileSync(path.join(dir,'browser-results.json'),JSON.stringify(evidence,null,2)+'\n')
  console.log(evidence)
})().catch(error=>{console.error(error);process.exit(1)})
