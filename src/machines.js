import * as T from 'three'
import { V, TAU, random, clearBox } from './flight.js'
import { Blocks, ink, iron, alloy, pearl, ice, teal, white, gold, red, fire, scale } from './blocks.js'

const r = random(887)
const armors = [alloy, iron, ink, iron, pearl]
const pick = (arr) => arr[Math.floor(r(0, arr.length))]
const yAxis = V(0, 1, 0),
  zAxis = V(0, 0, 1)
export const lanes = []

export function machines(scene, mat) {
  const b = new Blocks()
  // The wheel is a collection of independent concentric slip rings.
  function wheel(center, radius, speed, color, mode, tilt = 0) {
    const track = new Blocks()
    const pt = (a, d = 0, z = 0) => V(Math.cos(a) * (radius + d), Math.sin(a) * (radius + d), z)
    function band(d, z, h, depth, c, k = 0, n = 144, skip = 0, gap = 0.002) {
      const da = TAU / n
      for (let i = 0; i < n; i++) {
        if (skip && i % skip === 0) continue
        track.beam(pt(da * i + gap, d, z), pt(da * (i + 1) - gap, d, z), h, depth, c, k, zAxis)
      }
    }
    if (mode === 0) {
      band(0, 0, 8, 8, ink, 0, 108, 0, -0.001)
      band(0, 0, 5.4, 10.5, iron, 1, 108)
      band(2.4, 0, 0.94, 11, alloy, 0)
      band(2.48, 0, 0.14, 11.08, color, 8, 144, 6)
      band(-3.8, 0, 0.47, 10, alloy)
      band(-4.15, 0, 0.24, 10.22, ink, 6, 144, 9, 0)
      for (const h of [-4.7, 0, 4.7]) band(-4.32, h, 0.16, 0.35, color, 8, 144, 9, 0)
      for (let i = 0; i < 216; i++) {
        const a = (i * TAU) / 216,
          w = r(0.41, 0.89)
        if (i % 9 === 0) {
          const rad = pt(a, -5.3)
          track.beam(rad, pt(a, 7), 3.44, 13, iron, 0, zAxis)
          track.beam(pt(a, -1, 6.73), pt(a, 5, 6.73), 2.6, 1, ink, 6, zAxis)
          for (let k = 0; k < 3; k++)
            track.beam(
              pt(a - 0.018, 0.1 + k * 0.42, 7.35),
              pt(a + 0.018, 0.1 + k * 0.42, 7.35),
              0.18,
              0.14,
              color,
              8,
              zAxis,
            )
          track.beam(pt(a, 4, 0), pt(a, 9, 0), 1.1, 9, alloy, 0, zAxis)
          continue
        }
        const h = r(1, 4.2)
        track.beam(pt(a, -2, 5.7), pt(a, h - 2, 5.7), w, r(0.5, 1.6), pick(armors), 0, zAxis)
        track.beam(pt(a, -1.9, 6.6), pt(a, -1.32, 6.6), 0.18, 0.12, i % 3 === 0 ? white : color, 8, zAxis)
        track.beam(pt(a, 2.3, 0), pt(a, r(4.2, 6.4), 0), 0.94, r(4, 10), pick(armors), 6, zAxis)
        if (i % 4 === 1) track.beam(pt(a, 3.9, 0), pt(a, r(6, 11), 0), 0.15, 0.19, pearl, 0, zAxis)
      }
    } else if (mode === 1) {
      band(0, 0, 1.1, 5, iron, 6)
      band(-0.65, 0, 0.32, 0.8, color, 8, 144, 0, -0.001)
      band(-0.76, 2.6, 0.69, 0.4, color, 8, 144, 18, -0.001)
      band(0.66, 2.73, 0.12, 0.2, scale(color, 1.37), 8, 144, 9)
      for (let i = 0; i < 72; i++) {
        const a = (i * TAU) / 72
        track.beam(pt(a, -1.01, 0), pt(a, 1, 0), 0.36, 5.7, alloy, 0, zAxis)
        if (i % 2 === 0) track.beam(pt(a, -1.06, 1.4), pt(a, -1.06, -1.4), 0.076, 0.16, white, 8, pt(a))
      }
    } else if (mode === 2) {
      band(0, 0, 0.15, 0.41, color, 8, 192, 0, 0.0001)
      band(0.44, 0, 0.21, 1.1, alloy)
      for (let j = 0; j < 120; j++) {
        const a = (TAU * j) / 120,
          h = j % 5 ? 0.38 : 1.6
        track.beam(pt(a, -1), pt(a, -1 - h), 0.105, 0.16, color, 8, zAxis)
      }
    } else {
      band(0, 0, 2.76, 4.27, iron, 1, 120)
      band(0.9, 0, 0.62, 5.1, ink)
      band(-1.5, 0, 0.34, 4.5, iron, 6)
      band(-1.74, 0.45, 0.2, 1.1, color, 10, 144, 9)
      band(-0.85, 2.21, 0.12, 0.11, color, 8)
      for (let j = 0; j < 60; j++) {
        const a = (TAU * j) / 60
        track.beam(pt(a, -2.1), pt(a, 4), 1, 4.9, alloy, 0, zAxis)
      }
    }
    // In-plane spin is applied before the parent's tilt.
    const pivot = new T.Group()
    pivot.position.copy(center)
    pivot.rotation.x = tilt
    scene.add(pivot)
    track.build(pivot, mat, V(), 'z', speed)
  }
  wheel(V(0, 8, -102), 37, 0.024, red, 0)
  wheel(V(0, 8, -99), 30.5, -0.103, [2.97, 0.24, 0.034], 1)
  wheel(V(0, 8, -107), 27, 0.076, red, 2)
  wheel(V(0, 8, -102), 49, -0.041, red, 2)
  wheel(V(0, 8, -124), 33, 0.044, ice, 3)
  for (const f of [-1, 1]) {
    for (const a of [-0.63, 0.04, 0.67]) {
      const from = V(f * Math.cos(a) * 40, 8 + Math.sin(a) * 40, -102)
      const to = V(f * 79, 8 + Math.sin(a) * 89, -102)
      b.beam(from, to, 3.8, 7, iron, 6)
      b.beam(from.clone().add(V(0, 0.6, 3.52)), to.clone().add(V(0, 0.6, 3.52)), 0.18, 0.1, red, 8)
      for (let i = 0; i < 9; i++) {
        const v = from.clone().lerp(to, i / 9)
        b.box(v.x, v.y, v.z, 1.75, 6.5, 8.5, ink, 6)
      }
    }
  }
  const hor = Math.PI / 2
  for (let i = 0; i < 5; i++) {
    const y = -66 - i * 44
    wheel(V(0, y, -200), 58 - i * 1.15, i % 2 ? 0.042 : -0.025, i % 2 ? gold : ice, i === 2 ? 0 : 3, hor)
    if (i < 4) wheel(V(0, y - 9, -200), 49, -0.074, i % 2 ? red : teal, 2, hor)
  }
  for (let i = 0; i < 14; i++) {
    const a = (TAU * i) / 14
    const p = (d) => V(Math.cos(a) * d, 0, -200 + Math.sin(a) * d)
    if (i < 5) continue
    const v = p(66)
    b.box(v.x, -147, v.z, 9, 296, 10, alloy, 6, -a)
    b.box(p(61).x, -149, p(61).z, 0.56, 300, 1.5, ice, 10, -a)
    for (let j = 0; j < 7; j++) b.box(v.x, -j * 43, v.z, 14, 8, 13, iron, 2, -a)
  }
  wheel(V(0, -317, -200), 58, 0.078, red, 0, hor)
  wheel(V(0, -325, -200), 47, -0.12, gold, 1, hor)
  wheel(V(0, -349, -200), 41, 0.18, fire, 1, hor)
  // An eccentric twin helix. Each deck is banked on outriggers.
  for (let strand = 0; strand < 2; strand++) {
    const p = (i, dr = 0, dy = 0) => {
      const a = i * 0.063 + strand * Math.PI,
        radius = 60 + dr
      return V(301 + Math.cos(a) * radius, -30 + i * 0.82 + dy, 110 + Math.sin(a) * radius)
    }
    for (let i = 0; i < 220; i++) {
      const m = p(i)
      if (!clearBox(m.x, m.y, m.z, 9, 5, 9, 12)) continue
      b.beam(p(i), p(i + 1), 2, 6, iron, 1)
      for (const q of [-1, 1]) {
        b.beam(p(i, q * 2.9, 1), p(i + 1, q * 2.9, 1), 0.35, 0.36, ink)
        b.beam(p(i, q * 3.04, 1.26), p(i + 1, q * 3.04, 1.26), 0.21, 0.16, strand ? fire : ice, 8)
      }
      if (i % 4 === 0) {
        b.beam(p(i, -4, -1), p(i, 6, -1), 1.7, 1.7, alloy)
        b.beam(p(i, 6, -1), p(i + 3, 3, -4), 0.44, 0.44, iron)
        b.light(m.x, m.y - 1.3, m.z, red, 1.5)
      }
    }
  }
  wheel(V(301, 63, 110), 71, -0.044, ice, 3, hor)
  wheel(V(301, 82, 110), 51, 0.021, fire, 2, hor - 0.24)

  function viaduct(nodes, width, hue, traffic = true) {
    const path = new T.CatmullRomCurve3(nodes.map((p) => V(...p)))
    const n = Math.ceil(path.getLength() / 6),
      sample = path.getSpacedPoints(n)
    const rail = (j, u, h) => {
      const p = sample[j].clone()
      const f = sample[Math.min(j + 1, n)].clone().sub(sample[Math.max(0, j - 1)])
      p.addScaledVector(V().crossVectors(f, yAxis).normalize(), u * width)
      p.y += h
      return p
    }
    for (let i = 0; i < n; i++) {
      const part = (u, h, w, d, c, k = 0) => b.beam(rail(i, u, h), rail(i + 1, u, h), w, d, c, k)
      part(0, -0.35, 1.52, width, iron, 6)
      part(0, -1.4, 0.8, width * 0.74, ink)
      part(0, -1.78, 0.12, width * 0.17, alloy)
      for (const f of [-1, 1]) {
        part(f * 0.44, 0.55, 0.54, width * 0.123, ink)
        part(f * 0.5, 0.66, 0.15, 0.12, hue, 10)
        part(f * 0.36, -1.18, 0.11, 0.11, scale(hue, 0.7), 8)
        part(f * 0.31, 0.46, 0.066, 0.073, pearl)
        b.beam(rail(i, f * 0.4, -0.85), rail(i + 1, f * 0.49, 0.34), 0.16, 0.25, alloy)
      }
      if (i % 2 === 0) {
        b.beam(rail(i, -0.55, -1), rail(i, 0.55, -1), 0.7, 0.6, iron)
        const pt = rail(i, -0.51, 0.76)
        b.light(pt.x, pt.y, pt.z, hue, 0.82)
      }
      if (i % 7 === 1) {
        b.beam(rail(i, -0.5, -2.2), rail(i, 0.5, -2.2), 1.5, 2.5, alloy)
        const p = rail(i, 0.48, 0)
        b.box(p.x, p.y + 2, p.z, 0.13, 4, 0.13, alloy)
        b.light(p.x, p.y + 4, p.z, white, 1.22)
      }
    }
    if (traffic)
      for (const s of [-1, 1]) {
        const points = sample.map((_, i) => rail(i, s * 0.235, 1.23))
        lanes.push({ points: s === 1 ? points : points.reverse(), color: s === 1 ? fire : ice, rail: true })
      }
  }
  viaduct(
    [
      [-98, -8, -62],
      [-52, -3, -20],
      [2, -7, 19],
      [49, 2, 22],
      [99, 10, -4],
    ],
    7,
    fire,
  )
  viaduct(
    [
      [-68, 80, 18],
      [-40, 70, -19],
      [31, 54, -63],
      [95, 46, -86],
    ],
    5.6,
    teal,
  )
  viaduct(
    [
      [-89, -39, -17],
      [-20, -45, -68],
      [67, -32, -75],
    ],
    9,
    ice,
  )
  viaduct(
    [
      [-86, 38, -172],
      [-21, 31, -188],
      [44, 35, -162],
      [77, 45, -149],
    ],
    6,
    red,
  )
  viaduct(
    [
      [-130, -86, -76],
      [-23, -74, -122],
      [61, -67, -111],
      [170, -63, -152],
    ],
    6,
    red,
  )
  viaduct(
    [
      [-50, -183, -80],
      [21, -164, -45],
      [131, -171, -25],
      [185, -196, 39],
    ],
    9,
    gold,
  )
  viaduct(
    [
      [286, -169, -130],
      [329, -146, -53],
      [357, -123, -36],
      [421, -118, -14],
    ],
    7.3,
    red,
  )
  viaduct(
    [
      [304, 33, 6],
      [365, 16, 56],
      [384, -6, 111],
      [371, -18, 147],
    ],
    6,
    ice,
  )
  viaduct(
    [
      [252, 169, 33],
      [202, 158, 97],
      [178, 161, 200],
      [96, 139, 271],
    ],
    7,
    fire,
  )
  viaduct(
    [
      [-66, 10, 99],
      [39, 21, 128],
      [79, 43, 219],
    ],
    6,
    teal,
  )

  // Each inhabited frame rotates about the street's vanishing line.
  // The swing arms have a common period and a travelling phase offset.
  const folds = [
    [123, -238, -71],
    [150, -231, -61],
    [177, -221, -56],
    [203, -209, -59],
    [231, -193, -66],
    [259, -172, -79],
    [288, -149, -91],
    [315, -132, -98],
  ]
  for (let j = 0; j < folds.length; j++) {
    const gate = new Blocks()
    const hue = j % 3 === 0 ? red : j % 3 === 1 ? gold : ice
    const R = 28 + (j % 4) * 1.1
    const c = R * 0.68
    const corners = [
      [R, c],
      [c, R],
      [-c, R],
      [-R, c],
      [-R, -c],
      [-c, -R],
      [c, -R],
      [R, -c],
    ]
    const pivot = new T.Group()
    pivot.position.set(...folds[j])
    pivot.rotation.x = j * 0.29
    scene.add(pivot)
    for (let s = 0; s < 8; s++) {
      const [y, z] = corners[s],
        [yy, zz] = corners[(s + 1) % 8]
      const pos = (t, x = 0, w = 0) =>
        V(x, (y + t * (yy - y)) * (1 + w / R), (z + t * (zz - z)) * (1 + w / R))
      const ref = V(1, 0, 0)
      const beam = (u, v, x, w, h, d, color, k = 0) =>
        gate.beam(pos(u, x, w), pos(v, x, w), h, d, color, k, ref)
      if ((s + j * 2) % 8 === 0) continue
      const long = s % 2 === 1
      beam(-0.03, 1.03, 0, 0, 4, 3.1, ink, 6)
      beam(0.012, 0.988, 0, -1.58, 3.45, 0.16, alloy)
      beam(0.08, 0.92, -1.73, -1.68, 0.24, 0.12, hue, 10)
      beam(0.08, 0.92, -2.02, 1.22, 0.2, 0.18, white, 8)
      beam(0.0, 1, 0.5, 2.3, 1.2, 0.86, iron)
      const n = long ? 12 : 5
      for (let i = 0; i < n; i++) {
        const u = i / n,
          v = u + 1 / n
        const layer = (i % 3) * 1.14
        beam(u, v, 0, 3.8 + layer, 6, 4, pick(armors), 1)
        beam(u, v, -2.3, -0.17, 0.72, 1.88, alloy, 6)
        beam(u + 0.02, v - 0.01, -2.7, -0.11, 0.1, 0.2, i % 4 ? hue : white, 8)
        gate.beam(pos(u, -3.1, 1.9), pos(v, -3.1, 4.3), 0.26, 0.43, pearl, 0, ref)
        if (i % 3 === 1) gate.beam(pos(u, 0, -2.36), pos(u, 0, 6.23), 5.61, 0.91, iron, 0, ref)
      }
      if (!long) {
        gate.beam(pos(0.5, 0, 1.7), pos(0.5, 0, 14), 6.4, 3, ink, 1, ref)
        gate.beam(pos(0.5, -3.26, 2.2), pos(0.5, -3.26, 13), 0.14, 0.22, hue, 8, ref)
      }
    }
    gate.build(pivot, mat, V(), 'x', (t) => Math.sin(0.46 * t + (j + 1) * 0.89) * 0.53 + t * 0.052)
  }

  // Staggered pedestrian trusses, skyways and catenary bundles.
  function bridge(a, f, w, h) {
    const t = a.clone().lerp(f, 0.5)
    if (!clearBox(t.x, t.y, t.z, Math.abs(a.x - f.x) + w, h + 4, Math.abs(a.z - f.z) + w, 10)) return
    const dir = f.clone().sub(a)
    const perp = V().crossVectors(dir, yAxis).normalize()
    const p = (s, y, d) =>
      a.clone().addScaledVector(dir, s).addScaledVector(yAxis, y).addScaledVector(perp, d)
    const col = pick([red, teal, gold, white])
    b.beam(a, f, h, w, ink, 2)
    b.beam(p(0, h * 0.48, 0), p(1, h * 0.48, 0), 0.64, w + 0.6, alloy)
    b.beam(p(0, -h * 0.47, 0), p(1, -h * 0.47, 0), 0.47, w + 0.62, iron)
    if (r() > 0.4) b.beam(p(0, -h * 0.41, 0), p(1, -h * 0.41, 0), 0.13, w + 0.33, col, 10)
    const n = Math.ceil(dir.length() / 7)
    for (let i = 0; i < n; i++) {
      const s = ((i % 2) - 0.5) * h * 0.89
      for (const q of [-1, 1])
        b.beam(p(i / n, s, q * w * 0.5), p((i + 1) / n, -s, q * w * 0.5), 0.49, 0.42, iron)
      if (i % 3 === 0) {
        const pt = p(i / n, h * 0.5 + 0.6, 0)
        b.light(pt.x, pt.y, pt.z, red, 1.32)
      }
    }
  }
  for (let i = 0; i < 280; i++) {
    const x = r(-232, 607),
      y = r(-321, 298),
      z = r(-396, 373)
    if (Math.abs(x) < 117 && z > -280 && z < 130 && y > -323 && y < 115) continue
    if (Math.hypot(x - 301, z - 110) < 118) continue
    const wide = r() > 0.5
    const length = r(55, 186)
    bridge(
      V(x - (wide ? length / 2 : 0), y, z - (wide ? 0 : length / 2)),
      V(x + (wide ? length / 2 : 0), y, z + (wide ? 0 : length / 2)),
      r(4, 13),
      r(2.5, 9),
    )
  }
  for (const y of [92, 146, -85, -130, -285]) bridge(V(-70, y, -31), V(81, y, -17), 11, 6)
  for (const y of [-34, 57, 151, -162]) bridge(V(-119, y, -272), V(109, y, -256), 10, 7)
  for (const [a, f, sag] of [
    [[-68, 83, -9], [54, 51, 24], 18],
    [[-49, 69, 32], [62, 66, 16], 9],
    [[-46, -11, 45], [51, 1, 10], 19],
    [[-92, 18, -56], [-17, -59, -20], 18],
    [[53, 12, 23], [71, -76, -96], 33],
    [[-76, 104, -101], [81, 82, -114], 25],
    [[83, 2, -188], [-86, 24, -200], 28],
    [[308, -59, 0], [402, -22, 84], 21],
    [[219, 149, 216], [106, 74, 237], 25],
    [[-21, 142, 241], [-65, 36, 106], 55],
  ]) {
    for (let i = 0; i < 6; i++)
      b.cable(
        V(...a).add(V(0, i * 0.73, i * 0.32)),
        V(...f).add(V(i * 0.8, i * 0.24, 0)),
        sag + r(0, 4),
        i % 3 === 0 ? 0.21 : r(0.046, 0.12),
      )
  }
  b.build(scene, mat)
}
