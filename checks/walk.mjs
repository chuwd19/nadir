import { verifyJourney } from './journey.mjs'
import { checkGeometry } from './obstructions.mjs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { verifyStrata } from './strata.mjs'
import { verifyFlight } from './air.mjs'
import { verifyInteriors } from './interiors.mjs'
import { verifyRoads } from './roads.mjs'
import assert from 'node:assert/strict'

const server = await createServer({ server: { port: 5193, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
try {
  const page = await b.newPage({ viewport: { width: 1120, height: 700 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text().slice(0, 210))
  })
  // This suite checks the English dialogue and interaction strings.
  await page.addInitScript(() => localStorage.setItem('nadir.preferences.1', JSON.stringify({ lang: 'en' })))
  await page.goto(server.resolvedUrls.local[0] + '#walk')
  await page.waitForSelector('body.ready', { timeout: 12000 })
  const checks = await page.evaluate(() => {
    const { nav, district } = window.street
    const fail = [],
      samples = []
    const lines = nav.paths.filter((p) => p.line)
    const curves = []
    for (const p of lines) {
      const last = curves.at(-1)?.at(-1)
      if (!last || Math.hypot(p.x - last[0], p.z - last[1]) > 2) curves.push([])
      curves.at(-1).push([p.x, p.z])
    }
    function path(y, ...points) {
      for (const list of [points, [...points].reverse()]) {
        let from = list[0]
        for (const to of list.slice(1)) {
          const dx = to[0] - from[0],
            dz = to[1] - from[1],
            n = Math.ceil(Math.hypot(dx, dz) * 10)
          for (let i = 0; i <= n; i++) {
            const x = from[0] + (dx * i) / n,
              z = from[1] + (dz * i) / n
            if (nav.stand(x, z, y) !== y) {
              fail.push({ x, y, z, from, to })
              break
            }
            if (list === points) samples.push([x, y, z])
          }
          from = to
        }
      }
    }
    path(0, [0.31, 9], [0.31, -20], [-24, -20], [-24, -22])
    path(0, [-24, -22], [-24, -15], [-22.99, -14], [-22.99, 9], [-25, 9], [-25, 13])
    path(0, [-23, 9], [0, 9], [1, 7.75], ...curves[1], [24, 3], [24, -35])
    path(0, [0.31, -20], ...curves[0], [24, -27])
    path(12, [-18, -22], [-18, -11.5], [23, -11.5], [23, -29.5], [13.5, -29.5])
    path(12, [13.5, -11.5], [13.5, -46], [14, -52], [15, -53], [15, -59])
    nav.lifts[0].y = 12
    path(12, [24, -35], [24, -29.5])
    for (const l of nav.lifts) l.y = -14
    path(-14, [-25, 13], [-25, 7.5], ...curves[2], [24, 7.5], [24, -35])
    path(-14, [24, -26.5], [0, -26.5], [0, -34.5])
    for (const l of nav.lifts) l.y = 0
    for (const sign of [1, -1]) {
      let h = sign === 1 ? 0 : 12
      for (let i = -10; i <= 910; i++) {
        const a = ((sign === 1 ? i : 900 - i) * Math.PI) / 300
        const x = -21 - 3 * Math.cos(a),
          z = -22 - 3 * Math.sin(a)
        h = nav.stand(x, z, h)
        if (h === null || Math.abs(h - Math.max(0, Math.min(12, (a * 4) / Math.PI))) > 0.03) {
          fail.push({ x, h, z, a, sign })
          break
        }
        if (sign === 1) samples.push([x, h, z])
      }
    }
    return { samples, fail }
  })
  console.log(checks.samples.length, 'street samples')
  assert.deepEqual(checks.fail, [])
  await checkGeometry(page, checks.samples)
  await verifyRoads(page)
  await verifyJourney(page)
  const pose = (...coords) => page.evaluate((coords) => street.state.player.pose(...coords), coords)
  const pos = () => page.evaluate(() => street.state.player.pos.toArray())
  const snapshot = async (name) => {
    if (process.env.SHOTS) {
      await page.waitForTimeout(130)
      await page.screenshot({ path: 'checks/' + name + '.jpg', quality: 94 })
    }
  }
  await page.mouse.click(543, 367)
  await page.waitForFunction(() => document.pointerLockElement === document.getElementById('city'), null, {
    timeout: 3000,
  })
  await page.mouse.move(580, 410)
  await page.waitForFunction(() => Math.abs(street.camera.rotation.y) > 0.005, null, { timeout: 2000 })
  await page.keyboard.down('Space')
  await page.waitForFunction(() => street.camera.fov < 52, null, { timeout: 3000 })
  await page.keyboard.up('Space')
  await page.keyboard.press('c')
  await page.waitForFunction(() => !document.pointerLockElement)
  await page.keyboard.press('c')
  await page.waitForFunction(() => document.pointerLockElement, null, { timeout: 2200 })
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !document.pointerLockElement, null, { timeout: 2200 })
  await page.waitForSelector('body.settings')
  await page.locator('#continue').click()
  await page.keyboard.press('Home')
  await page.keyboard.press('m')
  await page.waitForTimeout(740)
  await page.keyboard.down('w')
  await page.waitForFunction(() => street.state.player.pos.z < -0.6, null, { timeout: 6800 })
  await page.keyboard.up('w')
  await page.waitForTimeout(410)
  const stopped = await pos()
  console.log(
    'Walk from spawn',
    stopped,
    await page.evaluate(() => [street.state.elapsed, street.state.walk, performance.now()]),
    errors,
  )
  assert(stopped[2] < -0.4)
  await page.keyboard.press('c')
  await page.waitForTimeout(267)
  await page.keyboard.press('c')
  assert(Math.abs((await pos())[2] - stopped[2]) < 0.046)
  await page.keyboard.press('Home')
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.waitForFunction(() => street.state.player.pos.z < -20.9, null, { timeout: 8000 })
  await page.waitForTimeout(677)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  assert((await pos())[2] < -22.1)
  await snapshot('overlook')
  const press = async (key = 'e') => {
    await page.waitForTimeout(265)
    await page.keyboard.press(key)
  }
  const advance = async (seconds) =>
    page.evaluate((s) => {
      const { state } = street
      for (let i = 0; i < Math.ceil(s * 60); i++) state.player.update(1 / 60, null, (state.elapsed += 1 / 60))
    }, seconds)
  await pose(0.1, 0, -16)
  await press()
  assert.match(await page.textContent('#whisper'), /Tide Exchange/)
  await page.waitForTimeout(900)
  await snapshot('departingCarp')
  await page.keyboard.down('w')
  await advance(24)
  await page.keyboard.up('w')
  const across = await pos()
  console.log('Sliding along the rails to Tide Exchange', across)
  assert(across[2] < -64)
  // Exercise the actual walking controller on the helix, including inertia.
  for (const sign of [1, -1]) {
    await pose(sign === 1 ? -24 : -18, sign === 1 ? 0 : 12, -22, 0, 0)
    const endHeight = await page.evaluate((sign) => {
      const { state } = street
      const p = state.player.pos
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
      let angle = 0
      for (let i = 0; i < 1050; i++) {
        const r = Math.hypot(p.x + 21, p.z + 22)
        let aim = Math.atan2(-p.z - 22, -p.x - 21) + (sign === 1 ? 0 : Math.PI) + sign * (r - 3) * 1.15
        if ((sign === 1 ? p.y === 12 : p.y === 0) && i > 100) break
        const dx = Math.atan2(Math.sin(aim - angle), Math.cos(aim - angle))
        // Arrow keys provide the same angular velocity as normal gameplay.
        const code = dx > 0 ? 'ArrowRight' : 'ArrowLeft'
        if (Math.abs(dx) > 0.014) {
          window.dispatchEvent(new KeyboardEvent('keydown', { code }))
          angle += (Math.sign(dx) * 1.88) / 60
        }
        state.player.update(1 / 60, null, (state.elapsed += 1 / 60))
        window.dispatchEvent(new KeyboardEvent('keyup', { code }))
      }
      state.player.clear()
      return p.y
    }, sign)
    assert.equal(endHeight, sign === 1 ? 12 : 0)
  }
  await pose(24, 0, -32.2)
  await snapshot('beforelift')
  await press()
  await page.waitForFunction(() => street.state.player.riding, null, { timeout: 1500 })
  await advance(4.5)
  assert.equal((await pos())[1], 12)
  await snapshot('toplift')
  await pose(14, 12, -52)
  await press()
  await advance(2.5)
  await snapshot('rays')
  assert.match(await page.textContent('#whisper'), /paper rays/)
  await pose(24, 12, -34)
  await press()
  await advance(5)
  assert.equal((await pos())[1], 0)
  await press('q')
  await advance(5)
  assert.equal((await pos())[1], -14)
  await pose(-25, -14, 10, Math.PI)
  await press()
  await advance(5)
  assert.equal((await pos())[2], 10)
  await press()
  await advance(5)
  assert.equal((await pos())[1], 0)
  await pose(2.06, 0, -10.6, -0.92, -0.36)
  await press()
  await snapshot('pet')
  assert.match(await page.textContent('#whisper'), /purrs/)
  await pose(-1, 0, -9, 1.57)
  await press()
  assert.match(await page.textContent('#whisper'), /moon/)
  for (const [x, z, expected] of [
    [-1, -4.76, 'egg'],
    [-1, 3.41, 'violet'],
    [-1, -13.34, 'citrus'],
    [-23.29, -11, 'signal'],
  ]) {
    await pose(x, 0, z, 1.57)
    await press()
    assert((await page.textContent('#whisper')).includes(expected))
  }
  await pose(0, -14, -32.9)
  await snapshot('dock')
  await press()
  await advance(5)
  assert(await page.evaluate(() => street.state.player.sailing))
  await snapshot('depart')
  await advance(12)
  await snapshot('ring')
  await advance(13)
  await snapshot('return')
  await advance(14)
  assert.deepEqual(await pos(), [0, -14, -33.92])
  assert(!(await page.evaluate(() => street.state.player.sailing)))
  await pose(0, -14, -33.92)
  await press()
  await advance(1)
  await press()
  assert(!(await page.evaluate(() => street.state.player.sailing)))
  // Looking away must lose focus. The first click only captures the cursor.
  await pose(4, 0, -89, Math.PI, 0)
  await page.waitForTimeout(150)
  assert(await page.isHidden('#use'))
  await pose(4, 0, -89, 0, -0.08)
  await page.waitForSelector('#aim.ready', { timeout: 2500 })
  assert.match(await page.textContent('#action'), /sky carp/)
  await page.mouse.click(543, 367)
  await page.waitForFunction(() => document.pointerLockElement, null, { timeout: 2500 })
  await page.waitForTimeout(230)
  assert.doesNotMatch(await page.textContent('#whisper'), /carp|scale/)
  await page.mouse.click(543, 367)
  await page.waitForTimeout(150)
  assert.match(await page.textContent('#whisper'), /carp hums/)
  await advance(5)
  await snapshot('answer')
  await page.keyboard.press('Escape')
  await page.waitForSelector('body.settings')
  await page.locator('#continue').click()
  await pose(36, 0, -79, -Math.PI / 2, 0)
  assert.equal(await page.evaluate(() => street.nav.stand(53, -79, 0)), null)
  await press()
  await advance(3.5)
  await page.waitForFunction(() => street.nav.stand(53, -79, 0) === 0, null, { timeout: 3000 })
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await advance(7.7)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  assert((await pos())[0] > 69)
  console.log('Mouse look, focus, radio and sky carp, kinetic bridge passed')
  async function ride(from, seconds, to) {
    await pose(...from)
    await press()
    assert(await page.evaluate(() => street.state.player.sailing), await page.textContent('#action'))
    await advance(seconds)
    assert.deepEqual(await pos(), to)
  }
  await ride([-8, 0, -92.3, 0, 0], 17, [-80, 144, -178.7])
  await pose(-81, 144, -195, 0, 0)
  await press()
  await advance(6)
  assert(await page.evaluate(() => street.district.memory.sun))
  await snapshot('dawn')
  await ride([-80, 144, -178.7, Math.PI, 0], 17, [-8, 0, -92.3])
  await ride([8, 0, 104.3, Math.PI, 0], 22, [-85, 32, -56.7])
  await ride([-85, 32, -56.7, Math.PI, 0], 22, [8, 0, 104.3])
  await pose(0, 0, 84, Math.PI, 0)
  await press()
  assert.match(await page.textContent('#whisper'), /parasols/)
  await pose(-73, -32, -159, 0, 0)
  await press()
  assert.match(await page.textContent('#whisper'), /tides/)
  await pose(103, 0, -100, 0)
  await press()
  await advance(7)
  assert.equal((await pos())[1], 32)
  await press()
  await advance(11)
  assert.equal((await pos())[1], 144)
  console.log('Both tram round trips, dawn, Rain Court, Moon Pool and high lifts passed')
  await verifyInteriors(page)
  await verifyStrata(page)
  await page.evaluate(() => localStorage.removeItem('nadir.air.v1'))
  await page.reload()
  await page.waitForSelector('body.ready')
  await verifyFlight(page)
  assert.deepEqual(errors, [])
  console.log('Motion, boundaries, mode switch, lifts, shrine, pets, tea and night ferry passed')
} finally {
  await b.close()
  await server.close()
}
