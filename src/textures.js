import * as THREE from 'three'
import { random, TAU } from './flight.js'

function draw(w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d')
}
function texture(ctx) {
  const tex = new THREE.CanvasTexture(ctx.canvas)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

export function buildMaps() {
  const r = random(4454)
  const metal = draw(1024, 1024),
    windows = draw(1536, 1536),
    ad = draw(2048, 2048)
  // Recessed tile edges, maintenance hatches, heat sinks and vertical rain stains.
  const gray = (l) => 'rgb(' + l + ',' + l + ',' + l + ')'
  metal.fillStyle = '#252525'
  metal.fillRect(0, 0, 1024, 1024)
  for (let y = 0; y < 1024; y += 64) {
    for (let x = 0; x < 1024; ) {
      const w = [16, 32, 64, 128][r(0, 4) | 0]
      const c = r(66, 165) | 0
      metal.fillStyle = gray(c)
      metal.fillRect(x, y, w - 1, 63)
      metal.fillStyle = gray(c + 52)
      metal.fillRect(x, y, w - 1, 1)
      if (r() > 0.5) {
        metal.fillStyle = gray(c - 42)
        metal.fillRect(x + 3, y + 6, w - 7, 33)
        metal.fillStyle = gray(c - 6)
        for (let i = 8; i < 39; i += r() > 0.3 ? 4 : 8) metal.fillRect(x + 4, y + i, w - 9, 2)
      }
      if (r() > 0.45) {
        metal.fillStyle = '#323232'
        metal.fillRect(x + 1, y + 42, w - 2, 1)
        metal.fillRect(x + 5, y + 47, w * 0.25, 2)
        metal.fillRect(x + 5, y + 51, w * 0.25, 1)
      }
      x += w
    }
  }
  for (let i = 0; i < 4800; i++) {
    metal.fillStyle = r() > 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(240,240,240,.055)'
    metal.fillRect(r(0, 1024), r(0, 1024), r(0.5, 4), r(25, 410))
  }
  const pixels = metal.getImageData(0, 0, 1024, 1024)
  for (let i = 0; i < pixels.data.length; i += 4) {
    pixels.data[i] += r(-23, 23)
    pixels.data[i + 1] = r(0, 255)
  }
  metal.putImageData(pixels, 0, 0)
  windows.fillStyle = 'black'
  windows.fillRect(0, 0, 1536, 1536)
  const lamps = [
    [170, 222, 235],
    [103, 184, 208],
    [255, 211, 151],
    [241, 235, 207],
    [135, 225, 222],
    [255, 150, 81],
  ]
  for (let y = 0; y < 1536; y += 24) {
    let column = 0
    const busy = r(),
      high = r() > 0.38 ? 12 : 7
    while (column < 96) {
      const n = Math.min(96 - column, r(1, 7) | 0)
      const light = lamps[Math.floor(r(0, lamps.length))]
      const strength = r() < busy * 0.43 ? r(0.32, 1) : r(0.01, 0.105)
      for (let i = 0; i < n; i++, column++) {
        const x = column * 16
        const brightness = strength * (r() > 0.15 ? r(0.61, 1) : 0.09)
        const color = (k) => 'rgb(' + light.map((c) => Math.round(c * k * brightness)).join(',') + ')'
        windows.fillStyle = color(1)
        windows.fillRect(x + 1, y + 3, 14, high)
        windows.fillStyle = color(1.65)
        windows.fillRect(x + 1, y + 3, 14, 2)
        windows.fillStyle = color(0.48)
        windows.fillRect(x + 1, y + high, 14, 3)
        windows.fillRect(x + (r(3, 12) | 0), y + 4, 2, high - 1)
        if (r() > 0.5) windows.fillRect(x + 1, y + 3, r(2, 10), high)
      }
    }
  }
  // Vertical light boxes. The shader colours and scans these masks in world space.
  const texts = [
    '深層',
    '軌道',
    '記憶',
    '新東京',
    '重力',
    '夜行',
    '未来工業',
    '東亜通信',
    '空港',
    '飛翔',
    '星空',
    '雲海',
    '零号機',
    '超高速',
    '永遠',
    '境界線',
  ]
  const small = [
    'DEEP   /   09',
    'ORBITAL',
    'MEMORIA',
    'TOKYO   03',
    'GRAVITY',
    'NOCTURNE',
    'MIRAI',
    'TOA  /  COM',
    'SKYPORT',
    'FLIGHT',
    'ASTRAL',
    'UN KAI',
    'UNIT   00',
    'RAPID',
    'ETERNAL',
    'BORDER',
  ]
  ad.textAlign = 'center'
  ad.textBaseline = 'middle'
  for (let i = 0; i < 16; i++) {
    ad.save()
    ad.translate((i % 8) * 256, (1 - Math.floor(i / 8)) * 1024)
    const inverse = [7, 12].includes(i)
    ad.fillStyle = inverse ? '#dedede' : '#030303'
    ad.fillRect(0, 0, 256, 1024)
    ad.strokeStyle = ad.fillStyle = inverse ? '#111' : 'white'
    ad.lineWidth = 5
    if (i % 3 === 1) ad.strokeRect(9, 12, 238, 1000)
    if (i % 4 === 2) {
      ad.fillRect(24, 36, 4, 940)
      ad.fillRect(224, 36, 4, 940)
    }
    ad.save()
    ad.translate(128, 128)
    if (i % 3 === 0) {
      for (let j = 0; j < 3; j++) {
        ad.beginPath()
        ad.arc(0, 0, 60 - 13 * j, j * 1.3, j * 1.3 + TAU * 0.81)
        ad.stroke()
      }
      ad.fillRect(-5, -21, 10, 42)
    } else if (i % 3 === 1) {
      ad.transform(1, 0, -0.35, 1, 0, 0)
      for (let j = 0; j < 3; j++) ad.fillRect(j * 33 - 44, -40, 21, 80)
    } else {
      ad.font = 'bold 100px "Space Grotesk Variable",sans-serif'
      ad.fillText(i.toString().padStart(2, '0'), 0, 4)
    }
    ad.restore()
    const count = texts[i].length
    ad.font = '800 ' + (count > 3 ? 145 : 194) + 'px "Kana", sans-serif'
    for (let j = 0; j < count; j++) ad.fillText(texts[i][j], 128, 230 + ((j + 0.5) * 600) / count, 204)
    ad.font = 'bold 32px "Space Grotesk Variable",sans-serif'
    ad.fillText(small[i], 128, 880, 191)
    for (let j = 35; j < 221; j += r(4, 11)) ad.fillRect(j, 935, r(1, 4), 24)
    ad.restore()
  }
  return {
    metal: { value: texture(metal) },
    windowsTex: { value: texture(windows) },
    signs: { value: texture(ad) },
  }
}
