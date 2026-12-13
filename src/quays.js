import * as T from 'three'
import { V, random, smoothstep, TAU } from './flight.js'
import {
  rot,
  slate,
  black,
  steel,
  brass,
  cream,
  amber,
  bone,
  mint,
  flame,
  rust,
  wine,
  jade,
  violet,
  mul,
} from './street/kit.js'
import { tools, H, quayMarks } from './street/house.js'
import { person } from './street/people.js'
import { lantern } from './street/places.js'

const B = -3200,
  pi = Math.PI,
  sides = [-1, 1]
const iron = [0.246, 0.205, 0.183],
  umber = [0.465, 0.213, 0.089],
  sea = [0.086, 0.337, 0.327],
  ink = [0.086, 0.115, 0.14],
  brick = [0.535, 0.28, 0.186]
const pine = [0.489, 0.291, 0.164],
  boneWhite = [0.73, 0.68, 0.532],
  mauve = [0.912, 0.245, 0.387]
const plate = 80,
  zinc = 81,
  lit = 82,
  masonry = 85,
  tile = 86,
  chrome = 87
const flat = rot(H)
const glow = [1.23, 0.62, 0.219],
  ice = [0.34, 1.32, 1.39],
  orchid = [1.36, 0.391, 1.07]
const palette = [umber, brick, sea, steel, slate, wine, pine, jade]
const lots = [
  [1, 0, 0, 'Indigo', 73, ice, 1],
  [1, 1, 0, 'Slow Boil', 74, glow, 3],
  [-1, 1, 0, 'Night Shift', 75, amber, 0],
  [-1, 2, 0, 'Fern Glass', 76, mint, 2],
  [-1, 3, 0, 'Air & Oil', 77, flame, 4],
  [-1, 4, 0, 'Radio Reef', 78, orchid, 1],
  [1, 4, 0, 'Dusk Mail', 79, amber, 0],
  [1, 1, 12, 'Lens Loft', 80, ice, 2],
  [-1, 1, 12, 'Paper Moon', 81, glow, 3],
]
export const riverLots = lots.map(([side, i, level, name, label, tint, kind]) => ({
  side,
  i,
  level,
  name,
  label,
  tint,
  kind,
  z: -26.5 - 33 * i,
}))
// These homes are modelled with the street in local +Z. Their foundations,
// roof sections and window openings differ, including when seen from the air.
export function riverHouses(k, r, type, w, near) {
  const c = palette[Math.floor(r(0, palette.length))],
    tone = r() < 0.27 ? ice : r() < 0.28 ? orchid : glow
  const glass = mul(tone, r() < 0.27 ? 0.155 : r(0.5, 1.29))
  const half = w * 0.5
  if (type === 0) {
    // A tanker end repurposed as a bedroom, its hatch now a porthole.
    const d = Math.min(w * 0.92, 3.36)
    k.part('disk', 0, 1.57, -3.05, w * 0.92, 6.93, d, c, chrome, flat)
    for (const [z, f, h, mat] of [
      [-0.12, 1.07, 0.4, plate],
      [0.42, 1.04, 0.19, zinc],
      [0.56, 0.78, 0.17, plate],
      [0.673, 0.641, 0.06, 1],
    ])
      k.part(
        'disk',
        0,
        1.57,
        z,
        w * 0.923 * f,
        h,
        d * f,
        mat === 1 ? glass : mat === zinc ? c : iron,
        mat,
        flat,
      )
    k.box(0, 1.57, 0.74, 0.086, d * 0.71, 0.1, iron, plate)
    k.box(0, 1.57, 0.72, w * 0.61, 0.081, 0.074, brass, plate)
    if (near)
      for (let j = 0; j < 12; j++) {
        const a = (j * TAU) / 12
        k.cyl(
          Math.sin(a) * w * 0.406,
          1.57 + Math.cos(a) * d * 0.437,
          0.552,
          0.126,
          0.11,
          steel,
          chrome,
          flat,
        )
      }
    k.box(0, 0.06, 0.47, w * 0.89, 0.195, 1.48, ink, plate)
  } else if (type === 1) {
    // A split eave, one boarded window and a high drying rack.
    k.box(0, 1.29, -3, w, 2.58, 6, pine, 13)
    const angle = r(0.12, 0.27)
    for (const s of sides) {
      k.box(w * 0.25 * s, 2.86, -2, w * 0.54, 0.143, 6.46, s < 0 ? c : slate, zinc, rot(0.056, 0, -angle * s))
      k.box(w * 0.25 * s, 2.68, 1.12, w * 0.54, 0.162, 0.14, umber, 13, rot(0, 0, -angle * s))
      k.part('plane', s * 0.21 * w, 1.44, 0.063, w * 0.346, 1.47, 1, s > 0 ? glass : mul(glass, 0.47), lit)
      k.box(s * (half - 0.25), 1.39, 0.16, 0.18, 3.24, 0.17, iron, 13)
      if (near) {
        for (let j = 0; j < 4; j++)
          k.box(-0.197 * w, 1.24 + 0.22 * j, 0.122, w * 0.27, 0.146, 0.08, c, 13, rot(0, 0, -0.108))
        k.bar(V(s * (half - 0.29), -1.21, -0.18), V(s * (half - 0.29), 0.01, 1.37), 0.14, iron, plate)
      }
    }
    k.box(0, 0.11, 0.42, w + 0.19, 0.19, 2.23, c, 13)
    k.box(0, 1.1, 1.37, w, 0.079, 0.093, iron, plate)
    for (let i = 0; i < 5; i++) k.box(i * w * 0.24 - 0.48 * w, 0.58, 1.347, 0.062, 1.1, 0.076, iron, plate)
    if (near) k.part('plane', 0.234 * w, 0.66, 1.49, w * 0.291, 0.81, 1, c, 6)
  } else if (type === 2) {
    k.box(0, 1.58, -3.7, w, 3.19, 5.5, sea, plate)
    k.box(0, 0.28, 0.033, w + 0.21, 0.47, 2.51, c, zinc)
    k.box(0, 2.992, -1.127, w + 0.22, 0.18, 5.196, sea, chrome, rot(0.132))
    k.part('plane', 0, 1.69, -0.912, w * 0.91, 2.17, 1, mul(glass, 0.51), lit)
    k.part('plane', 0, 1.61, 1.16, w, 2.37, 1, sea, 9, rot(-0.092))
    for (let j = 0; j <= 5; j++) {
      const x = (j / 5 - 0.5) * w
      k.box(x, 1.61, 1.165, 0.084, 2.57, 0.078, brass, plate, rot(-0.092))
      if (j > 0) {
        const h = r(0.69, 1.77)
        k.part(
          'leaf',
          x - w * 0.094,
          0.41 + 0.5 * h,
          0.42,
          0.54,
          h,
          0.63,
          j % 2 ? sea : jade,
          plate,
          rot(-0.12, j, 0.2),
        )
        if (near) k.part('dome', x - w * 0.094, h + 0.41, 0.48, 0.42, 0.5, 0.41, j % 3 ? mint : violet, 7)
      }
    }
    k.box(0, 0.52, 1.225, w, 0.047, 0.075, mint, 1)
  } else {
    k.cyl(0, 1.43, -1.8, w * 0.892, 3.21, c, zinc)
    for (const h of [0.13, 2.85]) k.cyl(0, h, -1.8, w * 0.925, 0.175, brass, plate)
    for (let j = -2; j <= 2; j++) {
      const a = j * 0.47
      k.part(
        'plane',
        Math.sin(a) * w * 0.455,
        1.54,
        Math.cos(a) * w * 0.455 - 1.8,
        w * 0.194,
        1.71,
        1,
        glass,
        lit,
        a,
      )
    }
  }
}

function flowers(k, x, y, z, n, colour) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      f = 0.23 + 0.21 * Math.sin(i * 0.83) ** 2
    const stem = V(x + f * Math.cos(a), y + 0.42 + f * 2, z + f * Math.sin(a))
    k.bar(V(x, y, z), stem, 0.038, sea, plate)
    k.part('leaf', stem.x, stem.y - 0.29, stem.z, 0.187, 0.57, 0.183, jade, plate, rot(0.69, a))
    k.part('dome', stem.x, stem.y, stem.z, 0.238, 0.32, 0.238, colour, 7, rot(0.13, a, 0.23))
  }
}

export function lanternWard(k, nav) {
  const rand = random(498901),
    pick = (a) => a[Math.floor(rand(0, a.length))]
  const { solid, sign, floor } = tools(k, nav)
  const halls = []
  const places = []
  const flywheels = []
  const wall = (x, y, z, w, h, d, c, m = plate) => {
    k.box(x, y + h / 2, z, w, h, d, c, m)
    const o = k.point(x, y, z)
    solid(o.x, o.y, o.z, d, w)
  }
  const human = (x, y, z, angle, role = 'wait', walk = null) => {
    places.push({
      p: k.point(x, y, z),
      a: angle,
      role,
      c: pick(palette),
      end: walk ? k.point(...walk) : null,
    })
  }
  function slab(s, a, b, z, Z, h, colour = slate) {
    floor(s > 0 ? a : -b, s > 0 ? b : -a, z, Z, B + h, colour, 2)
    nav.elevations.add(B + h)
  }
  // A second route runs through the pier arches, parallel to the exposed towpath.
  for (const [s, z] of [
    [1, -43],
    [-1, -76],
    [-1, -109],
    [-1, -142],
  ]) {
    slab(s, 18, 20.74, z - 3, z + 3, 0)
    solid(20.74 * s, B, z, 0.09, 6)
    k.box(19.36 * s, B + 3.16, z, 2.83, 0.38, 6.13, iron, plate)
    for (const t of [-2.49, 0, 2.49]) {
      k.box(19.36 * s, B + 2.92, z + t, 2.41, 0.09, 0.17, mint, 1)
      k.box(18.1 * s, B + 1.43, z + t, 0.174, 2.86, 0.234, rust, zinc)
    }
    k.lamp(s * 19.44, B + 2.67, z, mint, 1.91, 5)
    k.sound(s * 19.5, B + 2, z, 'coil', 6)
    halls.push({ x: 19.4 * s, z, y: B, w: 2, d: 3.64, name: 'Low Tide' })
  }
  function light(x, h, z, c, power = 2.3) {
    k.cyl(x, h + 0.117, z, 0.534, 0.14, iron, plate)
    k.cyl(x, h, z, 0.46, 0.084, c, 1)
    k.part('plane', x, h - 1.06, z, 1.86, 2.21, 1, c, 10)
    k.lamp(x, h - 0.42, z, c, power, 6.9)
  }
  function door(x, w, h, c, label, kind) {
    // Rolled shutters, timber lintels and a pool of warm light at eye level.
    for (const v of sides) {
      const u = x + w * 0.5 * v
      wall(u, 0, 0.03, 0.19, h, 0.53, iron)
      k.box(u, 1.44, 0.315, 0.048, 2.55, 0.067, c, 1)
      k.bar(V(u, h - 1.31, 0.26), V(u - v * 0.91, h - 0.32, 0.26), 0.106, brass, chrome)
    }
    const lintel = 3.17
    k.box(x, (h + lintel) * 0.5, 0.02, w, h - lintel, 0.29, kind === 1 ? pine : sea, zinc)
    k.cyl(x, 3.09, 0.06, 0.32, w - 0.23, steel, chrome, rot(0, 0, H))
    for (let i = 0; i < 3; i++) k.box(x, 3.019 - i * 0.103, 0.122, w - 0.23, 0.094, 0.09, brass, plate)
    k.box(x, 2.789, 0.122, w - 0.23, 0.035, 0.096, c, 1)
    if (kind === 2 || kind === 4) {
      for (let j = 0; j < 12; j++) {
        const pt = (i) =>
          V(x + (w * 0.5 - 0.036) * Math.cos((pi * i) / 12), 2.12 + 0.89 * Math.sin((pi * i) / 12), 0.36)
        k.bar(pt(j), pt(j + 1), 0.134, kind === 2 ? jade : brass, chrome)
      }
    }
    if (label) sign(x, 3.71, 0.328, Math.min(w + 0.16, 4.723), label, 0, bone)
    k.lamp(x, 2.41, 0.25, c, 2.71, 6.5)
    k.sound(x, 1.26, -1, 'voices', 6.94)
    for (const dir of [-1, 1]) {
      k.box(x + dir * (w * 0.5 - 0.262), 0.014, -0.43, 0.064, 0.02, 1.86, c, 1)
    }
  }
  function shopfront({ label, tint: c, kind, level }) {
    const stamp = quayMarks + (label - 73) * 2
    const h = 4.71
    // Alternating deep windows and entirely open bays, all leading to a common aisle.
    for (const [j, x] of [-9, 0, 9].entries()) {
      const w = [4.8, 6.21, 4.26, 5.74, 5.42][(kind + j) % 5]
      door(x, w, h, c, j === 1 ? label : 0, kind)
      for (const dir of sides) {
        const u = x + dir * (w * 0.25 + 2.25),
          d = (9 - w) / 2 - 0.063
        wall(u, 0, 0, d, 0.77, 0.29, kind % 2 ? sea : brick, kind % 2 ? tile : masonry)
        k.box(u, 3.96, 0, d, 1.518, 0.29, kind === 0 ? rust : iron, zinc)
        if (kind !== 2 && ((j + dir + label) % 3 || level)) {
          k.part('plane', u, 1.99, 0.09, d - 0.057, 2.41, 1, sea, 9)
          const p = k.point(u, 0, 0)
          solid(p.x, p.y, p.z, 0.127, d)
          for (const n of [-0.36, 0.03, 0.42]) k.box(u + n * d, 1.98, 0.12, 0.051, 2.56, 0.059, brass, plate)
        }
        k.box(u, 0.756, 0.11, d, 0.124, 0.53, pine, 13)
        if (j !== 1 && dir === 1) {
          k.box(u, 1.861, 0.299, 0.863, 1.81, 0.203, ink, plate)
          k.part('plane', u, 1.861, 0.416, 0.786, 1.727, 1, bone, -stamp)
        }
      }
    }
    if (label === 74 || label === 81) {
      for (let j = -5; j <= 5; j++) {
        const u = j * 1.09
        k.cyl(u, 3.47, 1.272, 0.048, 1.02, black)
        lantern(k, u, 2.807, 1.272, j % 2 ? amber : flame, 0.787)
      }
      for (const x of [-6.09, 6.09])
        for (let j = 0; j < 6; j++) k.box(x + j * 0.23 - 0.53, 1.938, 0.219, 0.083, 2.28, 0.176, pine, 13)
    } else if (label === 76 || label === 80) {
      for (let i = 0; i < 21; i++) {
        const u = rand(-12.4, 12.4),
          l = Math.floor(rand(4, 11))
        for (let j = 0; j < l; j++)
          k.part(
            'leaf',
            u + rand(-0.146, 0.146),
            4.02 - j * 0.149,
            1.63,
            0.26,
            0.497,
            0.263,
            j % 4 ? jade : mint,
            j % 4 ? plate : 7,
            rot(0.37, i),
          )
      }
    } else if (kind === 1) {
      for (let j = 0; j < 13; j++) {
        const u = j * 2 - 12
        k.part('plane', u, 2.931, 1.733, 1.31, j % 3 ? 0.746 : 1.01, 1, j % 2 ? sea : wine, 6)
        k.part('ring', u, 2.94, 1.823, 0.512, 0.512, 0.624, c, 7)
      }
    }
    for (const x of [-12.14, 4.28]) {
      k.bar(V(x, 4.12, 0.2), V(x, 4.14, 2.07), 0.094, iron, plate)
      k.cyl(x, 3.63, 1.66, 0.08, 1.032, brass)
      k.cyl(x, 3.13, 1.66, 1.31, 0.11, ink, plate, rot(0, 0, H))
      k.part('ring', x, 3.13, 1.66, 1.36, 1.36, 1.39, c, 1, H)
      for (const dir of sides) {
        k.part('plane', x + dir * 0.067, 3.13, 1.66, 0.866, 0.866, 1, bone, -stamp - 1, dir * H)
      }
      lantern(k, x, 2.45, 0.619, c, 0.84)
    }
    for (let i = 0; i < 5; i++) {
      const u = -11.17 + 5.61 * i
      if ((i + label) % 4 === 0) continue
      const a = rand(0.13, 0.34)
      k.box(u, 4.34, 0.87, 5.71, 0.108, 2.16, pick(palette), zinc, rot(a))
      k.part('plane', u, 4.08 - a, 1.91, 5.64, 0.45, 1, kind % 2 ? wine : jade, 6)
      k.box(u, 4.12 - a, 1.77, 5.65, 0.069, 0.11, iron, plate)
      k.bar(V(u, 3.23, 0.27), V(u, 4.01, 1.71), 0.102, iron, plate)
    }
    for (const p of [-12.16, -4.62, 4.64, 12.14]) {
      if (kind === 0 && label === 75) {
        k.box(p, 4.36, -2.53, 0.29, 0.31, 5.11, iron, plate)
        k.cyl(p + 0.24, 4.03, -2.47, 0.214, 4.89, brass, plate, flat)
      } else {
        k.box(p, 2.29, -7.986, 0.37, 4.66, 0.51, pine, 13)
        k.box(p, 4.36, -4, 0.29, 0.31, 8.28, iron, plate)
        k.cyl(p + 0.24, 4.03, -3.89, 0.214, 8.03, brass, plate, flat)
      }
    }
    k.wire(V(-13, 4.22, -0.57), V(13, 3.87, -0.756), 0.74, 0.047, ink, plate)
    k.wire(V(-13, 4.41, 2.1), V(13, 4.14, 1.69), 1.08, 0.036, iron, plate)
    for (let j = 0; j < 9; j++) {
      const x = j * 3.09 - 12.3
      k.cyl(x, 3.93, -1.75, 0.031, 0.95, black)
      if (j % 2 === 0) light(x, 3.441, -1.76, j % 4 === 0 ? c : glow, 2.62)
      else lantern(k, x, 3.27, -1.76, cream, 0.68)
    }
  }

  // The long stair is cut into the back of Night Shift. Its lower and upper
  // landings touch different streets and the middle one looks into the workshop.
  const rear = -24.876
  function stair() {
    for (let j = 0; j < 2; j++) {
      const z0 = j === 0 ? -49 : -60.5,
        z1 = z0 - 9.5,
        h = 6 * j
      nav.paths.unshift({
        x: rear,
        z: (z0 + z1) / 2,
        h: B + h + 3,
        span: 'Quay Stairs',
        half: 4.79,
        w: 1.388,
        x1: rear - 1.388,
        x2: rear + 1.388,
        z1,
        z2: z0,
        cos: 0,
        sin: -1,
        grade: (x, z) => B + h + ((z0 - z) * 6) / 9.5,
      })
      for (let i = 0; i < 32; i++) {
        const z = z0 - ((i + 0.5) * 9.5) / 32,
          y = B + h + ((i + 0.5) * 6) / 32
        k.box(rear, y - 0.113, z, 2.79, 0.22, 0.309, iron, plate)
        k.box(rear, y - 0.018, z + 0.139, 2.78, 0.042, 0.045, i % 4 ? brass : amber, i % 4 ? plate : 1)
      }
      for (const d of sides) {
        const x = rear + d * 1.36
        for (const f of [-0.25, 0.54, 0.97])
          k.bar(
            V(x, B + h + f, z0),
            V(x, B + h + 6 + f, z1),
            f < 0 ? 0.19 : 0.067,
            f < 0 ? iron : brass,
            plate,
          )
        for (let i = 0; i < 7; i++) k.cyl(x, B + h + 0.434 + i, z0 - (i * 9.5) / 6, 0.062, 1.13, iron)
      }
    }
    // Shelve spare parts in the low wedge. Keep a full standing passage
    // beneath the upper part of the flight and a clear approach at its foot.
    solid(-23.48, B, -51.26, 0.12, 4.53)
    solid(rear, B, -53.51, 2.8, 0.12)
    k.box(rear, B + 1.254, -53.51, 2.7, 2.51, 0.113, iron, zinc)
    for (let j = 0; j < 9; j++) {
      const z = -49.25 - j * 0.5,
        h = 0.43 + j * 0.31
      k.box(-23.51, B + h / 2, z, 0.139, h, 0.493, j % 3 ? sea : iron, zinc)
      if (j >= 3) {
        k.box(-23.41, B + h - 0.513, z, 0.084, 0.543, 0.454, umber, 13)
        k.box(-23.35, B + h - 0.453, z, 0.075, 0.056, 0.263, brass, chrome)
      }
    }
    for (let j = 0; j < 4; j++) {
      const y = B + 0.29 + j * 0.55
      k.box(rear, y, -53.673, 2.61, 0.078, 0.389, steel, plate)
      for (let i = -3; i <= 3; i++)
        k.cyl(rear + i * 0.338, y + 0.227, -53.69, 0.265, 0.369, i % 3 ? rust : jade, chrome)
    }
    for (const z of [-59.46, -67.58]) {
      k.box(-26.182, B + 1.6, z, 0.133, 2.513, 5.25, iron, plate)
      for (let j = -6; j <= 6; j++) {
        const h = 0.51 + 0.43 * Math.cos(j * 2.27) ** 2
        k.cyl(-26.01, B + 2.17 - h / 2, z + j * 0.355, 0.066, h, brass, chrome)
        k.part(
          'ring',
          -26.01,
          B + 2.17 - h,
          z + j * 0.355,
          0.246,
          0.246,
          0.531,
          j % 2 ? steel : rust,
          chrome,
          H,
        )
      }
      k.box(-26.03, B + 2.48, z, 0.19, 0.084, 4.891, ice, 1)
      k.lamp(-25.5, B + 2.27, z, ice, 2, 5.33)
    }
    slab(-1, 23.484, 26.28, -60.5, -58.5, 6)
    slab(-1, 18, 23.484, -72.99, -46, 6)
    slab(-1, 23.484, 26.28, -73, -70, 12)
    for (const h of [6, 12]) {
      for (const [z, Z] of h === 6
        ? [
            [-73, -60.6],
            [-58.4, -46],
          ]
        : [[-70, -46]]) {
        for (const a of [0.43, 1.06]) k.box(-23.45, B + h + a, (z + Z) / 2, 0.068, 0.068, Z - z, rust, plate)
        solid(-23.45, B + h, (z + Z) / 2, 0.078, Z - z)
        for (let i = 0; i <= 8; i++)
          k.cyl(-23.45, B + h + 0.51, z + ((Z - z) * i) / 8, 0.071, 1.16, iron, plate)
      }
      k.box(-20.72, B + h - 1.02, -59.5, 5.56, 1.31, 27, iron, zinc)
    }
    for (let i = 0; i < 7; i++) {
      const y = B + 2 + i * 1.88,
        z = -48.5 - i * 3.43
      k.box(-26.191, y, z, 0.103, 0.63, 1.21, wine, plate)
      k.box(-26.107, y, z, 0.03, 0.099, 0.891, amber, 1)
      k.lamp(-25.73, y, z, amber, 1.73, 5)
      k.cyl(-26.138, B + 7, z + 0.98, 0.11, 14, brass)
    }
    sign(-24.79, B + 3.67, -50.71, 2.55, 83)
    k.box(-24.79, B + 4.137, -50.71, 0.051, 0.39, 0.058, steel)
    for (const z of [-49, -56, -63, -70]) {
      k.at(-18, B + 6, z, H, () => {
        wall(0, 0, 0.041, 7, 0.73, 0.13, sea, zinc)
        k.box(0, 0.771, 0.074, 7, 0.087, 0.43, pine, 13)
        k.box(0, 3.73, 0, 7, 1.43, 0.37, brick, masonry)
        k.box(3.436, 1.72, 0, 0.19, 3.53, 0.29, iron, plate)
        if (z !== -56) {
          k.part('plane', 0, 1.876, 0, 6.82, 2.21, 1, jade, 9)
          for (let i = -2; i <= 2; i++) k.box(i * 1.24, 1.84, 0.07, 0.067, 2.29, 0.091, brass, plate)
        }
        lantern(k, 2.96, 2.59, 0.49, amber)
        light(0, 3.24, -2.05, glow)
        human(-1, 0, -1.38, H, 'read')
      })
    }
    k.at(-20.03, B + 6, -59.5, 0, () => {
      for (const z of [-13.38, 13.38]) {
        k.box(-0.71, 2.29, z, 5.59, 4.56, 0.21, ink, plate)
        solid(-20.7, B + 6, -59.5 + z, 5.59, 0.21)
      }
    })
  }
  // Salvaged shop fixtures. Keep the through aisle from 0.8 to 2.75 m behind
  // the sill unobstructed, including the passage through the pier foundations.
  function room({ label, side: s, kind, tint: c, z, level }) {
    const cut = s === -1 && z === -59.5
    const back = cut ? -5.11 : -7.8
    const bench = cut ? -3.93 : -5.61
    for (const end of sides) {
      const passage =
        level === 0 && riverLots.some((q) => q.side === s && q.level === 0 && q.z === z + s * end * 33)
      const front = passage ? -2.93 : 0
      const d = 8.28 + front
      wall(
        13.42 * end,
        0,
        front - d * 0.5,
        0.18,
        4.73,
        d,
        pick([pine, sea, brick]),
        kind === 1 ? 13 : masonry,
      )
      if (passage) {
        sign(13.23 * end, 3.38, -1.421, 2.55, 84, -end * H)
        k.box(13.3 * end, 2.945, -1.45, 0.15, 0.067, 2.8, mint, 1)
      }
    }
    if (!cut || level === 0) {
      wall(0, 0, -8.35, 27, cut ? 16.8 : 4.74, 0.14, kind % 2 ? pine : sea, kind === 1 ? 13 : masonry)
    }
    if (!cut || level !== 0) k.box(0, 4.67, -4.12, 27.31, 0.33, 8.72, iron, plate)
    if (cut && level === 0) {
      // The workshop's rear lane stays open all the way to the foot of the stairs.
      sign(-10.59, 2.87, -4.23, 3.41, 83, 0, cream)
      k.cyl(-10.59, 3.78, -4.23, 0.05, 1.28, brass)
    }
    for (let j = -1; j <= 1; j++) {
      const x = j * 8.04
      const base = bench + (j === 1 ? 0.26 : 0)
      if (!cut) {
        for (let row = 0; row < 4; row++) {
          const y = 0.52 + row * 0.621
          k.box(x, y, back, 6.96, 0.065, 0.614, pine, 13)
          for (let f = 0; f < 12; f++) {
            const u = x + (f - 5.49) * 0.56,
              h = rand(0.199, 0.53)
            if (label === 78 || label === 79 || label === 81)
              k.box(u, y + h * 0.5, back, 0.495, h, 0.463, pick(palette), 13)
            else k.cyl(u, y + h * 0.5, back, rand(0.184, 0.42), h, pick(palette), kind === 0 ? chrome : plate)
            if ((row + f) % 3 === 1) k.box(u, y + 0.133, back + 0.231, 0.202, 0.123, 0.041, mul(c, 0.46), 1)
          }
        }
        for (const v of sides) k.box(x + 3.41 * v, 1.49, back, 0.099, 3.03, 0.58, iron, plate)
      }
      k.shadow(x, 0, base, kind === 0 ? 5.15 : 6.87, cut ? 2.74 : 3.88)
      light(x, 3.61, base + 0.64, j === 0 ? c : cream, cut ? 1.09 : 2.87)
      if (label === 76) {
        wall(x, 0, base, 4.93, 0.69, 1.67, sea, zinc)
        k.box(x, 0.76, base, 5.06, 0.128, 1.72, brass, chrome)
        for (let i = -2; i <= 2; i++) flowers(k, x + i * 0.97, 0.85, base, 6, i % 2 ? mint : violet)
        for (const a of sides) k.cyl(x + a * 2.37, 1.969, base, 0.082, 2.472, steel)
        k.box(x, 3.196, base, 4.94, 0.051, 1.46, mint, 7)
        k.steam.push(k.point(x, 1, base))
      } else if (label === 77 || label === 75) {
        wall(x, 0, base, 3.07, 0.37, 1.31, ink, plate)
        if (label === 77) {
          for (const dir of sides) {
            const u = x + dir * 0.738
            k.cyl(u, 1.66, base, 1.376, 2.94, j ? rust : sea, zinc)
            k.part('dome', u, 3.11, base, 1.38, 1.25, 1.38, brass, chrome)
            for (const y of [0.46, 2.111, 2.91]) k.cyl(u, y, base, 1.47, 0.129, ink, plate)
            k.cyl(u, 1.68, base + 0.685, 0.406, 0.2, cream, 1, flat)
            k.box(u, 1.7, base + 0.792, 0.028, 0.292, 0.03, iron, plate, rot(0, 0, 0.76))
          }
        } else {
          k.cyl(x, 1.428, base, 1.94, 1.2, steel, zinc, flat)
          const axle = k.point(x, 1.428, base)
          const spin = new T.Matrix4()
          flywheels.push({ spin, axle, offset: new T.Matrix4().makeTranslation(-axle.x, -axle.y, -axle.z) })
          k.actor = 'trade' + z
          for (let f = 0; f < 9; f++) {
            const a = (f * TAU) / 9
            k.box(
              x + 0.618 * Math.cos(a),
              1.428 + 0.618 * Math.sin(a),
              base + 0.621,
              0.78,
              0.219,
              0.092,
              f % 3 ? ink : brass,
              plate,
              rot(0, 0, a + 0.43),
              spin,
            )
            k.box(
              x + 0.746 * Math.cos(a),
              1.428 + 0.746 * Math.sin(a),
              base + 0.692,
              0.126,
              0.054,
              0.021,
              c,
              1,
              rot(0, 0, a),
              spin,
            )
          }
          k.actor = null
          k.part('ring', x, 1.428, base + 0.67, 1.95, 1.95, 0.9, mul(c, 0.57), 1)
          k.cyl(x, 1.428, base + 0.68, 0.501, 0.22, brass, chrome, flat)
          for (const d of sides)
            k.bar(V(x + 1.23 * d, 0.38, base), V(x + 0.72 * d, 1.28, base), 0.169, steel, plate)
        }
        k.sound(x, 1, base, 'motor', 6)
      } else if (label === 81 && j !== 0) {
        // Paper Moon dries tomorrow's broadsheets above the type cases.
        wall(x, 0, base, 3.87, 0.87, 1.25, pine, 13)
        for (let i = -2; i <= 2; i++) {
          const u = x + i * 0.709
          k.box(u, 1.092, base, 0.53, 0.433, 0.68, boneWhite, tile)
          k.box(u, 1.319, base, 0.162, 0.029, 0.53, wine)
          k.box(u, 0.542, base + 0.64, 0.626, 0.335, 0.067, umber, 13)
          k.box(u, 0.596, base + 0.69, 0.221, 0.053, 0.052, brass, chrome)
        }
        k.bar(V(x - 2.21, 3.48, base), V(x + 2.21, 3.48, base), 0.035, brass)
        for (const dir of sides) k.cyl(x + dir * 2.17, 3.97, base, 0.045, 1.06, ink)
        for (let i = -2; i <= 2; i++) {
          const u = x + i * 0.802
          k.part('plane', u, 2.888, base, 0.729, 1.187, 1, mul(i % 2 ? boneWhite : cream, 0.27), 6)
          k.card(u, 2.88, base + 0.057, 0.52, 0.89, 8 + ((i + 2) % 4), i % 2 ? wine : sea)
          k.box(u, 3.48, base, 0.119, 0.184, 0.123, pine, 13)
        }
      } else if (label === 74 || label === 81) {
        wall(x, 0, base, 3.116, 0.731, 1.19, brick, 13)
        k.box(x, 0.786, base, 3.3, 0.084, 1.37, pine, 13)
        for (const v of sides) {
          const u = x + v * 0.874
          k.cyl(u, 0.859, base, 0.311, 0.026, bone)
          k.cyl(u, 0.937, base, 0.16, 0.15, sea, tile)
          k.cyl(u, 1.02, base, 0.163, 0.021, amber, 1)
          k.cyl(u, 0.216, base + 0.947, 0.129, 0.421, iron)
          k.cyl(u, 0.436, base + 0.947, 0.54, 0.124, wine)
          if (v < 0 || j !== 0) human(u, 0, base + 0.947, -s * H + pi, 'sit')
        }
        k.ball(x, 1.05, base, 0.511, 0.523, 0.56, steel, chrome)
        k.part('ring', x + 0.228, 1.099, base, 0.354, 0.36, 0.391, brass)
        k.steam.push(k.point(x, 1.21, base))
        k.sound(x, 1.34, base, 'stove', 6)
      } else {
        wall(x, 0, base, 4.61, 1.07, 1.31, kind % 2 ? sea : brick, label === 80 ? tile : 13)
        k.box(x, 1.117, base, 4.74, 0.083, 1.42, steel, chrome)
        for (let f = -3; f <= 3; f++) {
          const u = x + 0.59 * f
          if (label === 73) {
            k.cyl(u, 1.37, base, 0.351, 0.47, pick(palette), 6)
            k.part('plane', u, 2.67, base - 0.68, 0.561, 1.719, 1, pick([jade, wine, mauve, brass, sea]), 6)
          } else if (label === 80) {
            // Hand ground lenses suspended on a brass optical bench.
            const h = 0.73 + 0.35 * Math.cos(f * 1.67)
            k.cyl(u, 1.14 + h * 0.5, base, 0.047, h, brass)
            k.part('ring', u, 1.14 + h, base, 0.561, 0.561, 0.704, cream, 1)
            k.cyl(u, 1.14 + h, base, 0.511, 0.075, sea, 9, flat)
            if (f === 0)
              for (let n = 0; n < 4; n++) {
                k.part(
                  'ring',
                  x,
                  2.744,
                  base - 0.97 - n * 0.28,
                  2.5 - n * 0.424,
                  2.5 - n * 0.424,
                  0.683,
                  n % 2 ? ice : brass,
                  n % 2 ? 1 : chrome,
                )
                k.cyl(x, 3.851, base - 0.97 - n * 0.28, 0.051, 1.46, brass)
              }
          } else if (label === 78) {
            const h = rand(0.34, 0.76)
            k.box(u, 1.154 + h * 0.5, base, 0.521, h, 0.51, ink, plate)
            k.cyl(u, 1.173 + h * 0.5, base + 0.27, 0.269, 0.066, f % 2 ? c : cream, 7, flat)
            k.part('ring', u, 1.17 + h * 0.5, base + 0.33, 0.322, 0.322, 0.49, brass)
          } else {
            const h = rand(0.29, 0.78)
            k.box(u, 1.159 + h * 0.5, base, 0.561, h, 0.619, pick(palette), 13)
            k.box(u, 1.16 + h * 0.5, base, 0.083, h + 0.024, 0.642, brass)
          }
        }
      }
      if (j === 1 || (!cut && j === -1)) human(x + 0.398, 0, base - 0.978, -s * H, 'vendor')
      if (j !== 0) human(x - 1.37, 0, base + 1.223, s * H, 'read')
    }
    human(-10.83, 0, -1.7, 0, 'wait', [11.27, 0, -1.7])
    k.sound(0, 1.59, bench, 'voices', 11)
  }

  // Different suppliers, load paths and scales per lot. Every tall room has
  // bracing back to the cliff, even where a crane projects over both streets.
  function roof(lot) {
    const { kind, tint: c, label } = lot
    function crane(x, h) {
      k.cyl(x, h + 1.9, -2, 1.39, 3.81, rust, zinc)
      k.cyl(x, h + 3.63, -2, 2.11, 0.461, ink, plate)
      for (const u of sides) {
        k.bar(V(x + u * 0.728, h + 4, -5.19), V(x + u * 0.728, h + 5.25, 7.7), 0.189, rust, plate)
        k.bar(V(x + u * 0.728, h + 4, -4), V(x + u * 0.728, h + 8, -2), 0.144, steel, plate)
        k.bar(V(x + u * 0.728, h + 8, -2), V(x + u * 0.728, h + 5.25, 7.7), 0.0801, ink)
      }
      for (let j = 0; j < 11; j++)
        k.box(x, h + 4.11 + j * 0.11, -4 + j * 1.11, 1.62, 0.154, 0.23, j % 2 ? brass : ink, plate)
      k.box(x, h + 3.71, -4.63, 2.31, 1.69, 1.72, slate, zinc)
      for (const d of sides) k.cyl(x + d * 0.33, h + 2.89, 7.21, 0.054, 4.45, ink)
      k.box(x, h + 0.839, 7.21, 1.041, 0.462, 0.53, c, 7)
      k.part('ring', x, h + 0.31, 7.21, 0.96, 0.96, 2.6, steel, plate)
    }
    const y = 4.78
    if (kind === 4 || kind === 0) {
      const x = kind ? 2 : -5.6
      k.part('round', x, y + 6.01, -2.33, 12, 12, 12, kind ? rust : sea, zinc)
      k.part('dome', x, y + 12, -2.33, 12, 13.12, 12, kind ? umber : steel, chrome)
      for (let i = 0; i < 17; i++) {
        const a = (i - 8) * 0.183,
          u = x + 6.02 * Math.sin(a),
          v = 6.02 * Math.cos(a) - 2.33
        k.cyl(u, y + 6, v, 0.147, 12.5, ink, plate)
        for (let j = 0; j < 2; j++) {
          k.part(
            'plane',
            u,
            y + 3.3 + j * 5.2,
            v,
            0.881,
            3.23,
            1,
            mul(i % 3 ? c : cream, i % 5 === 0 ? 0.083 : 0.64),
            lit,
            a,
          )
        }
        for (let j = 0; j < 6; j++) {
          const p = (f) =>
            V(
              x + 6.12 * Math.sin(a) * Math.cos(f),
              y + 12 + 6.65 * Math.sin(f),
              -2.33 + 6.12 * Math.cos(a) * Math.cos(f),
            )
          k.bar(p((j * H) / 6), p(((j + 1) * H) / 6), 0.145, brass, plate)
        }
      }
      for (const h of [1.13, 5.73, 11.54, 12.12]) {
        k.cyl(x, y + h, -2.33, 12.4, 0.42, iron, plate)
        k.part('halo', x, y + h - 0.23, -2.33, 12.51, 12.51, 11.8, c, 1, flat)
      }
      for (let i = 0; i < 3; i++) {
        const u = x + (i - 1) * 2.62,
          h = rand(8, 22)
        k.cyl(u, y + 15 + h / 2, -2.54, 1.64, h, ink, zinc)
        for (let j = 0; j < 5; j++)
          k.cyl(u, y + 15 + h - j * 0.977, -2.54, 1.81, 0.412, j % 2 ? rust : steel, plate)
        k.cyl(u, y + 15 + h, -2.54, 1.85, 0.142, amber, 1)
        k.steam.push(k.point(u, y + 16 + h, -2.54))
      }
    }
    // Break up the roofline with a projecting hoist, reservoir and a thin
    // stack of stilt rooms joined by a zigzag external fire escape.
    const count = kind === 0 || kind === 4 ? 1 : kind === 2 ? 3 : 4
    const dx = kind === 0 ? 9.6 : kind === 4 ? -9.6 : 0
    for (let j = 0; j < count; j++) {
      const x = count === 1 ? dx : ((j - (count - 1) * 0.5) * 26.3) / count
      const n = [4, 8, 5, 3, 6, 2, 7][(j * 2 + label) % 7],
        w = count === 1 ? 6.03 : 25 / count
      const taper = kind === 2 ? 1.56 : 1.12
      let last = 0
      for (let i = 0; i < n; i++) {
        const u = x + rand(-0.631, 0.631),
          h = y + i * 3.56
        const v = rand(-0.634, 1.136) + Math.sin(i * 0.96 + j * 2.32) * taper
        k.at(u, h, v, rand(-0.096, 0.096), () =>
          riverHouses(k, rand, kind === 2 && i % 3 !== 1 ? 2 : (i + j + kind) % 4, w, i < 4),
        )
        if (j === 0 || j === 2) {
          const a = i % 2 ? -1 : 1,
            d = w * 0.419
          k.box(x, h - 0.17, v + 1.49, w + 0.32, 0.198, 1.51, iron, plate)
          for (const o of [0, 0.87])
            k.bar(V(x - a * d, h + o, last + 2.11), V(x + a * d, h + 3.53 + o, v + 2.11), 0.106, rust, plate)
          for (let q = 0; q < 11; q++) {
            const t = q / 11
            k.box(
              x + a * d * (2 * t - 1),
              h + t * 3.53,
              last + t * (v - last) + 1.76,
              d * 0.214,
              0.09,
              0.82,
              iron,
              plate,
            )
          }
        }
        last = v
      }
      const top = n * 3.56 + y
      for (const d of sides) {
        const u = x + d * w * 0.482
        k.cyl(u, (y + top) / 2, 0.863, 0.229, top - y, ink, plate)
        k.bar(V(u, y - 0.17, -2), V(u, y + 2.29, 2.41), 0.19, iron, plate)
      }
      if (j % 2 === 0) {
        k.cyl(x, top + 1.37, -1, 3.64, 2.89, sea, zinc)
        for (const a of [0.239, 2.44, 2.94]) k.cyl(x, top + a, -1, 3.79, 0.137, brass, plate)
        k.part('cone', x, top + 3.56, -1, 4.05, 1.27, 4.05, ink, plate)
      } else if (n > 4) crane(x, top)
      else {
        k.cyl(x, top + 3.67, -0.7, 0.092, 8.41, steel)
        for (let a = 0; a < 4; a++)
          k.box(x, top + 7 - a * 0.65, -0.7, 1.57 + a * 0.51, 0.062, 0.056, iron, plate)
        k.ball(x, top + 7.83, -0.7, 0.213, 0.239, 0.213, flame, 3)
      }
    }
    for (let j = 0; j < 4; j++) {
      const h = 5.32 + rand(0.41, 4.03),
        u = -13 + j * 6.08
      k.wire(V(u, h, 2.1), V(u + 7, h + 0.72, 1.26), rand(0.61, 1.49), 0.058, ink, plate, 8)
      k.wire(V(u, h - 0.31, 2.1), V(u + 7, h + 0.49, 1.26), 0.79, 0.038, ink, plate, 8)
    }
    if (kind === 2 || kind === 3)
      for (let j = 0; j < 7; j++) {
        const x = rand(-11.92, 11.91)
        for (let i = 0; i < 7; i++)
          k.part(
            'leaf',
            x + rand(-0.188, 0.188),
            6.24 - i * 0.396,
            1.531,
            0.79 - i * 0.072,
            0.929,
            0.85 - i * 0.074,
            i % 3 ? jade : sea,
            plate,
            i,
          )
      }
  }
  for (const lot of riverLots) {
    const { side: s, level, z, name } = lot
    const y = B + level,
      stairwell = s < 0 && z === -59.5
    slab(s, 18, stairwell && level ? 23.484 : 26.28, z - 13.5, z + 13.5, level)
    halls.push({ x: 22 * s, z, y, w: 4.47, d: 13.54, name })
    k.at(s * 18, y, z, -s * H, () => {
      shopfront(lot)
      room(lot)
      if (z !== -59.5 || level) roof(lot)
      else if (!stairwell) {
        for (const h of [4.82, 8.37])
          for (let j = 0; j < 4; j++)
            k.at((j - 1.5) * 6.56, h, 0.62, 0, () => riverHouses(k, rand, (j + 1) % 3, 6.38, true))
      }
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 11.47
        k.box(x, -1.86, -4.27, 1.82, 3.58, 8.04, brick, masonry)
      }
    })
  }
  // The hanging footbridge is a conservatory with a clear middle lane.
  function gallery(z, y, span, glasshouse) {
    const h = B + y,
      length = span * 2
    halls.push({ x: 0, z, y: h, w: span, d: 1.81, name: glasshouse ? 'Moth Hall' : 'Low Tide' })
    for (let j = -5; j <= 5; j++) {
      const x = j * span * 0.198
      for (const s of sides) {
        const v = z + s * (glasshouse ? 1.473 : 1.692)
        k.box(x, h + 1.87, v, 0.128, 3.89, 0.14, glasshouse ? sea : iron, plate)
        solid(x, h, v, 0.126, 0.14)
        k.bar(V(x, h + 2.52, v), V(x, h + 4.09, z), 0.187, brass, plate)
        if (j < 5) {
          if (glasshouse && j % 3 !== 0) k.part('plane', x + 1.18, h + 1.913, v, 2.32, 2.15, 1, jade, 9)
          if (glasshouse && j % 2 === 0) {
            k.box(x + 1.17, h + 0.511, v - s * 0.063, 2.31, 0.89, 0.492, sea, tile)
            solid(x + 1.17, h, v - s * 0.063, 2.32, 0.52)
            flowers(k, x + 1.21, h + 0.91, v - s * 0.084, 6, j % 4 ? mint : orchid)
          }
        }
      }
      if (j % 2 === 0) {
        lantern(k, x, h + 3.06, z, glasshouse ? mint : glow, 0.84)
        k.cyl(x, h + 3.46, z, 0.039, 0.92, steel)
        k.lamp(x, h + 2.626, z, glasshouse ? ice : amber, 2.41, 5.41)
      }
    }
    for (const s of sides) {
      k.box(
        0,
        h + 3.31,
        z + s * 0.869,
        length,
        0.143,
        2.431,
        glasshouse ? jade : rust,
        glasshouse ? 9 : zinc,
        rot(s * 0.741),
      )
      k.box(0, h + 2.68, z + s * 1.61, length, 0.112, 0.12, glasshouse ? mint : glow, 1)
      sign(s * (span - 0.47), h + 2.931, z, 2.89, glasshouse ? 82 : 84, s * H)
    }
    if (!glasshouse)
      for (let i = 0; i < 12; i++) {
        const x = -10.36 + i * 1.91
        k.box(x, h + 4.99, z, 1.85, 2.21, 3.41, i % 2 ? brick : iron, zinc)
        for (const d of sides)
          k.part('plane', x, h + 4.94, z + 1.722 * d, 1.57, 1.39, 1, i % 3 ? glow : ice, lit)
      }
  }
  stair()
  halls.push({ x: -22, z: -59.5, y: B + 6, w: 4.47, d: 13.54, name: 'Quay Stairs' })
  gallery(-76, 12, 12, true)
  gallery(-94, 0, 11.43, false)
  for (const p of places) person(k, p)
  wardDetails(k, nav, halls, rand, flywheels)
  const prev = nav.region,
    acoustic = nav.acoustics
  const inside = (p) =>
    halls.find(
      (r) => Math.abs(p.x - r.x) < r.w && Math.abs(p.z - r.z) < r.d && p.y >= r.y - 0.24 && p.y < r.y + 5.81,
    )
  nav.region = (p) => inside(p)?.name || prev(p)
  nav.acoustics = (p) => {
    const r = inside(p)
    if (!r) return acoustic(p)
    const f = smoothstep(Math.min(r.w - Math.abs(p.x - r.x), r.d - Math.abs(p.z - r.z)), 0, 1.46)
    return { amount: f * 0.84, hall: f * 0.48 }
  }
  for (const r of halls)
    k.uniforms.shelters.value.push(V(r.x - r.w, r.y - 0.03, r.z - r.d), V(r.x + r.w, r.y + 4.32, r.z + r.d))
}

function wardDetails(k, nav, halls, r, flywheels) {
  const { sign, solid, switchAt } = tools(k, nav)
  // Vaults are open at both ends. The rim of a vault repeats as a frame
  // on the living wall, so the streets read as cuts through that wall.
  function bow(x, y, z, rise, radius, a, paint, mode = plate) {
    k.at(x, y, z, a, () => {
      for (let j = 0; j < 14; j++) {
        const p = (i) => V(radius * Math.cos((i * pi) / 14), rise * Math.sin((i * pi) / 14), 0)
        k.bar(p(j), p(j + 1), 0.226, paint, mode)
      }
      k.box(0, rise - 0.14, 0, 1.11, 0.121, 0.42, glow, 1)
    })
  }
  // Root Station. A brick porter arcade, a cut sightline from the express,
  // an entirely open face toward the river and deep inhabited returns.
  halls.push({ x: 1, z: 10.456, y: B, w: 17, d: 5.56, name: 'Root Station' })
  for (const x of [-12.08, 1.34, 14.76]) {
    for (const z of [5.26, 11.16, 15.12]) {
      k.box(x, B + 1.737, z, 1.11, 3.48, 1.16, brick, masonry)
      solid(x, B, z, 1.117, 1.164)
      for (const h of [0.25, 2.4, 2.9, 3.49]) k.box(x, B + h, z, 1.29, 0.213, 1.32, steel, plate)
      k.cyl(x + 0.56, B + 1.46, z + 0.36, 0.161, 3.12, brass, chrome)
      if (x < 13) {
        bow(x + 6.71, B + 3.38, z, 2.73, 6.71, 0, umber)
        k.box(x + 6.71, B + 6.41, z, 13.6, 0.571, 1.22, iron, plate)
      }
    }
    k.box(x, B + 6.34, 10.27, 1.39, 0.73, 11.98, iron, plate)
    k.bar(V(x, B + 2.81, 5.26), V(x, B + 6.32, 9.41), 0.31, iron, plate)
    for (const h of [5.61, 5.96]) k.cyl(x + 0.64, B + h, 10.26, 0.308, 11.62, rust, zinc, flat)
  }
  for (const s of sides) {
    const x = s < 0 ? -5.37 : 8.05
    for (let j = 0; j < 4; j++) {
      const u = x + (j - 1.5) * 3.25
      k.box(u, B + 6.97, 10.1, 3.134, 0.193, 11.64, j % 2 ? sea : iron, j % 2 ? 9 : zinc)
      k.box(u - 1.57, B + 6.87, 10.1, 0.218, 0.39, 11.82, iron, plate)
      lantern(k, u, B + 4.614, 6.01, s > 0 ? amber : mint, 1.02)
      k.cyl(u, B + 5.48, 6.01, 0.044, 1.37, iron)
      k.lamp(u, B + 4.15, 6.28, s > 0 ? glow : mint, 3.22, 8)
    }
  }
  sign(-5.23, B + 3.61, 14.7, 4.3, 88, pi)
  sign(7.89, B + 4.27, 5.51, 4.01, 56)
  for (const [i, x] of [-12.3, 1.37, 15.18].entries()) {
    const h = [27, 16, 38][i]
    k.box(x, B + 7 + h * 0.51, 10.38, 7.36, h, 10.29, i === 1 ? sea : iron, masonry)
    for (let j = 0; j < h / 3.64; j++) {
      k.at(x + r(-0.53, 0.53), B + 7.04 + j * 3.62, 4.13 - r(0, 1.61), pi, () =>
        riverHouses(k, r, (j + i) % 4, 7.13, j < 6),
      )
      if (j % 2 === 0)
        k.at(x, B + 7.04 + j * 3.62, 15.89, 0, () => riverHouses(k, r, (j + 3) % 4, 6.86, false))
    }
  }
  // Build into the sides of the three freight galleries rather than hanging
  // separate islands of housing in the gap behind them.
  for (const s of sides) {
    const x = s * 42
    for (let i = 0; i < 9; i++) {
      const z = 99 + i * 9.38
      const big = s === 1 && i % 3 === 1
      if (s === 1 || z < 110 || z > 157) {
        const h = r(109, 171)
        if (s > 0 && (i === 3 || i === 5)) k.box(52, B + h * 0.5 + 114, z, 10, h, 9.3, iron, 16)
        else if (big) {
          // The Aerie extends over the top of the first tank.
          const tankHeight = i === 1 ? 99 : 129
          k.cyl(x + s * 10, B - 3.5 + tankHeight / 2, z, 10.92, tankHeight, sea, zinc)
          for (let j = 0; j < (i === 1 ? 12 : 15); j++)
            k.cyl(x + s * 10, B + 3 + j * 8.17, z, 11.17, 0.57, j % 2 ? brass : iron, plate)
        } else if (!(s > 0 && i === 2)) k.box(x + s * 10, B + h * 0.5 - 4, z, 10.96, h, 9.49, iron, 16)
      }
      for (const [tier, c] of [
        [0, amber],
        [52, mint],
        [104, violet],
      ]) {
        const h = B + tier
        if (s > 0 && ((tier === 0 && i === 5) || (tier === 104 && i >= 2 && i <= 3))) continue
        if (s < 0 && tier === 0 && i >= 1 && i <= 6) continue
        for (let j = 0; j < 3; j++) {
          k.at(x + s * (5.83 - j * 0.811), h + j * 3.61, z, -s * H, () =>
            riverHouses(k, r, (j + i + tier / 52) % 4, 8.32, j === 0),
          )
        }
        if (i > 0 && i % 3 !== 0) {
          bow(x, h + 3.11, z, 2.41, 3.78, 0, steel)
          for (const dir of sides) {
            k.box(x + 3.78 * dir, h + 1.59, z, 0.26, 3.19, 0.36, iron, plate)
            solid(x + 3.78 * dir, h, z, 0.262, 0.363)
          }
          k.box(x, h + 5.87, z, 10.26, 0.42, 5.92, iron, zinc)
          k.box(x, h + 5.48, z, 1.56, 0.104, 0.186, c, 1)
          k.wire(V(x - 3.5, h + 4, z), V(x + 3.5, h + 4, z + 3.1), 0.751, 0.046, black)
        }
        if (i % 3 === 1) {
          person(k, { p: V(x + s * 2.54, h, z - 0.6), a: -s * H, role: 'read', c: sea, col: c })
          k.sound(x, h + 1, z, 'voices', 6)
        }
      }
    }
  }
  // The flight well remains open. The deep windows follow the stair helix
  // on the outside edge, with long breaks to look down into the updraft.
  for (let i = 0; i < 72; i++) {
    const a = (i * TAU) / 12
    if (i % 3 === 0 || Math.abs(Math.cos(a)) > 0.924 || Math.sin(a) < -0.94) continue
    const y = B + 104 - (i * 104) / 72
    k.at(32.7 * Math.cos(a), y - 1.77, 145 + 32.7 * Math.sin(a), -H - a, () => {
      riverHouses(k, r, (i + Math.floor(i / 12)) % 4, 7.14, false)
      k.box(0, 3.34, -0.73, 7.36, 0.271, 6.66, slate, plate)
      k.box(0, 3.19, 2.42, 4.12, 0.09, 0.166, i % 2 ? glow : mint, 1)
    })
  }
  // One press per trade. Lamps, apparatus and the sound share an envelope.
  const trades = [
    [22, -26.5, -H, 'Run the dye bath', 'pool', ice],
    [-21.02, -59.5, H, 'Spin the ferry dynamo', 'engine', amber],
    [-21.94, -92.5, H, 'Pollinate the night garden', 'migration', mint],
    [-21.91, -125.5, H, 'Bleed the brass pipes', 'impellers', flame],
    [-21.8, -158.5, H, 'Play the lost recording', 'radio', orchid],
  ]
  for (const [x, z, a, title, sound, c] of trades) {
    const side = Math.sign(x),
      u = x + side * 0.247
    let start = -66
    const lamp = k.lamp(u, B + 2.16, z, c, 1.31, 7.61)
    const b = switchAt(x, B, z, a, c, title, sound, (t) => {
      start = t
      return {
        pool: 'The dyers save this blue for the first clear night.',
        engine: 'Nine Bells draws power from a ferry that never sailed.',
        migration: 'By dawn the whole quay will smell of mint.',
        impellers: 'A whistle for the crew on the far bank.',
        radio: 'For the night gardeners. Side B, track four.',
      }[sound]
    })
    b.building = false
    const particles = []
    k.actor = 'trade' + z
    k.groups.set(k.actor, new T.Box3(V(x - 9, B, z - 11), V(x + 9, B + 6, z + 11)))
    for (let j = 0; j < 34; j++) {
      const m = new T.Matrix4()
      const plant = sound === 'migration',
        line = sound === 'radio'
      k.part(
        plant ? 'leaf' : 'box',
        0,
        0,
        0,
        plant ? 0.166 : 0.052,
        line ? 0.96 : plant ? 0.097 : 0.27,
        0.052,
        j % 4 ? c : cream,
        7,
        0,
        m,
      )
      particles.push(m)
    }
    k.actor = null
    k.pads.push((t, p) => {
      if (Math.abs(p.y - B) > 132) return
      const age = t - start,
        live = smoothstep(age, 0, 1) * (1 - smoothstep(age, 9, 12))
      if (sound === 'engine') {
        const angle = TAU * 9 * smoothstep(age, 0, 12)
        for (const { spin, axle, offset } of flywheels)
          spin.makeRotationX(angle).setPosition(axle).multiply(offset)
      }
      lamp.power = (sound === 'engine' ? 0.27 : 1) * (1.31 + live * (5.76 + 2.24 * Math.sin(age * 4.1)))
      for (let j = 0; j < particles.length; j++) {
        const m = particles[j]
        if (live < 0.001) {
          m.makeTranslation(x, B - 7, z)
          continue
        }
        const f = (j * 0.713 + t * 0.38) % 1,
          angle = t * 2 + (j * TAU) / 34
        const v = V(u + side * 0.3, B + 1.33 + f * 2.51, z + 1.48 * Math.sin(angle + f))
        if (sound === 'engine') v.set(-21.07, B + 1.434 + 0.86 * Math.cos(angle), z + 0.86 * Math.sin(angle))
        if (sound === 'migration')
          v.set(-23.41 + Math.cos(angle) * 1.37, B + 1.2 + f * 1.84, z + 2.4 * Math.sin(angle * 0.5))
        if (sound === 'radio') v.set(u, B + 2.63, z + (j - 17) * 0.108)
        const h = sound === 'radio' ? 0.67 + 0.63 * Math.sin(angle * 5) : 1
        m.makeRotationX(sound === 'engine' ? -angle : 0)
          .scale(V(live, live * h, live))
          .setPosition(v)
      }
    })
  }
}
