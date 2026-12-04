const { chromium } = require(process.env.SANCTUM_PLAYWRIGHT || 'playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const out = process.argv[2]
const url = process.env.SANCTUM_PREVIEW || 'http://localhost:5185/pray-the-rosary/'
const curled = process.env.SANCTUM_CURL === '1'
const data = { widths: [], frames: {}, errors: [] }
const shot = (p, name, folder = 'screenshots') => p.screenshot({ path: path.join(out, folder, name + '.png') })
const step = p => p.evaluate(() => JSON.parse(localStorage.getItem('sanctum-prayer-session')).currentStepIndex)
const next = p => p.getByRole('button', { name: '下一步', exact: true })
const previous = p => p.getByRole('button', { name: '上一步', exact: true })
const turn = p => p.locator('.prayer-turn')
const livePage = p => p.locator('.prayer-scroll > .prayer-page')
const leaf = p => p.locator('.prayer-turn-leaf')
const settled = p => leaf(p).waitFor({ state: 'detached' })
const start = p => p.locator('.prayer-actions .start').click()

async function geometry(p) {
  return p.evaluate(() => {
    const rect = selector => {
      const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect()
      return { x, y, width, height }
    }
    return { book: rect('.prayer-panel'), header: rect('.book-heading'), controls: rect('.book-controls'), read: rect('.prayer-turn'), scrollY }
  })
}

async function record(p, direction) {
  assert.equal(await turn(p).getAttribute('data-turn'), direction)
  const old = await leaf(p).evaluate(e => e.innerText.trim().slice(0, 40))
  const current = await livePage(p).evaluate(e => e.innerText.trim().slice(0, 40))
  assert.notEqual(old, current)
  assert.equal(await leaf(p).getAttribute('aria-hidden'), 'true')
  const frames = []
  const clip = (await turn(p).boundingBox())
  for (const time of [0, 105, 160, 210, 325, 465]) {
    frames.push(await p.evaluate(async time => {
      const layers = ['.prayer-turn-leaf', '.prayer-scroll > .prayer-page'].map(selector => document.querySelector(selector))
      layers.push(...document.querySelectorAll('.paper-segment,.prayer-turn-shadow'))
      for (const layer of layers) {
        const [animation] = layer.getAnimations()
        if (!animation) continue
        animation.pause()
        animation.currentTime = time
      }
      await new Promise(requestAnimationFrame)
      return layers.filter(layer=>layer.getAnimations().length).map(layer => ({
        time,
        layer:layer.className,
        transform: getComputedStyle(layer).transform,
        opacity: getComputedStyle(layer).opacity,
        duration: layer.getAnimations()[0].effect.getTiming().duration,
      }))
    }, time))
    await p.screenshot({ path: path.join(out, 'animation-recordings', direction + '-' + time + 'ms.png'), clip })
  }
  if (curled) {
    assert.equal(await leaf(p).locator('.paper-segment').count(),20)
    const section = frame => frame.filter(part=>part.layer==='paper-segment')
    assert.match(section(frames[2])[0].transform, /matrix3d/)
    assert.notEqual(section(frames[2])[0].transform, section(frames[2]).at(-1).transform)
    assert.notEqual(section(frames[1]).at(-1).transform, section(frames[2]).at(-1).transform)
  } else {
    assert.match(frames[2][0].transform, /matrix3d/)
    assert.notEqual(frames[1][0].transform, frames[2][0].transform)
  }
  await p.evaluate(() => document.querySelector('.prayer-turn-leaf').getAnimations()[0].play())
  await settled(p)
  data.frames[direction] = { old, current, frames }
}

function track(p) {
  p.on('pageerror', e => data.errors.push(e.message))
  p.on('console', m => { if (m.type() === 'error') data.errors.push(m.text()) })
}

;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.SANCTUM_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    track(p)
    await p.goto(url + '?model=refined')
    await p.waitForFunction(() => ['.webp', 'refined.glb'].every(suffix =>
      performance.getEntriesByType('resource').some(e => e.name.endsWith(suffix) && e.decodedBodySize > 0)))
    await p.locator('.cathedral-atmosphere').evaluate(async node => {
      const url = getComputedStyle(node).backgroundImage.match(/url\("([^"]+)"\)/)[1]
      const image = new Image()
      image.src = url
      await image.decode()
      if (image.naturalWidth < 1200) throw Error('Expected full cathedral image')
    })
    await p.waitForTimeout(750)
    assert.equal(await leaf(p).count(), 0)
    await shot(p, 'cathedral-desktop')
    data.resources = await p.evaluate(() => performance.getEntriesByType('resource').filter(e => /webp|refined.glb/.test(e.name)).map(e => ({ bytes: e.decodedBodySize, milliseconds: e.duration })))
    await start(p)
    const coords = p.evaluate(() => {
      const c = document.querySelector('canvas')
      let store
      for (let f = c[Object.keys(c).find(k => k.startsWith('__reactFiber'))]; f; f = f.return)
        for (let h = f.memoizedState; h; h = h.next) {
          const v = h.memoizedState?.current
          if (v?.get && v.camera && v.scene) store = v.get()
        }
      const { camera, scene } = store
      const r = c.getBoundingClientRect()
      const hit = scene.getObjectByName('intro-hail-1').getWorldPosition(camera.position.clone()).project(camera)
      return { hit: [r.left + (1 + hit.x) * r.width / 2, r.top + (1 - hit.y) * r.height / 2], center: [r.left + r.width / 2, r.top + r.height / 2], camera: camera.position.toArray() }
    })
    const initial = await coords
    await p.mouse.move(...initial.center)
    await p.mouse.down()
    await p.mouse.move(initial.center[0] + 65, initial.center[1] + 30, { steps: 5 })
    await p.mouse.up()
    const cameraPosition = () => p.evaluate(() => {
      const c = document.querySelector('canvas')
      for (let f = c[Object.keys(c).find(k => k.startsWith('__reactFiber'))]; f; f = f.return)
        for (let h = f.memoizedState; h; h = h.next) {
          const v = h.memoizedState?.current
          if (v?.get && v.camera) return v.get().camera.position.toArray()
        }
    })
    const rotated = await cameraPosition()
    assert.notDeepEqual(rotated, initial.camera)
    await p.mouse.wheel(0, -130)
    await p.waitForTimeout(360)
    assert.notDeepEqual(await cameraPosition(), rotated)
    await p.getByRole('button', { name: '完整念珠', exact: true }).click()
    await p.waitForTimeout(700)
    await p.mouse.click(...initial.hit)
    await p.waitForFunction(() => JSON.parse(localStorage.getItem('sanctum-prayer-session')).currentStepId === 'opening-hail-1')
    assert.equal(await turn(p).getAttribute('data-turn'), 'next')
    await settled(p)
    data.orbitZoomAndBead = true
    for (let i = 0; i < 3; i++) { await previous(p).click(); await settled(p) }
    assert.equal(await step(p), 0)
    await next(p).click()
    await record(p, 'next')
    for (let i = 2; i <= 5; i++) {
      await next(p).click()
      assert.equal(await step(p), i)
      if(i>=4) assert.equal(await leaf(p).count(),0)
      else assert.equal(await turn(p).getAttribute('data-turn'), 'next')
      await settled(p)
    }
    for (let i = 4; i >= 0; i--) {
      await previous(p).click()
      assert.equal(await step(p), i)
      if(i>=3) assert.equal(await leaf(p).count(),0)
      else assert.equal(await turn(p).getAttribute('data-turn'), 'previous')
      if (i === 0) await record(p, 'previous')
      else await settled(p)
    }
    // Backtracking preserves completed steps; start a fresh session for a contiguous advance.
    await p.evaluate(() => localStorage.removeItem('sanctum-prayer-session'))
    await p.reload()
    await start(p)
    await next(p).evaluate(async button => {
      for (let i = 0; i < 7; i++) {
        button.click()
        await new Promise(requestAnimationFrame)
        if (document.querySelectorAll('.prayer-turn-leaf').length > 1) throw Error('Expected at most one exiting leaf')
      }
    })
    assert.equal(await step(p), 7)
    assert.ok(await p.locator('.prayer-scroll .scripture-text').isVisible())
    await settled(p)
    await shot(p, 'cathedral-and-mystery')
    await next(p).click()
    assert.ok(await livePage(p).locator('.prayer-text').isVisible())
    await settled(p)
    await p.getByRole('button', { name: '繁', exact: true }).click()
    assert.equal(await leaf(p).count(), 0)
    assert.equal(await step(p), 8)
    assert.equal(await p.locator('html').getAttribute('lang'), 'zh-Hant')
    await p.reload()
    assert.equal(await leaf(p).count(), 0)
    assert.equal(await step(p), 8)
    await p.close()

    const mobile = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    track(mobile)
    await mobile.goto(url)
    await start(mobile)
    for (const [w, h] of [[360,800],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1440,900]]) {
      await mobile.setViewportSize({ width: w, height: h })
      await next(mobile).scrollIntoViewIfNeeded()
      const before = await geometry(mobile)
      await next(mobile).click()
      const during = await geometry(mobile)
      assert.equal(during.book.height, before.book.height)
      assert.deepEqual(during.controls, before.controls)
      assert.equal(during.scrollY, before.scrollY)
      assert.ok(during.read.height > 100)
      assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
      assert.ok(await next(mobile).isVisible())
      if (w === 390) await shot(mobile, 'mobile-turn')
      await settled(mobile)
      await previous(mobile).click()
      await settled(mobile)
      data.widths.push({ width:w, height:h, readerHeight:during.read.height, stable:true })
    }
    await mobile.setViewportSize({ width:390, height:844 })
    await mobile.evaluate(() => window.scrollTo(0,0))
    await mobile.screenshot({ path:path.join(out,'screenshots','mobile-full.png'), fullPage:true })
    await mobile.close()
  } finally { await browser.close() }

  const timerBrowser = await chromium.launch({
    executablePath: process.env.SANCTUM_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--disable-webgl'],
  })
  try {
    const p = await timerBrowser.newPage({ viewport:{width:1120,height:720} })
    track(p)
    await p.clock.install()
    await p.goto(url)
    await start(p)
    await p.getByRole('button', { name:'自动祈祷', exact:true }).click()
    await p.getByRole('button', { name:'暂停', exact:true }).click()
    await p.clock.fastForward(30000)
    assert.equal(await step(p),0)
    await turn(p).evaluate(el => {
      new MutationObserver(() => {
        if (el.dataset.turn) el.dataset.qaTurn = el.dataset.turn
      }).observe(el, { attributes:true, attributeFilter:['data-turn'] })
    })
    await p.getByRole('button', { name:'继续自动', exact:true }).click()
    await p.clock.runFor(250)
    await p.clock.fastForward(30000)
    await p.waitForFunction(() => JSON.parse(localStorage.getItem('sanctum-prayer-session')).currentStepIndex === 1)
    assert.equal(await turn(p).getAttribute('data-qa-turn'),'next')
    assert.equal(await p.locator('.prayer-scroll').evaluate(e=>e.scrollTop),0)
    for (const expected of [2,3]) {
      await p.clock.runFor(250)
      await p.clock.fastForward(30000)
      await p.waitForFunction(index => JSON.parse(localStorage.getItem('sanctum-prayer-session')).currentStepIndex === index, expected)
    }
    await p.getByRole('button', { name:'手动接管', exact:true }).click()
    await p.clock.fastForward(30000)
    assert.equal(await step(p),3)
    data.automaticPauseResumeTakeover = true
    await p.close()
    const reduced = await timerBrowser.newPage({ reducedMotion:'reduce' })
    track(reduced)
    await reduced.goto(url)
    await start(reduced)
    await turn(reduced).evaluate(el => {
      new MutationObserver(() => {
        if (el.dataset.motion !== 'fade') return
        const [animation] = el.querySelector('.prayer-scroll > .prayer-page').getAnimations()
        window.qaReducedFrames = animation?.effect.getKeyframes()
      }).observe(el, { attributes:true, attributeFilter:['data-motion'] })
    })
    await next(reduced).click()
    const keyframes = await reduced.evaluate(() => window.qaReducedFrames)
    assert.ok(keyframes?.length)
    assert.ok(keyframes.every(frame=>!frame.transform))
    await settled(reduced)
    data.reduced = { fadeOnly:true, keyframes }
    await reduced.close()
  } finally { await timerBrowser.close() }
  fs.writeFileSync(path.join(out, 'animation-recordings', 'browser-results.json'), JSON.stringify(data,null,2)+'\n')
  assert.deepEqual(data.errors,[])
  console.log(JSON.stringify({ widths:data.widths, automatic:data.automaticPauseResumeTakeover, reduced:data.reduced.fadeOnly, errors:data.errors }))
})().catch(e=>{ console.error(e); process.exit(1) })
