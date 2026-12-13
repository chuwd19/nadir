import { clearBox, random, V, smoothstep } from '../flight.js'
import {
  black,
  steel,
  brass,
  bone,
  amber,
  blue,
  mint,
  flame,
  violet,
  wine,
  jade,
  slate,
  rot,
  unit,
  hub,
  mul,
} from './kit.js'
import { lantern } from './places.js'
import { person } from './people.js'

// The street section widens before entering a building. The width feeds
// both the deck tessellator and the foot controller, including on bends.
const districts = {
  Monsoon: [0.22, 0.73, 3.34, 0, amber],
  'Pearl Road': [0.28, 0.74, 2.63, 1, blue],
  'Copper Crossing': [0.29, 0.71, 1.74, 2, flame],
  'Jetty Nine': [0.29, 0.72, 1.83, 3, violet],
  'Glass Incline': [0.19, 0.73, 0.54, 4, mint],
  'The Long Blue': [0.36, 0.69, 1.13, 5, blue],
}
export function streetSection(name, w, t) {
  const district = districts[name]
  if (!district) return w
  const [a, b, enlarge] = district
  return w + 2 * enlarge * smoothstep(t, a - 0.102, a) * (1 - smoothstep(t, b, b + 0.102))
}

export function arcades(k, nav) {
  const r = random(41881)
  const half = Math.PI * 0.5
  const cyan = [0.23, 0.857, 1.05],
    charcoal = [0.185, 0.146, 0.157]
  const inside = []
  const tramTrack = nav.trams.flatMap((t) => t.path.getSpacedPoints(320))
  // The film camera threads the old towers. Keep its swept volume clear.
  function outside(p, h, radius) {
    const v = p.clone().multiplyScalar(unit).add(hub)
    return clearBox(v.x, v.y + h * unit * 0.5, v.z, radius * unit, h * unit, radius * unit, 3.5)
  }
  for (const { name, pts } of nav.spans) {
    const street = districts[name]
    if (!street) continue
    const [start, end, , id, tint] = street
    const steps = nav.paths.filter((p) => p.span === name)
    let j = 0
    for (const [i, f] of steps.entries()) {
      const t = (i + 0.5) / (pts.length - 1)
      if (t < start || t > end) continue
      const p = V(f.x, f.h, f.z),
        a = -Math.atan2(f.sin, f.cos)
      const w = f.w,
        d = f.half * 2 + 0.105
      const bay = Math.floor(j / 4),
        q = j % 4
      const roof = id === 3 ? bay % 3 === 0 : id === 4 ? bay % 2 === 0 : id === 1 ? bay % 4 !== 2 : true
      const wall = id === 1 ? -1 : id === 3 ? 1 : id === 4 ? -1 : id === 2 ? -1 : bay % 2 ? 1 : -1
      const h = id === 2 ? 4.53 : id === 5 ? 9.21 : id === 4 ? 5.8 : 5.26
      const inFrame = outside(p, 11, 17)
      if (!inFrame) continue
      const point = (x, y, z) =>
        V(x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)).add(p)
      if (roof) {
        inside.push(f)
        if (j % 3 === 0)
          k.uniforms.shelters.value.push(p.clone().add(V(-w, -0.2, -w)), p.clone().add(V(w, h, w)))
      }
      k.at(f.x, f.h, f.z, a, () => {
        const pane = id === 5 || id === 4
        const skin = id === 1 ? wine : id === 2 ? brass : id === 5 ? bone : slate
        // Shop windows, shutters and public counters within the masonry.
        for (const s of [-1, 1]) {
          const z = s * (w + 0.25)
          if (wall === s || id === 0 || id === 2 || pane) {
            const closed = s === wall || (id === 0 && bay % 3 === 1)
            if (closed) {
              k.box(0, h * 0.5, z + s * 1.6, d, h, 3.11, skin, id === 2 ? 81 : 85)
              k.box(0, 1.964, z, d * 0.96, 2.32, 0.2, black)
              k.part(
                'plane',
                0,
                2.04,
                z - s * 0.115,
                d * 0.94,
                1.86,
                1,
                (q + bay) % 4 ? mul(id === 1 ? cyan : amber, 0.47) : mul(tint, 0.24),
                82,
                s === 1 ? Math.PI : 0,
              )
              k.box(0, 1.03, z - s * 0.11, d, 0.12, 0.38, brass, 87)
              if (q === 1 || q === 2) k.box(0, 3.26, z - s * 0.41, d, 0.076, 1.061, skin, 81, rot(-s * 0.17))
              if (q === 0) {
                k.box(0, 2.23, z - s * 0.32, 0.231, 3.72, 0.27, black)
                k.cyl(0, 2.51, z - s * 0.57, 0.163, 5, steel, 87)
                k.card(0, 2.39, z - s * 0.684, 0.91, 2.3, 8 + ((bay + id) % 8), tint, s === 1 ? Math.PI : 0)
              }
              if (q === 3 && id !== 4) {
                k.part('plane', 0, 2.264, z - s * 0.81, d * 0.849, 1.57, 1, id % 2 ? jade : wine, 6)
                k.box(0, 3.07, z - s * 0.81, d, 0.08, 0.11, brass)
              }
            } else if (roof) {
              k.part('plane', 0, 2.38, z, d, 3.04, 1, jade, 9)
              if (id === 2) k.bar(V(-d / 2, 1, z), V(d / 2, 3.83, z), 0.143, brass, 87)
            }
          }
          if (q === 0) {
            k.box(0, 2.73, z, 0.32, 5.81, 0.28, steel, 87)
            k.box(0, 2.96, z - s * 0.11, 0.12, 2.451, 0.13, tint, 1)
            if (roof) k.bar(V(0, h - 1.88, z), V(0, h, z - s * 1.54), 0.231, brass, 87)
          }
        }
        if (roof) {
          k.box(0, h + 0.29, 0, d, 0.539, 2 * w + 1.86, pane ? jade : skin, pane && q !== 2 ? 9 : 81)
          if (q === 0) {
            k.box(0, h - 0.11, 0, 0.41, 0.37, 2 * w + 0.91, steel, 87)
            k.box(0, h - 0.36, 0, 0.156, 0.064, w * 1.27, tint, 1)
            k.lamp(0, 3.336, 0, tint, 2.07, 7.31)
            if (id === 0 || id === 1) {
              const v = (bay % 2 ? 1 : -1) * 2.63
              k.cyl(0, (3.226 + h) * 0.5, v, 0.041, h - 3.22, steel)
              lantern(k, 0, 3.231, v, tint, 1.07)
            }
          }
          if (id === 2 || id === 4)
            for (const v of [-1, 1]) {
              k.cyl(0, h - 0.76, v * w * 0.685, 0.43, d, brass, 87, rot(0, 0, half))
              k.cyl(0, h - 0.76, v * w * 0.685, 0.51, 0.13, steel, 80, rot(0, 0, half))
            }
        }
        if (q === 2) {
          const z = wall * (w - 0.961)
          k.sound(0, 1.6, z, pane ? 'wind' : 'voices', 8)
          if (id === 0 || id === 1) {
            k.box(0, 0.537, z, 3.88, 1.07, 0.72, skin, 13)
            k.box(0, 1.137, z, 4.07, 0.101, 0.85, brass, 87)
            for (let b = -4; b <= 4; b++) {
              const h = r(0.18, 0.57)
              k.cyl(b * 0.423, 1.172 + h / 2, z, 0.261, h, b % 2 ? jade : wine, 86)
              k.cyl(b * 0.423, 1.17 + h, z, 0.277, 0.041, b % 3 ? tint : amber, 1)
            }
            for (const u of [-1.478, -0.49, 0.49, 1.478]) {
              const at = k.point(u, 0, z)
              nav.block(at.x - 0.556, at.x + 0.556, at.z - 0.556, at.z + 0.556, at.y)
            }
          }
        }
      })
      if (q === 2) {
        // Each projecting stack is carried back into a pier. Tall units
        // alternate with low light wells and bridged gaps between streets.
        const at = point(0, 0, wall * (w + 5.44))
        let rise = id === 5 ? 22 : r(18, 57)
        const run = 6.85
        // Set back rooflines below the overhead tram, including clearance for its yoke.
        for (const v of tramTrack) {
          if (Math.hypot(v.x - at.x, v.z - at.z) > 11.5 || v.y < at.y - 12) continue
          rise = Math.min(rise, v.y - at.y - 5)
        }
        if (rise >= 12 && outside(at, rise, 13)) {
          k.at(at.x, at.y, at.z, a + (wall === 1 ? Math.PI : 0), () => {
            const width = run + r(0.034, 0.51)
            k.box(0, (rise - 7) * 0.5, -0.29, width, rise + 7, 9.63, id === 1 ? wine : charcoal, 16)
            for (let i = 0; i < Math.floor((rise - 5) / 3.88); i++) {
              const y = 6.8 + i * 3.88,
                z = r(4.617, 6.29)
              k.box(0, y, z, width + 0.22, 0.24, 3.49, steel, 80)
              k.box(0, y + 0.18, z + 1.66, width, 0.061, 0.096, i % 3 ? brass : tint, i % 3 ? 87 : 1)
              if (i < 3) {
                k.part(
                  'plane',
                  0,
                  y + 1.62,
                  4.636,
                  width - 0.56,
                  2.31,
                  1,
                  mul(i % 2 ? tint : creamTone, 0.43),
                  82,
                )
                k.box(0, y + 1.1, z + 1.56, width, 0.061, 0.084, brass, 87)
                k.part('plane', 0, y + 0.64, z + 1.57, width, 1.012, 1, jade, 9)
                k.cyl(2.76, y + 0.611, z + 0.81, 1.08, 1.13, slate, 81)
                for (let b = 0; b < 5; b++)
                  k.box(2.76, y + 0.287 + 0.144 * b, z + 1.33, 0.71, 0.054, 0.075, black)
              }
            }
            if (id === 0 || id === 2) {
              k.box(0, 7.45, 4.29, 6.12, 4.71, 3.79, id === 2 ? steel : jade, 16)
              k.card(0, 7.57, 6.232, 4.43, 2.18, 8 + ((bay + 2) % 8), tint)
            }
          })
        }
        if (id === 0 || id === 1) {
          person(k, {
            p: point(0, 0, wall * (w - 2.097)),
            a: a + (wall === 1 ? 0 : Math.PI),
            role: 'read',
            c: bay % 2 ? jade : wine,
          })
        }
      }
      j++
    }
  }
  const rooms = new Set(inside)
  const prev = nav.acoustics
  nav.acoustics = (p) => {
    if (p.y > -35 && p.y < 160) {
      for (const f of nav.near(p.x, p.z)) {
        if (!rooms.has(f) || Math.abs(p.y - f.h) > 3.7) continue
        const x = p.x - f.x,
          z = p.z - f.z
        if (Math.abs(f.cos * x + f.sin * z) < f.half + 0.31 && Math.abs(f.cos * z - f.sin * x) < f.w + 0.2)
          return { amount: 0.74, hall: 0.45 }
      }
    }
    return prev(p)
  }
}
const creamTone = [1.09, 0.72, 0.35]
