import { readFileSync, writeFileSync } from 'node:fs'
import { extname, posix } from 'node:path'
import assert from 'node:assert/strict'

// Keep the normal web build, and provide a self-contained file for offline use.
const dist = (path) => readFileSync('dist/' + path, 'utf8')
function inline(path) {
  const type = { '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2' }[extname(path)]
  assert(type, 'Unsupported asset ' + path)
  return 'data:' + type + ';base64,' + readFileSync('dist/' + path).toString('base64')
}
function inlineStyles(path) {
  return dist(path).replace(/url\(["']?([^)"']+)["']?\)/g, (url, asset) => {
    if (asset.startsWith('data:')) return url
    const file = posix.join(posix.dirname(path), asset)
    assert(!file.startsWith('../'), 'Asset outside dist: ' + asset)
    return 'url(' + inline(file) + ')'
  })
}
const licenses = [
  ['Three.js', 'node_modules/three/LICENSE'],
  ['IBM Plex Mono', 'node_modules/@fontsource/ibm-plex-mono/LICENSE'],
  ['Space Grotesk', 'node_modules/@fontsource-variable/space-grotesk/LICENSE'],
  ['Noto Sans JP (signage subset)', 'public/OFL.txt'],
]
  .map(([name, path]) => name + '\n' + readFileSync(path, 'utf8'))
  .join('\n\n')
writeFileSync('dist/credits.txt', licenses)
const file = dist('index.html')
  .replace(
    /<script type="module" crossorigin src="([^"]+)"><\/script>/,
    (_, path) => '<script type="module">' + dist(path).replaceAll('</script', '<\\/script') + '</script>',
  )
  .replace(
    /<link rel="stylesheet" crossorigin href="([^"]+)">/,
    (_, path) => '<style>' + inlineStyles(path) + '</style>',
  )
  .replace(/\.?\/mark\.svg/g, inline('mark.svg'))
  .replace('</body>', () => '<script type="text/plain" id="credits">' + licenses + '</script></body>')
assert(!/(?:src|href)="\.?\/(?:assets\/|mark\.svg)|url\(["']?\.{0,2}\//.test(file), 'Unresolved assets')
writeFileSync('NADIR.html', file)
console.log('Wrote NADIR.html (' + Math.round(Buffer.byteLength(file) / 1024) + ' KiB)')
