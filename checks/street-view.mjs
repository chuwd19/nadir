import { chromium } from 'playwright'
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
try {
  const page = await b.newPage({ viewport: { width: +process.env.W || 1440, height: +process.env.H || 900 } })
  page.on('pageerror', (e) => console.log(e.message))
  page.on('console', (msg) => {
    if (msg.type() !== 'debug') console.log(msg.text().slice(0, 900))
  })
  await page.goto('http://localhost:5173/#walk')
  await page.waitForSelector('body.ready', { timeout: 12000 })
  await page.waitForTimeout(690)
  for (const arg of process.argv.slice(2)) {
    const [id, ...pose] = arg.split(',')
    if (pose.length) await page.evaluate((p) => window.street.state.player.pose(...p), pose.map(Number))
    await page.waitForTimeout(130)
    await page.screenshot({ path: 'checks/' + id + '.jpg', quality: 94 })
  }
} finally {
  await b.close()
}
