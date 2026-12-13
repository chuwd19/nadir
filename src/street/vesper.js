import * as T from 'three'
import { V, TAU, smoothstep } from '../flight.js'
import {
  black,
  steel,
  slate,
  bone,
  brass,
  blue,
  mint,
  amber,
  cream,
  rust,
  wine,
  jade,
  violet,
  mul,
  rot,
} from './kit.js'
import { person } from './people.js'
import { plant } from './places.js'
import { H, oak, lacquer, gold, jadeGlass, pink, dusk, randomHouse as r } from './house.js'

const X = -27,
  Z = -45
const azurite = [0.065, 0.31, 0.4],
  copper = [0.79, 0.327, 0.11]
const flat = rot(-H)
const glass = (k, x, y, z, w, d, m = null) => k.part('plane', x, y, z, w, d, 1, jadeGlass, 11, flat, m)
const halo = (k, x, y, z, w, c, mode = 1, m = null, h = 0.75) =>
  k.part('ring', x, y, z, w, w, h, c, mode, flat, m)

export function vesper(k, nav, ops, house) {
  const { floor, wall, solid, sign, gate, pane, rail, switchAt } = ops
  // The old market and the Exchange share the east aisle of the atrium.
  for (const [z, far, s, id] of [
    [-29, -22, 1, 5],
    [-61, -64, -1, 10],
  ]) {
    const centre = (far + z) / 2,
      depth = Math.abs(z - far)
    floor(-15, -11, Math.min(z, far), Math.max(z, far), 0)
    if (s < 0) floor(-15, -11, -61, -60.8, 0)
    for (const dx of [-1, 1]) {
      const x = -13 + dx * 2
      rail(x, z, x, far, 0, amber)
      pane(x, 2.21, centre, depth, 2.36, H)
      k.box(x, 3.51, centre, 0.27, 0.37, depth, steel)
      k.box(x, 0.022, centre, 0.21, 0.041, depth, gold, 1)
      for (let i = 0; i <= depth; i += 1.4) k.box(x, 1.83, z + s * i, 0.086, 3.67, 0.13, brass)
    }
    k.box(-13, 3.68, centre, 4, 0.19, depth, slate)
    gate(-13, 0, z, false, 3.38, 3.16, mint)
    for (const dx of [-1, 1]) k.box(-13 + dx * 2.49, 2.38, z, 1.6, 4.83, 0.31, black)
    k.box(-13, 4.22, z, 3.48, 2.13, 0.36, black)
    sign(-13, 3.21, far - s * 0.16, 3.55, 6, s > 0 ? 0 : Math.PI, cream)
    sign(-13, 3.84, z - s * 0.35, 3.56, id, s > 0 ? Math.PI : 0)
    k.lamp(-13, 2.51, centre, gold, 1.23, 5)
  }
  sign(-4.79, 2.96, -21.29, 3.43, 11, 0.61, cream)
  k.bar(V(-4.86, 0.04, -21.4), V(-4.86, 3.42, -21.4), 0.083, steel)
  solid(-4.86, 0, -21.4, 0.11, 0.11)
  // The floor is actually absent over the intake. A laminated disc and its
  // radial lattice carry the pedestrian route over the visible rotor.
  floor(-44, -10, -38, -29, 0)
  floor(-44, -34, -52, -38, 0)
  floor(-20, -10, -52, -38, 0)
  floor(-44, -10, -56.8, -52, 0)
  north(k, ops, 0)
  nav.rect(-34, -20, -52, -38, 0)
  glass(k, X, 0.004, Z, 14, 14)
  for (const rad of [2.1, 4.28, 6.64, 7.29]) {
    halo(k, X, -0.112, Z, rad * 2, steel, 0, null, 5.5)
    halo(k, X, -0.014, Z, rad * 2, rad < 6 ? mint : gold, 1, null, 0.71)
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32
    k.at(X, 0, Z, a, () => {
      const d = 7 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))
      k.box(0, -0.18, d * 0.5, 0.061, 0.32, d, brass)
      k.box(0, 0.007, 7.67, 0.102, 0.012, i % 4 ? 0.28 : 0.96, gold, 4)
    })
  }
  k.cyl(X, -9, Z, 27, 0.3, black)
  for (let i = 0; i < 8; i++) halo(k, X, -8.73, Z, i * 2.4 + 2, i % 2 ? blue : mint)
  k.sound(X, 0, Z, 'motor', 12)
  for (const x of [-42.95, -11.05]) solid(x, 0, Z, 2.16, 32)
  for (const z of [-60.67, -29.33]) solid(-29.5, 0, z, 28.95, 0.86)
  for (const x of [-39, -17]) {
    for (const z of [-54.68, -36.1]) {
      const s = Math.sign(x - X)
      k.at(x, 0, z, 0, () => {
        k.box(0, 0.215, 0, 3.84, 0.43, 0.94, lacquer, 13)
        k.box(0, 0.46, 0, 3.92, 0.14, 0.95, oak, 13)
        k.box(0, 0.34, 0, 3.95, 0.043, 0.97, gold, 1)
        for (const dx of [-1.63, 1.63]) plant(k, dx, 0.55, 0, 0.93)
      })
      solid(x, 0, z, 4, 1.05)
      k.lamp(x, 2.4, z, gold, 2.41, 7.6)
      person(k, {
        p: V(x + s * 0.56, -0.158, z),
        a: z < Z ? 0.1 : 3.2,
        role: 'sit',
        scale: 0.95,
        c: s < 0 ? dusk : rust,
      })
      k.sound(x, 1.39, z, 'voices', 7)
    }
  }
  for (const x of [-35.2, -18.8]) {
    k.box(x, 0.009, Z, 0.043, 0.018, 20, brass)
    k.box(x + 0.13, 0.009, Z, 0.026, 0.018, 20, gold, 1)
    for (const z of [-34.9, -55.1]) halo(k, x, 0.012, z, 0.58, mint)
  }
  for (const s of [-1, 1]) {
    const x = X + 11 * s
    person(k, { p: V(x, 0, -52), end: V(x, 0, -38), c: s > 0 ? wine : jade, col: gold })
    for (let i = 0; i < 5; i++) {
      const z = -51 + i * 3
      k.lamp(x, 3.04, z, i % 2 ? amber : blue, 1.19, 6.25)
      k.box(x, 0, z, 1.5, 0.026, 0.044, i % 2 ? mint : amber, 4)
    }
  }
  person(k, { p: V(-13.13, 0, -33.5), end: V(-13.13, 0, -56.8), c: azurite })
  person(k, { p: V(-39, 0, -32.5), end: V(-16.6, 0, -32.5), c: copper })
  sign(-15.61, 3.89, -38.25, 3.52, 7, 0.54)
  k.bar(V(-11.87, 5.12, -38), V(-15.61, 4.33, -38.25), 0.108, steel)
  for (const x of [-28.25, -25.75]) k.box(x, 0.004, -54.38, 0.044, 0.016, 4.65, mint, 1)
  // Ring the intake here, or turn over the entire machine from the high switchboard.
  switchAt(-21.24, 0, -37.01, 0.54, gold, 'Call into the well', 'supper', (t) => {
    house.call = t
    return house.key ? 'A lit window answers. Room 303.' : 'A chain of windows answers, thirty floors up.'
  })
  for (const [x, z] of [
    [-27, -52.64],
    [-27, -37.36],
    [-34.68, -45],
    [-19.32, -45],
  ])
    k.lamp(x, 0.8, z, blue, 1.61, 8)
  envelope(k, ops, house)
  express(k, nav, ops)
  consoleFloor(k, nav, ops, house)
  canopy(k, nav, ops, house)
  organ(k)
}

function north(k, { floor, solid }, y) {
  // The lift car supplies the missing 4 x 4 m of navigable surface.
  floor(-43, -29, -60.8, -56.8, y)
  floor(-25, -11, -60.8, -56.8, y)
  for (const s of [-1, 1]) solid(X + s * 2.03, y, -58.8, 0.11, 4)
  solid(X, y, -60.85, 4, 0.16)
}

function envelope(k, { sign, pane }, house) {
  // Braced copper ribs form a giant lantern. Behind them, each vertical bay
  // shares a single lit surface for the six apartments on a landing.
  const start = -8,
    end = 131,
    h = end - start,
    mid = (end + start) / 2
  for (const s of [-1, 1]) {
    const x = X + s * 16.93
    for (const z of [-58, -51.5, -45, -38.5, -32]) {
      k.box(x, mid, z, 0.86, h, 0.69, black)
      k.box(x - 0.43 * s, mid, z, 0.17, h, 0.23, brass)
      k.box(x + 0.46 * s, mid, z, 0.083, h, 0.31, blue, 12)
    }
    pane(x, mid, Z, 31.92, h, H)
    k.box(x - 0.22 * s, mid, Z, 1.21, h, 5.21, black)
    for (let i = 0; i < 32; i++) {
      const y = i * 4 + 2
      for (const a of [-1, 1]) {
        const dz = a * (i % 5 === 0 ? 9.13 : 10.3)
        const deep = 1.16 + 1.14 * (0.5 + 0.5 * Math.cos(i * 0.71 + a))
        const outer = x + s * (0.61 + deep * 0.5)
        const color = r() > 0.36 ? mul(gold, r(0.37, 0.94)) : mul(blue, 0.46)
        k.box(outer, y, Z + dz, deep, 3.93, 9.41, slate)
        for (const sense of [-1, 1]) {
          k.part(
            'plane',
            outer + sense * (deep * 0.5 + 0.015),
            y + 0.13,
            Z + dz,
            9.23,
            2.87,
            1,
            color,
            14,
            sense * H,
          )
          k.box(outer + sense * (deep * 0.5 + 0.21), y - 1.47, Z + dz, 0.76, 0.19, 9.56, steel)
        }
      }
      for (const a of [-1, 1]) {
        k.box(x - 1.01 * s, y, Z + a * 1.38, 0.68, 3.86, 1.91, steel)
        k.box(x - 1.36 * s, y, Z + a * 1.38, 0.053, 3.7, 0.24, blue, 12)
      }
      if (i % 3 === 0) {
        k.box(x, y - 0.5, Z, 2.64, 0.26, 32, slate)
        k.box(x - 1.37 * s, y - 0.51, Z, 0.12, 0.06, 32, gold, 1)
      }
    }
    const z = Z + 16 * s
    for (const dx of [-16.4, -11, -5.67, -2.29, 2.29, 5.67, 10.91, 16.42]) {
      const stop = s === 1 ? 114 : end
      k.box(X + dx, (stop + start) / 2, z, 0.49, stop - start, 0.57, black)
      k.box(X + dx, (stop + start) / 2, z + s * 0.33, 0.19, stop - start, 0.14, mint, 12)
    }
    for (const [lo, hi] of [
      [-16.8, 11.99],
      [16, 16.8],
    ])
      pane(X + (lo + hi) / 2, 53, z, hi - lo, 122, 0)
    pane(-13, 59.14, z, 4.05, 109.72)
    if (s === -1) pane(X, 122.5, z, 33.6, 17)
    for (let j = 0; j < 10; j++) {
      const y = 6 + j * 12
      if (s === 1 && y >= 114) continue
      k.box(X, y, z, 34, 0.31, 0.76, brass)
      k.box(X, y + 0.24, z, 34, 0.089, 0.88, gold, 1)
      for (const dx of [-13.63, -3.96, 3.96, 13.63]) {
        const ax = X + dx
        k.bar(V(ax - 2.29, y, z), V(ax + 2.29, y + 11.9, z), 0.22, steel, 0, null, 0.27)
      }
    }
  }
  // A sequence of bowed flying buttresses, offset concourses and crossing cables.
  for (let i = 0; i < 7; i++) {
    const y = 6 + 16 * i + (i === 2 ? 6 : 0)
    for (const s of [-1, 1]) {
      for (const a of [-1, 1]) {
        let p = V(X + s * 16.29, y, Z + a * 10.71)
        for (let i = 1; i <= 6; i++) {
          const t = i / 6,
            q = V(X + s * (16.29 - 6.91 * t * t), y + 9.7 * t, Z + a * (10.71 - 2.39 * t))
          k.bar(p, q, 0.51, steel, 0, null, 0.76)
          k.bar(p.clone().add(V(-s * 0.29, 0, 0)), q.clone().add(V(-s * 0.29, 0, 0)), 0.069, gold, 1)
          p = q
        }
      }
    }
    const s = y % 32 === 6 ? 1 : -1
    const a = V(X - 16, y + 3, Z + s * 9.85),
      b = V(X + 16, y + 3, Z + s * 7.34)
    k.bar(a, b, 0.51, black, 0, null, 1.83)
    for (const u of [-1, 1]) {
      const v = V(0, 0.74, u * 0.92)
      k.bar(a.clone().add(v), b.clone().add(v), 0.082, mint, 1)
      k.bar(a.clone().add(V(0, -0.19, u * 0.93)), b.clone().add(V(0, -0.19, u * 0.93)), 0.08, gold, 12)
    }
    for (let j = 0; j <= 18; j++) {
      const v = a.clone().lerp(b, j / 18)
      k.box(v.x, v.y + 0.39, v.z, 0.054, 0.71, 1.85, brass)
    }
    for (const dx of [-9, 9])
      k.wire(V(X + dx, y + 3, Z + s * 9), V(X + dx, y + 15, Z - s * 8), 2.14, 0.076, brass)
  }
  // Beacon blades on the street face slowly fan out when pressure is restored.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 13; i++) {
      const x = X + s * (6 + i * 0.69),
        y = 57 + 9 * Math.cos(i * 0.35)
      const m = new T.Matrix4()
      k.box(0, 0, 0, 0.38, 84 - i * 0.72, 1.12, black, 0, 0, m)
      k.box(0, 0, 0.59, 0.14, 83 - i * 0.72, 0.13, i % 3 ? blue : gold, 12, 0, m)
      k.pads.push((t) => {
        const h = house.power
          ? smoothstep(t - house.started, 0.095 * i, 3 + 0.095 * i)
          : 1 - smoothstep(t - house.started, 0.095 * i, 3 + 0.095 * i)
        m.makeRotationX(0.013 + 0.13 * h * (i / 12)).setPosition(x, y + h * 3.7, -27.77 + h * 5.93)
      })
    }
  }
  sign(-17.8, 8.1, -28.11, 11.4, 6, 0, cream)
  sign(-28, 20.21, -61.73, 19.44, 6, Math.PI, cream)
  for (const x of [-40.5, -13.5]) k.box(x, 132, Z, 3, 6, 31, slate)

  for (let i = 0; i < 8; i++) k.box(-43 + i * 4.49, 130.5, Z, 0.23, 0.56, 32, brass)
  k.part('plane', X, 130.7, Z, 34, 32, 1, jadeGlass, 9, flat)
}

function express(k, nav, { sign, pane, solid }) {
  const z = -58.8,
    m = new T.Matrix4()
  const car = {
    x: X,
    z,
    side: 1,
    levels: [0, 40, 116],
    names: { 0: 'Atrium', 40: 'Wind Organ', 116: 'Cloud Garden' },
    matrix: m,
    y: 0,
  }
  nav.lifts.push(car)
  k.sound(X, 1, z, 'motor', 6)
  const motor = k.sounds.at(-1)
  for (const s of [-1, 1]) {
    for (const a of [-1, 1]) {
      k.box(X + s * 2.05, 58, z + a * 1.97, 0.185, 127, 0.185, steel)
      k.box(X + s * 1.94, 58, z + a * 1.94, 0.044, 127, 0.045, mint, 12)
    }
    for (let i = 0; i < 31; i++) {
      k.box(X + s * 1.98, i * 4, z, 0.091, 0.156, 3.8, slate)
      k.box(X + s * 1.935, i * 4 + 0.07, z, 0.064, 0.025, 3.8, amber, 1)
    }
    pane(X + s * 1.89, 1.6, z, 3.89, 3.14, H, jadeGlass, m)
    k.box(X + s * 1.89, 1, z, 0.076, 0.052, 3.82, brass, 0, 0, m)
    k.box(X + s * 1.89, 1.063, z, 0.039, 0.033, 3.82, gold, 1, 0, m)
  }
  pane(X, 1.6, z - 1.91, 3.86, 3.14, 0, jadeGlass, m)
  k.box(X, 1, z - 1.91, 3.86, 0.066, 0.066, brass, 0, 0, m)
  k.box(X, -0.19, z, 4, 0.23, 4, black, 0, 0, m)
  k.box(X, -0.05, z, 3.99, 0.1, 4, steel, 0, 0, m)
  k.box(X, 3.24, z, 4, 0.17, 4, black, 0, 0, m)
  halo(k, X, 3.142, z, 3.25, gold, 1, m, 1.74)
  halo(k, X, 0.006, z, 2.69, mint, 1, m)
  for (const y of car.levels) {
    sign(X, y + 3.89, z + 2.21, 4.83, 7)
    sign(X, y + 2.14, z - 1.87, 2.66, y === 116 ? 9 : y === 40 ? 8 : 16)
    k.lamp(X, y + 2.93, z + 1, gold, 2.1, 6)
    k.box(X, y + 0.023, z + 2.19, 3.74, 0.04, 0.091, gold, 1)
    for (const s of [-1, 1]) {
      k.box(X + s * 2.24, y + 1.94, z + 2.11, 0.36, 3.89, 0.49, slate)
      k.box(X + s * 2.23, y + 1.82, z + 2.38, 0.092, 3.52, 0.061, mint, 1)
      solid(X + s * 2.24, y, z + 2.11, 0.36, 0.49)
    }
    // Interlocked barriers cover an empty shaft at the other two landings.
    const bar = new T.Matrix4()
    k.box(X, y + 1, z + 1.99, 3.94, 0.115, 0.081, amber, 1, 0, bar)
    k.box(X, y + 0.86, z + 1.99, 3.94, 0.18, 0.082, brass, 0, 0, bar)
    k.pads.push(() => bar.makeTranslation(0, -1.26 * (1 - smoothstep(Math.abs(y - car.y), 0, 2.45)), 0))
  }
  k.pads.push(() => {
    m.makeTranslation(0, car.y, 0)
    motor.pos.y = car.y + 1
  })
}

function consoleFloor(k, nav, ops, house) {
  const { floor, rail, solid, sign, switchAt } = ops
  north(k, ops, 40)
  floor(-43, -11, -56.8, -53, 40, dusk)
  // Two narrow processional bridges into a floating island of pipe racks.
  for (const x of [-34, -20]) {
    floor(x - 1.62, x + 1.62, -53, -38, 40, steel)
    for (const s of [-1, 1]) rail(x + s * 1.58, -53, x + s * 1.58, -38, 40, mint)
    for (let i = 0; i < 23; i++)
      k.box(x, 40.008, -52.66 + i * 0.65, 2.89, 0.015, 0.05, i % 4 ? brass : mint, i % 4 ? 0 : 1)
  }
  for (const [a, b] of [
    [-43, -35.62],
    [-32.38, -21.62],
    [-18.38, -11],
  ])
    rail(a, -53, b, -53, 40, mint)
  floor(-39, -15, -38, -30.31, 40, azurite)
  for (const [a, b] of [
    [-39, -35.62],
    [-32.38, -21.62],
    [-18.38, -15],
  ])
    rail(a, -38, b, -38, 40, blue)
  rail(-39, -30.31, -15, -30.31, 40, blue)
  for (const x of [-39, -15]) rail(x, -30.31, x, -38, 40, blue)
  for (const x of [-41.98, -12.02]) solid(x, 40, -56.88, 2.49, 7.69)
  solid(X, 40, -60.71, 32, 0.19)
  // Each organ pipe is an inhabited data register, suspended in a cable sling.
  for (let s of [-1, 1])
    for (let i = 0; i < 11; i++) {
      const x = X + s * (10.66 + 0.56 * Math.sin(i * 0.67)),
        z = -51.76 + i * 1.32,
        y = 37.3 + 2.4 * Math.cos(i * 1.15)
      const len = 10.32 + 6.44 * Math.sin(i * 0.57) ** 2
      k.box(x, y + len / 2, z, 1.51, len, 1.22, black)
      for (let j = 0; j < 9; j++) {
        const Y = y + 0.38 + (j * (len - 0.8)) / 9
        k.box(x, Y, z, 1.61, 0.107, 1.33, steel)
        k.box(x - s * 0.78, Y + 0.32, z, 0.115, 0.29, 0.97, j % 3 ? mint : violet, 12)
        for (let a = 0; a < 4; a++)
          k.box(x - s * 0.82, Y + 0.56, z - 0.39 + 0.26 * a, 0.055, 0.045, 0.095, r() > 0.46 ? blue : gold, 1)
      }
      k.box(x + s * 0.48, y + len + 5.53, z, 0.11, 11.41, 0.11, brass)
      k.cyl(x, y - 1.36, z, 0.22, 2.72, copper)
      k.box(x, y - 0.5, z, 1.21, 0.09, 0.87, mint, 1)
      if (i % 3 === 0) k.lamp(x - s * 2, 42, z, blue, 2.83, 7.8)
    }
  for (const s of [-1, 1]) {
    k.at(X, 40, -34, 0, () => {
      for (let j = 0; j < 7; j++) {
        const u = s * (2 + j * 0.72),
          height = 2.55 + Math.sin(j * 0.56) * 4.72
        k.cyl(u, height * 0.5, 2.66, 0.54, height, brass)
        k.cyl(u, height, 2.66, 0.63, 0.13, amber, 12)
        k.cyl(u, height * 0.5, 2.66, 0.566, 0.17, steel)
      }
    })
    solid(X + s * 4.18, 40, -31.38, 5.19, 0.71)
    k.lamp(X + s * 2.2, 42.59, -34.5, amber, 2.43, 6.2)
    k.sound(X + s * 6, 41.3, -35.3, 'motor', 10.1)
    person(k, { p: V(X + s * 9.14, 40, -33.59), a: 2.58 * s, role: 'read', c: jade })
    solid(X + s * 9.14, 40, -33.59, 0.51, 0.5)
  }
  sign(X, 42.68, -37.54, 3.76, 8, Math.PI)
  k.bar(V(X - 1.65, 40, -37.58), V(X - 1.65, 43.2, -37.58), 0.089, brass)
  k.bar(V(X + 1.65, 40, -37.58), V(X + 1.65, 43.2, -37.58), 0.089, brass)
  const valve = switchAt(
    X,
    40,
    -37.17,
    Math.PI,
    mint,
    'Wake the wind organ',
    'windOrgan',
    (t) => {
      house.power = !house.power
      house.started = t
      valve.text = house.power ? 'Let the organ rest' : 'Wake the wind organ'
      return house.power
        ? 'The street fins open. Warm air climbs to the last tree.'
        : 'The pipes fall quiet, one by one.'
    },
    () => k.uniforms.streetTime.value - house.started > 4.3,
  )
  // A second indicator faces the approach across the paired catwalks.
  sign(X, 42.86, -32.14, 3.1, 8, Math.PI)
  k.lamp(X, 41.66, -36.3, blue, 1.39, 5)
}

function canopy(k, nav, ops, house) {
  const { rail, floor, sign, solid, pane, switchAt } = ops,
    y = 116
  north(k, ops, y)
  floor(-43, -11, -56.8, -53, y)
  for (const x of [-42, -12]) solid(x, y, -56.82, 2.54, 7.9)
  solid(X, y, -60.74, 32, 0.26)
  for (const [l, h] of [
    [-43, -29],
    [-25, -11],
  ])
    rail(l, -53, h, -53, y)
  switchAt(
    -25.43,
    y,
    -54.07,
    0,
    gold,
    'Play the glass keys',
    'keys',
    (t) => {
      house.bridge = t
      return 'Sixteen notes. A crossing made of sound.'
    },
    () => house.bridge < 0,
    4.19,
  )
  sign(-23.85, 118.49, -53.18, 3.93, 13)
  sign(-27, 119.6, -36.95, 5.28, 9)
  k.lamp(-27, 119, -54.12, gold, 3.07, 7.16)
  // The floor and handrails rotate into place in order, not teleporting the
  // visitor. Both threshold edges remain safe until the last catch lands.
  nav.paths.push({ x1: -29, x2: -25, z1: -53, z2: -37, h: y, open: () => house.linked })
  const leaves = []
  for (let j = 0; j < 16; j++) {
    const m = new T.Matrix4(),
      s = j % 2 ? 1 : -1
    leaves.push({ m, s, j })
    glass(k, 0, 0, 0, 3.92, 0.986, m)
    for (const dx of [-1, 1]) {
      k.box(dx * 1.96, -0.096, 0, 0.115, 0.19, 0.992, brass, 0, 0, m)
      k.box(dx * 1.85, -0.029, 0, 0.061, 0.055, 0.983, mint, 1, 0, m)
      k.box(dx * 1.96, 0.49, 0, 0.047, 1.15, 0.056, brass, 0, 0, m)
      k.box(dx * 1.96, 1.074, 0, 0.076, 0.064, 0.992, gold, 1, 0, m)
    }
    k.box(0, -0.045, 0.481, 3.97, 0.083, 0.054, steel, 0, 0, m)
    k.box(0, -0.011, 0.461, 1.33, 0.017, 0.019, j % 4 ? blue : gold, 1, 0, m)
  }
  k.pads.push((t) => {
    if (house.linked) return
    const dt = t - house.bridge
    for (const { m, s, j } of leaves) {
      const f = house.bridge < 0 ? 0 : smoothstep(dt, 0.171 * j, 0.171 * j + 1.09)
      const a = s * (1 - f) * H
      m.makeRotationZ(a).setPosition(X + s * (1 - f) * 5.49, y - (1 - f) * (3.45 + 0.137 * j), -52.5 + j)
    }
    house.linked = house.bridge > 0 && dt > 3.66
  })
  // A garden projects nine metres beyond the tower facade, glazed on three sides.
  floor(-39, -15, -37, -26, y, oak, 13)
  floor(-39, -31, -26, -20, y, oak, 13)
  floor(-23, -15, -26, -20, y, oak, 13)
  nav.rect(-31, -23, -26, -20, y)
  glass(k, X, y, -23, 8, 6)
  for (let i = -4; i <= 4; i++) {
    k.box(X + i, y - 0.081, -23, 0.048, 0.154, 6, brass)
    k.box(X + i, y - 0.038, -23, 0.017, 0.039, 6, mint, 1)
  }
  for (const [l, h] of [
    [-39, -29],
    [-25, -15],
  ])
    rail(l, -37, h, -37, y)
  for (let s of [-1, 1]) {
    const x = X + s * 12
    pane(x, 121, -28.5, 17, 10, H)
    rail(x, -37, x, -20, y)
    for (let i = 0; i < 6; i++) k.box(x, 121, -36.95 + i * 3.38, 0.13, 10, 0.23, brass)
    k.box(x, 126, -28.5, 0.5, 0.4, 17.1, steel)
    k.box(x, 115.12, -28.51, 0.5, 1.13, 17.09, steel)
    k.box(x + s * 0.25, 115.12, -28.51, 0.066, 0.068, 17.11, amber, 12)
  }
  pane(X, 121, -20, 24, 10)
  k.part('plane', X, 126, -28.5, 24, 17, 1, jadeGlass, 9, flat)
  for (let j = 0; j <= 10; j++) k.box(-39 + 2.4 * j, 126, -28.5, 0.16, 0.38, 17.12, brass)
  rail(-39, -20, -15, -20, y)
  k.box(X, 126, -20, 24, 0.61, 0.59, steel)
  const slats = []
  for (let i = 0; i < 12; i++) {
    const x = -38 + i * 2,
      m = new T.Matrix4()
    slats.push(m)
    k.box(x, 121, -19.68, 1.99, 10, 0.34, slate, 0, 0, m)
    k.box(x, 121, -19.87, 1.57, 9.22, 0.12, black, 0, 0, m)
    for (let s of [-1, 1]) {
      k.box(x + s * 0.84, 121, -19.91, 0.082, 9.77, 0.09, brass, 0, 0, m)
      k.box(x + s * 0.52, 121, -19.945, 0.062, 7.99, 0.067, gold, 12, 0, m)
    }
    k.box(x, 121, -19.964, 0.33, 3.5 + 3.1 * Math.cos(i * 0.56), 0.043, amber, 1, 0, m)
    for (let j = 0; j < 8; j++) k.box(x, 117 + j * 0.99, -20.028, 1.71, 0.114, 0.19, steel, 0, 0, m)
    k.box(x, 121, -19.47, 1.77, 0.19, 0.09, mint, 12, 0, m)
  }
  const lens = switchAt(
    X,
    116,
    -24.77,
    Math.PI,
    amber,
    'Raise the sun shutters',
    'shutters',
    (t) => {
      house.blinds = !house.blinds
      house.opened = t
      lens.text = house.blinds ? 'Lower the sun shutters' : 'Raise the sun shutters'
      return house.blinds
        ? 'Somewhere below, the cook has saved you a seat.'
        : 'The last tree starts to dream again.'
    },
    () => house.opened === undefined || k.uniforms.streetTime.value - house.opened > 5.32,
  )
  for (let s of [-1, 1]) {
    if (s < 0) sign(X + s * 3.81, 118.73, -21.02, 3.58, 12, Math.PI)
    if (s < 0) k.box(X + s * 5.57, 117.67, -21.03, 0.089, 3.41, 0.091, brass)
    k.lamp(X + s * 2.5, 117.93, -23.86, gold, 1.71, 6)
    k.sound(X + s * 4, 118, -20.1, 'rain', 7.3)
  }
  const growth = []
  // A suspended root system descends to meet a small living orchard.
  for (const s of [-1, 1]) {
    const x = X + s * 7.1,
      z = -29.84
    solid(x, y, z, 4.4, 5.05)
    k.cyl(x, y + 0.43, z, 4.66, 0.86, slate)
    halo(k, x, y + 0.82, z, 4.76, mint, 1, null, 2.1)
    halo(k, x, y + 0.22, z, 5.08, brass, 0, null, 3.41)
    k.cyl(x, y + 0.87, z, 4.31, 0.064, [0.12, 0.48, 0.42], 7)
    k.lamp(x, 118.85, z, mint, 3.8, 8)
    k.lamp(x - s * 1.42, 120.4, z, gold, 3, 8)
    for (let j = 0; j < 11; j++) {
      const a = (TAU * j) / 11
      plant(k, x + 1.77 * Math.cos(a), 116.93, z + 1.77 * Math.sin(a), r(0.82, 1.86))
      const top = V(x + 3.16 * Math.cos(a), 125.77, z + 2.71 * Math.sin(a))
      k.wire(top, V(x + 1.95 * Math.cos(a), r(120.43, 123.18), z + 2.03 * Math.sin(a)), 1.05, 0.04, jade)
    }
    for (let j = 0; j < 24; j++) {
      const angle = j * 2.4,
        h = r(3.4, 7.49),
        w = r(1.03, 3.16)
      let a = V(x, y + 0.89, z)
      for (let l = 1; l <= 5; l++) {
        const f = l / 5,
          b = V(
            x + f * f * w * Math.sin(angle) + 0.31 * Math.sin(f * 5),
            y + 0.89 + f * h,
            z + f * f * w * Math.cos(angle),
          )
        k.bar(a, b, 0.234 * (1 - f) + 0.046, oak)
        a = b
      }
      for (let l = 0; l < 11; l++) {
        const dir = l * 2.39
        k.part(
          'leaf',
          a.x + 0.61 * Math.cos(dir),
          a.y + r(-0.17, 0.48),
          a.z + 0.62 * Math.sin(dir),
          0.37,
          1.13,
          0.21,
          l % 3 ? jade : brass,
          8,
          rot(1.17, dir),
        )
      }
      const bloom = new T.Matrix4()
      growth.push({ bloom, phase: angle, x: a.x, y: a.y, z: a.z })
      k.part('leaf', 0, 0, 0, 0.29, 0.48, 0.29, j % 3 ? gold : pink, 7, 0, bloom)
    }
    for (let j = 0; j < 5; j++) {
      const z = -34.9 + 2.97 * j
      k.cyl(X + s * 10.87, 120.77, z, 0.067, 10.23, brass)
      for (let l = 0; l < 4; l++) {
        const h = 116.74 + l * 1.82
        k.cyl(X + s * 10.87, h, z, 1.52, 0.23, black)
        halo(k, X + s * 10.87, h - 0.12, z, 1.49, mint)
        plant(k, X + s * 10.87, h + 0.1, z, 1.14)
      }
    }
    person(k, {
      p: V(X + s * 8, 116, -21.9),
      a: s * 0.28,
      c: s < 0 ? wine : bone,
      role: s < 0 ? 'wait' : 'read',
    })
    k.sound(X + s * 6, 117, -30, 'voices', 8)
    k.lamp(X + s * 8, 118.3, -22.62, amber, 2.09, 6)
    k.steam.push(V(x, 116.9, -29))
  }
  const sunlight = k.lamp(X, 119.1, -20.19, cream, 0, 13)
  k.pads.push((t) => {
    let dt = t - (house.opened ?? -1e3)
    for (const [i, m] of slats.entries()) {
      const delay = Math.abs(i - 5.5) * 0.27
      const progress = smoothstep(dt, delay, delay + 3.74)
      m.makeTranslation(0, (house.blinds ? progress : 1 - progress) * 10.29, 0)
    }
    const sun = smoothstep(dt, 0, 4)
    sunlight.power = 9.31 * (house.blinds ? sun : 1 - sun)
    for (const { bloom, phase, x, y, z } of growth) {
      const f = house.power ? 0.77 : 0.31
      const drift = house.blinds ? sun : 1 - sun
      bloom
        .makeRotationY(t * 0.71 + phase)
        .setPosition(
          x + Math.cos(t * 0.6 + phase) * drift * 1.7,
          y - 0.29 + f * Math.sin(phase + t) + drift * 1.31,
          z + drift * 1.5 * Math.sin(t * 0.56 + phase),
        )
    }
  })
}

// The organ is a stack of contra-rotating twisted sails, driven by one shaft.
// Copies of one parametric surface share the vertex animation and copper inlay.
function organ(k, house) {
  const sails = new T.PlaneGeometry(1, 1, 8, 32)
  const data = []
  for (const [base, height, radius, n, dir] of [
    [-8.96, 7, 6.6, 16, 1],
    [5, 12, 6.41, 14, -1],
    [17.4, 17.2, 5.26, 10, 1],
    [44.74, 17, 6.8, 12, -1],
    [63, 20, 6.3, 13, 1],
    [85, 18, 6.12, 12, -1],
  ]) {
    for (let i = 0; i < n; i++) data.push(base, height, radius, dir * (0.1 + (i * TAU) / n))
    for (const f of [0, 1]) {
      const y = base + height * f
      halo(k, X, y, Z, radius * 0.89, brass, 0, null, 3.7)
      halo(k, X, y + 0.15, Z, radius * 0.97, blue, 12, null, 1.16)
      for (let j = 0; j < 10; j++) {
        const a = (j * TAU) / 10
        k.cyl(X + Math.sin(a) * 2.12, y, Z + Math.cos(a) * 2.12, 0.078, 1.82, gold, 12)
      }
    }
    k.cyl(X, base + height * 0.5, Z, 1.38, height, black)
    for (let j = 0; j < 8; j++) {
      const a = (j * TAU) / 8
      k.cyl(X + Math.sin(a) * 0.82, base + height * 0.5, Z + Math.cos(a) * 0.82, 0.116, height, mint, 12)
    }
  }
  const geo = new T.InstancedBufferGeometry()
  geo.index = sails.index
  geo.attributes = { ...sails.attributes }
  geo.instanceCount = data.length / 4
  geo.setAttribute('blade', new T.InstancedBufferAttribute(new Float32Array(data), 4))
  const spin = { value: 0 }
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { ...k.uniforms, spin },
    vertexShader: `
   attribute vec4 blade;
   uniform vec4 organ;
   uniform float spin,streetTime;
   varying vec2 v;
   varying vec3 w;
   varying float h,dir;
   void main(){
     v=uv;dir=sign(blade.w);
     float f=sin(v.y*3.14159);
     float rad=1.48+f*blade.z*(.62+.21*organ.x+.07*sin(streetTime*1.42+blade.x));
     float u=v.x-.5;
     float a=abs(blade.w)+dir*(spin+v.y*2.91+u*(.37+.09*organ.x));
     rad+=u*(.52+1.4*f);
     h=blade.x+blade.y*v.y;
     vec3 p=vec3(-27.+rad*sin(a),h,-45.+rad*cos(a));
     w=(modelMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
   }`,
    fragmentShader: `
   uniform vec4 organ;
   uniform float streetTime;
   varying vec3 w;
   varying vec2 v;
   varying float h,dir;
   void main(){
     vec3 N=normalize(cross(dFdx(w),dFdy(w)));
     vec3 E=normalize(cameraPosition-w);
     float edge=1.-abs(dot(N,E));
     vec3 signal=mix(vec3(.08,1.49,1.78),vec3(2.17,.52,.09),organ.x);
     float line=step(.949,v.x)+.34*step(v.x,.025);
     float etch=step(.95,fract(v.y*53.))*step(.28,v.x);
     float pulse=pow(.5+.5*sin(h*1.66-streetTime*(1.4+organ.x*3.)),7.);
     vec3 base=mix(vec3(.018,.063,.094),vec3(.54,.197,.061),step(0.,dir)*.76+.22*edge);
     float spec=pow(max(0.,dot(reflect(-E,N),normalize(vec3(.27,.65,.41)))),14.);
     vec3 c=base*(.71+.27*cos(v.x*25.))+signal*(line*(.73+.8*pulse)+etch*.21+edge*edge*.34)+vec3(1.,.72,.5)*spec;
     gl_FragColor=vec4(c,1.);
   }`,
  })
  const turbine = new T.Mesh(geo, mat)
  geo.boundingSphere = new T.Sphere(V(X, 47, Z), 60)
  k.root.add(turbine)
  const orbs = []
  for (const [y, size] of [
    [3.2, 2.6],
    [39.1, 5.27],
    [106.1, 4.9],
  ]) {
    const m = new T.Matrix4()
    orbs.push({ m, y })
    k.ball(0, 0, 0, size * 0.64, size * 0.64, size * 0.64, gold, 7, 0, m)
    for (let j = 0; j < 6; j++) {
      const w = size * (0.84 + 0.14 * j)
      k.part('ring', 0, 0, 0, w, w, 1.87, j % 2 ? gold : brass, j % 2 ? 12 : 0, rot(j * 0.54, j * 0.29), m)
    }
    for (let j = 0; j < 18; j++) {
      const a = (j * TAU) / 18
      k.part(
        'leaf',
        Math.cos(a) * size * 0.61,
        0,
        Math.sin(a) * size * 0.61,
        0.16,
        0.44,
        0.16,
        mint,
        12,
        0,
        m,
      )
    }
  }
  const lights = []
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6
    lights.push(k.lamp(X + 3.61 * Math.sin(a), 2.68, Z + 3.61 * Math.cos(a), mint, 2.1, 8))
  }
  let prev = 0
  k.pads.push((t) => {
    const strength = k.uniforms.organ.value.x
    spin.value += Math.max(0, Math.min(0.16, t - prev)) * (0.127 + 0.77 * strength)
    prev = t
    for (const { m, y } of orbs) {
      m.makeRotationFromQuaternion(rot(0.39 * Math.sin(t * 0.53), spin.value * 2.67, t * 0.36))
      m.setPosition(X, y + 0.33 * Math.sin(t * 1.71), Z)
    }
    for (const [j, l] of lights.entries()) {
      l.power = 1.48 + 0.92 * Math.cos(t * 2 + j)
      l.color.set(...mint).lerp(V(...gold), strength)
    }
  })
}
