// Serve only the built files below a prefix, as on a project site.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const base = '/nadir/'
const server = await preview({
  base,
  logLevel: 'error',
  preview: { host: '127.0.0.1', port: 5194 },
})
let browser
try {
  const site = server.resolvedUrls.local[0]
  assert.equal(new URL(site).pathname, base)
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.url())
  })
  page.on('requestfailed', (req) => errors.push(req.url()))
  await page.route('**/*', (route) => {
    const url = route.request().url()
    if (url.startsWith(site) || url.startsWith('data:') || url.startsWith('blob:')) {
      return route.continue()
    }
    errors.push(url)
    return route.abort()
  })
  await page.goto(site)
  await page.waitForSelector('body.ready.at-home')
  await page.waitForSelector('#enter')
  assert.equal(await page.title(), '垂城 · 双重天际')
  assert.equal(await page.textContent('#enter strong'), '进入垂城')
  await page.click('#language')
  assert.equal(await page.title(), 'NADIR · City of Two Skies')
  assert.equal(await page.textContent('#enter strong'), 'Enter the City')
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images, (image) => image.decode()))
    for (const family of ['800 100px Kana', '700 32px "Space Grotesk Variable"']) {
      if (!(await document.fonts.load(family)).length) throw Error('Missing font ' + family)
    }
  })
  assert.deepEqual(errors, [])
  console.log('Static build, fonts and images passed at ' + base)
} finally {
  await browser?.close()
  await server.close()
}
