import * as T from 'three'
import { V, TAU, smoothstep } from '../flight.js'
import {
  black,
  steel,
  slate,
  brass,
  bone,
  amber,
  violet,
  mint,
  flame,
  blue,
  cream,
  rust,
  jade,
  mul,
  rot,
} from '../street/kit.js'
import { tools, H, pink, gold, oak } from '../street/house.js'
import { lantern, plant } from '../street/places.js'
import { person } from '../street/people.js'

const pi = Math.PI
const disc = rot(-H)
export const hangars = [0, 32].flatMap((y) => [V(46, y - 0.2, 56), V(66, y + 9, 72)])
export const column = V(-15, 0, 45)
export function ports(k, n) {
  const list = [
    ['Lantern Air', -9, 0, 19, pi, gold],
    ['Keel House', 56, 0, 64, pi, mint, 'wash'],
    ['Lacquer', 56, 32, 64, pi, pink, 'paint'],
    ['Last Bowl', 34, 104, 16, 0, flame, 'noodles'],
    ['High Water', -104, 144, -46, pi, blue],
    ['Cloud Wharf', 68, 144, -93, H, gold],
    ['Undertow', 12, -138, -154, 0, violet, 'charge'],
    ['Solstice', -7, 258, -70, pi, cream],
    ['The Needle', -24, 42, -335, 0, mint, 'charge'],
    ['Cinder Quay', -46, -3200, 63, pi, amber, 'charge'],
    ['The Aerie', 58, -3096, 110, pi, mint, 'charge'],
    ['Drift Station', -20, -1480, 101, pi, violet, 'charge'],
    ['Nine Bells', -6, -3188, -56, pi, gold, 'charge'],
    ['Corona Pier', 98, 888, -92, pi, cream, 'charge'],
  ].map(([name, x, y, z, a, c, service], i) => ({
    i,
    name,
    p: V(x, y, z),
    a,
    c,
    service,
    bay: i === 1 || i === 2,
    landed: -100,
    turn: 0,
    open: 0,
    pulse: -100,
  }))
  n.ports = list
  const acoustic = n.acoustics
  n.acoustics = (p) => {
    const room = acoustic(p)
    for (let i = 0; i < hangars.length; i += 2) {
      const a = hangars[i],
        b = hangars[i + 1]
      if (p.y >= a.y && p.y < b.y) {
        const depth = smoothstep(Math.min(p.x - a.x, b.x - p.x, p.z - a.z, b.z - p.z), -0.5, 2)
        if (depth > 0) return { ...room, amount: depth * 0.82, hall: depth * 0.51 }
      }
    }
    return room
  }
  const { floor, solid, rail, pane, sign } = tools(k, n)
  const prev = n.region
  n.region = (p) =>
    list.find(
      (b) =>
        Math.abs(p.y - b.p.y) < 0.1 &&
        Math.abs(b.p.x - p.x) < (b.bay ? 12 : 7.11) &&
        Math.abs(b.p.z - p.z) < 8.12,
    )?.name || prev(p)
  // The car footprints are indexed with the pedestrian walls. A parked
  // vehicle reserves its berth and releases it only when it clears the deck.
  for (const b of list) {
    const {
      p: { x, y, z },
      a,
      c,
      i,
    } = b
    n.elevations.add(y)
    const hw = b.bay ? 10 : 7
    floor(x - hw, x + hw, z - 8, z + 8, y, i === 13 ? bone : slate, i === 13 ? 112 : 2)
    k.box(x, y - 1.12, z, 2 * hw - 0.32, 1.67, 15.58, black)
    k.box(x, y - 1.07, z, 2 * hw + 0.08, 0.097, 16.04, c, 1)
    k.cyl(x, y - 2.5, z, 10.8, 1.6, steel)
    k.cyl(x, y - 3.36, z, 10.86, 0.18, c, 1)
    const block = solid(x, y, z, a === H ? 5.21 : 2.89, a === H ? 2.89 : 5.21)
    block.open = () => !b.car
    // Recessed circular landing drum with segmented guidance scales.
    k.cyl(x, y + 0.008, z, 9.49, 0.031, black)
    for (const d of [4.89, 7.47, 8.64, 9.37])
      k.part('ring', x, y + 0.044, z, d, d, 0.46, d === 8.64 ? c : steel, d === 8.64 ? 1 : 0, disc)
    for (let j = 0; j < 60; j++) {
      const ang = (j * TAU) / 60
      k.box(
        x + 4.53 * Math.sin(ang),
        y + 0.059,
        z + 4.53 * Math.cos(ang),
        0.101,
        0.023,
        j % 5 ? 0.15 : 0.43,
        j % 5 ? brass : c,
        j % 5 ? 0 : 1,
        ang,
      )
      if (j % 3 === 0) {
        k.box(x + 3.19 * Math.sin(ang), y + 0.041, z + 3.19 * Math.cos(ang), 0.76, 0.032, 0.72, slate, 0, ang)
        k.box(x + 3.33 * Math.sin(ang), y + 0.063, z + 3.33 * Math.cos(ang), 0.48, 0.014, 0.059, c, 4, ang)
      }
    }
    const guide = new T.Matrix4(),
      drum = new T.Matrix4()
    const beams = []
    for (const s of [-1, 1]) {
      k.box(1.76 * s, 0.052, 0, 0.08, 0.044, 5.03, c, 1, 0, drum)
      for (let j = 0; j < 3; j++)
        k.box(0.44 * s, 0.08, -2.82 + j * 0.28, 0.91, 0.024, 0.073, c, 1, -s * 0.41, drum)
      for (const v of [-1, 1]) {
        const u = x + 3.64 * s,
          w = z + 3.68 * v
        k.cyl(u, y + 0.089, w, 0.52, 0.25, black)
        k.cyl(u, y + 0.231, w, 0.38, 0.072, c, 1)
        k.lamp(u, y + 0.53, w, c, 0.88, 5.69)
        const m = new T.Matrix4()
        beams.push({ m, u, w })
        k.box(0, 0, 0, 0.027, 1, 0.027, c, 7, 0, m)
        k.part('plane', 0, 0, 0, 1.42, 1, 1, c, 10, s * 0.72, m)
        for (let j = 0; j < 4; j++)
          k.box(x + s * 5.58, y + 0.016, z + v * (3.41 + j * 0.99), 0.77, 0.014, 0.238, brass, 0, s * v * 0.5)
      }
    }
    k.part('ring', 0, 0, 0, 7.9, 7.9, 0.67, c, 7, disc, guide)
    k.pads.push((t, p) => {
      drum.makeRotationY(b.a + (b.angle || 0)).setPosition(x, y, z)
      const near = n.air?.active && !b.car && b.p.distanceTo(p) < 72
      const h = near ? 4.6 + 1.1 * Math.sin(t * 2) : 0.12
      for (const { m, u, w } of beams) m.makeScale(1, h, 1).setPosition(u, y + 0.29 + h / 2, w)
      guide.makeTranslation(x, y + (near ? 0.2 + 3.1 * (1 - ((t * 0.48) % 1)) : -0.14), z)
    })
    if (!b.bay) {
      for (const s of [-1, 1]) {
        if (i !== 5 || s < 0) rail(x + 7 * s, z - 8, x + 7 * s, z + 8, y, c)
        else for (const r of [-1, 1]) rail(x + 7, z + r * 2, x + 7, z + r * 8, y, c)
        if (i !== 3) {
          k.cyl(x + s * 6.47, y + 3.43, z - 6.29, 0.21, 6.88, steel)
          k.cyl(x + s * 6.47, y + 6.21, z - 6.29, 0.232, 1.26, c, 1)
          solid(x + s * 6.47, y, z - 6.29, 0.23, 0.23)
        }
        for (const v of [-1, 1]) {
          k.box(x + 6.66 * s, y - 1.91, z + 7.08 * v, 0.91, 4.33, 1.06, steel)
          k.box(x + 6.66 * s, y + 0.31, z + 7.08 * v, 0.88, 0.12, 1.14, c, 3)
        }
      }
      if (i !== 3) {
        k.box(x, y + 5.01, z - 6.28, 13.25, 0.23, 0.29, steel)
        for (const s of [-1, 1])
          sign(
            x,
            y + 4.31,
            z - 6.3 + s * 0.19,
            5.71,
            i === 13 ? 63 : i >= 9 ? 43 + i : 21 + i,
            s === 1 ? 0 : pi,
            cream,
          )
      }
    }
    if (i === 4) floor(x - 2, x + 2, -55, -54, y)
    if (i === 5) floor(75, 80, z - 2, z + 2, y)
    if (b.bay) {
      floor(66, 75, 62, 66, y, slate, 2)
      for (const w of [62, 66]) rail(66, w, 75, w, y, c)
      garage(b)
    }
    if (i === 3) counter(b)
    if (i === 6 || i === 8 || i >= 9) substation(b)
    if (i === 7 || i === 5 || i === 0) valet(b)
    if (i === 6 || i === 7 || i === 8 || i === 3) {
      // The outlying refuelling perches hang from long collector stacks.
      for (let j = 0; j < 13; j++) {
        k.cyl(x, y - 4.5 - j * 1.51, z, 9.8 - j * 0.59, 1.48, slate)
        k.cyl(x, y - 4.71 - j * 1.51, z, 9.92 - j * 0.59, 0.17, j % 2 ? c : brass, j % 2 ? 12 : 0)
      }
      k.cyl(x, y - 32, z, 0.94, 23, steel)
      k.cyl(x, y - 43.57, z, 0.97, 0.32, c, 1)
    }
  }
  // Ground markings lead from the starting block to the launch deck.
  sign(-5.6, 3.07, 10.02, 2.84, 30, H + 0.18, cream)
  k.box(-5.63, 1.54, 10.96, 0.081, 3.08, 0.118, brass)
  for (let j = 0; j < 10; j++) {
    k.box(-0.6 - j * 0.86, 0.009, 9.68, 0.41, 0.02, 0.076, gold, 1)
    k.box(-9, 0.009, 10.12 + j * 0.39, 0.51, 0.021, 0.057, gold, 4)
  }
  // Twin storeys share a tiled service spine and a walkable connection
  // back into the Spindle at each level.
  for (let i = 0; i < 12; i++) {
    const h = -2 + i * 4.18
    k.box(46, h, 64, 2.36, 4.08, 17.92, black)
    k.part('plane', 47.2, h, 64, 16.25, 2.84, 1, i % 3 ? mul(amber, 0.64) : mul(blue, 0.37), 14, H)
    k.box(46, h - 1.68, 64, 2.53, 0.22, 17.98, brass)
    for (let s of [-1, 1]) k.box(46, h, 64 + s * 9.08, 1.17, 4.07, 0.19, i % 2 ? mint : pink, 12)
  }
  for (let i = 0; i < 4; i++) {
    const h = 12 + i * 5.1
    k.box(56, h, 64, 20, 4.97, 16, black)
    for (let s of [-1, 1]) {
      k.part('plane', 56, h, 64 + s * 8.02, 18.94, 3.23, 1, mul(amber, 0.56), 14, s < 0 ? pi : 0)
      k.box(56, h - 1.96, 64 + 8 * s, 20, 0.26, 1.9, steel)
      k.box(56, h - 1.78, 64 + 8.91 * s, 19, 0.067, 0.041, mint, 12)
    }
  }
  for (let s of [-1, 1]) k.box(65.74, 21, 64 + s * 7.47, 0.71, 47, 0.78, steel)
  function garage(b) {
    const {
      p: { x, y, z },
      c,
      i,
    } = b
    for (const s of [-1, 1]) {
      const u = x + 9.3 * s
      for (const v of [-1, 1]) {
        const w = z + 7.74 * v
        k.box(u, y + 4.67, w, 0.81, 9.31, 0.65, steel)
        k.box(u - s * 0.45, y + 4.63, w, 0.137, 7.79, 0.81, c, 1)
        solid(u, y, w, 0.85, 0.66)
        k.bar(V(u, y + 5.38, w), V(x + 6 * s, y + 9, w), 0.56, brass)
      }
      for (let j = 0; j < 5; j++) {
        k.bar(V(u, y + 4.88, 58 + j * 3), V(x + s * 5.21, y + 9, 58 + j * 3), 0.34, slate)
        k.box(u - s * 0.33, y + 6.33, 58 + j * 3, 0.28, 2.21, 0.31, c, 1)
      }
    }
    for (const s of [-1, 1]) {
      const w = z + 8 * s
      sign(x, y + 8.7, w + 0.28 * s, 7.76, 21 + i, s > 0 ? 0 : pi, cream)
      k.box(x, y + 8.84, w, 20, 0.48, 0.42, black)
      for (let j = 0; j < 4; j++) k.box(x + (j - 1.5) * 2.48, y + 7.43, w, 2.1, 0.07, 0.12, c, 1)
    }
    k.box(x, y + 9.65, z, 20.3, 1.13, 16.3, black)
    for (let j = 0; j < 7; j++) {
      k.box(x, y + 9, z - 7 + j * 2.3, 19, 0.41, 0.49, slate)
      k.box(x, y + 8.77, z - 7 + j * 2.3, 10, 0.092, 0.132, c, 1)
    }
    for (const s of [-1, 1]) k.lamp(x + s * 4, y + 4, z, c, 3.82, 11)
    // Counterweighted shutters pull into the roof as an aircraft approaches.
    const panels = []
    for (let j = 0; j < 10; j++) {
      const m = new T.Matrix4()
      panels.push(m)
      k.box(x - 6.75 + j * 1.5, y + 3.83, z + 7.8, 1.47, 7.66, 0.29, slate, 0, 0, m)
      k.box(x - 6.75 + j * 1.5, y + 1.34, z + 7.8, 1.49, 0.22, 0.34, c, 1, 0, m)
      k.box(x - 6.75 + j * 1.5, y + 4.27, z + 7.8, 0.69, 4.11, 0.32, black, 0, 0, m)
      k.box(x - 6.75 + j * 1.5, y + 4.27, z + 7.8, 0.122, 3.81, 0.35, c, 12, 0, m)
    }
    let prev = 0
    k.pads.push((t, eye) => {
      const p = n.air?.active ? n.air.position : eye
      const request = Math.abs(p.x - x) < 21 && Math.abs(p.y - y - 4) < 11 && Math.abs(p.z - z) < 44
      b.open = Math.max(
        0,
        Math.min(1, b.open + Math.max(0, Math.min(0.16, t - prev)) * (request ? 1.35 : -0.58)),
      )
      prev = t
      panels.forEach((m, j) =>
        m.makeTranslation(0, 7.81 * smoothstep(b.open, Math.abs(j - 4.5) * 0.04, 1), 0),
      )
    })
    for (const v of [-1, 1]) {
      k.box(65.78, y + 1.85, z + v * 4.97, 0.19, 4.04, 5.77, slate)
      solid(65.78, y, z + v * 4.97, 0.26, 5.77)
      for (let j = 0; j < 7; j++)
        k.box(65.62, y + 1 + j * 0.34, z + v * 5, 0.07, 0.086, 4.82, j % 2 ? c : steel, j % 2 ? 1 : 0)
      for (let j = 0; j < 4; j++) {
        const w = z + v * (2.53 + j * 1.23)
        k.box(48.4, y + 1.13, w, 1.81, 2.27, 1.12, j % 2 ? slate : rust)
        k.box(49.33, y + 1.74, w, 0.1, 0.24, 0.89, c, 3)
      }
    }
    solid(48.1, y, z, 3, 15.98)
    person(k, { p: V(64, y, 59), a: -H, role: 'read', c: jade })
    k.sound(48, y + 2, 64, 'motor', 12)
    k.sound(64, y + 1, 59, 'voices', 8)
    const bot = new T.Matrix4(),
      spray = new T.Matrix4()
    bot.serviceTool = true
    k.ball(0, 0, 0, 1.28, 0.61, 0.94, black, 0, 0, bot)
    k.ball(0, 0.11, 0, 1.23, 0.56, 0.91, bone, 0, 0, bot)
    k.box(0, 0.02, 0.432, 0.67, 0.107, 0.086, c, 1, 0, bot)
    for (const s of [-1, 1]) {
      k.part('ring', 0.71 * s, 0.04, 0, 0.75, 0.75, 0.56, c, 1, disc, bot)
      k.box(0.5 * s, -0.24, 0, 0.08, 0.68, 0.08, brass, 0, 0, bot)
      k.box(0.5 * s, -0.58, 0, 0.19, 0.12, 0.19, c, 1, 0, bot)
      k.part('plane', 0, 0, 0, 2.89, 1, 1, c, 10, s * 0.93, spray)
    }
    const curtain = new T.Matrix4()
    for (let j = -14; j <= 14; j++) {
      k.box(j * 0.23, 0, 0, 0.013, 1, 0.013, j % 4 ? c : cream, 7, 0, curtain)
      if (j % 2 === 0) k.part('plane', j * 0.23, 0, 0, 0.65, 1, 1, c, 10, 0, curtain)
    }
    const sensor = k.lamp(x, y + 3, z, c, 2.9, 5.1)
    k.pads.push((t) => {
      const dt = t - b.landed
      const age = t - b.pulse
      const passing = smoothstep(age, 0, 0.53) * (1 - smoothstep(age, 2.89, 3.97))
      const service = Math.max(passing, b.car ? smoothstep(dt, 0, 1) * (1 - smoothstep(dt, 7.4, 9.6)) : 0)
      const sweep = z + 3.92 * Math.cos(age * 2.31)
      curtain.makeScale(1, passing * 7.2 + 0.0001, 1).setPosition(x, y + 7.7 - 3.6 * passing, sweep)
      const u = x + 5.73 * (1 - service) + Math.cos(t * 1.85) * (1.44 + service * 0.62)
      const w = z + Math.sin(t * 1.85) * 2.89
      const h = y + 3.93 + passing * 3.55 + 0.31 * Math.sin(t * 4)
      bot.makeRotationY(-t * 1.85 - H).setPosition(u, h, w)
      sensor.pos.set(u, h - 0.62, w)
      spray
        .makeScale(1, Math.max(0.001, service * 3.33 + passing * 2.85), 1)
        .setPosition(u, h - 2.01 - passing * 1.43, w)
    })
  }
  function counter(b) {
    const {
      p: { x, y, z },
      c,
      i,
    } = b
    solid(x, y, z - 6.57, 12, 2.66)
    k.box(x, y + 2.86, z - 7.78, 12, 5.72, 0.29, black)
    k.box(x, y + 0.78, z - 5.8, 10.71, 1.56, 0.87, oak, 13)
    k.box(x, y + 1.59, z - 5.79, 11.21, 0.14, 1.36, brass)
    k.box(x, y + 1.39, z - 5.33, 11.21, 0.068, 0.089, mul(c, 0.51), 1)
    k.box(x, y + 5.88, z - 6.06, 12, 0.38, 4.91, steel)
    sign(x, y + 5.06, z - 4.04, 7.56, 21 + i, 0, cream)
    for (let j = 0; j < 8; j++) {
      const u = x - 4.63 + j * 1.32
      k.cyl(u, y + 4.97, z - 4.61, 0.046, 1.89, brass)
      lantern(k, u, y + 3.87, z - 4.61, j % 2 ? c : cream, 1.24)
      k.card(u, y + 3.06, z - 7.52, 1.23, 1.83, j % 2 ? 34 : 40, bone)
      k.part('taper', u, y + 1.81, z - 5.44, 0.46, 0.32, 0.46, steel, 0, rot(pi))
      if (j % 2) k.steam.push(V(u, y + 1.99, z - 5.44))
      k.lamp(u, y + 2.59, z - 4.66, c, 0.55, 5.31)
    }
    k.sound(x, y + 1.61, z - 5, 'stove', 9)
    person(k, { p: V(x, y + 0.48, z - 6.78), role: 'vendor', c: jade, scale: 1.24 })
    for (const s of [-1, 1]) plant(k, x + 5.71 * s, y, z - 5.31, 1.49)
    // A brass waiter carries out a hot bowl, then takes the steam back up.
    const waiter = new T.Matrix4()
    waiter.serviceTool = true
    k.cyl(0, 0, 0, 1.26, 0.14, brass, 0, 0, waiter)
    k.cyl(0, -0.085, 0, 1.18, 0.044, blue, 7, 0, waiter)
    k.part('taper', 0, 0.23, 0, 0.91, 0.34, 0.91, slate, 0, rot(pi), waiter)
    k.cyl(0, 0.412, 0, 0.853, 0.031, mul(flame, 0.4), 1, 0, waiter)
    for (let s of [-1, 1]) {
      k.cyl(0.3 + s * 0.07, 0.67, 0, 0.026, 0.95, oak, 0, rot(0, 0, -0.32), waiter)
      k.part('ring', 0.72 * s, 0.06, 0, 0.48, 0.48, 0.51, mint, 1, disc, waiter)
      k.part('plane', 0, 0.97, 0, 0.91, 1.1, 1, cream, 10, s * 0.51, waiter)
    }
    const heat = k.lamp(x, y + 2, z - 5, flame, 0.52, 4)
    k.pads.push((t) => {
      const elapsed = t - b.pulse
      const serve = smoothstep(elapsed, 0, 1.34) * (1 - smoothstep(elapsed, 2.8, 4))
      const h = 1.84 + serve * (1.1 + 0.15 * Math.sin(t * 5.1))
      waiter.makeRotationY(serve * 0.73).setPosition(x, y + h, z - 5.17 + 2.41 * serve)
      heat.pos.set(x, y + h + 0.52, z - 5.17 + 2.41 * serve)
      heat.power = 0.19 + serve * 0.89
    })
  }
  function substation(b) {
    const {
      p: { x, y, z },
      c,
    } = b
    k.sound(x, y + 1, z - 5, 'coil', 13)
    k.sound(x, y + 3, z - 6, 'motor', 8)
    // The collectors wind in opposite directions around a suspended arc.
    const lamp = k.lamp(x, y + 3, z - 5.3, c, 2.11, 10)
    const spine = z - 6.38
    solid(x, y, spine, 11.85, 1.65)
    k.box(x, y + 0.57, spine, 12, 1.17, 1.45, slate)
    k.box(x, y + 1.17, spine, 12, 0.08, 1.43, c, 1)
    for (const s of [-1, 1]) {
      const arm = [new T.Matrix4(), new T.Matrix4()]
      const elbow = new T.Matrix4(),
        head = new T.Matrix4(),
        coil = new T.Matrix4()
      for (const m of [...arm, elbow, head, coil]) m.serviceTool = true
      const u = x + s * 4.16,
        root = V(u, y + 3.36, spine)
      k.cyl(u, y + 2.65, spine, 1.63, 3.78, steel)
      for (let j = 0; j < 8; j++)
        k.cyl(u, y + 1.38 + j * 0.414, spine, 1.83, 0.163, j % 2 ? black : c, j % 2 ? 0 : 12)
      k.part('ring', 0, 0, 0, 3.72, 3.72, 1.56, brass, 0, 0, coil)
      for (let j = 0; j < 12; j++) {
        const a = (j * TAU) / 12
        k.box(1.67 * Math.cos(a), 1.67 * Math.sin(a), 0, 0.23, 0.67, 0.19, c, 1, rot(0, 0, a), coil)
      }
      for (const m of arm) {
        k.cyl(0, 0, 0, 0.119, 1, blue, 1, 0, m)
        for (const v of [-1, 1]) k.cyl(0.151 * v, 0, 0, 0.098, 1, steel, 0, 0, m)
      }
      k.ball(0, 0, 0, 0.61, 0.61, 0.61, brass, 0, 0, elbow)
      k.ball(0, 0, 0, 0.51, 0.51, 0.51, c, 1, 0, head)
      k.part('ring', 0, 0, 0, 0.99, 0.99, 1.7, c, 7, 0, head)
      const Y = V(0, 1, 0),
        delta = V(),
        q = new T.Quaternion(),
        scale = V(),
        mid = V()
      function link(m, a, b) {
        delta.copy(b).sub(a)
        scale.set(1, delta.length(), 1)
        q.setFromUnitVectors(Y, delta.normalize())
        m.compose(mid.lerpVectors(a, b, 0.5), q, scale)
      }
      k.pads.push((t) => {
        const elapsed = t - b.pulse,
          car = n.air?.car
        const target = car?.root.position
        const f =
          car && target.distanceTo(b.p) < 13
            ? smoothstep(elapsed, 0, 0.56) *
              (1 - smoothstep(elapsed, 2.6, 3.44)) *
              (1 - smoothstep(target.distanceTo(b.p), 8, 13))
            : 0
        const tip = V(u - s * 1.43, y + 2.31, spine + 0.81)
        if (f > 0)
          tip.lerp(
            V(s * 1.21, 1.25, 1.62)
              .applyQuaternion(car.root.quaternion)
              .add(target),
            f,
          )
        const joint = V(u + s * 0.33, y + 4.21 + 1.88 * f, spine + 1.06 + 1.42 * f)
        link(arm[0], root, joint)
        link(arm[1], joint, tip)
        coil.makeRotationZ(s * (0.3 * t + f * 3.14)).setPosition(u, y + 2.68, spine + 0.18)
        head.makeRotationY(t * 2.6).setPosition(tip)
        elbow.makeTranslation(...joint.toArray())
        lamp.power = 1.73 + f * (3 + Math.sin(t * 19))
      })
    }
    k.ball(x, y + 2.87, spine, 1.27, 1.27, 1.27, c, 1)
    for (let i = 0; i < 3; i++) {
      const orbit = new T.Matrix4()
      k.part('ring', 0, 0, 0, 2.8 + i * 0.43, 2.8 + i * 0.43, 0.77, i === 0 ? cream : c, 7, 0, orbit)
      k.pads.push((t) =>
        orbit
          .makeRotationFromQuaternion(rot(t * 0.7, i * 2.09 + t * 0.34, 0))
          .setPosition(x, y + 2.87, spine),
      )
    }
  }
  function valet(b) {
    const {
      p: { x, y, z },
      c,
    } = b
    const u = x + 4.96
    sign(u, y + 2.29, z + 2.46, 2.16, 32, pi)
    k.box(u, y + 1.31, z + 2.52, 0.18, 2.61, 0.18, brass)
    const target = V(u, y + 1.4, z + 2.21)
    k.part('ring', u, y + 1.4, z + 2.21, 0.56, 0.56, 0.62, c, 4)
    solid(u, y, z + 2.41, 0.34, 0.4)
    k.actions.push({
      pos: V(u, y, z + 2.2),
      aim: target,
      range: 2.98,
      size: 0.63,
      text: 'Turn the berth',
      sound: 'engine',
      active: () => b.car && b.turn === 0,
      use(t) {
        b.start = t
        b.turn = 1
        return 'The ground crew salutes.'
      },
    })
    k.pads.push((t) => {
      if (!b.turn) return
      b.angle = pi * smoothstep(t - b.start, 0, 2.8)
      if (t - b.start >= 2.8) {
        b.a += pi
        b.turn = 0
        b.angle = 0
        n.air?.save()
      }
    })
  }
  updraft(k, n)
}

function updraft(k, n) {
  const { floor, sign, rail } = tools(k, n)
  const { x, z } = column
  floor(x - 6, x + 6, z - 6, z + 6, 0)
  for (let i = 0; i < 4; i++) {
    k.cyl(x, -0.51 - i * 1.64, z, 11.82 - i * 1.17, 1.56, black)
    k.cyl(x, -0.52 - i * 1.64, z, 11.87 - i * 1.17, 0.17, mint, 12)
  }
  for (let j = -12; j <= 12; j++) {
    k.box(x + 0.35 * j, 0.07, z, 0.17, 0.118, 9, steel)
    k.box(x + 0.35 * j, 0.013, z, 0.32, 0.018, 9, mul(mint, 0.42), 1)
  }
  for (let i = 0; i < 6; i++) {
    k.part('ring', x, 0.136, z, 1.86 * i + 1.14, 1.86 * i + 1.14, 0.62, mint, 1, disc)
    const m = new T.Matrix4()
    k.part('ring', 0, 0, 0, 7.34, 7.34, 0.56, mul(mint, 0.51), 7, disc, m)
    k.pads.push((t) => m.makeTranslation(x, (t * 12 + i * 12) % 72, z))
  }
  k.sound(x, 2, z, 'wind', 17)
  for (const h of [0, 46, 86]) {
    if (h) {
      floor(x - 8, x - 3, z - 6, z + 6, h, steel)
      rail(x - 7.96, z - 6, x - 7.96, z + 6, h, mint)
      for (let i = 0; i < 3; i++) {
        const u = x - 5.3
        const w = z + 2.77 + i * 1.04
        k.bar(V(x - 7.3, h + 4.8, w), V(u + 0.93, h + 4.8, w), 0.18, steel)
        k.box(u - 0.49, h + 4.68, w, 2.73, 0.043, 0.092, mint, 1)
      }
      k.part('ring', x - 5.27, h + 0.055, z + 3.84, 3.3, 3.3, 0.52, mint, 1, disc)
      k.part('ring', x - 5.27, h + 0.053, z + 3.84, 2.47, 2.47, 0.53, cream, 7, disc)
      k.lamp(x - 5.27, h + 2.9, z + 3.84, mint, 1.84, 6)
      k.box(x - 5.5, h - 0.5, z, 5, 0.21, 12, mint, 1)
      k.sound(x - 6, h, z, 'coil', 9)
    }
    sign(x - 5, h + 2.85, z, 3.62, 31, H)
    k.box(x - 5.18, h + 1.47, z, 0.04, 3, 0.19, steel)
    n.block(x - 5.4, x - 4.9, z - 0.13, z + 0.13, h)
    k.lamp(x - 5, h + 2.11, z, mint, 2, 7)
  }
  for (const s of [-1, 1]) {
    k.cyl(x - 7, 39, z + 5.71 * s, 0.48, 111, steel)
    k.cyl(x - 6.68, 39, z + 5.71 * s, 0.14, 111, mint, 12)
  }
  n.gates = []
  const marks = [
    [-9, 4.5, 34],
    [-8, 7.5, 49],
    [-2, 10.5, 65],
    [11, 12, 74],
    [26, 10, 76],
    [40, 7, 79],
    [54, 4, 81],
    [56, 4, 74],
  ]
  for (let i = 0; i < marks.length; i++) {
    const p = V(...marks[i]),
      dir = V(...marks[Math.min(i + 1, marks.length - 1)])
        .sub(V(...marks[Math.max(0, i - 1)]))
        .normalize()
    const m = new T.Matrix4(),
      a = Math.atan2(dir.x, dir.z)
    const g = { p, hit: -40 }
    n.gates.push(g)
    k.part('ring', 0, 0, 0, 10.13, 10.13, 0.83, blue, 7, 0, m)
    for (let j = 0; j < 18; j++) {
      const u = (j * TAU) / 18
      k.box(
        Math.cos(u) * 5.32,
        Math.sin(u) * 5.32,
        0,
        0.56,
        0.153,
        0.17,
        j % 3 ? mint : amber,
        1,
        rot(0, 0, u),
        m,
      )
    }
    k.pads.push((t) => {
      const scale = 1 + 0.48 * Math.exp(-2.68 * (t - g.hit))
      m.makeRotationFromQuaternion(rot(-Math.asin(dir.y), a, t * 0.25 + i))
        .scale(V(scale, scale, 1))
        .setPosition(p)
    })
  }
}
