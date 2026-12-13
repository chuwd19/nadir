import * as T from 'three'
import { V, TAU, random, smoothstep } from '../flight.js'
import {
  black,
  steel,
  slate,
  bone,
  brass,
  rust,
  wine,
  jade,
  flame,
  blue,
  mint,
  amber,
  cream,
  coral,
  violet,
  mul,
  rot,
  transform,
} from './kit.js'
import { rose, ice } from './network.js'
import { lantern, plant, stall, housing, board, kiosk } from './places.js'
import { person } from './people.js'
import { cat, courier } from './life.js'
import { terminal } from './tides.js'

const H = Math.PI / 2,
  r = random(20537)
export function districts(k, nav) {
  const mem = k.memory
  swifts(k, nav)
  const before = k.people.length
  for (const path of nav.spans) {
    if (path.length < 28 || ['Pipe Organ', 'Whalebone Way', 'Switchback'].includes(path.name)) continue
    person(k, {
      p: path.pts[0],
      end: path.pts.at(-1),
      route: path,
      col: path.pts[0].y > 0 ? ice : amber,
      parasol: path.pts[0].y >= 0,
    })
  }

  function solid(x, y, z, w, d) {
    nav.block(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y)
  }
  function garden(x, y, z, size = 1) {
    plant(k, x, y, z, size)
    solid(x, y, z, 0.48 * size, 0.48 * size)
  }
  function passer(x, y, z, ex, ez, col, umbrella = false) {
    person(k, { p: V(x, y, z), end: V(ex, y, ez), col, parasol: umbrella })
  }
  function wait(x, y, z, a, col, umbrella = false) {
    person(k, { p: V(x, y, z), a, col, parasol: umbrella, role: umbrella ? 'wait' : 'read' })
    solid(x, y, z, 0.38, 0.38)
  }
  function bench(x, y, z, c, angle = 0) {
    k.at(x, y, z, angle, () => {
      k.box(0, 0.23, 0, 3.18, 0.43, 0.66, black)
      for (let i = -2; i <= 2; i++) k.box(0, 0.49, i * 0.139, 3.24, 0.13, 0.121, brass)
      k.box(0, 0.3, 0.34, 2.85, 0.043, 0.038, c, 1)
      k.box(0, 0.81, -0.324, 3.17, 0.34, 0.132, steel)
      k.box(0, 0.97, -0.324, 3.21, 0.077, 0.163, brass)
    })
    solid(x, y, z, angle === 0 ? 3.28 : 0.88, angle === 0 ? 0.88 : 3.28)
  }
  function spine(x, z, y1, y2, w, d, c, arcade = false) {
    if (arcade) {
      k.box(x, (y1 - 0.5) / 2, z, w, -0.5 - y1, d, black)
      k.box(x, (y2 + 4) / 2, z, w, y2 - 4, d, black)
    } else k.box(x, (y1 + y2) / 2, z, w, y2 - y1, d, black)
    for (let h = y1 + 0.75; h < y2; h += 3.44) {
      if (arcade && h < 4 && h + 3 > 0) continue
      k.box(x, h, z, w + 0.56, 0.29, d + 0.56, slate)
      k.box(x, h + 0.18, z, w + 0.47, 0.081, d + 0.47, mul(c, 0.54), 1)
      for (const s of [-1, 1]) {
        for (let j = 0; j < Math.floor(w / 1.23); j++) {
          const u = x - w * 0.5 + j * 1.23 + 0.65
          k.box(
            u,
            h + 1.75,
            z + s * (0.5 * d + 0.05),
            0.98,
            1.42,
            0.14,
            mul(r() > 0.42 ? cream : c, r() > 0.52 ? r(0.22, 0.57) : 0.02),
            1,
          )
          k.box(u, h + 1.75, z + s * (0.5 * d + 0.14), 0.053, 1.5, 0.05, black)
        }
        k.box(x + s * (w * 0.5 + 0.06), h + 1.65, z, 0.2, 0.87, d * 0.75, mul(c, r(0.06, 0.27)), 1)
      }
    }
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        k.box(x + s * w * 0.5, (y1 + y2) / 2, z + t * d * 0.5, 0.49, y2 - y1, 0.49, steel)
        k.cyl(x + s * w * 0.5, y2 + 0.87, z + t * d * 0.5, 0.082, 2.2, brass)
        k.ball(x + s * w * 0.5, y2 + 2, z + t * d * 0.5, 0.27, 0.26, 0.27, coral, 3)
      }
  }
  function arch(x, y, z, w, h, c, a = 0) {
    k.at(x, y, z, a, () => {
      for (const s of [-1, 1]) {
        k.box((s * w) / 2, h / 2, 0, 0.42, h, 0.52, steel)
        k.box(s * (w / 2 - 0.214), h * 0.5, 0, 0.052, h - 0.31, 0.23, mul(c, 0.63), 1)
        const point = k.point((s * w) / 2, 0, 0)
        solid(point.x, y, point.z, 0.49, 0.49)
        k.bar(V(w * 0.5 * s, h - 0.19 * w, 0), V(0.318 * w * s, h, 0), 0.42, steel, 0, null, 0.37)
        k.bar(
          V((w * 0.5 - 0.31) * s, h - 0.19 * w, 0),
          V((0.318 * w - 0.31) * s, h, 0),
          0.072,
          c,
          1,
          null,
          0.156,
        )
        k.box((s * w) / 2, 0.41, 0, 0.68, 0.82, 0.79, black)
        k.box((s * w) / 2, 0.86, 0, 0.71, 0.091, 0.82, c, 1)
        k.lamp(s * (w * 0.5 - 0.41), 1.89, 0, c, 0.96, 6)
      }
      k.box(0, h, 0, w + 0.74, 0.37, 0.61, black)
      k.box(0, h - 0.22, 0, w * 0.65, 0.091, 0.35, c, 1)
    })
  }
  function seal(x, y, z, radius, c) {
    for (let j = 0; j < 3; j++) {
      const rad = radius - 0.21 * j
      for (let i = 0; i < 56; i++) {
        const a = (TAU * i) / 56
        k.box(
          x + rad * Math.sin(a),
          y + 0.009,
          z + rad * Math.cos(a),
          rad * (j === 1 ? 0.058 : 0.115),
          0.012,
          j === 1 ? 0.098 : 0.048,
          j === 1 ? c : brass,
          j === 1 ? 1 : 0,
          a,
        )
      }
    }
  }
  function rope(x1, z1, x2, z2, h, c) {
    k.wire(V(x1, h, z1), V(x2, h, z2), 1.33, 0.043)
    const n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 2.14)
    for (let i = 1; i < n; i++) {
      const t = i / n
      lantern(
        k,
        x1 + (x2 - x1) * t,
        h - 0.35 - 5.32 * t * (1 - t),
        z1 + (z2 - z1) * t,
        i % 4 ? c : cream,
        0.83,
      )
    }
  }
  function vane(x, y, z, radius, c, key) {
    const spin = new T.Matrix4()
    for (let i = 0; i < 24; i++) {
      const a = (TAU * i) / 24
      k.box(
        radius * 0.63 * Math.sin(a),
        radius * 0.63 * Math.cos(a),
        0,
        radius * 0.117,
        radius * 0.56,
        0.17,
        i % 2 ? steel : brass,
        0,
        rot(0.37, 0.03, -a + 0.34),
        spin,
      )
      k.box(
        radius * 0.86 * Math.sin(a),
        radius * 0.86 * Math.cos(a),
        0.21,
        radius * 0.173,
        0.089,
        0.11,
        c,
        1,
        rot(0, 0, -a),
        spin,
      )
    }
    for (const rad of [0.44, 1, 1.15]) {
      const d = radius * 2 * rad
      k.part('ring', x, y, z, d, d, d, rad === 1 ? c : brass, rad === 1 ? 1 : 0)
    }
    k.ball(x, y, z, radius * 0.86, radius * 0.86, radius * 0.31, black)
    k.ball(x, y, z + 0.6, radius * 0.49, radius * 0.49, radius * 0.21, mul(c, 0.75), 7)
    k.pads.push((t) => {
      const elapsed = t - mem[key]
      const push = smoothstep(elapsed, 0, 12) * 12 * TAU * (x === 85 ? -1 : 1)
      spin.makeRotationZ(t * 0.34 * (x < 0 ? -1 : 1) + push).setPosition(x, y, z)
    })
  }

  // Tide Exchange. The elevated station is carried by fin-like flying buttresses.
  for (const z of [-90, -84, -73, -67]) {
    for (const x of [14.6, 24.9]) {
      k.cyl(x, 5.73, z, 0.76, 11.5, steel)
      solid(x, 0, z, 0.85, 0.85)
      k.cyl(x, 4.4, z, 0.782, 2.1, blue, 1)
      for (const s of [-1, 1]) k.bar(V(x, 7, z), V(x + s * 2.45, 11.48, z), 0.39, brass)
    }
    arch(-0.8, 0, z, 22, 10.6, mint)
    for (const side of [-1, 1]) {
      const x = side * 11 - 0.8
      k.bar(V(x, 9.76, z), V(x + side * 3, 15.03, z), 0.32, steel)
      k.box(x + side * 2.64, 14.3, z, 0.36, 1.4, 0.36, coral, 3)
    }
  }
  for (const x of [-13.5, 11.86]) {
    k.box(x, 10.79, -78.46, 5, 0.19, 28, slate)
    k.box(x, 10.63, -78.46, 0.19, 0.16, 28, mint, 1)
  }
  seal(0, 0, -79, 5.7, ice)
  for (const x of [-7, 6]) {
    bench(x, 0, -72, blue)
    for (const s of [-1, 1]) garden(x + s * 2.44, 0, -72, 1.42)
  }
  board(k, -7.9, 5.67, -89, 5.02, 1.16, 53, 0, bone)
  board(k, 13.99, 4.86, -84.7, 5.02, 1.16, 56, -H, bone)
  board(k, 2, 8.67, -67, 7.88, 1.81, 45, 0, bone)
  for (const x of [-9, 8]) k.lamp(x, 3, -79, ice, 1.45, 10)
  for (const z of [-89, -69]) kiosk(k, nav, -15.53, 0, z, H)
  for (const x of [15.42, 24.51]) for (const z of [-80, -75, -71]) garden(x, 12, z, 1.43)
  for (const z of [-80, -70]) arch(20, 12, z, 8, 4.79, mint)
  passer(-4, 0, -66, -4, -90, amber, true)
  passer(-14, 0, -77, 23, -77, ice)
  passer(16, 0, -81, -15, -81, coral, true)
  passer(19, 12, -92, 19, -65, rose)
  for (const x of [-14, -1, 1.3, 7.9])
    wait(x, 0, -92.7, Math.PI + r(-0.46, 0.5), x < 0 ? amber : blue, x === -1)
  courier(k, 8.83, 0, -83, 5.4, amber)
  k.sound(-6, 1, -89, 'voices', 11)

  // The Pearl Arcade folds around back-to-back counters. Clear sightlines
  // between the lanterns lead to the public lift and both ends of the loop.
  housing(k, -116, 0, -78, H, 7, 10)
  housing(k, -74.6, 4.96, -78, -H, 5, 10)
  spine(-100, -51, -30, 25, 12, 6, flame)
  spine(-90, -106, -12, 29, 7, 6, rose)
  for (let i = 0; i < 5; i++) {
    const z = -94 + i * 8
    stall(k, -111.05, 0, z, H, [0, 2, 3, 1, 0][i], nav)
    if (i !== 2) stall(k, -80.41, 0, z, -H, i % 3, nav)
  }
  for (const [x, z, a, type] of [
    [-99, -90, -H, 3],
    [-93, -90, H, 0],
    [-101, -68, -H, 2],
    [-95, -68, H, 1],
    [-91, -61, H, 2],
  ]) {
    stall(k, x, 0, z, a, type, nav)
    board(k, x + Math.sign(a) * 1.15, 5.77, z - 2.8, 1.34, 4.11, 8 + type, 0.21, bone)
  }
  for (const z of [-98, -83, -75, -58]) {
    rope(-115, z, -77, z, 6.12, z === -83 ? rose : flame)
    k.box(-96, 7, z, 40, 0.31, 0.31, rust)
    k.wire(V(-115, 10, z - 4), V(-74, 9, z + 3), 2, 0.081)
  }
  for (const x of [-106, -87]) {
    arch(x, 0, -79, 9, 6.93, amber, H)
    for (let z = -98; z < -55; z += 7) {
      k.box(x, 7.32, z, 6.1, 0.19, 4.34, wine, 0, rot(0, 0, 0.07))
      for (let j = -2; j <= 2; j++) k.box(x + j, 7.11, z, 0.047, 0.044, 4.4, amber, 1)
    }
  }
  for (const [x, z, c] of [
    [-106, -70, cream],
    [-88, -90, amber],
    [-92, -79, flame],
    [-84, -58, rose],
  ])
    k.lamp(x, 2.81, z, c, 1.81, 8)
  passer(-107, 0, -95, -107, -59, rose, true)
  passer(-86, 0, -96, -86, -58, cream, true)
  passer(-110, 0, -77.8, -81, -77.8, mint)
  courier(k, -104, 0, -77, 12, blue)
  terminal(k, nav, -96, 0, -76, rose, 'Send a paper wish', 'wish', (t) => {
    mem.bell = mem.rain = t
    return 'A light leaves the arcade. Its twin rises over Rain Court.'
  })
  // Over the arcade, radio masts double as perches.
  for (let i = 0; i < 9; i++) {
    const x = -111 + i * 3.78,
      z = -70 + 5 * Math.cos(0.94 * i),
      h = 4 + 2.62 * Math.sin(0.6 * i)
    k.cyl(x, 32 + h / 2, z, 0.093, h, brass)
    solid(x, 32, z, 0.24, 0.24)
    k.box(x, 32 + h, z, 2.54, 0.07, 0.091, steel)
    lantern(k, x + 0.91, 31.63 + h, z, i % 2 ? rose : cream)
    for (let j = 0; j < 4; j++) k.box(x - 0.92 + j * 0.32, 32.19 + h, z, 0.039, 0.51, 0.034, blue, 1)
    k.wire(V(x, h + 32, z), V(-115, 40, -60 + i), 1.53, 0.025)
  }
  for (let i = 0; i < 5; i++) garden(-80, 32, -85 + i * 4.7, 1.7)
  for (const z of [-89, -78]) stall(k, -111, 32, z, H, 3, nav)
  passer(-94, 32, -97, -94, -78, rose)
  k.box(-89, 32.47, -81, 1.38, 0.94, 1.16, brass)
  solid(-89, 32, -81, 1.38, 1.16)
  cat(k, -89, 32.94, -81, -1, mint)
  // Iris Works and the turbine over the freight entrance.
  spine(116, -74, -51, 30, 6, 34, flame, true)
  for (const [x, z] of [
    [87, -91],
    [110, -63],
    [109, -91],
  ]) {
    k.cyl(x, 3.71, z, 5.81, 7.42, steel)
    solid(x, 0, z, 5.79, 5.79)
    k.part('dome', x, 7.41, z, 5.78, 4.92, 5.78, brass)
    for (let j = 0; j < 8; j++)
      k.cyl(x, 0.81 + 0.82 * j, z, 5.92, 0.086, j % 3 ? black : flame, j % 3 ? 0 : 3)
    k.steam.push(V(x - 2.91, 0.37, z))
    k.sound(x, 1, z, 'motor', 12)
  }
  vane(96, 12.24, -98, 8.32, flame, 'iris')
  for (const x of [87, 104]) {
    k.box(x, 8.5, -98, 0.64, 17, 0.76, slate)
    solid(x, 0, -98, 0.64, 0.76)
  }
  for (const z of [-86, -67]) arch(96, 0, z, 14, 8, flame)
  terminal(k, nav, 96, 0, -91, flame, 'Spin up the iris', 'engine', (t) => {
    mem.iris = t
    mem.pool = t
    return 'The old impeller exhales. Far below, the moon pool stirs.'
  })
  seal(96, 0, -91, 2.77, flame)
  passer(100, 0, -93, 100, -58, amber)
  courier(k, 93, 0, -76, 9, coral)
  k.lamp(97, 3, -89, flame, 2.6, 13)
  k.sound(93, 2, -90, 'motor', 15)
  for (const z of [-88, -73, -59]) arch(103, 32, z, 11, 6, mint)
  // Steam ducts and turbine rooms below the hall.
  for (const [x, z1, z2] of [
    [-46, -64, -44],
    [-104, -97, -61],
    [12, -90, -69],
  ]) {
    for (let j = 0; j < 8; j++) {
      const a = x + j * 0.48 - 2
      k.bar(V(a, -8.73, z1), V(a, -8.73, z2), j % 3 ? 0.31 : 0.21, j % 3 ? steel : flame, j % 3 ? 0 : 1)
    }
  }
  for (let x = -74; x < -17; x += 3.5) {
    arch(x, -14, -79, 4.12, 3.6, x === -53 || x === -32 ? amber : blue, H)
    for (const s of [-1, 1]) {
      k.box(x, -12.22, -79 + s * 2.21, 3.62, 3.75, 0.34, slate)
      for (let i = 0; i < 5; i++)
        k.bar(
          V(x - 1.8, -13.58 + 0.45 * i, -79 + s * 1.93),
          V(x + 1.8, -13.58 + 0.45 * i, -79 + s * 1.93),
          0.31,
          i === 2 ? rust : steel,
        )
    }
    k.box(x, -10.29, -79, 3.6, 0.21, 4.7, black)
    k.steam.push(V(x, -13.92, -80.44))
    k.sound(x, -12.3, -80, 'rain', 6.7)
  }
  for (const [x, z] of [
    [-85, -98],
    [-103, -98],
    [0, -90],
    [-46, -64],
  ]) {
    vane(x, -9, z, 4.8, ice, 'iris')
    k.sound(x, -13, z, 'motor', 10)
    k.lamp(x, -11, z + 2, blue, 2.5, 9)
  }
  for (let i = 0; i < 7; i++) {
    const x = -111 + i * 4
    k.bar(V(x, -14, -59), V(x, -1.12, -59), 1.81, steel)
    solid(x, -14, -59, 1.85, 1.85)
    for (let j = 0; j < 6; j++) k.cyl(x, -13.56 + j * 0.8, -59, 1.94, 0.086, i % 2 ? amber : blue, 1)
  }
  for (const z of [-85, -72]) {
    arch(4, -14, z, 26, 8, blue)
    arch(-96, -14, z, 27, 8, flame)
  }
  for (const [x, z] of [
    [-97, -81],
    [14, -78],
    [-48, -56],
  ])
    courier(k, x, -14, z, 7, amber)
  for (let j = 0; j < 8; j++) {
    const z = -63 + j * 2.4
    k.steam.push(V(-53, -13.94, z))
    k.box(-53, -13.8, z, 1.23, 0.36, 0.78, steel)
    solid(-53, -14, z, 1.23, 0.78)
  }
  terminal(k, nav, -45, -14, -57, blue, 'Open the pressure valves', 'engine', (t) => {
    mem.iris = t
    mem.pool = t
    return 'A sequence of knocks travels through the pipes to Iris Works.'
  })
  // A rippling lunar disk in the machine chapel.
  seal(-73, -32, -170, 8.5, violet)
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24
    const x = -73 + 12 * Math.cos(a),
      z = -170 + 10 * Math.sin(a)
    k.cyl(x, -28.5, z, 0.39, 7, brass)
    solid(x, -32, z, 0.46, 0.46)
    k.cyl(x, -25, z, 0.415, 2.5, i % 3 ? blue : cream, 1)
    k.wire(V(x, -24, z), V(-73, -19, -170), 2, 0.045)
  }
  const moon = transform(0, 0, 0)
  k.ball(0, 0, 0, 6.46, 6.46, 6.46, [0.51, 0.87, 1.04], 7, 0, moon)
  for (let i = 0; i < 7; i++)
    k.part('ring', 0, -4 + i * 0.41, 0, 7 + i, 7 + i, 1, i % 2 ? blue : brass, i % 2 ? 1 : 0, rot(H), moon)
  k.pads.push((t) => {
    const d = t - mem.pool
    moon.makeTranslation(
      -73,
      -26 + 0.36 * Math.cos(t * 0.72) + 9 * smoothstep(d, 0, 4) * (1 - smoothstep(d, 8, 16)),
      -170,
    )
  })
  k.lamp(-73, -28, -170, blue, 4, 17)
  terminal(k, nav, -73, -32, -162, violet, 'Raise the moon', 'pool', (t) => {
    mem.pool = t
    mem.iris = t
    return 'For a few breaths the city remembers its tides.'
  })
  wait(-68, -32, -164, -0.9, blue)
  // Additional districts share street people without rebuilding the original residents.
  gardens(k, nav, { solid, garden, passer, wait, bench, arch, seal, rope, spine, vane })
  for (const item of k.people.slice(before)) person(k, item)
}

function gardens(k, nav, { solid, garden, passer, wait, bench, arch, seal, rope, spine, vane }) {
  const mem = k.memory
  function tree(x, y, z, s, tint) {
    k.cyl(x, y + 0.36, z, 2.63 * s, 0.72, slate)
    k.cyl(x, y + 0.68, z, 2.69 * s, 0.12, brass)
    solid(x, y, z, 2.61 * s, 2.61 * s)
    const base = V(x, y + 0.4, z),
      fork = V(x + s * 0.49, y + 3 * s, z - s * 0.27)
    k.bar(base, fork, 0.45 * s, rust)
    for (let j = 0; j < 8; j++) {
      const a = 2.4 * j
      const b = V(x + s * 1.39 * Math.sin(a), fork.y + r(0.4, 1.8) * s, z + s * 1.39 * Math.cos(a))
      k.bar(fork, b, 0.19 * s, brass)
      for (let n = -1; n <= 1; n++) {
        const c = V(
          x + s * 2.63 * Math.sin(a + n * 0.34),
          b.y + r(0.53, 1.41) * s,
          z + s * 2.63 * Math.cos(a + n * 0.34),
        )
        k.bar(b, c, 0.064 * s, rust)
        for (let m = 0; m < 4; m++) {
          const u = c.x + r(-0.47, 0.47) * s,
            v = c.y + r(-0.34, 0.34) * s,
            w = c.z + r(-0.61, 0.61) * s
          k.part(
            'leaf',
            u,
            v,
            w,
            r(0.81, 1.42) * s,
            0.42 * s,
            r(0.42, 1.33) * s,
            m % 2 ? mul(tint, 0.36) : mul(tint, 0.25),
            m % 2 ? 8 : 1,
            rot(0.3, a, r(-0.52, 0.51)),
          )
        }
        if (n === 0) {
          const l = r(0.87, 2.22) * s
          k.bar(c, V(c.x, c.y - l, c.z), 0.023, brass)
          k.ball(c.x, c.y - l, c.z, 0.15 * s, 0.42 * s, 0.15 * s, tint, 7)
        }
      }
    }
    k.lamp(x, y + 2.9, z, tint, 2, 9)
  }
  // Rain Court is covered by a bowl of overlapping, opening parasols.
  seal(0, 0, 92, 8.4, rose)
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) * TAU) / 12,
      x = 13.48 * Math.sin(a),
      z = 92 + 10.46 * Math.cos(a)
    const height = 8.7 + 1.24 * (i % 3),
      tone = i % 2 ? rose : amber
    k.cyl(x, height * 0.5, z, 0.228, height, brass)
    solid(x, 0, z, 0.36, 0.36)
    const m = new T.Matrix4()
    k.part('cone', 0, 0.82, 0, 12.31, 2, 12.31, i % 3 ? wine : jade, 8, 0, m)
    k.part('ring', 0, -0.154, 0, 12.51, 12.51, 1, mul(tone, 0.76), 1, rot(H), m)
    for (let j = 0; j < 14; j++) {
      const v = (j * TAU) / 14
      k.bar(V(0, 1.68, 0), V(6 * Math.sin(v), -0.24, 6 * Math.cos(v)), 0.077, brass, 0, m)
    }
    k.pads.push((t) => {
      const delta = t - mem.rain - i * 0.124
      const rise = smoothstep(delta, 0, 2.3) * (1 - smoothstep(delta, 7, 14))
      m.makeRotationY(0.022 * t)
        .scale(V(1 - 0.81 * rise, 1 + 1.2 * rise, 1 - 0.81 * rise))
        .setPosition(x, height + rise, z)
    })
    k.lamp(x, 3, z, tone, 2.28, 8)
    k.sound(x, 2, z, 'rain', 7)
    lantern(k, x, 4, z, tone, 2.46)
  }
  tree(0, 0, 92, 1.33, rose)
  terminal(k, nav, 0, 0, 87, rose, 'Let the rain in', 'rainfall', (t) => {
    mem.rain = t
    mem.bell = t
    return 'The parasols fold. Someone laughs on the deck below.'
  })
  for (const x of [-10, 10]) {
    for (const z of [87, 97]) bench(x, 0, z, rose, H)
    wait(x + 1.18, 0, 87, -H, cream, true)
    arch(x, 0, 92, 7, 5, rose, H)
  }
  passer(-15, 0, 94, 15, 94, amber, true)
  passer(-6, 0, 80, -6, 102, blue)
  stall(k, 15.5, 0, 84, -H, 2, nav)
  stall(k, -15.5, 0, 100, H, 0, nav)
  courier(k, 6.57, 0, 92, 8, rose)
  // Thermal baths and the sunken tracks that lead back under the market.
  for (const [x, y, z] of [
    [-73, 0, 48],
    [-79, -14, 58],
    [5, -14, 94],
  ]) {
    for (const s of [-1, 1]) {
      const u = x + s * 5
      k.cyl(u, y + 0.33, z, 5.04, 0.66, brass)
      k.cyl(u, y + 0.67, z, 4.59, 0.088, [0.12, 0.63, 0.71], 7)
      solid(u, y, z, 5, 5)
      for (let j = -1; j <= 1; j++) k.steam.push(V(u + j, y + 0.71, z + j * 0.6))
      k.lamp(u, y + 1, z, blue, 1.33, 7)
      k.sound(u, y + 1, z, 'rain', 9)
    }
    rope(x - 8, z - 3, x + 8, z - 3, y + 5.43, cream)
  }
  for (const y of [-14, 0]) {
    arch(-75, y, 41, 20, 7.52, ice)
    arch(-75, y, 62, 20, 7.52, amber)
    for (let i = 0; i < 8; i++) {
      const z = 42 + i * 2.67
      k.box(-75, y + 7.64, z, 21.27, 0.13, 2.12, i % 2 ? jade : black)
      k.box(-75, y + 7.46, z, 18, 0.064, 0.079, cream, 1)
    }
  }
  board(k, -75, 4.67, 62, 5.42, 1.27, 59, 0, bone)
  terminal(k, nav, -72, 0, 56, ice, 'Wake the springs', 'rainfall', (t) => {
    mem.steam = t
    return 'An old train whistle sounds beneath the water.'
  })
  passer(-67, 0, 52, -67, 62, blue)
  kiosk(k, nav, -83, 0, 46, H)
  for (const z of [84, 99]) arch(0, -14, z, 27, 7, blue)
  for (const x of [-15, -9, 12]) k.steam.push(V(x, -13.62, 91))
  for (const z of [85, 98]) bench(-9, -14, z, blue)
  // The freight lift's stacked flywheels can be heard from both levels.
  for (const y of [0, 32]) {
    for (const z of [45, 61]) arch(92, y, z, 19, 7.01, rose)
    for (const x of [80, 102])
      for (const z of [45, 62]) {
        k.cyl(x, y + 5, z, 1.68, 10, slate)
        solid(x, y, z, 1.72, 1.72)
        for (let j = 0; j < 6; j++) k.cyl(x, y + 1 + j * 1.54, z, 1.96, 0.17, amber, 1)
      }
    for (const z of [55, 59]) garden(77, y, z, 1.51)
  }
  vane(85, 14, 57, 10.82, rose, 'iris')
  vane(85, 21, 55, 7.62, amber, 'iris')
  terminal(k, nav, 85, 0, 52, rose, 'Reverse the spindle', 'engine', (t) => {
    mem.iris = t
    return 'The distant foundry answers in the same key.'
  })
  passer(91, 0, 45, 91, 64, mint)
  stall(k, 103, 32, 53, -H, 1, nav)
  for (let i = 0; i < 3; i++) bench(85, 32, 47 + i * 6, rose)
  // Hanging glasshouse. The red sun of Iris Works turns slowly below the canopy.
  for (let i = 0; i < 6; i++) {
    const z = -97 + i * 7.43
    for (const s of [-1, 1]) {
      const x = 97 + s * 14
      tree(x, 32, z, r(0.73, 1.14), s === 1 ? mint : amber)
      k.bar(V(97, 44, z), V(x, 39, z), 0.149, steel)
      k.bar(V(x, 39, z), V(x, 32, z), 0.16, steel)
      k.wire(V(x, 38.5, z), V(97, 42, z), 2.1, 0.045)
      for (let j = 0; j < 6; j++) {
        const u = x - s * j * 1.56
        k.bar(V(u, 39 + j * 0.56, z), V(u, 38.4 - j * 0.14, z), 0.027, brass)
        k.part('leaf', u, 38.4 - j * 0.14, z, 0.39, 0.84, 0.39, mint, 4)
      }
    }
    k.box(97, 44, z, 0.42, 0.36, 7.48, black)
    if (i % 2 === 1) bench(97, 32, z, mint)
  }
  terminal(k, nav, 95, 32, -78, mint, 'Pollinate the glasshouse', 'wish', (t) => {
    mem.rain = t
    mem.garden = t
    return 'A seed of light rides the wind to Rain Court.'
  })
  rope(84, -98, 113, -98, 39, cream)
  passer(91, 32, -95, 91, -60, mint, true)
  courier(k, 100, 32, -77, 11, mint)
  // Wind instruments and aerial gardens on the two high decks.
  for (const [x, c] of [
    [-95, ice],
    [99, amber],
  ]) {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const z = -96 + j * 7.08
        const px = x + 16 * s
        if (Math.abs(z + 75) < 4) continue
        const h = 6 + 8 * (0.5 + 0.5 * Math.sin(j * 0.97))
        k.cyl(px, 144 + h * 0.5, z, 0.24, h, brass)
        k.cyl(px, 143 + h, z, 0.29, 2.21, c, 3)
        solid(px, 144, z, 0.34, 0.34)
        k.wire(V(px, 144 + h, z), V(x, 156, -78), 2.67, 0.043)
        garden(px, 144, z, 1.74)
      }
      bench(x + s * 7, 144, -81, c)
      tree(x + s * 9, 144, -65, 0.96, c)
    }
    k.cyl(x, 155, -78, 0.28, 12, brass)
    k.part('ring', x, 151, -78, 11.92, 11.92, 1, c, 1, rot(H))
    k.sound(x, 145, -78, 'wind', 25)
    seal(x, 144, -78, 6.26, c)
    passer(x + 2, 144, -58, x + 2, -95, c, true)
    wait(x + 3, 144, -56, 0.18, c)
  }
  terminal(k, nav, -95, 144, -78, ice, 'Listen to the high wires', 'windbell', (t) => {
    mem.sky = t
    return 'Wind crosses the strings. The city sings in fifths.'
  })
  terminal(k, nav, 99, 144, -78, amber, 'Signal the tram', 'tram', (t) => {
    mem.sky = t
    mem.beacon = t
    return 'Three pulses pass between the cable cars.'
  })
  // A kinetic astrolabe frames the eye of the city at Zenith.
  const x = -81,
    z = -211
  seal(x, 144, z, 9.6, cream)
  for (let j = 0; j < 5; j++) {
    const m = new T.Matrix4(),
      size = 19 + j * 3.32
    const c = j % 2 ? amber : ice
    k.part('ring', 0, 0, 0, size, size, size * 0.28, brass, 0, 0, m)
    for (let i = 0; i < 80; i++) {
      const a = (i * TAU) / 80,
        d = size * 0.479
      k.box(
        Math.sin(a) * d,
        Math.cos(a) * d,
        0.29,
        i % 5 ? 0.081 : 0.21,
        i % 5 ? 0.37 : 1.24,
        0.19,
        i % 5 ? mul(c, 0.71) : cream,
        1,
        rot(0, 0, -a),
        m,
      )
    }
    k.pads.push((t) => {
      const elapsed = t - mem.sky
      const burst = smoothstep(elapsed, 0, 9) * TAU * 2
      m.makeRotationFromQuaternion(
        rot(
          0.31 * Math.sin(t * 0.25 + j),
          Math.sin(t * 0.18 + j * 3.1) * 0.36 + 0.135 * (j - 2) + burst,
          (j % 2 ? 1 : -1) * (t * 0.064 + burst),
        ),
      ).setPosition(x, 163, z)
    })
  }
  for (const s of [-1, 1]) {
    k.bar(V(x + s * 13, 144, z), V(x + s * 16.5, 163, z), 0.81, brass)
    solid(x + s * 13, 144, z, 1.3, 1.22)
    k.bar(V(x + s * 13, 144, z), V(x + s * 14, 163, z), 0.16, amber, 1)
    for (let i = 0; i < 5; i++) garden(x + 18 * s, 144, -210 + i * 6, 1.8)
    tree(x + 10 * s, 144, -187, 1.51, cream)
    bench(x + 6 * s, 144, -194, amber)
    k.lamp(x + 4 * s, 148, -197, cream, 1.86, 12)
  }
  k.sound(-81, 145, -195, 'wind', 29)
  terminal(k, nav, x, 144, -198, cream, 'Turn the sky', 'sky', (t) => {
    mem.sky = t
    mem.sun = !mem.sun
    mem.firstLight = mem.glow ?? 0
    mem.switchAt = t
    return mem.sun
      ? 'The city borrows seven minutes of dawn.'
      : 'The brass rings close. Night returns to the streets.'
  })
  wait(-60, 144, -211, -0.6, amber)
}

// Every aerial has a pair of copper swifts. When called they break formation,
// spiral around the listener and settle in reverse order.
export function swifts(k, nav) {
  const mem = k.memory
  mem.chorus = -50
  terminal(k, nav, -96, 32, -75, amber, 'Whistle to the swifts', 'swifts', (t) => {
    mem.chorus = mem.sky = t
    return mem.song
      ? 'One bird repeats the tune you found on Radio Row.'
      : 'The smallest bird has learned the tram chime.'
  })
  for (let i = 0; i < 54; i++) {
    const j = i % 9,
      a = 2.4 * j,
      phase = i * 2.39996
    const x = -111 + j * 3.78,
      z = -70 + 5 * Math.cos(0.94 * j)
    const perch = V(x + (i < 9 ? -0.86 : -0.36), 36.18 + 2.62 * Math.sin(0.6 * j), z)
    const root = new T.Matrix4(),
      left = new T.Matrix4(),
      right = new T.Matrix4()
    const c = i % 3 === 0 ? ice : amber
    k.part('leaf', 0, 0, 0, 0.168, 0.149, 0.38, brass, 0, 0, root)
    k.ball(0, 0.05, 0.121, 0.124, 0.14, 0.142, black, 8, 0, root)
    k.bar(V(0, 0.04, 0.16), V(0, 0.01, 0.28), 0.047, c, 1, root)
    for (const s of [-1, 1]) {
      k.ball(s * 0.056, 0.066, 0.165, 0.038, 0.033, 0.034, c, 1, 0, root)
      k.bar(V(0, 0, -0.114), V(s * 0.088, 0.034, -0.341), 0.043, mul(c, 0.81), 1, root)
      const m = s < 0 ? left : right
      k.part('cone', s * 0.196, 0.01, -0.06, 0.21, 0.42, 0.041, c, 1, rot(H, 0, -H * s), m)
      k.bar(V(s * 0.042, 0, 0.036), V(s * 0.436, 0, -0.091), 0.026, steel, 0, m)
    }
    const turn = new T.Matrix4()
    k.pads.push((t, eye) => {
      const age = t - mem.chorus - i * 0.037
      const flight = smoothstep(age, 0, 2.8) * (1 - smoothstep(age, 10, 16))
      const orbit = t * 0.56 + phase + flight * 3,
        rad = 9 + Math.cos(phase) * 4.6 - 6 * flight
      const nearby = 1 - smoothstep(perch.distanceTo(eye), 0.4, 3.82)
      const v = V(
        -96 + rad * Math.sin(orbit),
        38 + 1.86 * Math.sin(2 * orbit) - 3 * flight,
        -75 + rad * Math.cos(orbit),
      )
      const amount = i < 18 ? Math.max(flight, nearby) : 1
      v.lerp(perch, 1 - amount)
      root
        .makeRotationY((H + orbit) * amount + (1 - amount) * (0.44 * Math.sin(t + phase) + a))
        .setPosition(v)
      const flap = 0.35 + amount * (0.9 * Math.sin(12 * t + phase) - 0.32)
      left.copy(root).multiply(turn.makeRotationZ(-flap))
      right.copy(root).multiply(turn.makeRotationZ(flap))
    })
  }
}
