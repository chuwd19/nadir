import { chromium } from 'playwright'
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', args: ['--enable-gpu'] })
const page = await b.newPage({ viewport: { width: 1920, height: 1080 } })
page.on('pageerror', console.log)
page.on('console', (msg) => {
  if (msg.type() !== 'debug') console.log(msg.text().slice(0, 300))
})
await page.goto('http://localhost:5173/#walk')
await page.waitForSelector('body.ready')
console.log('start time', await page.evaluate(() => performance.now()))
for (const t of [
  'walk',
  'exchange',
  'zenith',
  'rain',
  'kitchen',
  'atrium',
  'organ',
  'canopy',
  'archive',
  0,
  33,
  55,
  90,
  102,
]) {
  console.log(
    t,
    await page.evaluate(async (t) => {
      const seek = document.getElementById('seek')
      if (t === 'exchange') street.state.player.pose(-1, 0, -65, 0, 0.135)
      if (t === 'zenith') street.state.player.pose(-80, 144, -178.7, 0, 0.13)
      if (t === 'rain') street.state.player.pose(0, 0, 79, Math.PI, 0)
      const rooms = {
        kitchen: [10.22, 0, -8.83, 3.45, 0.083],
        atrium: [-14.65, 0, -32.96, 0.83, 0.52],
        organ: [-27, 40, -34, 0, 0.13],
        canopy: [-27, 116, -36, Math.PI, 0.21],
        archive: [120, 0, -79, -1.93, 0.2],
      }
      if (rooms[t]) street.state.player.pose(...rooms[t])
      if (typeof t === 'number') {
        document.getElementById('film').click()
        seek.value = t
        seek.dispatchEvent(new Event('input'))
      }
      let dt = []
      for (let j = 0; j <= 80; j++) {
        dt.push(await new Promise((r) => requestAnimationFrame(r)))
      }
      const gaps = dt
        .slice(6)
        .map((n, i) => n - dt[i + 5])
        .sort((a, b) => a - b)
      return {
        width: document.querySelector('canvas').width,
        fps: 75000 / (dt[80] - dt[5]),
        median: gaps[37],
        p90: gaps[67],
      }
    }, t),
  )
}
await b.close()
