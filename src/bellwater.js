import { riverHouses, riverLots, lanternWard } from './quays.js'
import * as T from 'three'
import { V, random, TAU, smoothstep } from './flight.js'
import { rot, steel, black, slate, brass, cream, amber, mint, bone, mul, rust, wine } from './street/kit.js'
import { tools, H } from './street/house.js'
import { person } from './street/people.js'

const B = -3200
const iron = [0.32, 0.24, 0.198],
  rivet = [0.56, 0.35, 0.22],
  red = [0.62, 0.25, 0.117],
  coal = [0.117, 0.15, 0.157]
const tin = [0.49, 0.51, 0.45],
  sea = [0.17, 0.365, 0.34],
  glow = [1.07, 0.617, 0.233],
  milk = [0.54, 0.82, 0.85]
const plate = 80,
  zinc = 81,
  bay = 82,
  flow = 83,
  tide = 84
const paint = [
  iron,
  red,
  sea,
  tin,
  [0.43, 0.29, 0.26],
  [0.29, 0.386, 0.39],
  [0.57, 0.43, 0.24],
  [0.186, 0.27, 0.32],
]
const signs = [
  [0.79, 0.195, 0.052],
  [0.198, 0.69, 0.61],
  [0.74, 0.263, 0.73],
  [0.86, 0.52, 0.22],
]
const sides = [-1, 1]

// All of the ironwork is made of flanges and webs. The rail is attached to
// the same curve as the spandrel, leaving real openings to fly through.
function arcade(k, z, radius, crown, reach, scale = 1, leg = true) {
  const beam = (x, y, z, w, h, d, c = iron, angle = 0) => k.box(x, y, z, w, h, d, c, plate, angle)
  const foot = crown - reach,
    t = scale,
    top = crown + 1.45 * t
  if (leg)
    for (const s of sides) {
      const x = radius * s
      beam(x, (crown - 6) * 0.5, z, 4.6 * t, crown + 6, 5.2 * t, iron)
      for (const u of sides)
        for (const v of sides) {
          beam(x + u * 2.25 * t, (crown - 5) / 2, z + 2.47 * t * v, 0.47 * t, crown + 5, 0.68 * t, rivet)
          beam(x + u * 2.53 * t, (crown - 5) / 2, z + 2.47 * t * v, 0.13 * t, crown + 5, 1.06 * t, red)
        }
      for (let j = 2; j < crown; j += 9 * t) {
        beam(x, j, z, 5.5 * t, 0.8 * t, 5.95 * t, rivet)
        beam(x, j + 0.36 * t, z, 5.73 * t, 0.16 * t, 6.04 * t, coal)
      }
      for (let j = 0; j < 3; j++) {
        k.cyl(
          x + (0.44 + j * 0.55) * s,
          (crown - 5) * 0.5,
          z + 2.78 * t,
          0.48 * t,
          crown + 5,
          j === 2 ? sea : rivet,
          plate,
        )
      }
    }
  beam(0, top, z, 2 * radius + 7 * t, 2.05 * t, 5.43 * t, iron)
  for (const side of sides) {
    beam(0, top + 0.87 * t, z + side * 2.7 * t, 2 * radius + 7 * t, 0.31 * t, 0.51 * t, rivet)
    beam(0, top - 0.91 * t, z + side * 2.7 * t, 2 * radius + 7 * t, 0.27 * t, 0.51 * t, rivet)
    beam(0, top + 3.13 * t, z + side * 2.61 * t, 2 * radius + 7 * t, 0.084 * t, 0.1 * t, steel)
    for (let x = -radius; x <= radius; x += 2.6 * t) {
      beam(x, top + 2.1 * t, z + side * 2.61 * t, 0.126 * t, 2.04 * t, 0.118 * t, tin)
      beam(x, top, z + side * 2.79 * t, 0.155 * t, 1.85 * t, 0.2 * t, rivet)
    }
  }
  for (const s of sides) {
    const at = (i) =>
      V(s * (radius - 1.4 * t) * Math.cos((i * H) / 15), foot + reach * Math.sin((i * H) / 15), z)
    for (let j = 0; j < 15; j++) {
      const a = at(j),
        b = at(j + 1),
        m = a.clone().lerp(b, 0.5),
        u = b.clone().sub(a)
      const q = rot(0, 0, Math.atan2(u.y, u.x)),
        d = u.length() + 0.11 * t
      for (const v of sides) {
        const w = m.z + v * 1.88 * t
        beam(m.x, m.y, w, d, 1.72 * t, 0.35 * t, red, q)
        for (const side of sides) {
          const p = V(0, 0.8 * side * t, 0)
            .applyQuaternion(q)
            .add(m)
          beam(p.x, p.y, w, d + 0.08 * t, 0.172 * t, 0.92 * t, iron, q)
        }
        if (j % 2 === 0 && j < 12) {
          beam(a.x, (a.y + top) * 0.5, z + v * 1.94 * t, 0.4 * t, top - a.y, 0.45 * t, rivet)
          k.bar(
            V(a.x, a.y, z + v * 1.85 * t),
            V(b.x, top, z + v * 1.85 * t),
            0.25 * t,
            iron,
            plate,
            null,
            0.33 * t,
          )
        }
      }
      if (j % 3 === 0) beam(a.x, a.y, z, 0.55 * t, 1.93 * t, 4.75 * t, iron, q)
    }
  }
  for (const x of [-0.63, 0, 0.63]) {
    k.box(x * radius, top - 1.18 * t, z, 1.4 * t, 0.24 * t, 2.04 * t, black)
    k.box(x * radius, top - 1.33 * t, z, 0.94 * t, 0.08 * t, 1.6 * t, glow, 1)
    k.part('plane', x * radius, top - 5 * t, z, 5 * t, 9 * t, 1, cream, 10)
  }
}

export function bellwater(k, nav) {
  const rand = random(38191)
  const pick = (a) => a[Math.floor(rand(0, a.length))]
  const { sign, floor, solid, switchAt } = tools(k, nav)
  const area = nav.region
  nav.region = (p) =>
    p.y < -3159 && (p.z < 0.35 || (p.z < 6 && p.x < 9))
      ? Math.abs(p.y - B - 12) < 0.2 && p.z < -46 && p.z > -66 && Math.abs(p.x + 6) < 7.5
        ? 'Nine Bells'
        : p.y > B + 1
          ? 'Rookery Walk'
          : p.z < -152
            ? 'Flood Mark'
            : p.z < -46 && p.z > -61 && p.x > 10
              ? 'Tin Kettle'
              : 'Bellwater'
      : area(p)
  k.depth.tide = -100
  k.uniforms.tideBell = { value: -100 }
  k.at(0, B, 0, 0, () => {
    for (let i = 0; i < 8; i++) {
      const z = -10 - i * 33,
        h = [32, 39, 30, 46, 35, 41, 33, 38][i]
      arcade(k, z, 23, h, h * 0.47, 1.04)
      for (const s of sides) {
        const x = s * 23
        k.box(x, h + 52, z, 4.3, 106, 5, iron, plate)
        for (const v of sides) k.box(x + s * 2.28, h + 51, z + v * 2.17, 0.54, 104, 0.57, rivet, plate)
        if (i < 7) k.at(x, 0, z - 16.5, H, () => arcade(k, 0, 16.5, h + 17, 14, 0.71, false))
        k.box(s * 33, 36, z, 13, 82, 30, iron, 16)
        k.box(s * 42, 97, z, 13, rand(43, 152), 33, slate, 16)
      }
      if (i % 2 === 0) arcade(k, z, 23, h + 42, 18, 1.32, false)
    }
    // Continue the municipal frame back over the original station and
    // markets, leaving both of the tall express bores unobstructed.
    for (const z of [45, 88, 190]) {
      for (const h of [38, 87, 147]) {
        arcade(k, z, 34, h, 24, 1.58, false)
      }
    }
    for (const x of [-34, 34]) {
      k.at(x, 0, 66.5, H, () => arcade(k, 0, 21.5, 48, 19, 1.17, false))
      for (const z of [45, 88, 162, 190]) {
        for (const side of sides) k.box(x + side * 3.01, 95, z + 3.3, 0.71, 194, 0.52, rivet, plate)
      }
    }
    // Needle-shaped inhabited keels hang below the sunlit city. Leave
    // long slits to the sky between them, even from the bottom of the cut.
    for (let i = 0; i < 57; i++) {
      const x = (i % 2 ? -1 : 1) * rand(16, 87),
        z = rand(-292, 15),
        h = rand(91, 216),
        w = rand(5, 21)
      k.box(x, h + 90, z, w, 183, w, steel, 16)
      k.box(x, h, z, w + 2, 4, w + 2, tin, plate)
      k.box(x, h - 1.5, z, w + 2.4, 0.41, w + 2.4, cream, 1)
      k.cyl(x, h - 6, z, 1.21, 12, iron, plate)
      k.cyl(x, h - 11, z, 0.38, 21, milk, 1)
      for (let j = 0; j < 4; j++)
        k.box(x + (j - 1.5) * w * 0.24, h + 34, z + w * 0.51, 0.21, 65, 0.23, j % 2 ? cream : milk, 1)
    }
    for (let j = 0; j < 7; j++) {
      k.box(0, 119 + 13 * (j % 4), -25 - j * 42, 130, 4, 7, tin, plate)
      k.box(0, 117 + 13 * (j % 4), -25 - j * 42, 116, 0.11, 0.64, mul(cream, 0.55), 1)
    }
  })
  // The far side of the canal dissolves into the cliff before the water ends.
  for (let j = 0; j < 12; j++) {
    const x = -44 + j * 8
    k.box(x, B + 34, -258 - rand(0, 19), 10, rand(91, 168), 18, tin, 16)
  }
  function deck(x, X, z, Z, y = 0) {
    floor(x, X, z, Z, B + y, [0.37, 0.32, 0.28], 2)
    k.box((x + X) / 2, B + y - 0.54, (z + Z) / 2, X - x - 0.02, 0.47, Z - z - 0.02, iron, plate)
    nav.elevations.add(B + y)
  }
  function balustrade(x, z, X, Z, y = 0, block = true) {
    const n = Math.ceil(Math.hypot(X - x, Z - z) / 2.24)
    const at = (i, h) => V(x + ((X - x) * i) / n, B + y + h, z + ((Z - z) * i) / n)
    for (const [h, d, c] of [
      [-0.19, 0.24, iron],
      [0.38, 0.043, red],
      [0.67, 0.035, rivet],
      [1.03, 0.068, rivet],
    ])
      k.bar(at(0, h), at(n, h), d, c, plate, null, d)
    for (let j = 0; j <= n; j++) {
      k.bar(at(j, -0.26), at(j, 1.05), 0.083, iron, plate, null, 0.083)
      if (j % 6 === 0) {
        const p = at(j, 0.83)
        k.box(p.x, p.y, p.z, 0.11, 0.22, 0.114, glow, 84)
      }
    }
    if (block) solid((x + X) / 2, B + y, (z + Z) / 2, Math.abs(X - x) + 0.045, Math.abs(Z - z) + 0.045)
  }
  function crossing(z, y, width = 3.4, half = 11.5) {
    deck(-half, half, z - width / 2, z + width / 2, y)
    for (const s of sides) {
      const w = z + (s * width) / 2
      balustrade(-half, w, half, w, y)
      k.box(0, B + y - 1.24, w, half * 2, 0.14, 0.16, iron, plate)
      for (let i = -12; i < 12; i++)
        k.bar(
          V((i * half) / 12, B + y - (i % 2 ? 1.24 : 0.27), w),
          V(((i + 1) * half) / 12, B + y - (i % 2 ? 0.27 : 1.24), w),
          0.12,
          rivet,
          plate,
          null,
          0.11,
        )
    }
    for (const s of sides) k.box(s * 6.18, B + y - 0.38, z + width * 0.5, 0.95, 0.16, 0.15, glow, 84)
  }
  // The wharves have a short step up to the ascending ramps. Keep their
  // approach strips out of the base pavement's collision grid.
  deck(-18, -14, 0, 6)
  for (const s of sides) {
    const edge = s * 11.5
    const pier = (a, b, z, Z) => deck(s > 0 ? a : -b, s > 0 ? b : -a, z, Z)
    pier(11.5, 14.54, -172, 0)
    // Only the uncut pilings and the two inclined towpaths have a solid back.
    const bays = riverLots.filter((b) => b.side === s && b.level === 0).sort((a, b) => b.z - a.z)
    let corner = 0
    for (const bay of bays) {
      const hi = bay.z + 13.5
      solid(s * 17.96, B, (corner + hi) / 2, 0.09, corner - hi)
      corner = bay.z - 13.5
    }
    if (corner > -172) solid(s * 17.96, B, (corner - 172) / 2, 0.09, corner + 172)
    const start = s < 0 ? -5 : -124,
      end = s < 0 ? -44 : -85
    const low = Math.min(start, end),
      high = Math.max(start, end)
    pier(14.54, 18, -172, low)
    pier(14.54, 18, high, 0)
    k.box(s * 16.27, B - 0.22, (low + high) / 2, 3.44, 0.42, high - low, iron, plate)
    k.box(s * 19.31, B - 2.34, -88, 4.1, 4.37, 173, coal, plate)
    // One continuous walkable incline with a brass cap on each side.
    const x = 16.21 * s,
      a = V(x, B, start),
      b = V(x, B + 12, end)
    nav.paths.push({
      x,
      z: (start + end) * 0.5,
      x1: x - 1.68,
      x2: x + 1.68,
      z1: low,
      z2: high,
      span: 'Rookery Walk',
      h: B + 6,
      half: 19.5,
      w: 1.68,
      cos: 0,
      sin: Math.sign(end - start),
      grade: (_, z) => B + (12 * (z - start)) / (end - start),
    })
    const pitch = -Math.atan(12 / (end - start))
    k.box(x, B + 5.82, (start + end) / 2, 3.36, 0.36, a.distanceTo(b), iron, 2, rot(pitch))
    for (const v of sides) {
      for (const h of [-0.17, 0.45, 1.03]) {
        const offset = V(1.62 * v, h, 0)
        k.bar(
          a.clone().add(offset),
          b.clone().add(offset),
          h < 0 ? 0.27 : 0.073,
          h > 1 ? brass : iron,
          plate,
          null,
          h < 0 ? 0.2 : 0.064,
        )
      }
      for (let j = 0; j <= 20; j++) {
        const p = a.clone().lerp(b, j / 20)
        k.box(p.x + 1.62 * v, p.y + 0.48, p.z, 0.083, 1.14, 0.087, rivet, plate)
        if (j % 5 === 0) k.box(p.x + 1.62 * v, p.y + 0.73, p.z, 0.11, 0.18, 0.1, amber, 84)
      }
    }
    let last = 0
    for (const z of [-39, -94, -166, -174]) {
      balustrade(edge, last, edge, z + 1.81)
      last = z - 1.81
    }
    balustrade(s * 11.5, -172, s * 18, -172)
    for (let j = 0; j < 28; j++) {
      const z = -3 - j * 6.14
      k.box(s * 14.75, B - 2.41, z, 4.82, 4.26, 2.37, iron, plate)
      k.bar(V(s * 11.73, B - 0.42, z), V(s * 14.2, B - 3.56, z), 0.39, rivet, plate, null, 0.48)
      k.box(s * 11.52, B - 0.77, z, 0.53, 0.165, 1.2, rivet, plate)
    }
  }
  for (const z of [-39, -94, -166]) crossing(z, 0)
  deck(-18, -13, -85, -48, 12)
  deck(-18, 1, -48, -44, 12)
  deck(12, 18, -85, -46, 12)
  balustrade(-14.26, -44, 1, -44, 12)
  balustrade(1, -44, 1, -48, 12)
  balustrade(12, -46, 18, -46, 12)
  for (const [x, start] of [
    [-13, -64],
    [12, -46],
  ]) {
    balustrade(x, start, x, -74.42, 12)
    balustrade(x, -77.58, x, -85, 12)
  }
  crossing(-76, 12, 3, 12)
  deck(-13, -12, -77.5, -74.5, 12)
  balustrade(-18, -85, -13, -85, 12)
  balustrade(12, -85, 14.34, -85, 12)
  balustrade(-11.5, 0, 11.5, 0)
  for (const [x, z, y] of [
    [-15, -44, 12],
    [14, -63, 12],
    [-16, -78, 12],
  ]) {
    for (const w of [z - 2, z + 2])
      k.bar(V(Math.sign(x) * 21, B + 2, w), V(x, B + y - 0.4, w), 0.49, rivet, plate, null, 0.51)
  }
  for (const w of [-50, -62])
    for (let j = 0; j < 3; j++)
      k.bar(V(-18, B + 2 + j * 3, w), V(-j * 4, B + 11, w), 0.38, iron, plate, null, 0.4)

  // A dwelling has a real chassis, sill, awning, ducts, braced ledge and
  // sometimes a second sleeping alcove. The module is placed wall-first.
  function home(width, deep, detail, shop = false) {
    const c = pick(paint),
      lit = shop || rand(0, 1) > 0.38
    const color = lit ? mul(pick([cream, glow, glow, glow, milk]), rand(0.48, 1.14)) : mul(milk, 0.095)
    const h = 3.27
    k.box(0, h / 2, -deep / 2, width, h, deep, c, zinc)
    k.box(0, h - 0.105, 0.156, width + 0.17, 0.18, 0.52, iron, plate)
    k.box(0, 0.055, 0.22, width + 0.23, 0.23, 1.07, coal, plate)
    for (const s of sides) k.box(s * (width * 0.5 - 0.085), 1.58, 0.04, 0.15, 3.27, 0.13, iron, plate)
    const win = width * rand(0.31, 0.57),
      u = rand(-1, 1) * (width - win) * 0.32
    k.box(u, 1.59, 0.062, win + 0.24, 1.47, 0.143, coal, plate)
    k.part('plane', u, 1.63, 0.14, win, 1.18, 1, color, bay)
    k.box(u, 0.942, 0.19, win + 0.33, 0.091, 0.34, tin, plate)
    if (!detail) return
    for (const s of sides) {
      k.box(s * width * 0.35, 0.421, 0.56, 0.102, 0.91, 0.1, iron, plate)
      k.bar(
        V(s * width * 0.41, -0.95, -0.17),
        V(s * width * 0.41, -0.095, 0.74),
        0.116,
        iron,
        plate,
        null,
        0.11,
      )
    }
    k.box(0, 0.83, 0.56, width, 0.062, 0.072, iron, plate)
    k.box(0, 0.41, 0.56, width, 0.041, 0.046, rivet, plate)
    const vent = -(Math.sign(u) || 1) * (width * 0.5 - 0.75)
    if (rand(0, 1) > 0.27) {
      k.box(vent, 2.01, 0.31, 1.12, 0.75, 0.52, tin, zinc)
      k.cyl(vent + 0.12, 2, 0.6, 0.63, 0.1, coal, plate, rot(H))
      k.part('ring', vent + 0.12, 2, 0.66, 0.56, 0.56, 0.84, tin, plate)
      for (let i = 0; i < 6; i++) k.box(vent, 1.78 + i * 0.092, 0.665, 0.85, 0.027, 0.029, iron, plate)
      k.cyl(vent - 0.4, 0.87, 0.24, 0.082, 1.65, rivet, plate)
    }
    if (rand(0, 1) > 0.29 || shop) {
      const w = width * rand(0.62, 1)
      for (let i = 0; i < 3; i++)
        k.box(((i - 1) * w) / 3, 2.63, 0.79, w / 3 + 0.03, 0.093, 1.73, pick(paint), zinc, rot(0.281))
      k.box(u, 2.52, 0.35, win * 0.8, 0.072, 0.13, lit ? color : iron, lit ? 1 : 0)
    }
    if (shop) {
      k.box(0, 1.03, 1, width * 0.76, 0.86, 1.07, red, zinc)
      k.box(0, 1.48, 1, width * 0.83, 0.084, 1.21, brass, plate)
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * width * 0.096
        k.cyl(x, 1.64, 1, rand(0.2, 0.42), rand(0.22, 0.41), pick(paint))
        k.cyl(x, 1.79, 1, 0.27, 0.086, brass)
      }
      k.lamp(0, 2.48, 1.19, cream, 2.63, 7)
    }
  }
  function block(s, z, x, base, layers, w) {
    for (let j = 0; j < layers; j++) {
      const front = x + (j > 1 ? rand(-2.47, 1.8) : rand(-0.48, 0.63))
      k.at(s * front, B + base + j * 3.46, z + rand(-0.34, 0.34), -s * H, () => {
        const form = Math.abs(Math.round(z * 1.37) + s * 7 + j) % 7
        if (j > 0 && form < 3) riverHouses(k, rand, form, w, j < 5)
        else home(w, rand(5.7, 8.6), j < 6, j === 0 && base === 0)
      })
    }
    k.cyl(s * (x - 0.31), B + base + layers * 1.68, z + w * 0.47, 0.163, layers * 3.54, rivet, plate)
    if (layers > 3) k.cyl(s * x, B + base + layers * 3.47, z, 0.13, 6.72, iron, plate)
  }
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      const z = -10 - i * 33
      for (let j = 0; j < 4; j++) {
        const u = z - 6.79 - j * 6.49
        const count = Math.floor(rand(3.2, 8.7)),
          width = rand(5.11, 6.78)
        if (i === 5) block(s, u, 19.51, 0, count, width)
        else if ((i === 0 && s < 0) || (s > 0 && (i === 2 || i === 3))) {
          // Stilt rows behind the inclines.
          k.box(23.02 * s, B + 6, u, 6.97, 13, 6.56, j % 2 ? red : sea, 85)
          const stair = Math.max(0, Math.min(12, ((u - (s < 0 ? -5 : -124)) * 12) / (s < 0 ? -39 : 39)))
          for (let tier = 0; tier < 4; tier++) {
            const y = stair + 3.54 * tier
            k.at(s * (19.84 - tier * 0.66), B + y, u, -s * H, () =>
              riverHouses(k, rand, (i + j + tier) % 4, 6.04, tier <= 2),
            )
          }
          for (let m = 0; m < 3; m++) {
            k.at(19.42 * s, B + stair + 1.64 - 3.28 * m, u, -s * H, () => {
              k.part('plane', 0, 0, 0.151, 4.17, 1.61, 1, m % 2 ? milk : glow, bay)
              k.box(0, -0.88, 0.273, 5.06, 0.13, 0.79, iron, plate)
              for (const v of sides) k.cyl(v * 2.88, 0, 0.311, 0.246, 3.33, v > 0 ? sea : red, plate)
            })
          }
          k.lamp(17.9 * s, B + stair + 2.14, u, j % 2 ? milk : glow, 2.9, 7)
        }
        if ((i + j) % 2 === 0) block(s, u, 22.41, 31 + rand(0, 6), Math.floor(rand(3, 9)), 6.33)
        if ((i + j) % 3 === 0) {
          k.steam.push(V(18.27 * s, B + 1.56, u))
          k.sound(s * 17, B + 1.6, u, 'voices', 7)
        }
      }
      // Small stacks clinging to the inside flange, well clear of both galleries.
      block(s, z, 16.62, 17.81, Math.floor(rand(2, 5)), 6.32)
      for (const v of sides)
        k.bar(
          V(s * 21, B + 11, z + v * 2),
          V(s * 15.89, B + 17.77, z + v * 2),
          0.317,
          iron,
          plate,
          null,
          0.36,
        )
      for (let j = 0; j < 3; j++) {
        const u = z - 8 - j * 8.5
        const h = rand(4.5, 8.77)
        if (s < 0 && i === 1) continue
        const x = (s === -1 && u > -88) || (s === 1 && u < -80 && u > -125) ? 18.7 : 16.77
        const tone = pick(signs)
        k.box(s * x, B + h, u, 0.144, 3.72, 0.16, rivet, plate)
        k.box(s * (x + 0.7), B + h + 1.68, u, 2.77, 0.091, 0.09, iron, plate)
        k.box(s * x, B + h, u, 0.97, 2.86, 0.17, coal, plate)
        k.card(
          s * x,
          B + h,
          u + 0.105,
          0.89,
          2.7,
          [8, 9, 10, 11, 12, 13, 14, 15][(i + j * 3) % 8],
          mul(tone, 1.92),
        )
        k.box(s * (x - 0.51), B + h, u, 0.04, 2.91, 0.042, tone, 1)
        k.lamp(s * x, B + h, u, tone, 3.9, 8)
      }
    }
    for (let j = 0; j < 19; j++) {
      const z = -5 - j * 8.48,
        x = 11.79 * s
      if (Math.abs(z + 39) < 3 || Math.abs(z + 94) < 3 || Math.abs(z + 166) < 3) continue
      k.cyl(x, B + 1.66, z, 0.088, 3.39, rivet, plate)
      k.box(x - s * 0.42, B + 3.36, z, 0.96, 0.087, 0.091, red, plate)
      k.box(x - s * 0.75, B + 3.26, z, 0.53, 0.16, 0.37, iron, plate)
      k.box(x - s * 0.75, B + 3.16, z, 0.49, 0.062, 0.29, glow, 1)
      k.lamp(x - s * 0.75, B + 3.1, z, glow, 2, 6)
      k.part('plane', x - s * 0.75, B + 1.93, z, 2.21, 2.62, 1, glow, 10)
    }
  }
  // Upper bazaar and thermal court share the same salvaged homes.
  for (const s of sides) {
    for (const z of [45, 88, 162, 190]) {
      for (const base of [18, 57, 113]) block(s, z, 26.9, base, 5, 6.7)
    }
    for (let i = 0; i < 4; i++) block(s, 16 + i * 8.29, 13.22, i === 0 ? 8 : 0, 6, 7.61)
  }
  function rope(z, y, sgn, linen = true) {
    const a = V(-19, B + y, z),
      b = V(19, B + y + sgn * 2.81, z + sgn * 5.9)
    const sag = rand(1.38, 3.61)
    k.wire(a, b, sag, 0.068, coal, plate, 15)
    k.wire(a.clone().add(V(0, 0.46, 0.32)), b, sag * 0.82, 0.041, iron, plate, 15)
    if (!linen) return
    for (let j = 0; j < 21; j++) {
      const f = 0.092 + j * 0.037
      if (rand(0, 1) < 0.31) continue
      const p = a.clone().lerp(b, f)
      const h = rand(0.74, 1.71),
        w = rand(0.59, 1.47)
      p.y -= sag * 4 * f * (1 - f) + h * 0.5
      k.part(
        'plane',
        p.x,
        p.y,
        p.z,
        w,
        h,
        1,
        pick([wine, slate, tin, sea, bone, red]),
        6,
        rot(0.03, -sgn * 0.15, rand(-0.13, 0.13)),
      )
      if (j % 3 === 0) k.box(p.x, p.y + h * 0.26, p.z, w * 1.36, 0.33, 0.066, tin)
    }
  }
  for (let j = 0; j < 15; j++) {
    const z = -4 - j * 12.76
    if (z > -69 && z < -39) continue
    rope(z, rand(9.8, 15) + (z > -103 && z < -52 ? 12 : 0), j % 2 ? -1 : 1, j % 3 !== 2)
    rope(z, rand(23, 36), 1, false)
  }
  rope(31, 13, 1)
  rope(92, 23, -1)
  // Trussed civil passages above the working docks.
  for (const [z, y] of [
    [-26, 19],
    [-97, 17],
    [-124, 11],
    [-159, 23],
    [-186, 8],
    [-214, 15],
    [27, 19],
    [52, 31],
    [91, 17],
    [89, 77],
    [177, 35],
  ]) {
    const w = z === 27 ? 12 : 21
    k.box(0, B + y - 0.2, z, w * 2, 0.37, 3.63, iron, plate)
    for (const s of sides) {
      const a = z + s * 1.78
      k.box(0, B + y - 1.59, a, w * 2, 0.23, 0.21, iron, plate)
      for (const h of [0.44, 1.04]) k.box(0, B + y + h, a, w * 2, 0.064, 0.08, iron, plate)
      for (let j = -11; j <= 11; j++) {
        const x = (w * j) / 11
        k.box(x, B + y + 0.29, a, 0.082, 1.5, 0.083, rivet, plate)
        if (j < 11)
          k.bar(
            V(x, B + y - (j % 2 ? 0.11 : 1.58), a),
            V(x + w / 11, B + y - (j % 2 ? 1.58 : 0.11), a),
            0.151,
            iron,
            plate,
            null,
            0.13,
          )
        if (j % 6 === 0) k.box(x, B + y - 0.27, a, 0.87, 0.135, 0.25, glow, 84)
      }
    }
    person(k, { p: V(-w * 0.65, B + y, z), end: V(w * 0.72, B + y, z), c: rust })
  }
  // Old sewers run straight through the pilings. A hydraulic plume bends
  // from each mouth and breaks under the boards into the phosphorescent cut.
  for (let j = 0; j < 6; j++) {
    const z = -20 - j * 32
    for (const s of sides) {
      k.cyl(s * 13.33, B - 1.91, z, 1.94, 6.97, iron, plate, rot(0, 0, H))
      k.cyl(s * 9.91, B - 1.91, z, 2.33, 0.34, rivet, plate, rot(0, 0, H))
      k.cyl(s * 9.71, B - 1.91, z, 1.78, 0.099, coal, plate, rot(0, 0, H))
      k.part('spill', s * 9.67, B - 3.18, z, 1.32, 2.44, 1.32, j % 3 === 0 && s === 1 ? amber : mint, flow)
      k.steam.push(V(s * 7.46, B - 3.76, z))
      k.sound(s * 9.14, B - 0.97, z, 'sluice', 14)
    }
  }
  // Suspended overspill pipes bridge the air gap above the quays.
  for (const [s, z, h] of [
    [1, -16, 7.46],
    [-1, -89, 6.32],
    [1, -143, 5.72],
    [-1, -156, 11.43],
    [-1, 32, 8.8],
    [1, 38, 12.7],
  ]) {
    const tint = s === 1 ? mint : amber
    k.cyl(14.76 * s, B + h, z, 1.92, 11.1, iron, plate, rot(0, 0, H))
    for (let j = 0; j < 5; j++) {
      const x = (9.13 + j * 2.1) * s
      k.cyl(x, B + h, z, 2.22, 0.33, rivet, plate, rot(0, 0, H))
      if (j === 1 || j === 3) k.cyl(x, B + h + 2.76, z, 0.17, 6.06, iron, plate)
    }
    k.cyl(8.93 * s, B + h, z, 1.81, 0.12, coal, plate, rot(0, 0, H))
    k.part('spill', 8.87 * s, B + (h - 4.22) / 2, z, 1.13, h + 4.22, 1.13, tint, flow)
    for (let j = 0; j < 4; j++) k.steam.push(V(s * 6.57 + rand(-0.55, 0.55), B - 3.87, z + rand(-1, 1)))
    k.sound(11 * s, B + 2, z, 'sluice', 16)
  }

  // Night shift. The two ends of the bend echo the same bell.
  for (const s of sides) {
    for (let j = 0; j < 7; j++) {
      const z = -12 - j * 22
      person(k, {
        p: V(s * rand(12.38, 13.8), B, z),
        end: V(s * 13.12, B, z - 18),
        c: pick([sea, iron, rust, wine, bone]),
        parasol: j % 4 === 2,
        col: glow,
      })
    }
    person(k, { p: V(s * 8, B, -39), end: V(-s * 7, B, -39), c: sea })
    person(k, { p: V(s * 9, B + 12, -76), end: V(-s * 6, B + 12, -76), c: tin })
  }
  for (const [x, z, a] of [
    [6, 0.81, Math.PI],
    [-8.5, 0.71, Math.PI],
    [12.34, -29, -H],
    [-12.63, -132, H],
    [16.41, -54.3, H],
    [-2.26, -37.84, 0],
    [0.02, -167.1, Math.PI],
  ]) {
    person(k, { p: V(x, B, z), a, c: pick(paint), role: 'read' })
  }
  sign(-16, B + 3.73, -6, 3.95, 61)
  sign(15.72, B + 3.06, -53, 3.51, 57, -H)
  supper(k, solid)
  sign(0, B + 2.66, -168, 3.19, 60)
  sign(-6.66, B + 2.36, 0.02, 3.61, 56)
  for (const [x, z, h] of [
    [-17.81, -6, 3.7],
    [-14.21, -6, 3.7],
    [-6.66, 0, 2.02],
    [0, -168, 2.7],
  ])
    k.cyl(x, B + h * 0.5, z, 0.13, h, iron, plate)
  k.sound(17, B + 1.4, -53, 'stove', 11)
  for (const [x, z] of [
    [-3.15, 0.46],
    [3.68, -167.1],
  ]) {
    const bell = switchAt(x, B, z, 0, glow, 'Ring the tide bell', 'tide', (time) => {
      k.depth.tide = time
      k.uniforms.tideBell.value = time
      return 'One lantern for each house still awake.'
    })
    bell.building = false
    k.part('ring', x, B + 1.52, z, 1.14, 1.14, 0.87, brass, plate)
  }
  lanternWard(k, nav)
  foundry(k, rand)
  ritual(k, rand)
}

// The night crew pays a bowl forward. Warm light follows the tray from the stove.
function supper(k, solid) {
  const c = V(16.26, B, -52.39)
  k.box(c.x, B + 1.01, c.z, 1.31, 0.122, 2.31, tin, plate)
  solid(c.x, B, c.z, 1.31, 2.32)
  for (const z of [-53.27, -51.45]) {
    k.cyl(c.x, B + 0.49, z, 0.103, 0.986, rivet, plate)
    k.cyl(c.x, B + 0.091, z, 0.53, 0.14, iron, plate)
  }
  k.cyl(16.53, B + 1.34, -51.68, 0.56, 0.53, coal, plate)
  k.cyl(16.53, B + 1.61, -51.68, 0.57, 0.032, brass, plate)
  k.cyl(16.53, B + 1.66, -51.68, 0.13, 0.057, coal, plate)
  const m = new T.Matrix4(),
    light = k.lamp(c.x, B + 1.5, c.z, amber, 1.27, 2.2)
  k.box(0, 0, 0, 0.94, 0.061, 0.78, iron, plate, 0, m)
  k.part('taper', 0, 0.164, 0, 0.49, 0.257, 0.49, tin, plate, rot(Math.PI), m)
  k.cyl(0, 0.292, 0, 0.442, 0.025, mul(glow, 0.54), 1, 0, m)
  for (let j = 0; j < 7; j++)
    k.ball(0.129 * Math.cos(j), 0.316, 0.129 * Math.sin(j), 0.067, 0.035, 0.071, j % 2 ? red : sea, 0, 0, m)
  for (const s of sides)
    k.bar(V(-0.092, 0.314, 0.037 * s), V(0.286, 0.558, 0.056 * s), 0.019, brass, plate, m)
  let served = -100,
    shift = 0
  k.actions.push({
    pos: c,
    aim: c.clone().add(V(0, 1.4, 0)),
    range: 3.45,
    size: 0.78,
    text: 'Take a bowl of ginger broth',
    sound: 'stove',
    active: () => k.uniforms.streetTime.value - served > 7,
    use(t) {
      served = t
      const story = [
        'The ferry crew left this one for you.',
        'The ginger grows in the warm pipes under Pier Nine.',
        'Your second bowl pays for the next stranger.',
      ]
      return story[shift++ % story.length]
    },
  })
  k.steam.push(V(16.51, B + 1.62, -51.68))
  k.pads.push((t) => {
    const d = t - served,
      v = smoothstep(d, 0, 0.8) * (1 - smoothstep(d, 5.9, 7))
    const x = 16.36 - 0.97 * v
    m.makeTranslation(x, B + 1.11 + 0.11 * v, c.z)
    light.pos.x = x
    light.power = 0.13 + v * 0.32
  })
}
function ritual(k, rand) {
  const lamps = []
  k.actor = 'bellkeepers'
  k.groups.set(k.actor, new T.Box3(V(-27, B, -197), V(27, B + 83, 20)))
  for (let i = 0; i < 204; i++) {
    // Launch in the gaps between bridges. The station releases from
    // the east bank only, clear of the projecting landing drum.
    const z = rand(-178, -2)
    const x = z < -42 && z > -67 ? rand(2.3, 8.4) : rand(-9.2, 9.2)
    if ([-26, -39, -76, -94, -97, -124, -159, -166].some((w) => Math.abs(w - z) < 3.4)) {
      i--
      continue
    }
    const w = rand(0.18, 0.52),
      m = new T.Matrix4()
    const col = i % 5 ? amber : mint
    lamps.push({ x, z, m, speed: rand(1.15, 3.11), wait: rand(0, 5), a: rand(0, TAU) })
    k.cyl(0, 0, 0, w, w * 1.57, col, 1, 0, m)
    for (const j of sides) k.cyl(0, j * 0.76 * w, 0, w * 1.02, w * 0.135, black, 0, 0, m)
    k.cyl(0, -w, 0, 0.025, w * 0.68, red, 0, 0, m)
  }
  k.actor = null
  k.pads.push((t, p) => {
    if (p.y > B + 190) return
    // Keep the relay stored until its sender reaches the river.
    if (k.depth.sunMail && p.y < B + 12 && p.z < 24 && p.z > -181 && Math.abs(p.x) < 26) {
      k.depth.sunMail = false
      k.depth.delivery = t
      k.depth.tide = t - 0.6
      k.uniforms.tideBell.value = k.depth.tide
    }
    const dt = t - k.depth.tide
    for (const { x, z, m, speed, wait, a } of lamps) {
      const age = dt - wait + z * 0.068
      if (age < 0 || age > 32) {
        m.makeTranslation(x, B - 9, z)
        continue
      }
      const s = 0.03 + 0.97 * smoothstep(age, 0, 0.74) * (1 - smoothstep(age, 26, 32))
      m.makeScale(s, s, s).setPosition(
        x + 1.47 * Math.cos(a + age * 0.39),
        B - 3.84 + age * speed,
        z + Math.sin(age * 0.42 + a),
      )
    }
  })
}

// The iris is the bottom of the city's daylight collector. Its underside
// is readable through alternating open bays, far above the living quarters.
function foundry(k, r) {
  k.at(0, B + 93, -65, 0, () => {
    for (const [h, d, w] of [
      [31, 62, 13],
      [21, 56, 8],
      [11, 46, 11],
      [6, 38, 4],
      [0, 29, 7],
      [-5, 18, 4],
      [-9, 11, 6],
    ]) {
      k.cyl(0, h, 0, d, w, slate, plate)
      k.cyl(0, h - w * 0.5, 0, d + 1.5, 0.81, tin, plate)
      k.part('ring', 0, h - w * 0.5 - 0.54, 0, d + 0.5, d + 0.5, 1.07, milk, 1, rot(H))
      k.part('ring', 0, h - w * 0.5 - 0.84, 0, d * 0.78, d * 0.78, 1.4, glow, 1, rot(H))
      for (let i = 0; i < 36; i++) {
        const a = (i * TAU) / 36
        k.at(0, h, 0, a, () => {
          k.box(0, 0, d * 0.5, 1.13, w, 1, rivet, plate)
          k.box(0, -w * 0.5 - 0.91, d * 0.438, 0.411, 0.71, d * 0.126, iron, plate)
          if (i % 3 === 0) {
            k.cyl(0, -w * 0.5 - 1.94, d * 0.443, 0.43, 3.8, brass, plate)
            k.cyl(0, -w * 0.5 - 2.97, d * 0.443, 0.23, 1.92, cream, 1)
          }
          k.box(0.72, 0.26, d * 0.506, 0.27, w * 0.68, 0.43, i % 4 ? milk : glow, 1)
        })
      }
    }
    for (let j = 0; j < 14; j++) {
      const a = (TAU * j) / 14,
        x = 10 * Math.cos(a),
        z = 10 * Math.sin(a)
      k.cyl(x, -7, z, 1.12, 13.23, rivet, plate)
      k.cyl(x, -14, z, 0.73, 1.83, cream, 1)
      k.part('plane', x, -27, z, 8.4, 27, 0.12, milk, 10, -a + H)
    }
    k.cyl(0, -16, 0, 2.19, 9, tin, plate)
    k.cyl(0, -20, 0, 1.73, 2.6, amber, 1)
    for (const s of sides) k.box(s * 29, 19, 0, 21, 9, 16, slate, 16)
  })
  // Exposed air handlers and their supply spines climb up the piers.
  k.actor = 'extractors'
  k.groups.set(k.actor, new T.Box3(V(-36, B, -189), V(36, B + 51, 100)))
  for (const s of sides)
    for (let i = 0; i < 8; i++) {
      const z = i < 6 ? -10 - 33 * i : i === 6 ? 45 : 88,
        h = B + (i % 2 ? 28 : 24) + s * 2
      const x = s * (i < 6 ? 14 : 24),
        d = 4.41
      const m = new T.Matrix4()
      k.box(x + 2.3 * s, h, z, 4.65, 5.34, 5.27, iron, plate)
      k.cyl(x, h, z, d, 0.39, coal, plate, rot(0, 0, H))
      k.part('ring', x - 0.43 * s, h, z, d, d, 2.3, rivet, plate, H)
      k.part('ring', x - 0.54 * s, h, z, d * 0.91, d * 0.91, 0.7, tin, plate, H)
      k.cyl(x - 0.5 * s, h, z, 0.88, 0.88, rivet, plate, rot(0, 0, H))
      for (let j = 0; j < 8; j++) {
        const a = (j * TAU) / 8
        k.box(0, 1.09 * Math.sin(a), 1.09 * Math.cos(a), 0.18, 0.59, 1.53, tin, plate, rot(-a, 0, 0.51), m)
        k.box(
          x - 0.58 * s,
          h + 0.94 * Math.sin(a),
          z + 0.94 * Math.cos(a),
          0.084,
          0.082,
          2.15,
          coal,
          plate,
          rot(-a),
        )
      }
      k.pads.push((t, p) => {
        if (p.y < B + 158) m.makeRotationX(t * (i % 2 ? 0.84 : -0.93)).setPosition(x - 0.31 * s, h, z)
      })
      for (let j = 0; j < 3; j++) {
        const X = x + s * (1.21 + j * 0.77),
          w = z + 2.61,
          d = 0.46 + j * 0.16
        k.cyl(X, h + 6, w, d, 17, j ? sea : red, plate)
        k.cyl((X + s * 24) * 0.5, h - 2.2, w, d, Math.abs(s * 24 - X), iron, plate, rot(0, 0, H))
        for (let k1 = 0; k1 < 5; k1++) k.cyl(X, h - 1 + k1 * 3.04, w, d + 0.16, 0.22, rivet, plate)
      }
      k.steam.push(V(x, h + 2.7, z + 2.31))
    }
  k.actor = null
  // Patched textile canopies and clusters of porcelain pendant bulbs.
  for (const side of sides)
    for (let i = 0; i < 18; i++) {
      const z = -8.31 - i * 8.82,
        y = B + r(3.23, 3.74)
      if (riverLots.some((b) => b.side === side && b.level === 0 && Math.abs(z - b.z) < 14)) continue
      if ((side < 0 && z > -46) || (side > 0 && z < -82 && z > -130)) continue
      const w = r(3.21, 6)
      const x = side * (17.82 + r(-0.61, 0.3))
      for (let j = 0; j < 6; j++) {
        const q = z + (w * (j - 2.5)) / 6
        k.box(x, y, q, 3.79, 0.073, w / 6 + 0.033, paint[(i + j) % 7], zinc, rot(0, 0, side * 0.19))
        k.part('plane', x - side * 1.86, y - 0.61, q, w / 6, 0.5, 1, paint[(i + j) % 7], 6, -H * side)
        k.cyl(x - side * 1.61, y - 0.77, q, 0.032, 1.02, iron)
        k.ball(x - side * 1.61, y - 1.26, q, 0.25, 0.45, 0.26, i % 3 ? glow : milk, 7)
      }
      k.lamp(x - side * 1.31, y - 1.07, z, i % 3 ? glow : milk, 3.21, 6.9)
      k.cyl(x, y + 0.6, z + w / 2, 0.087, 2.24, iron, plate)
      k.steam.push(V(x - 0.77 * side, B + 1.18, z))
    }
  ferries(k, r)
}

// A parallel lane of working skiffs below the passenger bridges.
function ferries(k, r) {
  k.actor = 'tenders'
  k.groups.set(k.actor, new T.Box3(V(-16, B - 3, -245), V(16, B + 32, 4)))
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1,
      m = new T.Matrix4()
    const c = i % 3 ? red : sea,
      y = 4.67
    k.box(0, 0, 0, 2.11, 0.63, 3.74, c, plate, 0, m)
    k.box(0, 0.48, -0.37, 1.78, 0.52, 1.96, coal, plate, 0, m)
    k.box(0, 0.55, -1.34, 1.45, 0.37, 0.044, milk, 1, 0, m)
    k.box(0, 0.82, -0.37, 1.88, 0.143, 2.12, iron, plate, 0, m)
    for (const u of sides) {
      k.box(u * 0.83, 0.085, -1.91, 0.42, 0.154, 0.08, cream, 1, 0, m)
      k.box(u * 0.83, 0.042, 1.91, 0.51, 0.14, 0.08, amber, 1, 0, m)
      k.box(u * 0.93, -0.15, 0, 0.28, 0.58, 3.89, coal, plate, 0, m)
      for (const v of sides) {
        k.cyl(u, -0.36, v * 1.2, 0.59, 0.35, iron, plate, 0, m)
        k.cyl(u, -0.57, v * 1.2, 0.51, 0.08, milk, 1, 0, m)
        k.part('plane', u, -1.39, v * 1.2, 0.74, 1.58, 1, milk, 10, 0.49, m)
      }
    }
    k.sound(0, B + y, 0, 'motor', 13)
    const audio = k.sounds.at(-1),
      speed = side > 0 ? 3.21 : 3.65
    k.pads.push((t, p) => {
      if (p.y > B + 132) return
      if (i >= Math.round(k.uniforms.density.value * 24)) {
        m.makeTranslation(0, -9999, 0)
        audio.pos.y = -9999
        return
      }
      const d = ((i % 4) * 57.75 + Math.floor(i / 4) * 28.875 + t * speed + 12) % 231
      const z = side === 1 ? -d : d - 231
      const x = side * (3.14 + 1.17 * Math.sin(d * 0.053 + i))
      const size = Math.max(0.001, smoothstep(d, 2, 12) * (1 - smoothstep(d, 218, 231)))
      const h =
        B +
        y +
        0.25 * Math.cos(t * 1.17 + i * 5) +
        2.29 * (1 - smoothstep(Math.hypot(x - p.x, B + y - p.y, z - p.z), 2, 10))
      m.makeRotationY(side === 1 ? 0 : Math.PI)
        .scale(V(size, size, size))
        .setPosition(x, h, z)
      audio.pos.set(x, h, z)
    })
  }
  k.actor = null
}
