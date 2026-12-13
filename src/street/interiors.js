import * as T from 'three'
import { V, TAU, smoothstep } from '../flight.js'
import {
  black,
  slate,
  steel,
  bone,
  brass,
  blue,
  mint,
  flame,
  coral,
  amber,
  cream,
  violet,
  wine,
  rust,
  jade,
  mul,
  rot,
} from './kit.js'
import { plant, lantern } from './places.js'
import { person } from './people.js'
import { H, oak, lacquer, pink, gold, jadeGlass, dusk, randomHouse as r, signage, tools } from './house.js'
import { vesper } from './vesper.js'
import { archive } from './archive.js'

// These pairs of world-space corners also clip the rain pass.
export const shelters = [
  V(4.45, -0.3, -16),
  V(18.05, 3.8, -1),
  V(-44, -9, -61),
  V(-10, 131, -29),
  V(-39, 115, -29),
  V(-15, 126, -20),
  V(-15, 0, -29),
  V(-11, 4, -22),
  V(113, -0.1, -91),
  V(119, 4, -57),
  V(119, -22, -88),
  V(144, 22, -62),
]
export function interiors(k, nav) {
  const house = { key: false, power: false, started: -1e3, call: -1e3, bridge: -1e3, blinds: false }
  k.house = house
  k.uniforms.houseSigns = { value: signage() }
  k.uniforms.organ = { value: new T.Vector4(0, -1000, 0, 0) }
  const ops = tools(k, nav)
  const outside = nav.region
  function room(p) {
    let best = 0
    for (let i = 0; i < shelters.length; i += 2) {
      const lo = shelters[i],
        hi = shelters[i + 1]
      const edge = Math.min(p.x - lo.x, hi.x - p.x, p.z - lo.z, hi.z - p.z)
      if (p.y < lo.y || p.y > hi.y) continue
      best = Math.max(best, smoothstep(edge, -0.75, 1.05))
    }
    return best
  }
  nav.acoustics = (p) => {
    let amount = room(p)
    // The garden and its bridge share one air volume.
    if (p.x >= -39 && p.x <= -15 && p.y >= 115 && p.y < 126 && Math.abs(p.z + 29) < 1.1) amount = 1
    if (Math.abs(p.x - 119) < 1.06 && (Math.abs(p.z + 80) < 2 || Math.abs(p.z + 70) < 2) && Math.abs(p.y) < 2)
      amount = 1
    return {
      amount,
      hall: p.x > 119 || (p.x < 0 && p.z < -28) ? amount : 0,
      drive: house.power && p.x < 0 ? amount : 0,
    }
  }
  nav.dryDeck = (p) => room(p) > 0.96
  nav.inReach = (p, q) => {
    if (p.x <= 0 || p.x > 110) return true
    if (p.x < 4.6 || p.x > 17.9) return false
    if (p.z < -9.6 !== q.z < -9.6) return false
    return p.z > -9.6 || p.x < 12 === q.x < 12
  }
  nav.region = (p) => {
    if (room(p) < 0.33) return outside(p)
    if (p.x > 110) return p.x < 119 ? 'Iris Intake' : p.x < 139 ? 'Eclipse Archive' : 'High Gallery'
    if (p.x > 0) {
      if (p.z < -9.58) return p.x < 12 ? 'Relay Repair' : 'Room 303'
      return p.x < 12 ? 'Night Kitchen' : 'East Arcade'
    }
    if (p.y > 110) return p.z < -53 ? 'Glass Keys' : p.z < -37 ? 'Sky Passage' : 'Cloud Garden'
    if (p.y > 30) return 'Wind Organ'
    return p.z > -29 ? 'Vesper House' : 'The Atrium'
  }
  k.pads.push((t) => {
    const drive = smoothstep(t - house.started, 0, 3.1)
    const wave = t - house.call
    const film = smoothstep(t - (house.screenTime ?? -100), 0, 2.67)
    k.uniforms.organ.value.set(
      house.power ? drive : 1 - drive,
      Math.max(house.call, house.started),
      wave,
      house.screen ? film : 1 - film,
    )
  })
  kitchen(k, nav, ops, house)
  vesper(k, nav, ops, house)
  archive(k, nav, ops, house)
  pollen(k)
}

function kitchen(k, nav, { floor, solid, wall, pane, sign, gate, switchAt }, house) {
  floor(3.5, 4.5, -7.8, -4.8, 0)
  floor(18, 19, -9.1, -6.1, 0)
  floor(4.5, 18, -16, -1, 0, oak, 13)
  // A second skin of inhabited floors wraps the public dining room.
  for (const y of [-9.6, 3.62]) {
    k.box(11.25, y + 3.69, -8.5, 13.55, 7.38, 15, black)
    for (const s of [-1, 1]) {
      const x = 11.25 + s * 6.84
      for (let j = 0; j < 2; j++) {
        const h = y + 1.8 + j * 3.61
        k.part('plane', x, h, -8.5, 14.56, 2.37, 1, j ? mul(cream, 0.52) : mul(gold, 0.6), 14, s * H)
        k.box(x, h - 1.37, -8.5, 0.74, 0.21, 15, slate)
        k.box(x + s * 0.39, h - 1.41, -8.5, 0.042, 0.045, 15, amber, 1)
        for (let l = 0; l < 7; l++) k.box(x + s * 0.17, h, -15.7 + l * 2.4, 0.22, 3.25, 0.085, black)
      }
    }
  }
  k.box(11.25, 3.51, -8.5, 13.77, 0.31, 15.24, oak, 13)
  for (let z = -15.9; z <= -0.9; z += 0.75) k.box(11.25, 3.34, z, 13.73, 0.16, 0.066, lacquer)
  for (const x of [4.5, 12, 18]) k.box(x, 3.21, -8.5, 0.26, 0.34, 15.12, black)
  const beam = (x, y, z, w, h, col, a = 0) => k.part('plane', x, y, z, w, h, 1, col, 10, a)
  for (const [x, z, s] of [
    [4.5, -6.3, -1],
    [18, -7.6, 1],
  ]) {
    // Wall pockets are deeper than the moving leaves.
    for (const [a, b] of [
      [-16, z - 1.24],
      [z + 1.24, -1],
    ]) {
      wall(x, 0, (a + b) / 2, 0.34, 3.4, b - a, woodWall(s), 13)
      for (let u = a + 0.16; u < b; u += 0.29) k.box(x + s * 0.199, 1.7, u, 0.074, 3.4, 0.082, oak)
    }
    gate(x, 0, z, true, 2.48, 2.59, s < 0 ? flame : mint)
    sign(x + s * 0.3, 3.31, z, 3.41, s < 0 ? 1 : 2, s * H, cream)
    sign(x - s * 0.26, 2.99, z, 2.36, s < 0 ? 5 : 4, -s * H)
    for (const v of [-1, 1]) {
      k.box(x + s * 0.41, 0.065, z + v * 1.43, 1.16, 0.12, 0.094, brass)
      k.box(x + s * 0.44, 0.129, z + v * 1.43, 1.16, 0.019, 0.075, s < 0 ? amber : mint, 1)
    }
    k.box(x + s * 0.63, 3.95, z, 1.72, 0.19, 4.31, black)
    for (let i = 0; i < 8; i++)
      k.box(x + s * 0.6, 4.05, z - 1.96 + i * 0.56, 1.7, 0.062, 0.46, i % 2 ? rust : wine)
    lantern(k, x + s * 0.73, 2.47, z - 1.49, s < 0 ? flame : mint, 1.1)
  }
  function woodWall(s) {
    return s < 0 ? lacquer : dusk
  }
  sign(3.57, 3.22, -4.36, 2.09, 1, -0.74, cream)
  k.bar(V(3.52, 3.73, -4.36), V(4.52, 3.73, -4.36), 0.072, black)
  // Wide rain window and streaks of tungsten light across its blinds.
  for (const z of [-1, -16]) {
    const s = z === -1 ? 1 : -1
    solid(11.25, 0, z, 13.5, 0.16)
    k.box(11.25, 0.39, z, 13.5, 0.78, 0.18, black)
    k.box(11.25, 0.81, z, 13.5, 0.095, 0.41, oak)
    k.box(11.25, 3.14, z, 13.5, 0.53, 0.21, black)
    for (let i = 0; i < 9; i++) {
      const x = 5.25 + i * 1.5
      pane(x, 1.86, z, 1.5, 2.17, 0, jadeGlass)
      k.box(x - 0.75, 1.86, z, 0.057, 2.17, 0.163, brass)
      for (let j = 0; j < 6; j++)
        k.box(x, 2.95 - j * 0.1, z - s * 0.131, 1.5, 0.023, 0.116, oak, 0, rot(s * 0.43))
      if (i % 2 === 1) beam(x, 1.7, z - s * 0.51, 1.52, 2.99, i % 3 ? gold : mint)
    }
    k.sound(11.5, 1.21, z, 'rain', 9.2)
  }
  for (const [a, b] of [
    [4.5, 8],
    [10.3, 18],
  ])
    wall((a + b) * 0.5, 0, -9.6, b - a, 3.4, 0.2, lacquer, 13)
  wall(9.15, 2.54, -9.6, 2.3, 0.86, 0.23, black)
  sign(9.15, 2.91, -9.45, 2.67, 2)
  sign(9.15, 2.91, -9.74, 2.67, 1, Math.PI)
  for (const [a, b] of [
    [-16, -14.25],
    [-12.35, -9.6],
  ])
    wall(12, 0, (a + b) / 2, 0.32, 3.4, b - a, slate)
  gate(12, 0, -13.3, true, 1.9, 2.48, amber, () => house.key)
  sign(11.79, 2.94, -13.3, 2.69, 3, -H)
  sign(12.2, 2.94, -13.3, 2.69, 2, H)
  // The noodle counter. Lacquerware, stockpots, bottle shelves, chopsticks and steam.
  solid(8.6, 0, -2.51, 5.88, 2.94)
  k.box(8.6, 0.46, -3.65, 6.08, 0.92, 0.81, lacquer, 13)
  k.box(8.6, 0.96, -3.66, 6.19, 0.14, 0.94, oak, 13)
  k.box(8.6, 0.86, -4.09, 6.08, 0.04, 0.04, gold, 1)
  k.box(8.6, 0.17, -4.02, 5.99, 0.03, 0.03, flame, 1)
  k.box(8.6, 1.65, -1.35, 5.94, 1.8, 0.42, lacquer, 13)
  for (let j = 0; j < 3; j++) {
    k.box(8.6, 1.02 + j * 0.47, -1.63, 5.98, 0.056, 0.48, oak)
    k.box(8.6, 1.07 + j * 0.47, -1.47, 5.86, 0.041, 0.041, amber, 1)
    for (let i = 0; i < 22; i++) {
      const h = r(0.17, 0.34),
        x = 5.84 + i * 0.26,
        y = 1.045 + j * 0.47
      const col = [steel, cream, jade, wine, rust, brass][(i + j) % 6]
      k.cyl(x, y + h * 0.5, -1.68, 0.135, h, col)
      k.cyl(x, y + h + 0.039, -1.68, 0.07, 0.095, col)
      k.cyl(x, y + 0.113, -1.68, 0.14, 0.076, bone)
    }
  }
  const pendants = []
  for (const i of [0, 1, 2, 3, 4]) {
    const x = 6.07 + i * 1.24
    solid(x, 0, -4.62, 0.49, 0.48)
    k.cyl(x, 0.35, -4.62, 0.11, 0.71, steel)
    k.cyl(x, 0.06, -4.62, 0.41, 0.086, black)
    k.cyl(x, 0.68, -4.62, 0.5, 0.107, wine)
    k.shadow(x, 0, -4.62, 1.3, 0.9)
    k.part('taper', x, 1.12, -3.78, 0.341, 0.184, 0.34, i % 2 ? bone : blue, 0, rot(Math.PI))
    k.cyl(x, 1.212, -3.78, 0.284, 0.01, flame, 1)
    for (const s of [-1, 1])
      k.bar(V(x, 1.2, -3.77 + s * 0.018), V(x + 0.21, 1.49, -3.76 + s * 0.038), 0.012, brass)
    k.cyl(x - 0.31, 1.121, -3.82, 0.103, 0.179, bone)
    if (i !== 2) k.steam.push(V(x, 1.21, -3.77))
    k.cyl(x, 2.96, -3.85, 0.032, 0.96, black)
    lantern(k, x, 2.52, -3.85, i % 2 ? cream : flame, 0.82)
    pendants.push(k.lamp(x, 2.15, -3.85, i % 2 ? gold : flame, 0.81, 4.6))
    if (i % 2) beam(x, 1.7, -3.91, 1.5, 1.85, amber)
  }
  for (let i = 0; i < 5; i++)
    k.card(6.37 + i * 1.12, 2.36, -2.57, 1.045, 0.746, i % 2 ? 34 : 0, bone, Math.PI)
  for (let i = 0; i < 3; i++) {
    k.cyl(6.46 + i * 0.63, 1.21, -3.13, 0.51, 0.45, steel)
    k.cyl(6.46 + i * 0.63, 1.46, -3.13, 0.532, 0.066, black)
  }
  person(k, { p: V(9.17, 0, -2.69), c: jade, role: 'vendor', a: Math.PI })
  for (const [x, col] of [
    [6.07, wine],
    [9.79, jade],
  ])
    person(k, { p: V(x, -0.019, -4.62), scale: 0.96, a: 0.23, role: 'sit', c: col })
  k.sound(7.1, 1.3, -3.3, 'stove', 5.7)
  k.sound(9, 1, -4.4, 'voices', 7.86)
  sign(6.4, 2.26, -9.42, 2.59, 14)
  switchAt(6.45, 0, -8.94, 0, amber, 'Ring the supper bell', 'supper', (t) => {
    house.call = t
    return 'One bowl for the night shift. Vesper House answers.'
  })
  const bell = new T.Matrix4()
  k.part('dome', 6.45, 2.6, -8.92, 1.35, 1.01, 1.35, brass, 0, 0, bell)
  for (let i = 0; i < 10; i++) k.box(4.92 + i * 0.335, 1.67, -9.42, 0.2, 0.84, 0.06, amber, 12)
  k.pads.push((t) => {
    const dt = t - house.call
    bell.makeTranslation(0, 0.16 * Math.exp(-dt * 0.78) * Math.sin(dt * 11), 0)
  })
  // A line of battered rhythm cabinets against the partition.
  for (let i = 0; i < 4; i++) {
    const x = 12.83 + i * 1.19,
      c = [violet, blue, pink, mint][i]
    wall(x, 0, -8.99, 1.07, 2.24, 1.01, dusk)
    solid(x, 0, -8.33, 1.01, 0.48)
    k.box(x, 1.51, -8.46, 0.855, 0.69, 0.08, black)
    k.card(x, 1.52, -8.41, 0.79, 0.6, [41, 34, 0, 40][i], bone)
    k.box(x, 1.017, -8.33, 1.01, 0.14, 0.48, steel)
    for (let j = 0; j < 4; j++) k.cyl(x + 0.36 - j * 0.117, 1.106, -8.31, 0.069, 0.041, c, 1)
    k.cyl(x - 0.29, 1.18, -8.24, 0.032, 0.22, steel)
    k.ball(x - 0.29, 1.29, -8.24, 0.098, 0.096, 0.098, coral, 1)
    for (const s of [-1, 1]) k.box(x + s * 0.51, 1.23, -8.45, 0.043, 1.91, 0.049, c, 3)
    k.lamp(x, 1.96, -8.1, c, 1.12, 4)
  }
  k.sound(13.1, 1.6, -8, 'coil', 4.2)
  k.part('ring', 15.21, 1.52, -8.359, 0.73, 0.73, 0.92, pink, 7)
  const projection = {
    pos: V(15.21, 0, -8.06),
    aim: V(15.21, 1.52, -8.37),
    size: 0.58,
    building: true,
    range: 3.53,
    text: 'Play The Drowned Sky',
    sound: 'migration',
    active: () => k.uniforms.streetTime.value - (house.screenTime ?? -100) > 3,
    use(t) {
      house.screen = !house.screen
      house.screenTime = t
      projection.text = house.screen ? 'End the screening' : 'Play The Drowned Sky'
      projection.sound = house.screen ? 'relay' : 'migration'
      return house.screen
        ? 'Eclipse Archive, reel 07. The sea above the roofs.'
        : 'The regulars go back to their bowls.'
    },
  }
  k.actions.push(projection)
  const wash = k.lamp(10.8, 2.7, -6.66, blue, 0, 9)
  k.pads.push((t) => {
    const { w, z } = k.uniforms.organ.value
    wash.power = 5.4 * w
    for (const [i, l] of pendants.entries()) {
      l.color.set(...(i % 2 ? gold : flame)).lerp(V(...(i % 2 ? blue : violet)), w)
      l.power = 0.81 + w * 0.43 + 1.34 * Math.exp(-Math.abs(z - i * 0.51) * 5)
    }
  })
  person(k, { p: V(14.01, 0, -7.77), a: Math.PI, role: 'read', c: dusk })
  solid(14, 0, -7.75, 0.39, 0.42)
  // Booths around a rain window.
  for (const x of [12.64, 16.96]) {
    wall(x, 0, -3.39, 0.74, 0.58, 3.15, wine)
    k.box(x, 1.02, -1.71, 0.74, 1.01, 0.35, wine)
    plant(k, x, 0, -5.57, 1.07)
    solid(x, 0, -5.57, 0.52, 0.49)
  }
  wall(14.8, 0, -2.77, 1.31, 0.73, 1.05, oak, 13)
  plant(k, 14.9, 0.73, -2.76, 0.5)
  lantern(k, 14.8, 2.24, -2.86, pink, 1.31)
  k.cyl(14.8, 2.99, -2.86, 0.04, 0.91, black)
  k.lamp(14.8, 1.91, -2.8, pink, 2.44, 5)
  person(k, { p: V(16.9, -0.131, -2.8), role: 'sit', a: -H })
  repair(k, { solid, wall, sign, switchAt }, house)
}

function repair(k, { solid, wall, sign, switchAt }, house) {
  // A patient on a repair cradle, fed by braided leads and a bank of oscilloscopes.
  wall(5.54, 0, -12.75, 1.88, 0.89, 5.01, slate)
  k.box(5.71, 0.932, -12.75, 1.96, 0.1, 5.19, steel)
  for (let i = 0; i < 13; i++) {
    let z = -15.02 + i * 0.374
    k.box(4.84, 1.71, z, 0.39, 1.66, 0.355, black)
    for (let j = 0; j < 3; j++) {
      k.box(5.056, 1.24 + j * 0.48, z, 0.103, 0.33, 0.298, slate)
      k.box(5.116, 1.3 + j * 0.48, z, 0.04, 0.035, 0.126, r() > 0.61 ? coral : mint, 3)
    }
    for (let j = 0; j < 3; j++)
      k.box(r(5.34, 6.43), 1.01, z + r(-0.1, 0.1), 0.2, 0.044, 0.087, r() > 0.6 ? rust : bone, 0, r(0, 6))
    if (i % 2 === 0) k.wire(V(4.85, 3.23, z), V(6.16, 1.49, z + 0.61), 0.86, 0.021, i % 4 ? rust : brass)
  }
  for (let j = 0; j < 2; j++) {
    const z = -11.51 - j * 2.5
    k.box(5.44, 1.51, z, 0.56, 0.85, 1.24, black)
    k.box(5.73, 1.53, z, 0.06, 0.693, 1.09, [0.018, 0.172, 0.143], 1)
    for (let i = 0; i < 32; i++)
      k.box(
        5.772,
        1.53 + 0.136 * Math.sin(i * (0.67 + j)),
        z - 0.49 + i * 0.031,
        0.024,
        0.081,
        0.022,
        mint,
        3,
      )
  }
  k.lamp(6.6, 2.39, -13, mint, 2.17, 6)
  k.sound(5.3, 1.38, -12.4, 'coil', 6)
  wall(8.58, 0, -15.38, 3.44, 0.83, 1.01, oak)
  for (let i = 0; i < 6; i++) {
    const x = 7.22 + i * 0.56
    k.box(x, 1.1, -15.32, 0.47, 0.52, 0.55, i % 2 ? brass : slate)
    k.part('ring', x, 1.13, -15.032, 0.295, 0.295, 0.283, amber, 1)
  }
  person(k, { p: V(7.22, 0, -14.55), a: -2.53, role: 'vendor' })
  solid(7.22, 0, -14.55, 0.4, 0.39)
  const m = new T.Matrix4()
  k.ball(0, 0, 0, 0.72, 0.43, 0.49, steel, 0, 0, m)
  k.ball(0, 0.03, 0.184, 0.48, 0.25, 0.21, black, 0, 0, m)
  for (let s of [-1, 1]) {
    k.ball(0.109 * s, 0.04, 0.274, 0.063, 0.066, 0.061, mint, 1, 0, m)
    k.part('ring', 0.38 * s, 0.05, 0, 0.46, 0.46, 0.46, mint, 7, rot(H), m)
    k.box(0.38 * s, 0.09, 0, 0.366, 0.04, 0.049, brass, 0, 0, m)
  }
  switchAt(
    10.92,
    0,
    -11.18,
    -H,
    mint,
    'Reconnect the courier',
    'relay',
    (t) => {
      house.key = true
      house.repaired = t
      return 'Delivery for M. Yu. The courier still knows her door.'
    },
    () => !house.key,
  )
  sign(11.76, 2.21, -11.18, 1.82, 15, -H)
  for (let j = 0; j < 4; j++)
    k.wire(V(10.92, 1.09, -11.2), V(11.83, 2.58, -12.65 + j * 0.28), 0.46, 0.033, j % 2 ? jade : rust)
  k.pads.push((t) => {
    const dt = house.key ? t - house.repaired : 0
    const u = smoothstep(dt, 1, 5.2)
    const z = -11.25 - 2.05 * smoothstep(dt, 0.12, 2.1)
    m.makeRotationY(-H * (1 - u) + H * u + Math.sin(t * 2.33) * 0.11)
    m.setPosition(
      10.92 + 3.41 * u,
      1.96 + 0.16 * Math.sin(t * 2.16) + 0.36 * Math.sin(Math.PI * u),
      z - 1.02 * smoothstep(dt, 4.83, 6.4),
    )
  })
  // Yu's berth has a hand-sewn quilt, a tiny record collection and a view of the suspended streets.
  wall(16.58, 0, -14.28, 2.59, 0.48, 1.37, lacquer)
  k.ball(16.58, 0.54, -14.28, 2.92, 0.31, 1.76, bone, 8)
  k.box(16.21, 0.661, -14.28, 1.83, 0.17, 1.48, wine, 13)
  for (let j = 0; j < 12; j++) k.box(15.43 + j * 0.14, 0.75, -14.28, 0.032, 0.027, 1.42, j % 3 ? rust : brass)
  k.ball(17.58, 0.757, -14.27, 0.56, 0.27, 1.14, bone, 8)
  for (const x of [13.32, 16.35, 17.35]) {
    const z = -10.15
    wall(x, 0, z, 0.99, 1.41, 0.88, oak, 13)
    for (let j = 0; j < 2; j++) {
      k.box(x, 0.45 + j * 0.61, z - 0.43, 0.95, 0.57, 0.18, black)
      for (let i = 0; i < 10; i++)
        k.box(
          x - 0.414 + 0.092 * i,
          0.41 + j * 0.61,
          z - 0.54,
          0.078,
          r(0.29, 0.45),
          0.24,
          [steel, brass, bone, wine, jade][(i + j) % 5],
        )
    }
    plant(k, x, 1.42, z, 0.78)
  }
  for (let i = 0; i < 3; i++) k.box(17.72, 1.78, -11.29 - i * 0.73, 0.043, 0.8, 0.55, i % 2 ? brass : steel)
  k.card(17.68, 1.78, -11.29, 0.52, 0.77, 40, bone, -H)
  k.card(17.68, 1.78, -12.02, 0.52, 0.77, 8, bone, -H)
  k.card(17.68, 1.78, -12.75, 0.52, 0.77, 10, bone, -H)
  k.box(15.01, 0.012, -12.14, 2.71, 0.023, 2.18, lacquer, 13)
  for (let j = 0; j < 14; j++)
    k.box(14.99, 0.026, -13.1 + 0.146 * j, 2.47, 0.008, 0.033, j % 2 ? rust : brass)
  k.lamp(16.87, 1.68, -12.91, gold, 2.36, 5.3)
  lantern(k, 16.87, 2.31, -12.91, amber, 1.04)
  k.cyl(16.87, 2.94, -12.91, 0.038, 0.97, brass)
  k.lamp(13.31, 1.9, -15.21, violet, 1.34, 5)
  k.sound(15.7, 1, -15.83, 'rain', 5.6)
  switchAt(
    13.21,
    0,
    -15.26,
    0,
    violet,
    'Play Yu’s last shift',
    'archive',
    (t) => {
      house.call = t
      k.memory.song = true
      return '“When the windows sing, I know everyone made it home.”'
    },
    () => house.key,
  )
}

function pollen(k) {
  // Individual motes are sheared by thermal currents. A pulse from the diner
  // lifts the entire cloud into the shaft.
  const pts = [],
    seed = []
  function cloud(count, x, y, z, w, h, d) {
    for (let i = 0; i < count; i++) {
      pts.push(x + r(-w, w), y + r(0, h), z + r(-d, d))
      seed.push(r(0, TAU))
    }
  }
  cloud(345, 11.2, 0.19, -8.46, 6.27, 2.83, 6.93)
  cloud(3150, -27, 0, -45, 15, 124, 14.5)
  cloud(525, -27, 116, -28, 11, 8, 7.3)
  cloud(680, 131, -13, -75, 11, 31, 11)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  geo.setAttribute('seed', new T.Float32BufferAttribute(seed, 1))
  const mat = new T.ShaderMaterial({
    uniforms: k.uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
 attribute float seed;
 uniform float resolution, streetTime;
 uniform vec4 organ;
 varying vec3 tint;
 void main(){
   vec3 p=position;
   float t=streetTime*(.44+.045*seed)+seed*9.;
   float wave=exp(-.06*abs(p.y+4.-organ.z*19.));
   p+=vec3(.33*sin(t),.25*cos(t*.94)+wave*1.36,.24*sin(t*.79+seed));
   vec4 eye=modelViewMatrix*vec4(p,1.);
   gl_PointSize=clamp(resolution*(.003+.006*wave)/max(.1,-eye.z),1.45,9.);
   gl_Position=projectionMatrix*eye;
   tint=mix(vec3(.37,.91,.96),vec3(1.66,.82,.28),step(3.,seed)+.0)*(.23+.2*sin(t*2.)+wave);
   tint*=smoothstep(.1,.6,-eye.z)*(1.-smoothstep(9.,24.,-eye.z));
 }`,
    fragmentShader: `varying vec3 tint;
 void main(){gl_FragColor=vec4(tint,1.-smoothstep(.05,.5,length(gl_PointCoord-.5)));}`,
  })
  k.root.add(new T.Points(geo, mat))
}
