import { chromium } from 'playwright'
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
const [w, h] = [Number(process.env.W || 1440), Number(process.env.H || 900)]
const page = await b.newPage({ viewport: { width: w, height: h } })
page.on('pageerror', (e) => console.log(e.message))
page.on('console', (msg) => {
  if (msg.type() !== 'debug') console.log(msg.text().slice(0, 1500))
})
await page.goto('http://localhost:5173/')
await page.waitForFunction(() => window.shot !== undefined, null, { timeout: 15000 })
await page.waitForTimeout(650)
for (const t of process.argv.slice(2)) {
  await page.evaluate((t) => window.shot(Number(t)), t)
  await page.waitForTimeout(170)
  await page.screenshot({ path: 'checks/' + (process.env.P || '') + t + '.jpg', quality: 94 })
}
await b.close()
