import * as T from 'three'
import { V, random, TAU, smoothstep } from './flight.js'
import { tools, H } from './street/house.js'
import { rot, mul, bone, brass, cream, blue } from './street/kit.js'
import { person } from './street/people.js'

const U = 888,
  pi = Math.PI,
  sides = [-1, 1]
const shell = 110,
  gilt = 111,
  tile = 112,
  glass = 113,
  pool = 114,
  silk = 115,
  leaf = 116,
  enamel = 117,
  light = 118
const ivory = [0.89, 0.843, 0.707],
  pearl = [0.94, 0.956, 0.886],
  sand = [0.74, 0.532, 0.345],
  gold = [0.97, 0.62, 0.147]
const teal = [0.063, 0.341, 0.387],
  marine = [0.024, 0.136, 0.207],
  turquoise = [0.115, 0.696, 0.743],
  porphyry = [0.553, 0.139, 0.145]
const moss = [0.103, 0.29, 0.106],
  green = [0.237, 0.541, 0.137],
  saffron = [1.15, 0.419, 0.05],
  blossom = [1.013, 0.296, 0.268]
const plum = [0.435, 0.083, 0.186],
  sky = [0.24, 0.622, 0.731],
  sun = [1.81, 1.08, 0.473]
const flat = rot(H)
const spot = (x, z, y = 0) => V(x, y + U, z)

export function meridian(k, nav) {
  const rng = random(856407),
    pick = (a) => a[Math.floor(rng(0, a.length))]
  const { floor, solid, switchAt, sign } = tools(k, nav)
  const memory = k.depth
  memory.open = false
  memory.foldStart = 0
  memory.opened = memory.whistle = memory.juice = -200
  memory.delivery = -200
  const region = nav.region,
    acoustic = nav.acoustics
  nav.region = (p) => {
    if (p.y < U - 0.001 || p.y > U + 12.1) return region(p)
    if (p.y > U + 0.2) return 'High Table'
    if (Math.abs(p.z + 52) < 11 && p.x > -48 && p.x < -12) return 'The Reed'
    if (Math.abs(p.z + 52) < 11 && p.x > 28 && p.x < 61) return 'Salt Baths'
    if (p.x > 93 && p.z < -80) return 'Corona Pier'
    if (p.x > 59) return 'The Rookery'
    if (p.x < -46) return 'Saffron Arcade'
    if (p.z < -80) return 'Solar Court'
    if (p.z < -22) return 'Petal Bridges'
    return 'Meridian'
  }
  nav.acoustics = (p) => {
    if (
      Math.abs(p.y - U) < 12 &&
      Math.abs(p.z + 52) < 11 &&
      ((p.x > -48 && p.x < -12) || (p.x > 28 && p.x < 61))
    ) {
      const level = smoothstep(Math.min(11 - Math.abs(p.z + 52), Math.abs(p.x - 8) - 20), 0, 5)
      return { amount: level * 0.67, hall: level * 0.93 }
    }
    if (p.y < U - 1 || p.y > U + 13 || p.x > -50) return acoustic(p)
    const reach = smoothstep(Math.min(-53 - p.x, p.x + 82, p.z + 92, -24 - p.z), 0, 6)
    return { amount: reach * 0.62, hall: reach * 0.81 }
  }

  function round(x, y, z, d, h, c = ivory, m = shell, angle = 0) {
    k.part('round', x, y, z, d, h, d, c, m, angle)
  }
  function loop(x, y, z, d, t = 0.85, c = gold, m = gilt, q = flat, motion = null) {
    k.part(d > 8 ? 'halo' : 'ring', x, y, z, d, d, t, c, m, q, motion)
  }
  function block(x, y, z, w, h, d, c = ivory, m = shell, q = 0) {
    k.box(x, y, z, w, h, d, c, m, q)
  }
  function arc(at, count, size, color = gold, mat = gilt, w = 0) {
    let a = at(0)
    for (let j = 1; j <= count; j++) {
      const b = at(j / count)
      k.bar(a, b, size, color, mat, null, w)
      a = b
    }
  }
  function deck(x, X, z, Z, h = 0, c = ivory) {
    floor(x, X, z, Z, U + h, c, tile)
    nav.elevations.add(U + h)
    const u = (x + X) / 2,
      v = (z + Z) / 2,
      w = X - x,
      d = Z - z
    block(u, U + h - 0.68, v, w, 1.06, d)
    block(u, U + h - 0.66, v, w + 0.14, 0.128, d + 0.14, gold, gilt)
    block(u, U + h - 1.55, v, w * 0.971, 0.72, d * 0.982, marine, enamel)
  }
  function rail(x, z, X, Z, h = 0) {
    const d = Math.hypot(x - X, z - Z),
      a = Math.atan2(z - Z, X - x)
    for (const [y, t, c, m] of [
      [0.11, 0.25, ivory, shell],
      [0.26, 0.046, gold, gilt],
      [0.902, 0.047, gold, gilt],
      [1.03, 0.087, gold, gilt],
    ]) {
      block((x + X) / 2, U + y + h, (z + Z) / 2, d, t, t, c, m, a)
    }
    const count = Math.ceil(d / 2.22)
    for (let i = 0; i <= count; i++) {
      const u = x + ((X - x) * i) / count,
        v = z + ((Z - z) * i) / count
      block(u, U + 0.56 + h, v, 0.072, 0.883, 0.074, gold, gilt, a)
      if (i % 3 === 0) k.ball(u, U + 1.067 + h, v, 0.178, 0.156, 0.178, cream, light)
    }
    k.part('plane', (x + X) / 2, U + 0.516 + h, (z + Z) / 2, d, 0.764, 1, teal, 9, a)
    solid((x + X) / 2, U + h, (z + Z) / 2, Math.abs(X - x) + 0.064, Math.abs(Z - z) + 0.064)
  }
  function control(x, z, y, a, title, sound, act) {
    const b = switchAt(x, U + y, z, a, sun, title, sound, act)
    b.building = false
    loop(x, U + y + 0.05, z, 1.38, 0.47, gold, gilt)
    return b
  }
  // A ribbon section shares its exact grade with the atlas and foot controller.
  function span(a, b, width, name) {
    const delta = b.clone().sub(a),
      length = Math.hypot(delta.x, delta.z)
    const cos = delta.x / length,
      sin = delta.z / length
    const dir = delta.clone().normalize(),
      side = V(-sin, 0, cos),
      up = side.clone().cross(dir)
    const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(dir, up, side))
    const mid = a.clone().lerp(b, 0.5),
      half = length / 2 + 0.09,
      r = width / 2
    const x = mid.x,
      z = mid.z,
      h = mid.y
    nav.paths.push({
      x,
      z,
      h,
      cos,
      sin,
      span: name,
      half,
      w: r,
      x1: Math.min(a.x, b.x) - r,
      x2: Math.max(a.x, b.x) + r,
      z1: Math.min(a.z, b.z) - r,
      z2: Math.max(a.z, b.z) + r,
      grade: (u, v) => h + (delta.y / length) * ((u - x) * cos + (v - z) * sin),
    })
    for (const [dy, d, w, c, m] of [
      [-0.17, 0.34, width, ivory, tile],
      [-0.62, 0.62, width - 0.29, pearl, shell],
      [-1, 0.23, width * 0.61, gold, gilt],
    ]) {
      block(x, h + dy, z, delta.length() + 0.22, d, w, c, m, q)
    }
    for (const s of sides) {
      if (name === 'Petal Bridges' && s === Math.sign(x - 8) && z < -44 && z > -60) continue
      for (const [dy, w, c, m] of [
        [1.02, 0.08, gold, gilt],
        [0.92, 0.03, cream, light],
        [0.27, 0.079, gold, gilt],
        [-0.25, 0.127, teal, enamel],
      ]) {
        const at = side
          .clone()
          .multiplyScalar((r - 0.066) * s)
          .add(V(0, dy, 0))
        k.bar(at.clone().add(a), at.clone().add(b), w, c, m)
      }
      const p = side
        .clone()
        .multiplyScalar((r - 0.066) * s)
        .add(a)
      block(p.x, p.y + 0.51, p.z, 0.088, 1.08, 0.088, gold, gilt)
      k.part(
        'plane',
        x + side.x * r * s,
        h + 0.52,
        z + side.z * r * s,
        delta.length() + 0.07,
        0.83,
        1,
        teal,
        9,
        q,
      )
    }
  }
  function ribbon(at, w, count, name) {
    const pts = []

    for (let j = 0; j <= count; j++) {
      const p = at(j / count)
      if (j) {
        span(pts[j - 1], p, w, name)
      }
      pts.push(p)
    }
    return pts
  }
  // Station arcade, twin cantilevers, two wings, and a roof walk above the heliostat.
  deck(-14, 30, -22, 16)
  deck(-25, 41, -115, -81)
  deck(-82, -48, -101, -21)
  deck(61, 105, -80, -21)
  deck(61, 87, -101, -80)
  deck(87, 107, -84, -80)
  for (const [x, X] of [
    [-48, -25],
    [41, 61],
  ]) {
    deck(x, X, -96, -89)
    for (const z of [-96, -89]) rail(x, z, X, z)
    for (const z of [-95, -90])
      arc((t) => V(x + t * (X - x), U - 7 + 5.77 * Math.sin(t * pi), z), 18, 0.54, ivory, shell)
  }
  for (const s of sides) {
    const path = ribbon(
      (t) => spot(8 + s * (6 + 14 * Math.sin(t * pi)), -22 - t * 59),
      6.74,
      46,
      'Petal Bridges',
    )
    // Suspended catenaries catch the light below the crossing.
    for (let j = 0; j < 46; j++) {
      const at = (i) => path[i].clone().add(V(-s * 1.71, -1.05 - 6.3 * Math.sin((i * pi) / 46), 0))
      k.bar(at(j), at(j + 1), 0.28, gold, gilt)
      if (j % 2 === 0) k.bar(at(j), path[j].clone().add(V(-s * 1.71, -0.36, 0)), 0.096, ivory, shell)
    }
    for (let j = 1; j < 5; j++) {
      const line = new T.CatmullRomCurve3(path)
      const pts = line.getPoints(64)
      for (const p of pts) p.x += (j - 2.5) * 1.03
      if (j % 2 === 0) pts.reverse()
      const length = line.getLength()
      person(k, {
        p: pts[0],
        end: pts.at(-1),
        route: { pts, length },
        c: pick([bone, marine, porphyry, teal]),
        col: cream,
      })
    }
    // Swung side approaches to the sheltered neighborhoods.
    const x = s === 1 ? 30 : -14,
      X = s === 1 ? 61 : -48
    ribbon(
      (t) => spot(x + (X - x) * t, -9 - 19 * t + 4 * Math.sin(t * pi)),
      7.2,
      26,
      s === 1 ? 'Rookery Way' : 'Saffron Way',
    )
    const u = 8 + 25 * s
    ribbon((t) => spot(u, -115 - 43 * t, t * 12), 5, 21, 'High Table')
    deck(u - 4, u + 4, -167, -158, 12)
  }
  deck(-13, 29, -167, -158, 12)
  for (const [x, X] of [[-21, 37]]) rail(x, -167, X, -167, 12)
  rail(-14.25, -158, -10, -158, 12)
  rail(26, -158, 30.29, -158, 12)
  // The belvedere returns along a floating balcony facing the flower.
  deck(-10, 26, -158, -118, 12)
  for (const x of [-10, 26]) rail(x, -157, x, -118, 12)
  rail(-10, -118, 26, -118, 12)
  rail(-14, 16, 5.8, 16)
  rail(10.2, 16, 30, 16)
  for (const x of [-14, 30]) {
    rail(x, -22, x, -13.25)
    rail(x, -4.73, x, 16)
  }
  for (const z of [-22, -81]) {
    for (const [x, X] of [
      [-14, -2.5],
      [6.5, 9.5],
      [18.5, 30],
    ])
      rail(x, z, X, z)
  }
  for (const s of sides) {
    const u = s > 0 ? 41 : -25
    rail(u, -115, u, -96)
    rail(u, -89, u, -81)
    rail(u, -81, u - s * 9, -81)
  }
  for (const [x, X] of [
    [-25, -20],
    [-13, 29],
    [37, 41],
  ])
    rail(x, -115, X, -115)
  for (const [x, X] of [
    [-82, -48],
    [61, 105],
  ])
    rail(x, -21, X, -21)
  for (const x of [-48, 61]) {
    rail(x, -89, x, -62)
    rail(x, -43, x, -33)
    rail(x, -101, x, -96)
  }
  rail(-82, -101, -48, -101)
  rail(61, -101, 87, -101)
  rail(-82, -101, -82, -21)
  rail(105, -80, 105, -21)
  rail(87, -101, 87, -84)
  // Gold-veined marble runnels mark the ceremonial axis.
  for (const s of sides) {
    const x = 8 + 7.51 * s
    block(x, U + 0.146, -11.62, 6.29, 0.28, 16.18, pearl)
    block(x, U + 0.316, -11.62, 6.17, 0.079, 16.09, gold, gilt)
    block(x, U + 0.339, -11.62, 5.97, 0.092, 15.87, [0.04, 0.524, 0.633], pool)
    solid(x, U, -11.62, 6.2, 16.2)
    for (let j = 0; j < 4; j++) {
      const z = -5.64 - j * 3.97
      round(x, U + 0.442, z, 0.84, 0.28, gold, gilt)
      loop(x, U + 0.646, z, 1.12, 0.69, pearl, shell)
      k.ball(x, U + 0.698, z, 0.37, 0.41, 0.37, turquoise, light)
      k.sound(x, U + 1.21, z, 'spring', 8)
    }
  }
  // The tramway of descending light sits over a pool you can walk around.
  round(8, U + 0.157, -100, 9.38, 0.42, pearl)
  round(8, U + 0.374, -100, 8.93, 0.13, [0.04, 0.447, 0.48], pool)
  loop(8, U + 0.408, -100, 9.18, 1.24)
  solid(8, U, -100, 9.17, 9.17)
  const device = control(8, -93, 0, 0, 'Unfold the heliograph', 'heliograph', (t) => {
    memory.foldStart = k.uniforms.solstice.value.x
    memory.open = !memory.open
    memory.opened = t
    device.text = memory.open ? 'Fold the heliograph' : 'Unfold the heliograph'
    // The lower tide bell and the solar relay share one optical line.
    if (memory.open) {
      memory.sunMail = true
    }
    return memory.open
      ? 'Sunlight sent. Watch the canal on your return to Bellwater.'
      : 'The mirrors fold back to face the sun.'
  })
  control(8, -119.5, 12, pi, 'Turn the sun mirrors', 'heliograph', device.use)
  control(82, -49, 0, 0, 'Call the sunbirds', 'sunbirds', (t) => {
    memory.whistle = t
    return 'They remember every voice that called them home.'
  })
  sign(10.47, 260.93, 13, 3.86, 64, pi, cream)
  k.cyl(10.47, 259.43, 13, 0.068, 2.88, brass)
  // The lower greenhouse carries the same gold and ceramic details.
  for (const x of [-15.4, 9.5])
    for (let j = 0; j < 4; j++) {
      const z = -54 + j * 7
      round(x, 258.42, z, 1.35, 0.83, pearl)
      round(x, 258.72, z, 1.38, 0.09, gold, gilt)
      solid(x, 258, z, 1.36, 1.36)
      citrus(x, 258.83, z, 1.66, j % 3 === 0)
    }

  observatory()
  palace()
  canopy()
  heliograph()
  quarter()
  birds()

  // Each bough bears translucent blossom tips or hanging orange clusters.
  function citrus(x, y, z, h, pink = false) {
    const wood = [0.265, 0.122, 0.063]
    const at = (a, r, v) => V(x + h * r * Math.sin(a), y + h * v, z + h * r * Math.cos(a))
    const root = at(0, 0, 0),
      fork = at(2.1, 0.052, 0.35)
    k.bar(root, fork, 0.089 * h, wood, shell)
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4,
        r = 0.35 - j * 0.033,
        b = at(a, r * 0.6, 0.44 + j * 0.023),
        tip = at(a + 0.21, r, 0.61 + j * 0.045)
      k.bar(fork, b, (0.042 - j * 0.002) * h, wood, shell)
      k.bar(b, tip, 0.023 * h, wood, shell)
      for (let i = 0; i < 6; i++) {
        const { x, y, z } = tip
          .clone()
          .add(V(rng(-0.14, 0.14), rng(-0.074, 0.092), rng(-0.14, 0.14)).multiplyScalar(h))
        const c = pink
          ? pick([blossom, [0.93, 0.16, 0.235], [1.15, 0.55, 0.43], plum])
          : pick([moss, green, [0.13, 0.359, 0.18], [0.424, 0.612, 0.116]])
        k.part(
          'leaf',
          x,
          y,
          z,
          h * rng(0.21, 0.35),
          h * rng(0.126, 0.31),
          h * 0.268,
          mul(c, rng(0.74, 1.38)),
          leaf,
          rot(rng(-0.6, 0.6), a),
        )
        if (i % 2 === 0) {
          if (!pink) k.ball(x, y - 0.11 * h, z, h * 0.05, h * 0.051, h * 0.05, saffron, light)
          else
            k.part('leaf', x, y + 0.092 * h, z, h * 0.136, h * 0.08, h * 0.118, [1.33, 0.616, 0.57], leaf, a)
        }
      }
    }
  }
  function planter(x, z, h, pink, y = U) {
    const d = h * 0.64
    round(x, y + 0.33, z, d, 0.645, pearl)
    for (const dy of [0.074, 0.51, 0.66]) round(x, y + dy, z, d + 0.054, 0.049, gold, gilt)
    round(x, y + 0.66, z, d - 0.143, 0.067, moss, leaf)
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4
      k.part(
        'leaf',
        x + d * 0.39 * Math.sin(a),
        y + 0.74,
        z + d * 0.39 * Math.cos(a),
        d * 0.28,
        rng(0.21, 0.48),
        d * 0.242,
        pick([green, moss, teal]),
        leaf,
        rot(0.54, a),
      )
    }
    citrus(x, y + 0.64, z, h, pink)
    solid(x, y, z, d, d)
  }
  function garland(x, y, z, l) {
    for (let i = 0; i < 6; i++) {
      k.part(
        'leaf',
        x + rng(-0.36, 0.36),
        y - l * 0.14 * i,
        z + rng(-0.32, 0.32),
        1.52 - i * 0.21,
        l * 0.37,
        1.5 - i * 0.19,
        pick([moss, green, [0.196, 0.42, 0.211]]),
        leaf,
        rot(0.15, i, 0.26),
      )
    }
  }
  function around(n, fn) {
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n
      fn(Math.sin(a), Math.cos(a), a, i)
    }
  }
  function observatory() {
    // The first orchard is a night garden. Its gardeners work under the
    // little planetarium which forecasts the light in the public square.
    for (const s of sides) {
      const x = -3 + s * 8.27
      for (const z of [-52.3, -32.13]) cafe(x, z, 258, s > 0 ? teal : porphyry, false)
      resident(x, -39, -s * H, 'read', null, 258)
      resident(x, -44, -s * H, 'wait', null, 258)
      resident(x - s * 3.34, -29, pi, 'wait', V(x - s * 3.34, 258, -58), 258)
      for (let i = 0; i < 6; i++) {
        const z = -58 + i * 5.74
        round(-3 + 15 * s, 260.18, z, 2.71, 0.34, teal, enamel)
        for (const h of [263, 267, 270]) loop(-3 + 15 * s, h, z, 3.82, 2.21, gold, gilt)
        const u = -3 + 11.74 * s
        round(u, 270, z, 0.044, 7.41, gold, gilt)
        k.ball(u, 266.4, z, 0.57, 1.07, 0.57, sun, light)
        loop(u, 266.4, z, 1.59, 0.93, gold, gilt, 0.71 * s)
      }
    }
    k.actor = 'clockwork'
    k.groups.set(k.actor, new T.Box3(V(-13, 258, -51), V(8, 280, -38)))
    const planets = []
    for (let j = 0; j < 8; j++) {
      const m = new T.Matrix4(),
        r = 1.55 + j * 0.46
      const c = pick([teal, pearl, porphyry, sky])
      k.ball(r, 0, 0, 0.633, 0.633, 0.633, c, enamel, 0, m)
      loop(r, 0, 0, 1.07, 0.571, gold, gilt, rot(1.1, j), m)
      loop(0, 0, 0, r * 2, 0.617, gold, gilt, flat, m)
      planets.push(m)
    }
    k.actor = null
    k.ball(-3, 263.64, -43, 1.74, 1.74, 1.74, sun, light)
    k.pads.push((t, p) => {
      if (Math.abs(p.y - 258) > 142) return
      planets.forEach((m, j) =>
        m
          .makeRotationFromQuaternion(
            rot(0.36 * Math.cos(j + t * 0.17), (t * 0.56) / (j + 1) + j, 0.38 * Math.sin(j + t * 0.21)),
          )
          .setPosition(-3, 263.64, -43),
      )
    })
    // Suspended specimens on High Table preserve the two colours of the lower canal.
    for (const s of sides) {
      for (let j = 0; j < 5; j++) {
        const x = 8 + s * 4.35,
          z = -129.73 - j * 5.54
        round(x, 900.5, z, 1.28, 0.97, teal, enamel)
        for (const h of [900.12, 900.92, 902.76]) round(x, h, z, 1.43, 0.097, gold, gilt)
        for (const d of sides) round(x + 0.59 * d, 901.86, z, 0.043, 1.78, gold, gilt)
        k.part('round', x, 901.86, z, 1.219, 1.764, 1.22, turquoise, 9)
        around(7, (f, g, a, i) => {
          const u = x + f * 0.25,
            v = z + g * 0.25
          k.part('leaf', u, 901.49, v, 0.192, 0.897, 0.214, j % 2 ? porphyry : moss, leaf, rot(0.152, a))
          k.ball(
            u,
            901.95 + 0.14 * Math.cos(a * 3),
            v,
            0.249,
            0.183,
            0.249,
            j % 2 ? saffron : turquoise,
            light,
          )
        })
        loop(x, 902.47, z, 1.1, 0.51, cream, light, rot(H + 0.13))
        solid(x, 900, z, 1.35, 1.35)
        if (j % 2) resident(x - s * 1.41, z, s * H, 'read', null, 900)
      }
    }
  }
  // At the widest part of the petal both walls open. The bridge runs
  // inside the tower and a transverse public passage joins the next street.
  function bridgeHall(s) {
    const west = s < 0,
      id = west ? 86 : 87,
      cx = 8 + 40 * s,
      Z = -52,
      outer = west ? -48 : 61
    const start = 8 + 19.76 * s
    const left = Math.min(start, outer),
      right = Math.max(start, outer)
    const w = right - left,
      center = (right + left) * 0.5
    // Avoid coplanar inlay where the curved bridge overlaps the stone apron.
    floor(left, right, -64, -41, U - 0.026, pearl, tile)
    nav.paths.at(-1).h = U
    block(center, U - 1.41, Z, w, 2.27, 22.86, pearl)
    block(center, U - 2.47, Z, w + 0.19, 0.221, 22.97, gold, gilt)
    round(cx, U - 68, Z, 19, 131, marine, glass)
    for (let j = 0; j < 6; j++) {
      round(cx, U - 6 - 9 * j, Z, 24 - j * 0.785, 1.41, pearl)
      round(cx, U - 6.8 - 9 * j, Z, 24.21 - j * 0.785, 0.181, gold, gilt)
    }
    for (const z of [-64, -41]) {
      const x = 8 + s * 25.42
      const u = (x + outer) * 0.5,
        d = Math.abs(x - outer)
      block(u, U + 0.351, z, d, 0.701, 0.52, pearl)
      solid(u, U, z, d, 0.53)
      block(u, U + 0.76, z, d, 0.073, 0.67, gold, gilt)
      k.part('plane', u, U + 4.36, z, d, 7.17, 1, teal, 9)
      for (let j = 0; j <= 10; j++) {
        const a = x + ((outer - x) * j) / 10
        round(a, U + 5.343, z, 0.22, 10.72, gold, gilt)
        if (j % 3 === 1) round(a, U + 4.61, z, 0.619, 9.381, ivory)
      }
      block(u, U + 8.63, z, d, 1.29, 0.75, pearl)
    }
    for (const u of [8 + 26 * s, cx, outer - 1.06 * s]) {
      arch(u, U, Z, 9, 5.13, H)
    }
    for (const d of sides) {
      const a = 8 + s * 24.19
      const z = Z + 8.61 * d
      planter(a, z, 3.44, !west)
      arc((t) => spot(8 + s * (12 + 14 * t), z, 3.46 + 13.24 * Math.sin(t * pi)), 24, 0.48, pearl, shell)
    }
    for (let j = 0; j < 8; j++) {
      const x = left + ((j + 0.5) * w) / 8
      block(x, U + 14.72, Z, w / 8 - 0.092, 0.38, 23.11, j % 3 === 0 ? ivory : teal, j % 3 === 0 ? shell : 9)
      block(x + w / 16, U + 14.64, Z, 0.217, 0.57, 23.41, gold, gilt)
    }
    for (const dir of sides) {
      const u = 8 + s * (dir > 0 ? 26 : west ? 54.8 : 51.6)
      sign(u, U + 3.66, Z, 4.22, id, dir * -s * H, bone)
      // Read the name of the next neighbourhood on the way out.
      const onward = dir > 0 ? 62 : west ? 65 : 66
      k.part('plane', u + dir * s * 0.053, U + 3.66, Z, 4.22, 1.055, 1, bone, -onward, dir * s * H)
      for (const f of sides) round(u, U + 9.36, Z + 1.937 * f, 0.053, 11.31, gold, gilt)
    }
    for (let j = 0; j < 6; j++) {
      resident(cx + (j - 2.5) * 3.91, Z + (j % 2 ? 2.7 : -2.7), j % 2 ? 0 : pi, 'read')
    }
    resident(cx - 12, Z + 0.92, H, 'wait', spot(cx + 12, Z + 0.92))
    resident(cx + 11, Z - 0.92, -H, 'wait', spot(cx - 11, Z - 0.92))
    k.sound(cx, U + 2, Z, 'voices', 11)
    if (west) {
      // The Reed. A pair of playable pipe choirs grows through the roof
      // into one enormous stepped wind instrument.
      let start = -200
      const slides = []
      control(cx, -55.36, 0, 0, 'Sound the glass reeds', 'windOrgan', (t) => {
        start = t
        return 'Tonight the organ plays the old ferry interval.'
      })
      for (const dir of sides) {
        const z = Z + dir * 7.35
        block(cx, U + 0.451, z, 15, 0.9, 3.32, teal, enamel)
        solid(cx, U, z, 15, 3.32)
        block(cx, U + 0.976, z, 15.43, 0.151, 3.56, gold, gilt)
        for (let j = 0; j < 15; j++) {
          const x = cx + j - 7,
            h = 3.03 + 7.644 * (0.5 + 0.5 * Math.sin(j * 0.49 + dir * 0.77))
          round(x, U + 1 + h * 0.5, z, 0.886, h, gold, gilt)
          for (const dh of [0.33, h - 0.14]) round(x, U + 1 + dh, z, 0.969, 0.16, pearl)
          round(x, U + 1.016 + h, z, 0.714, 0.082, marine, enamel)
          const m = new T.Matrix4()
          k.actor = 'pipeChoir'
          k.groups.set(k.actor, new T.Box3(spot(-48, -65), spot(-12, -39, 16)))
          k.part('leaf', 0, 0, 0, 0.274, 1.035, 0.24, sun, light, 0, m)
          k.actor = null
          slides.push({ x, z: z - dir * 0.511, j, h, m })
        }
      }
      k.pads.push((t, p) => {
        if (Math.abs(p.y - U) > 132) return
        for (const { x, z, h, j, m } of slides) {
          const a = t - start - j * 0.151
          const pulse = smoothstep(a, 0, 0.43) * (1 - smoothstep(a, 4, 8))
          m.setPosition(x, U + 1.71 + (h - 1.35) * (0.081 + 0.07 * Math.sin(t + j) + 0.832 * pulse), z)
        }
      })
      for (let j = -5; j <= 5; j++) {
        const x = cx + j * 2.49,
          z = Z + 3.9 * Math.sin(j * 0.47),
          h = 87 + 34 * Math.cos(j * 0.43 + 0.8)
        round(x, U + 14 + h * 0.5, z, 4.428, h, marine, glass)
        round(x, U + 14 + h * 0.5, z + 2.07, 0.83, h, ivory)
        round(x, U + 14 + h, z, 4.81, 1.68, gold, gilt)
        k.part('cone', x, U + 26 + h, z, 4.4, 23.5, 4.4, pearl, shell)
        for (let i = 0; i < 5; i++) round(x, U + 15 + h * 0.19 * i, z, 4.741, 0.39, gold, gilt)
      }
      for (let i = 0; i < 4; i++) {
        loop(
          cx,
          U + 21 + i * 13,
          Z,
          33.16 - i * 0.46,
          68,
          i % 2 ? gold : pearl,
          i % 2 ? gilt : shell,
          rot(H - 0.14, i * 0.446),
        )
      }
    } else {
      // Salt Baths. A long colonnaded footbath between two inhabited shells.
      for (const d of sides) {
        const z = Z + d * 6.04
        block(cx, U + 0.23, z, 15.26, 0.45, 5.02, pearl)
        block(cx, U + 0.487, z, 15.03, 0.087, 4.83, gold, gilt)
        block(cx, U + 0.553, z, 14.77, 0.053, 4.64, turquoise, pool)
        solid(cx, U, z, 15.27, 5.1)
        for (let i = -3; i <= 3; i++) {
          const u = cx + i * 2.07
          loop(u, U + 1.82, z, 1.62, 0.68, gold, gilt, 0)
          round(u, U + 1.176, z, 0.087, 1.47, gold, gilt)
          k.ball(u, U + 1.83, z, 0.534, 0.81, 0.49, turquoise, light)
          k.steam.push(spot(u, z, 0.587))
        }
        k.sound(cx, U + 1, z, 'spring', 12)
        for (const g of sides) {
          const u = cx + 9.43 * g
          round(u, U + 0.36, z, 1.362, 0.713, porphyry, enamel)
          resident(u, z, -g * H, 'sit')
        }
      }
      // Each shell turns about a different axis, leaving a lens-shaped hollow.
      for (const d of sides) {
        for (let j = 0; j < 19; j++) {
          const t = j / 18,
            z = Z + d * (4.01 + 10.31 * Math.sin(pi * t)),
            x = cx + 4.18 * Math.sin(4 * t + d),
            h = U + 16 + j * 5.41
          const q = rot(0, d * (0.169 + t * 0.87), 0)
          const w = 24.81 - 10.44 * t
          block(x, h, z, w, 5.4, 7.81, d > 0 ? teal : marine, glass, q)
          block(x, h - 2.22, z, w + 1.31, 0.788, 9.11, pearl, shell, q)
          block(x, h - 1.76, z, w + 1.43, 0.245, 9.143, gold, gilt, q)
          if (j < 6) for (let l = 0; l < 4; l++) garland(x + (l - 1.51) * 3.43, h - 1.44, z + d * 4.1, 3.31)
        }
      }
      loop(cx, U + 58, Z, 44, 87, gold, gilt, H)
      loop(cx, U + 58, Z, 42, 74, turquoise, light, H)
      k.part('leaf', cx, U + 58, Z, 13, 31, 13, pearl, shell)
    }
  }
  function palace() {
    // Striated glass towers on inverted drop pendants. Each has an
    // independent section, lantern crown and suspended orchard terraces.
    function campanile(x, z, base, r, height, tiers, c, front) {
      const y = U + base
      // Outside the palace precinct the same quarry supplies stone to
      // two very different schools of construction.
      const silhouette = Math.abs(Math.round(x / 7 + z / 23)) % 3
      if (silhouette !== 0 && (!front || z < -110 || x > 28)) {
        const s = x > 8 ? 1 : -1
        const n = silhouette === 1 ? 7 : 4
        for (let i = 0; i < n; i++) {
          const a = i / (n - 1),
            u = x + (a - 0.5) * r * 1.58,
            v = z + Math.cos(a * pi) * r * 0.39
          const top =
            y + height * (silhouette === 1 ? 0.65 + 0.53 * Math.sin(a * 2.13 + 0.42) : 1.23 - 0.47 * a)
          const w = r * (silhouette === 1 ? 0.42 : 0.684)
          block(u, (y - 78 + top) * 0.5, v, w, top - y + 78, r * 0.827, i % 2 ? teal : c, glass)
          block(u + w * 0.43 * s, (top + y) * 0.5, v + 0.442 * r, 0.41, top - y + 2, 0.71, ivory)
          block(u, top, v, w + 0.29, 0.86, r * 0.867, gold, gilt)
          block(u, top + 1, v, w * 0.92, 1.31, r * 0.824, pearl)
          if (silhouette === 1) {
            k.part('cone', u, top + w * 1.43, v, w, w * 2.86, w, ivory, shell)
            round(u, top + 1.81 * w, v, 0.17, 3.94 * w, gold, gilt)
          }
          for (let j = 1; j <= 7; j++) {
            const h = top - j * height * 0.127
            block(u, h, v, w + 0.82, 0.62, r * 0.924, ivory)
            block(u, h + 0.57, v, w + 0.63, 0.23, r * 0.915, gold, gilt)
          }
        }
        if (silhouette === 2) {
          loop(x, y + 0.73 * height, z, r * 3.41, 49, gold, gilt, rot(0.23, s * 0.69))
          loop(x, y + 0.73 * height, z, r * 3.48, 48, pearl, shell, rot(0.23, s * 0.69))
          k.part(
            'leaf',
            x + s * r * 0.91,
            y + height * 0.43,
            z - 0.43 * r,
            r * 0.94,
            height * 1.42,
            r * 1.26,
            pearl,
            shell,
            rot(0, 0, -s * 0.136),
          )
        }
        return
      }
      const section = height / tiers
      round(x, y - height * 0.72, z, r * 1.14, height * 2, c, glass)
      for (let i = 0; i < tiers; i++) {
        const u = y + i * section,
          radius = r * (1 - (0.37 * i) / tiers),
          d = radius * 2
        k.part('spire', x, u + section * 0.5, z, d, section, d, c, glass)
        for (const [dy, f, w, co, mode] of [
          [0, 1.164, 1.6, ivory, shell],
          [1, 1.175, 0.28, gold, gilt],
          [-0.91, 1.12, 0.31, marine, enamel],
          [1.9, 1.04, 0.26, cream, light],
        ]) {
          round(x, u + dy, z, d * f, w, co, mode)
        }
        around(12, (s, b, a, j) => {
          const pt = (dy, f) => V(x + s * radius * f, u + dy, z + b * radius * f)
          k.bar(pt(0, 1.005), pt(section, 0.827), j % 3 === 0 ? r * 0.155 : r * 0.059, ivory, shell)
          if (j % 3 === 0) {
            k.bar(pt(0, 1.092), pt(section, 0.909), 0.21, gold, gilt)
            k.bar(pt(-section * 0.34, 0.942), pt(-0.53, 1.123), 0.71, pearl, shell)
          }
          if (front && i <= 2) {
            garland(x + s * radius * 1.156, u + 0.72, z + b * radius * 1.156, rng(2, 6.3))
            const p = pt(1.61, 1.081)
            k.part('leaf', p.x, p.y, p.z, 1.43, rng(1.84, 5), 1.4, j % 4 === 0 ? blossom : moss, leaf, a)
          }
        })
      }
      const cap = y + height
      round(x, cap, z, r * 1.27, 1.78, ivory)
      k.part('dome', x, cap + 0.86, z, r * 1.215, r * 2.1, r * 1.215, c, enamel)
      round(x, cap + 1.19, z, r * 1.24, 0.42, gold, gilt)
      for (const s of sides) {
        const b = s === 1 ? cap + 2 : y - 5
        const h = r * (s === 1 ? 3.36 : 7)
        k.part('cone', x, b + s * h * 0.5, z, 0.54 * r, h, 0.54 * r, gold, gilt, s === 1 ? 0 : rot(pi))
        loop(x, b + s * r * 0.8, z, r * 1.74, 24, gold, gilt, rot(H + s * 0.19, 0, 0.48))
        around(8, (f, g, a, i) => {
          const d = r * (s === 1 ? 0.617 : 1.02)
          k.bar(
            V(x + f * d, b, z + g * d),
            V(x + f * d * 0.36, b + s * r * (i % 2 ? 1.51 : 2), z + g * d * 0.36),
            0.59,
            pearl,
            shell,
          )
        })
      }
    }
    for (const s of sides) {
      bridgeHall(s)
      campanile(8 + 54 * s, -129, -59, 15.27, s > 0 ? 194 : 139, 6, teal, true)
      campanile(8 + s * 39, 19, -29, 9.3, 90, 4, teal, true)
      campanile(8 + s * 91, 4, -47, 14.4, 164, 5, marine, false)
      for (let i = 0; i < 6; i++)
        campanile(
          8 + s * rng(122, 160),
          54 - i * 48,
          -rng(41, 91),
          rng(12, 20),
          rng(162, 256),
          5,
          pick([marine, sky, teal]),
          false,
        )
      for (let i = 0; i < 3; i++)
        campanile(8 + s * (33 + i * 32), -212 + rng(-21, 19), -52, rng(10, 16), rng(122, 193), 4, teal, false)
      // The load path splays out below the courts like the ribs of a leaf.
      for (const [z, x, d] of [
        [-3, 8, 34],
        [-97, 8, 48],
        [-58, s === 1 ? 83 : -65, 31],
        [-144, 8, 20],
      ]) {
        const base = z === -144 ? 12 : 0
        for (const u of sides) {
          const pt = (t) =>
            spot(x + s * (3 + d * 0.41 * t * t), z + u * (3 + 10 * t), base - 2 - 39 * (1 - t) ** 2)
          arc(pt, 16, 1.31, pearl, shell)
          arc((t) => pt(t).add(V(0, -0.83, 0)), 16, 0.331, gold, gilt)
        }
        round(x, U + base - 76, z, 10, 146, teal, glass)
        for (let j = 0; j < 5; j++) round(x, U + base - 8 - j * 14, z, 10.3 + j * 0.56, 1.67, pearl)
      }
    }
    // Thin, outlying rail loops leave the daylight well open.
    for (const [h, r, t] of [
      [-24, 48, 0.27],
      [41, 101, -0.131],
      [53, 105, -0.13],
      [78, 146, 0.29],
    ]) {
      for (const [dy, width, c, m] of [
        [0, 1.05, ivory, shell],
        [-0.83, 0.32, gold, gilt],
        [0.79, 0.14, cream, light],
      ]) {
        arc(
          (a) =>
            spot(8 + r * Math.cos(a * TAU), -55 + r * Math.sin(a * TAU), h + dy + t * r * Math.cos(a * TAU)),
          128,
          width,
          c,
          m,
        )
      }
    }
  }

  function resident(x, z, a, role = 'wait', end = null, y = U, parasol = false) {
    person(k, {
      p: V(x, y, z),
      a,
      c: pick([bone, marine, porphyry, plum, teal, [0.84, 0.51, 0.194]]),
      col: pick([cream, blue, cream]),
      role,
      end,
      parasol,
    })
  }
  function cafe(x, z, y, tint, shade = true) {
    round(x, y + 0.053, z, 0.65, 0.092, gold, gilt)
    round(x, y + 0.413, z, 0.11, 0.76, gold, gilt)
    round(x, y + 0.765, z, 1.38, 0.1, pearl)
    round(x, y + 0.723, z, 1.4, 0.045, gold, gilt)
    solid(x, y, z, 1.24, 1.24)
    if (shade) {
      round(x, y + 1.83, z, 0.063, 2.11, gold, gilt)
      k.part('cone', x, y + 2.98, z, 4.2, 0.93, 4.2, tint, shell)
      around(12, (s, c, a) => {
        k.bar(V(x, y + 3.45, z), V(x + 2.11 * s, y + 2.53, z + 2.11 * c), 0.031, gold, gilt)
        k.ball(x + 2.07 * s, y + 2.51, z + 2.07 * c, 0.074, 0.138, 0.074, sun, light)
      })
      round(x, y + 3.508, z, 0.093, 0.22, gold, gilt)
    }
    for (const s of sides) {
      round(x + s * 0.441, y + 0.828, z, 0.264, 0.02, ivory)
      round(x + s * 0.441, y + 0.891, z, 0.118, 0.135, teal, enamel)
      round(x + s * 0.441, y + 0.963, z, 0.126, 0.017, gold, gilt)
      const u = x + s * 0.984
      round(u, y + 0.218, z, 0.15, 0.46, gold, gilt)
      round(u, y + 0.446, z, 0.694, 0.141, tint, enamel)
      solid(u, y, z, 0.63, 0.62)
      if (s > 0 || rng() > 0.4) resident(u, z, -s * H, 'sit', null, y)
    }
    for (let i = 0; i < 4; i++)
      block(
        x - 0.22,
        y + 0.827 + i * 0.029,
        z + 0.274,
        0.23,
        0.026,
        0.165,
        pick([ivory, marine, plum]),
        shell,
        i * 0.12,
      )
    k.sound(x, y + 1, z, 'voices', 7.5)
  }
  function arch(x, y, z, r, b, orientation = 0) {
    k.at(x, y, z, orientation, () => {
      for (const s of sides) {
        const u = r * s
        round(u, b * 0.5, 0, 0.69, b, ivory)
        round(u, 0.959, 0, 0.84, 1.9, teal, enamel)
        for (const h of [0.19, 1.77, 1.96, b - 0.59, b - 0.31, b]) {
          round(u, h, 0, 0.923, 0.116, gold, gilt)
        }
        for (const t of sides) round(u, b * 0.5, 0.343 * t, 0.114, b, gold, gilt)
        for (const f of [0.56, 0.79]) {
          const path = (t) => V(u * (1 - f * t * t), b * 0.61 + (b * 0.38 + r * 0.9) * Math.sin(t * 1.45), 0)
          arc(path, 14, 0.129, gold, gilt)
        }
      }
      for (const [d, w, c, m] of [
        [0, 0.732, ivory, shell],
        [0.47, 0.128, gold, gilt],
        [-0.447, 0.19, gold, gilt],
        [-0.639, 0.051, sun, light],
      ]) {
        arc((t) => V((r + d) * Math.cos(t * pi), b + (r + d) * Math.sin(t * pi), 0), 32, w, c, m)
      }
      loop(0, b + r - 1.321, 0, 1.44, 1.6, gold, gilt, 0)
      k.part('leaf', 0, b + r - 1.31, 0, 0.49, 1.46, 0.55, gold, gilt)
      for (const s of sides) {
        block(r * 0.744 * s, b + 0.163, 0, r * 0.46, 0.061, 0.083, gold, gilt)
        k.part('plane', r * 0.79 * s, b - 1.69, 0, r * 0.267, 3.648, 1, s > 0 ? teal : porphyry, silk)
        loop(r * 0.79 * s, b - 1.013, 0.117, 1.13, 0.65, gold, gilt, 0)
        k.part('leaf', r * 0.79 * s, b - 1.139, 0.151, 0.349, 1.36, 0.081, sun, light)
      }
    })
    for (const s of sides)
      solid(x + Math.cos(orientation) * r * s, y, z - Math.sin(orientation) * r * s, 0.81, 0.81)
  }
  function canopy() {
    for (const s of sides) {
      for (const z of [-18, -10, -2, 6, 14]) {
        planter(8 + 14.2 * s, z, rng(3.8, 5.6), z % 3 === 0 || z === -2)
      }
      for (const z of [1, 10]) cafe(8 + 18.7 * s, z, U, pick([teal, ivory, porphyry]))
      for (const z of [-15, -6]) cafe(8 + 12.08 * s, z, U, teal, false)
      for (const z of [-111, -86]) {
        for (const x of [12.74, 27.67]) planter(8 + s * x, z, 5.82, true)
      }
      for (const z of [-123, -138, -151]) {
        planter(8 + s * 13.3, z, 5.43, z !== -138, U + 12)
        cafe(8 + s * 8.9, z, U + 12, s > 0 ? porphyry : teal, z !== -123)
      }
      for (const z of [-32, -44, -57, -72]) {
        const t = (-22 - z) / 59
        const x = 8 + s * (6 + 14 * Math.sin(t * pi)),
          a = Math.atan(((s * 14 * pi) / 59) * Math.cos(t * pi))
        // Narrow gold spindles stand on the outer rail, leaving the path clear.
        const u = x + 3.39 * s * Math.cos(a),
          v = z - 3.39 * s * Math.sin(a)
        k.part('cone', u, U + 3.2, v, 0.265, 6.4, 0.265, gold, gilt)
        k.ball(u, U + 5.45, v, 0.444, 0.93, 0.444, sun, light)
        loop(u, U + 5.55, v, 1.42, 0.79, gold, gilt, a)
      }
      resident(8 + s * 3.89, 4, 0.7, 'wait', spot(8 + s * 3.61, -18), U, s > 0)
      resident(8 + s * 1.8, -15, 0, 'wait', spot(8 + s * 1.8, 11))
      resident(8 + s * 8.7, -2.42, -s * H, 'read')
      resident(8 + s * 9.12, -2.27, -s * H + 0.5)
      resident(8 + s * 18.61, -108, -s * H, 'wait', spot(8 + s * 18.61, -82.4))
      resident(8 + 2.36 * s, -119.3, 0, 'wait', null, U + 12)
      resident(8 + 6.26 * s, -129, pi, 'wait', spot(8 + 6.26 * s, -155, 12), U + 12, s < 0)
      for (const z of [-99, -104]) {
        cafe(8 + s * 22, z, U, s === 1 ? teal : ivory)
      }
    }
    arch(8, U, 9, 10.34, 6.24)
    arch(8, U, -19, 10.34, 6.24)
    arch(8, U + 12, -135, 13, 7)
    arch(8, U + 12, -151, 13, 7)
    for (const s of sides) {
      for (const x of [18.34, -2.34]) {
        arc(
          (t) => V(x, U + 6.24 + Math.sin(t * pi) * (s === 1 ? 8.1 : 5.4), 9 - t * 28),
          32,
          s === 1 ? 0.54 : 0.133,
          s === 1 ? ivory : gold,
          s === 1 ? shell : gilt,
        )
      }
    }
    // Streams are bead trains following the same ballistic arcs as the spun glass.
    const drops = []
    k.actor = 'runnels'
    k.groups.set(k.actor, new T.Box3(spot(-4, -21), spot(20, 1, 5)))
    for (const s of sides)
      for (let j = 0; j < 4; j++) {
        const z = -5.64 - j * 3.97,
          x = 8 + 7.51 * s
        for (let i = 0; i < 5; i++) {
          const a = (i * TAU) / 5
          const pt = (t) =>
            V(x + 1.58 * t * Math.sin(a), U + 0.78 + 5.72 * t * (1 - t) - 0.4 * t, z + 1.58 * t * Math.cos(a))
          arc(pt, 14, 0.028, [0.33, 0.888, 0.965], light)
          for (let f = 0; f < 3; f++) {
            const m = new T.Matrix4()
            k.part('leaf', 0, 0, 0, 0.072, 0.099, 0.072, cream, light, 0, m)
            drops.push([m, pt, i * 0.027 + j * 0.147 + f / 3])
          }
        }
      }
    k.actor = null
    k.pads.push((t, p) => {
      if (Math.abs(p.y - U) > 120) return
      for (const [m, pt, f] of drops) m.setPosition(pt((t * 0.851 + f) % 1))
    })
  }

  function heliograph() {
    const center = spot(8, -100, 25)
    for (const s of sides) {
      arc(
        (t) => V(8 + s * (2 + 21 * Math.sin(t * H)), U + 1 + 27 * (1 - Math.cos(t * H)), -100 - 4 * t),
        42,
        1.16,
        ivory,
        shell,
      )
      arc(
        (t) => V(8 + s * (2 + 20 * Math.sin(t * H)), U + 1.55 + 27 * (1 - Math.cos(t * H)), -100 - 4 * t),
        42,
        0.32,
        gold,
        gilt,
      )
      k.part('leaf', 8 + s * 23, U + 29, -104, 1.48, 11, 1.82, gold, gilt)
      for (let j = 0; j < 3; j++) {
        k.part('cone', 8 + s * (2 + j * 0.8), U + 3.7, -100, 1.4, 7 + j * 1.5, 1.4, pearl, shell)
      }
    }
    for (const [d, w, c, m] of [
      [40, 39, gold, gilt],
      [38.7, 21, sun, light],
      [18.8, 84, ivory, shell],
      [17.71, 52, gold, gilt],
      [48, 19, gold, gilt],
    ]) {
      loop(8, center.y, -103, d, w, c, m, 0)
    }
    around(120, (s, c, a, i) => {
      const at = (r) => V(8 + r * s, center.y + r * c, -103)
      k.bar(at(20), at(i % 5 === 0 ? 23 : 20.53), i % 5 === 0 ? 0.282 : 0.081, gold, gilt)
    })
    round(8, U + 1, -100, 3, 1.24, ivory)
    for (let j = 0; j < 6; j++) round(8, U + 1.1 + j * 0.39, -100, 4 - j * 0.51, 0.149, gold, gilt)
    round(8, U + 12.16, -100, 0.63, 22, sun, light)
    k.sound(8, U + 4, -100, 'wind', 19)
    k.actor = 'daylight'
    k.groups.set(k.actor, new T.Box3(spot(-140, -236, -160), spot(153, 95, 212)))
    const petals = [],
      gyros = [],
      dew = []
    for (let j = 0; j < 3; j++) {
      const m = new T.Matrix4()
      gyros.push(m)
      loop(0, 0, 0, 11 + j * 3.54, 47, j === 1 ? turquoise : gold, j === 1 ? light : gilt, 0, m)
      for (const s of sides) k.part('leaf', 0, s * (5.6 + j * 1.77), 0, 1.52, 3.62, 1.25, pearl, shell, 0, m)
    }
    k.ball(8, center.y, -100, 8.43, 8.43, 8.43, [2.91, 1.38, 0.317], light)
    k.ball(8, center.y, -103.5, 4.3, 4.3, 3.4, [3.91, 3.08, 1.239], light)
    k.ball(8, center.y, -96.5, 4.3, 4.3, 3.4, [3.91, 3.08, 1.239], light)
    for (let j = 0; j < 2; j++) {
      around(j ? 12 : 18, (s, c, a, i) => {
        const m = new T.Matrix4(),
          l = j ? 12.8 : 21.5,
          w = j ? 2.74 : 3.23
        petals.push([a, j, m])
        // Hollow, double skinned leaves with brass seams and a cutout at the tip.
        for (const d of sides) {
          const pt = (f) => V(d * w * Math.sin(f * pi) ** 1.32, 3 + l * f, -Math.sin(f * pi) * 1.14)
          for (let n = 0; n < 9; n++) k.bar(pt(n / 9), pt((n + 1) / 9), j ? 0.138 : 0.197, gold, gilt, m)
          k.bar(V(0, 4, 0), pt(0.52), 0.144, cream, light, m)
          k.bar(pt(0.52), V(0, 2 + l * 0.82, 0), 0.151, ivory, shell, m)
        }
        k.part(
          'leaf',
          0,
          3 + l * 0.437,
          -0.79,
          w * 1.82,
          l * 0.819,
          1.81,
          j ? pearl : i % 2 ? teal : marine,
          j ? shell : enamel,
          0,
          m,
        )
        k.part(
          'leaf',
          0,
          3 + l * 0.429,
          0.17,
          w * 0.674,
          l * 0.711,
          0.76,
          j ? gold : [0.174, 0.837, 0.866],
          j ? gilt : light,
          0,
          m,
        )
        k.part(
          'leaf',
          0,
          3 + l * 0.429,
          -1.714,
          w * 0.674,
          l * 0.711,
          0.76,
          j ? gold : [0.174, 0.837, 0.866],
          j ? gilt : light,
          0,
          m,
        )
        k.part('leaf', 0, 3 + l * 0.79, 0.11, 0.927, l * 0.38, 0.38, cream, light, 0, m)
      })
    }
    for (let i = 0; i < 130; i++) {
      const m = new T.Matrix4()
      k.part('leaf', 0, 0, 0, 0.24, 0.59, 0.24, i % 3 ? cream : turquoise, light, 0, m)
      dew.push([m, rng(0, TAU), rng(0, 1)])
    }
    k.actor = null
    const rx = new T.Matrix4(),
      ry = new T.Matrix4()
    k.pads.push((t, p) => {
      const age = t - memory.opened
      const amount = T.MathUtils.lerp(
        memory.foldStart,
        memory.open ? 1 : 0,
        smoothstep(age, 0, memory.open ? 4.7 : 3.6),
      )
      k.uniforms.solstice.value.set(amount, age, t - memory.delivery, t - memory.juice)
      if (Math.abs(p.y - U) > 320) return
      for (const [a, j, m] of petals) {
        const pitch = (j ? 1 : -1) * (0.578 - 0.76 * amount + 0.09 * Math.sin(t * 0.89 + a * 3))
        m.makeRotationZ(a + t * (j ? -0.103 : 0.042) + amount * (j ? 0.58 : -0.53))
          .multiply(rx.makeRotationX(pitch))
          .setPosition(center)
      }
      gyros.forEach((m, i) =>
        m
          .makeRotationZ(t * 0.295 + i * 2)
          .multiply(ry.makeRotationY(0.681 + t * 0.472))
          .setPosition(center),
      )
      for (const [m, a, j] of dew) {
        const progress = (j + t * 0.119) % 1,
          r = 2.18 + progress * (3 + 16 * amount),
          b = a + t * 0.43
        m.makeRotationY(b).setPosition(
          8 + r * Math.sin(b),
          U + 1 + progress * (20 + 24 * amount),
          -100 + r * Math.cos(b),
        )
      }
    })
  }

  function post(x, y, z, w, i, a = 0) {
    k.at(x, y, z, a, () => {
      sign(0, 2.34, 0, w, i, 0, bone)
      for (const s of sides) round(s * w * 0.46, 1.04, 0, 0.065, 2.4, gold, gilt)
      block(0, 2.4 + w * 0.125, 0, w + 0.31, 0.084, 0.13, gold, gilt)
    })
    solid(x, y, z, Math.abs(w * Math.cos(a)) + 0.08, Math.abs(w * Math.sin(a)) + 0.13)
  }
  // Upstairs the hanging gardens also serve as homes for the morning shift.
  function suites(x, z, w, y, angle = 0) {
    k.at(x, y, z, angle, () => {
      if (angle === -H) {
        block(0, 19.53, 0, w, 32.94, 6, teal, glass)
        for (const [a, b] of [
          [-85, -53.7],
          [-46.8, -37],
        ]) {
          block((a + b) / 2 - z, 1.52, 0, b - a, 3.04, 6, teal, glass)
          solid(x, y, (a + b) / 2, 6, b - a)
        }
        for (const d of sides) block(10.75 + d * 2.46, 2.51, 0, 0.081, 0.092, 6.14, cream, light)
      } else block(0, 18, 0, w, 36, 6, teal, glass)
      const n = Math.floor(w / 5)
      for (let i = 0; i < 7; i++) {
        const h = 3.1 + i * 4.8
        block(0, h, 1, w + 0.52, 0.42, 8.31)
        block(0, h - 0.24, 1, w + 0.52, 0.14, 8.38, gold, gilt)
        block(0, h + 1.29, 5.03, w, 0.059, 0.062, gold, gilt)
        k.part('plane', 0, h + 0.731, 5.01, w, 1.062, 1, turquoise, 9)
        for (let j = 0; j < n; j++) {
          const u = w * ((j + 0.5) / n - 0.5)
          block(u - w / n / 2, h + 2.62, 3.2, 0.35, 4.86, 2.42)
          block(u, h + 2.51, 3.05, 3.38, 3.91, 0.17, i % 3 === 0 ? marine : teal, glass)
          if (rng() > 0.48) {
            block(
              u,
              h + 3.88,
              3.98,
              w / n - 0.66,
              0.117,
              2.12,
              pick([ivory, porphyry, teal]),
              shell,
              rot(0.24),
            )
            k.part('plane', u, h + 3.26, 4.89, w / n - 0.66, 0.914, 1, pick([sand, ivory, teal]), silk)
          }
          if (rng() > 0.44) garland(u + 0.7, h + 0.68, 5.01, rng(1.35, 3.46))
          if (rng() > 0.76) {
            const p = k.point(u - 0.63, h + 0.211, 4.25)
            resident(p.x, p.z, angle, 'read', null, p.y)
          } else {
            round(u - 0.71, h + 0.48, 4.09, 0.63, 0.64, pearl)
            k.part('leaf', u - 0.71, h + 1.57, 4.09, 1.06, 2.21, 0.73, moss, leaf)
          }
        }
      }
      for (const s of sides) round(s * w * 0.5, 18.3, 3.28, 1.22, 37, ivory)
      block(0, 35.71, 0.55, w + 1.63, 0.78, 8.51)
    })
    if (angle !== -H) solid(x, y, z, 6, w)
  }
  function quarter() {
    post(3.3, U, 13.1, 3.58, 62)
    post(5.26, U, -92.95, 3.51, 67)
    post(11.42, U + 12, -120.04, 3.74, 68, pi)
    post(79.39, U, -49.52, 3, 66)
    for (const s of sides) {
      const x = 8 + s * 12.05
      round(x, U + 5.61, 12.59, 0.226, 11.21, gold, gilt)
      solid(x, U, 12.59, 0.29, 0.29)
      for (let i = 0; i < 3; i++)
        loop(x, U + 3.53 + i * 2.57, 12.59, 2.342, 0.64, cream, light, rot(H + 0.29, s * 0.59))
    }
    suites(-78.5, -59, 65, U, H)
    suites(-51.6, -61, 48, U, -H)
    // Glass barrel house. Ceramics, fruit and bolt silk cross the same counter.
    for (let j = 0; j < 7; j++) arch(-65, U, -28 - 10.1 * j, 8.59, 6.28)
    for (let i = 0; i < 22; i++) {
      const a = ((i + 0.5) * pi) / 22
      const x = -65 + 8.56 * Math.cos(a),
        y = U + 6.28 + 8.56 * Math.sin(a)
      block(
        x,
        y,
        -58.31,
        1.235,
        0.071,
        60.6,
        i % 3 === 1 ? ivory : teal,
        i % 3 === 1 ? shell : 9,
        rot(0, 0, a + H),
      )
      block(x, y - 0.107, -58.31, 0.076, 0.137, 60.6, gold, gilt)
    }
    for (let j = 0; j < 12; j++) {
      const z = -30 - j * 5.08
      for (const s of sides) {
        const x = -65 + s * (2.75 + 0.36 * Math.sin(j * 0.78))
        const h = 8.37 + Math.cos(j * 0.87 + s)
        round(x, U + (h + 14.49) / 2, z, 0.039, 14.49 - h, gold, gilt)
        loop(x, U + h, z, 2.071, 1.83, gold, gilt, rot(0, s * 0.74, 0.27))
        k.ball(x, U + h, z, 0.953, 1.44, 0.953, sun, light)
        round(x, U + h - 0.944, z, 0.086, 0.84, gold, gilt)
      }
    }
    for (let j = 0; j < 7; j++) {
      const z = -33.25 - j * 8.5
      for (const s of sides) {
        if (j === 2 && s === 1) continue
        const x = -65 + s * 6.5,
          a = -s * H,
          juice = j === 3 && s < 0
        const id = juice ? 65 : 69 + ((j + (s + 1) * 1.5) % 4)
        const tint = [porphyry, teal, plum, marine][id % 4]
        k.at(x, U, z, a, () => {
          block(0, 1.55, -0.72, 6.73, 3.1, 0.348, teal, enamel)
          for (let i = 0; i < 3; i++) {
            const h = 0.97 + i * 0.59
            block(0, h, -0.17, 6.38, 0.073, 0.616, gold, gilt)
            for (let f = 0; f < 12; f++) {
              const d = (f - 5.5) * 0.502,
                b = rng(0.23, 0.51)
              k.cyl(d, h + b * 0.5, -0.18, 0.328, b, pick([ivory, tint, sand, teal]), shell)
              k.cyl(d, h + b, -0.18, 0.32, 0.061, gold, gilt)
            }
          }
          block(0, 0.521, 1.53, 6.52, 1.04, 0.842, tint, enamel)
          block(0, 1.053, 1.53, 6.74, 0.136, 1.04)
          block(0, 0.972, 1.53, 6.69, 0.078, 1.032, gold, gilt)
          for (let f = 0; f < 16; f++) {
            const d = (f - 7.5) * 0.405
            block(d, 0.522, 1.954, 0.03, 0.806, 0.042, gold, gilt)
            const stripe = f % 2 === 0 ? tint : ivory
            block(d, 3.69, 0.99, 0.41, 0.083, 3.61, stripe, shell, rot(0.23))
            k.part('plane', d, 3.05, 2.74, 0.405, 0.54, 1, stripe, silk)
          }
          for (const side of sides) {
            const u = 2.985 * side
            round(u, 1.66, 2, 0.066, 3.36, gold, gilt)
            k.ball(u, 2.54, 2.56, 0.338, 0.415, 0.338, sun, light)
            round(u, 2.804, 2.56, 0.036, 0.56, gold, gilt)
            block(u * 0.68, 1.21, 1.58, 1.74, 0.185, 0.81, sand, shell)
            for (let f = 0; f < 6; f++)
              for (let i = 0; i < 3; i++) {
                const dx = u * 0.68 + (f - 2.5) * 0.266,
                  dz = 1.58 + (i - 1) * 0.241
                if (juice || id === 70) {
                  k.ball(
                    dx,
                    1.388 + rng(0, 0.067),
                    dz,
                    0.25,
                    0.23,
                    0.227,
                    juice ? saffron : sand,
                    juice ? light : shell,
                  )
                } else if (id === 71) {
                  k.part('leaf', dx, 1.55, dz, 0.155, 0.573, 0.15, moss, leaf)
                  k.part(
                    'leaf',
                    dx,
                    1.83 + rng(-0.067, 0.066),
                    dz,
                    0.31,
                    0.299,
                    0.31,
                    pick([blossom, plum, ivory]),
                    leaf,
                  )
                } else {
                  block(
                    dx,
                    1.37 + rng(0, 0.06),
                    dz,
                    0.22,
                    rng(0.178, 0.36),
                    0.197,
                    pick([pearl, tint, teal, sand]),
                    shell,
                  )
                }
              }
          }
          sign(0, 2.762, 2.912, 3.049, id, 0, bone)
          k.sound(0, 1.45, 1.91, 'voices', 8.67)
        })
        resident(x - s * 0.724, z - 1.06, a, 'vendor')
        if (!juice) resident(x - s * 2.95, z + 1.51, -a, 'read')
        solid(x - s * 0.721, U, z, 2.99, 6.72)
      }
    }
    for (const x of [-59, -71])
      for (const z of [-24.27, -97.74]) {
        planter(x, z, 4.17, false)
      }
    for (let i = 0; i < 6; i++)
      resident(
        -65 + (i - 2.64) * 0.73,
        -31 - i * 4.8,
        0,
        'wait',
        spot(-65 + (i - 2.64) * 0.73, -90 + i * 0.71),
      )
    // A pneumatic citrus press, with a mechanical ram, a stream and an actual pour.
    control(-66, -58.75, 0, H, 'Press a glass of sun', 'citrus', (t) => {
      memory.juice = t
      return 'Blood orange, sea salt and a little borrowed sunshine.'
    })
    const x = -69.67,
      z = -57.91
    for (const d of sides) round(x, U + 1.783, z + d * 0.437, 0.08, 1.504, gold, gilt)
    round(x, U + 2.511, z, 0.991, 0.153, teal, enamel)
    round(x, U + 1.917, z, 0.643, 0.053, gold, gilt)
    k.ball(x, U + 2.036, z, 0.43, 0.32, 0.43, saffron, light)
    round(x, U + 1.167, z, 0.445, 0.084, gold, gilt)
    loop(x, U + 1.726, z, 0.426, 1)
    for (let i = 0; i < 8; i++)
      round(
        x + 0.196 * Math.cos((i * pi) / 4),
        U + 1.46,
        z + 0.196 * Math.sin((i * pi) / 4),
        0.017,
        0.55,
        gold,
        gilt,
      )
    const ram = new T.Matrix4(),
      pour = new T.Matrix4(),
      cup = new T.Matrix4()
    k.actor = 'juice'
    k.groups.set(k.actor, new T.Box3(spot(-72, -62), spot(-59, -54, 5)))
    k.cyl(0, 0.231, 0, 0.161, 0.48, pearl, shell, 0, ram)
    k.cyl(0, 0, 0, 0.52, 0.117, gold, gilt, 0, ram)
    k.cyl(0, 0, 0, 0.065, 1, saffron, light, 0, pour)
    k.cyl(0, 0, 0, 0.374, 1, saffron, light, 0, cup)
    k.actor = null
    k.pads.push((t) => {
      const age = t - memory.juice,
        d = smoothstep(age, 0, 0.62) - smoothstep(age, 2, 2.71)
      ram.makeTranslation(x, U + 2.368 - d * 0.31, z)
      const level = 0.503 * (smoothstep(age, 0.54, 2) - smoothstep(age, 8, 9)) + 0.001
      cup.makeScale(1, level, 1).setPosition(x, U + 1.194 + level / 2, z)
      pour
        .makeScale(1, 0.001 + 0.72 * (smoothstep(age, 0.45, 0.64) - smoothstep(age, 1.89, 2.1)), 1)
        .setPosition(x, U + 1.552, z)
    })
  }

  function birds() {
    const x = 82,
      z = -55
    for (const [d, h, c, m] of [
      [9, 0.47, ivory, shell],
      [9.1, 0.118, gold, gilt],
      [8.71, 0.11, teal, pool],
    ]) {
      round(x, U + 0.53 - h * 0.5 + (m === pool ? 0.067 : 0), z, d, h, c, m)
    }
    solid(x, U, z, 9, 9)
    for (const s of sides) {
      for (const v of [-36, -49, -62, -75]) {
        planter(x + 15.9 * s, v, 5.7, v !== -62)
        if (v !== -75) cafe(x + 11.4 * s, v, U, s > 0 ? teal : ivory, v !== -49)
      }
      planter(x + s * 4.1, -33, 4.12, true)
      resident(x + s * 6.8, -41, pi, 'wait', spot(x + s * 6.8, -73), U, true)
      resident(x + s * 5.2, -50, s * 0.57, 'read')
      resident(x + s * 3.6, -69, -s * H)
      resident(x + s * 2.3, -69, s * H, 'read')
      resident(x + s * 6.6, -88, s * 0.51, 'wait', spot(x + s * 6.6, -61))
    }
    arch(x, U, -38, 9.23, 4.52)
    post(93.81, U, -80.57, 3.61, 63)
    k.sound(x, U + 1, z, 'spring', 11)
    // One open cage, its ribs braided around an enormous pearlescent egg.
    around(12, (s, c, a, j) => {
      const r = 10.18
      const u = x + r * s,
        v = z + r * c
      if (j === 0 || j === 6) return
      round(u, U + 1, v, 0.81, 2, pearl)
      solid(u, U, v, 0.85, 0.85)
      for (const d of sides) {
        const path = (t) => {
          const radius = r * Math.cos(t * H)
          return spot(
            x + radius * Math.sin(a + 0.63 * d * t),
            z + radius * Math.cos(a + 0.63 * d * t),
            1.6 + 16.1 * Math.sin(t * H),
          )
        }
        arc(path, 24, d > 0 ? 0.246 : 0.171, d > 0 ? ivory : gold, d > 0 ? shell : gilt)
      }
      round(u, U + 2.02, v, 0.83, 0.141, gold, gilt)
      k.ball(u, U + 2.241, v, 0.583, 0.69, 0.583, sun, light)
    })
    for (const h of [6, 9, 14]) {
      const d = 20.36 * Math.sqrt(1 - ((h - 1.6) / 16.1) ** 2)
      loop(x, U + h, z, d, 28)
      loop(x, U + h + 0.31, z, d - 0.31, 8, cream, light)
    }
    k.ball(x, U + 8.79, z, 5.86, 8.22, 5.86, pearl, shell)
    round(x, U + 13.37, z, 0.233, 9, gold, gilt)
    for (let i = 0; i < 5; i++) {
      loop(x, U + 7.5 + i * 0.56, z, 7.24 + i * 0.61, 7, gold, gilt, rot(1.31, 0.6 * i, 0.44))
    }
    k.part('leaf', x, U + 18.08, z, 1.01, 5.86, 1.01, gold, gilt)
    const flock = []
    around(26, (s, c, a, i) => {
      const height = rng(1.3, 3.71)
      if (i % 2 === 0) {
        round(x + 3.61 * s, U + height * 0.5, z + 3.61 * c, 0.104, height, gold, gilt)
        round(x + 3.61 * s, U + height, z + 3.61 * c, 0.53, 0.083, pearl)
      }
      const body = new T.Matrix4(),
        wings = []
      k.actor = 'sunbirds'
      k.groups.set(k.actor, new T.Box3(spot(66, -70), spot(101, -31, 24)))
      k.ball(0, 0, 0, 0.247, 0.242, 0.537, ivory, shell, 0, body)
      k.ball(0, 0.11, 0.187, 0.177, 0.181, 0.194, teal, enamel, 0, body)
      k.part('leaf', 0, 0.1, 0.336, 0.109, 0.087, 0.216, gold, gilt, 0, body)
      for (const d of sides) {
        const m = new T.Matrix4()
        wings.push([m, d])
        k.ball(0.081 * d, 0.123, 0.218, 0.042, 0.041, 0.041, sun, light, 0, body)
        k.part(
          'leaf',
          0.046 * d,
          -0.013,
          -0.366,
          0.077,
          0.08,
          0.592,
          d > 0 ? gold : teal,
          d > 0 ? gilt : enamel,
          rot(0.21, -d * 0.146),
          body,
        )
        for (let j = 0; j < 4; j++) {
          k.part(
            'leaf',
            d * (0.312 - j * 0.047),
            0.031,
            0.097 - j * 0.076,
            0.703 - j * 0.065,
            0.052,
            0.184,
            j === 0 ? gold : j === 3 ? turquoise : pearl,
            j === 0 ? gilt : j === 3 ? light : shell,
            rot(0.013, d * (0.11 + j * 0.102), d * 0.042),
            m,
          )
        }
      }
      k.actor = null
      flock.push({ a, i, body, wings, height })
    })
    const rq = new T.Matrix4(),
      point = V(),
      wing = new T.Matrix4()
    k.pads.push((t, p) => {
      if (Math.abs(p.y - U) > 133) return
      for (const { a, i, body, wings, height } of flock) {
        const time = t - memory.whistle - i * 0.061
        const call = smoothstep(time, 0, 2.36) - smoothstep(time, 9.5, 13.2)
        const f = i % 2 ? 1 : call
        const orbit = a + t * 0.31
        point.set(
          x + 3.61 * Math.sin(a),
          U + height + 0.179 + 0.022 * Math.sin(t * 4 + i),
          z + 3.61 * Math.cos(a),
        )
        const radius = 6.04 + 1.03 * Math.cos(a * 4 + t)
        if (i % 2)
          point.set(
            x + radius * Math.sin(orbit),
            U + 5.79 + 1.61 * Math.cos(orbit * 2 + i),
            z + radius * Math.cos(orbit),
          )
        const b = a + (t - memory.whistle) * 1.02,
          r = 2.11 + 0.55 * Math.sin(t * 1.59 + a * 3)
        point.x += call * (x + r * Math.sin(b) - point.x)
        point.y += call * (U + 2.66 + 0.78 * Math.sin(a * 3 + t * 2) - point.y)
        point.z += call * (-48.73 + r * Math.cos(b) - point.z)
        const yaw = i % 2 ? orbit + H : a
        const delta = Math.atan2(Math.sin(b + H - yaw), Math.cos(b + H - yaw))
        body
          .makeRotationY(yaw + call * delta)
          .multiply(rq.makeRotationZ(-0.241 * f))
          .setPosition(point)
        for (const [m, d] of wings) {
          m.multiplyMatrices(body, wing.makeRotationZ(d * (0.139 + 0.821 * f * Math.sin(t * 15.4 + a))))
        }
      }
    })
    couriers()
  }
  // Gilded courier skiffs stream past the central void in opposite directions.
  function couriers() {
    const fleet = []
    k.actor = 'couriers'
    k.groups.set(k.actor, new T.Box3(spot(-130, -170, -74), spot(140, 90, 133)))
    for (let i = 0; i < 24; i++) {
      const m = new T.Matrix4()
      k.ball(0, 0, 0, 1.417, 0.79, 5.52, i % 3 ? pearl : teal, shell, 0, m)
      k.ball(0, 0.228, 0.231, 1.28, 0.831, 3.574, marine, glass, 0, m)
      k.part('leaf', 0, -0.276, -0.068, 1.34, 0.538, 6.3, gold, gilt, 0, m)
      for (const s of sides) {
        k.part(
          'leaf',
          s * 0.788,
          -0.149,
          -0.71,
          0.832,
          0.427,
          3.339,
          pearl,
          shell,
          rot(0, -s * 0.26, 0.12),
          m,
        )
        k.ball(s * 0.97, -0.115, -2.229, 0.229, 0.24, 1.791, turquoise, light, 0, m)
      }
      fleet.push([m, i])
    }
    k.actor = null
    k.pads.push((t, p) => {
      if (Math.abs(p.y - U) > 245) return
      for (const [m, i] of fleet) {
        if (i >= Math.round(k.uniforms.density.value * 30)) {
          m.makeTranslation(0, -9999, 0)
          continue
        }
        const s = i % 2 ? 1 : -1
        const a = i * 2.43 + s * t * (i % 4 < 2 ? 0.108 : 0.063)
        const r = i % 4 < 2 ? 27 : 68
        const top = i % 4 < 2 ? (s > 0 ? -8 : -14) : s > 0 ? 44 : 51
        m.makeRotationY(a + s * H).setPosition(
          8 + r * Math.sin(a),
          U + top + 1.3 * Math.sin(3 * a),
          -53 + r * Math.cos(a),
        )
      }
    })
  }
}
