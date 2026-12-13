import assert from 'node:assert/strict'
import { checkClearance } from './survey.mjs'
import { fly } from '../src/flight.js'
import { crossing } from '../src/street/ferry.js'
import { unit, hub } from '../src/street/kit.js'
import * as T from 'three'
export async function verifyRoads(page) {
  const camera = new T.PerspectiveCamera(),
    lane = []
  for (let i = 0; i < 1600; i++) {
    fly(camera, (i * 130) / 1600, 1.6, 0, 0)
    const local = camera.position.sub(hub).divideScalar(unit)
    if (local.length() < 330) lane.push(['flight', ...local.toArray()])
    const p = crossing
      .getPointAt(i / 1600)
      .sub(hub)
      .divideScalar(unit)
    if (p.length() < 260) lane.push(['ferry', ...p.toArray()])
  }
  const result = await page.evaluate((lane) => {
    const { nav, district } = street
    const issues = {},
      points = []
    for (const { id, x1, x2, z1, z2, y } of nav.stops) {
      const exits = []
      for (const { pts, name } of nav.spans)
        for (const p of [pts[0], pts.at(-1)])
          if (
            p.x >= x1 - 0.01 &&
            p.x <= x2 + 0.01 &&
            p.z >= z1 - 0.01 &&
            p.z <= z2 + 0.01 &&
            Math.abs(y - p.y) < 0.01
          )
            exits.push([p.x, p.z, name])
      for (const { x, z, side, levels } of nav.lifts)
        if (levels.includes(y) && x > x1 && x < x2 && Math.abs(z + 2 * side - (side === 1 ? z1 : z2)) < 0.01)
          exits.push([x, z + side * 3, 'lift'])
      for (const { stops } of nav.trams)
        for (const { dock: p } of stops)
          if (p.y === y && p.x > x1 && p.x < x2 && p.z > z1 && p.z < z2) exits.push([p.x, p.z, 'tram'])
      const queue = [],
        seen = new Set()
      const valid = (x, z) => x >= x1 && x <= x2 && z >= z1 && z <= z2 && nav.stand(x, z, y) === y
      if (!exits.length) {
        issues['empty ' + id] = y
        continue
      }
      queue.push(exits[0])
      for (let i = 0; i < queue.length; i++) {
        const [x, z] = queue[i]
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const u = x + a * 0.5,
            v = z + b * 0.5,
            key = u * 10000 + v
          if (!seen.has(key) && valid(u, v)) {
            queue.push([u, v])
            seen.add(key)
          }
        }
      }
      for (const [x, z, name] of exits)
        if (!queue.some(([u, v]) => Math.hypot(u - x, v - z) < 0.75))
          issues['disconnected ' + name + ' ' + id] = [x, y, z]
      for (const q of district.actions)
        if (
          q.pos.y === y &&
          q.pos.x > x1 &&
          q.pos.x < x2 &&
          q.pos.z > z1 &&
          q.pos.z < z2 &&
          !queue.some(([u, v]) => Math.hypot(u - q.pos.x, v - q.pos.z) < q.range - 0.1)
        )
          issues[q.text] = q.pos.toArray()
    }

    for (const { name, path, length } of nav.spans) {
      const n = Math.ceil(length * 6)
      for (const sign of [-1, 1]) {
        if (name.includes('approach')) continue
        let y = path.getPoint(sign === 1 ? 0 : 1).y
        for (let i = 0; i <= n; i++) {
          const p = path.getPointAt(sign === 1 ? i / n : 1 - i / n)
          if (sign === 1 && i % 2 === 0) points.push([name, p.x, p.y, p.z])
          const h = nav.stand(p.x, p.z, y)
          if (h === null || Math.abs(h - p.y) > 0.42) {
            issues[name] = [p.x, y, p.z, p.y, h]
            break
          }
          y = h
        }
      }
    }
    for (const s of nav.stops) {
      for (let x = s.x1 + 1; x < s.x2; x += 2)
        for (let z = s.z1 + 1; z < s.z2; z += 2)
          if (nav.stand(x, z, s.y) !== null) points.push(['deck' + s.id, x, s.y, z])
    }
    for (const { path } of nav.trams)
      for (const p of path.getSpacedPoints(550)) {
        points.push(['tram', p.x, p.y, p.z])
      }
    const all = [...lane, ...points.filter(([id]) => !id.startsWith('deck'))]
    const cells = new Map()
    for (const p of all) {
      const key = Math.floor(p[1] / 8) + 100 * Math.floor(p[3] / 8)
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key).push(p)
    }
    const hits = {}
    for (const m of district.root.children) {
      if (!m.isInstancedMesh || m.instanceMatrix.usage !== 35044 || m.geometry.type !== 'BoxGeometry')
        continue
      const a = m.instanceMatrix.array
      for (let j = 0; j < a.length; j += 16) {
        const x = a[j + 12],
          y = a[j + 13],
          z = a[j + 14]
        const w = 0.5 * (Math.abs(a[j]) + Math.abs(a[j + 4]) + Math.abs(a[j + 8]))
        const h = 0.5 * (Math.abs(a[j + 1]) + Math.abs(a[j + 5]) + Math.abs(a[j + 9]))
        const d = 0.5 * (Math.abs(a[j + 2]) + Math.abs(a[j + 6]) + Math.abs(a[j + 10]))
        for (let u = Math.floor((x - w - 1) / 8); u <= Math.floor((x + w + 1) / 8); u++)
          for (let v = Math.floor((z - d - 1) / 8); v <= Math.floor((z + d + 1) / 8); v++) {
            const group = cells.get(u + 100 * v)
            if (!group) continue
            for (const [id, px, py, pz] of group) {
              const boat = id === 'ferry' || id === 'tram',
                film = id === 'flight',
                r = boat ? 1.63 : film ? 2 : 0.19
              if (
                hits[id] ||
                Math.abs(x - px) > w + r ||
                Math.abs(z - pz) > d + r ||
                y - h > py + (boat ? 2.7 : 1.81) ||
                y + h < py + (boat ? -0.64 : film ? -2 : 0.48)
              )
                continue
              const dx = x - px,
                dy = y - Math.min(Math.max(py + (boat ? -1 : film ? -2 : 0.48), y), py + (boat ? 3 : 1.81)),
                dz = z - pz
              let inside = true
              for (let l = j; l < j + 12; l += 4) {
                const v = a[l],
                  u = a[l + 1],
                  r0 = a[l + 2],
                  length = Math.hypot(v, u, r0)
                if (Math.abs(dx * v + dy * u + dz * r0) > 0.5 * length ** 2 + length * r) {
                  inside = false
                  break
                }
              }
              if (inside) hits[id] = [x, y, z, px, py, pz].map((n) => n.toFixed(2))
            }
          }
      }
    }
    return {
      issues,
      hits,
      points,
      count: district.root.children.length,
      length: nav.spans.reduce((s, r) => s + r.length, 0),
    }
  }, lane)
  const { points, ...report } = result
  console.log(report)
  assert.deepEqual(report.issues, {})
  assert.deepEqual(report.hits, {})
  assert.deepEqual(checkClearance(points), {})
}
