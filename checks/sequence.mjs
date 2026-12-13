import { chromium } from 'playwright'
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
const page = await b.newPage({ viewport: { width: 672, height: 378 } })
page.on('pageerror', console.log)
page.on('console', (msg) => {
  if (msg.type() !== 'debug') console.log(msg.text().slice(0, 350))
})
await page.goto('http://localhost:5173/')
await page.waitForFunction(() => window.shot !== undefined)
const sheet = await b.newPage({ viewport: { width: 1600, height: 9 * 180 } })
await sheet.evaluate(
  () => (document.body.style = 'margin:0;display:grid;grid-template-columns:repeat(5,320px)'),
)
for (let i = 0; i < 44; i++) {
  const img = await page.evaluate((t) => {
    window.shot(t)
    return document.getElementById('city').toDataURL('image/jpeg', 0.94)
  }, i * 3)
  await sheet.evaluate(async (img) => {
    const el = new Image()
    el.src = img
    await el.decode()
    el.width = 320
    document.body.append(el)
  }, img)
}
await sheet.screenshot({ path: 'checks/sequence.jpg', quality: 94 })
await b.close()
