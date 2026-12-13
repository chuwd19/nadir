import { streetSection } from './arcades.js'
import * as T from 'three'
import { lineNames } from './lettering.js'
import { V, smoothstep } from '../flight.js'
import {
  steel,
  slate,
  black,
  brass,
  bone,
  mint,
  blue,
  amber,
  flame,
  violet,
  coral,
  transform,
} from './kit.js'

export const rose = [1.77, 0.24, 0.72],
  ice = [0.28, 1.44, 1.94]

export function network(k, nav, { rail, deck }) {
  const stops = []
  const lifts = []
  const spans = []
  function pier(id, x1, x2, z1, z2, y, c, gates = {}) {
    deck(x1, x2, z1, z2, y)
    nav.elevations.add(y)
    const stop = { id, x1, x2, z1, z2, y, c }
    stops.push(stop)
    for (const [side, horizontal, at] of [
      ['n', true, z1],
      ['s', true, z2],
      ['w', false, x1],
      ['e', false, x2],
    ]) {
      const start = horizontal ? x1 : z1,
        end = horizontal ? x2 : z2
      let prev = start
      const draw = (b) => {
        if (b - prev < 0.01) return
        if (horizontal) rail(prev, at, b, at, y, c)
        else rail(at, prev, at, b, y, c)
      }
      for (const [center, width] of (gates[side] || []).sort((a, b) => a[0] - b[0])) {
        draw(center - width * 0.5)
        prev = center + width * 0.5
      }
      draw(end)
      const width = end - start
      for (let i = 0; i < width; i += 5) {
        const x = horizontal ? start + i : at,
          z = horizontal ? at : start + i
        k.box(x, y - 1.01, z, horizontal ? 1.2 : 0.48, 1.1, horizontal ? 0.48 : 1.2, black)
        k.box(x, y - 0.54, z, horizontal ? 1.25 : 0.5, 0.1, horizontal ? 0.5 : 1.25, c, 1)
      }
    }
    for (const x of [x1 + 1, x2 - 1])
      for (const z of [z1 + 1, z2 - 1]) {
        k.cyl(x, y - 1.72, z, 0.86, 2.13, steel)
        k.cyl(x, y - 2.8, z, 0.94, 0.21, c, 1)
      }
  }
  function lift(x, z, side, levels, ids, home = 0) {
    const names = {},
      signs = {}
    levels.forEach((h, i) => {
      names[h] = lineNames[ids[i] - 45]
      signs[h] = ids[i]
    })
    const car = { x, z, side, levels, names, signs, title: 56, y: home, matrix: transform(0, home, 0) }
    nav.lifts.push(car)
    lifts.push(car)
    k.sound(x, home + 1, z, 'motor', 6)
    k.pads.push(() => {
      car.motor.pos.y = car.y + 1
    })
    car.motor = k.sounds.at(-1)
  }
  function span(name, w, tint, from, to, ...nodes) {
    const path = new T.CatmullRomCurve3(nodes.map(([x, z, y = 0]) => V(x, y, z)))
    const length = path.getLength()
    const pts = path.getSpacedPoints(Math.ceil(length / 1.68))
    const get = (i, u, up = 0) => {
      const d = pts[Math.min(pts.length - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)])
      d.y = 0
      d.normalize()
      return pts[i].clone().add(V(-d.z * u, up, d.x * u))
    }
    const ramp = { name, path, length, pts, from, to }
    spans.push(ramp)
    for (let i = 0; i < pts.length - 1; i++) {
      const width = streetSection(name, w, (i + 0.5) / (pts.length - 1))
      const a = pts[i],
        b = pts[i + 1],
        mid = a.clone().lerp(b, 0.5)
      const dir = b.clone().sub(a),
        l = dir.length(),
        flat = Math.hypot(dir.x, dir.z)
      const cos = dir.x / flat,
        sin = dir.z / flat,
        tan = dir.y / flat
      dir.normalize()
      const Z = V(-sin, 0, cos),
        up = Z.clone().cross(dir)
      const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(dir, up, Z))
      // Overlap both ends of a panel, including the oblique cut at
      // an axis-aligned quay. Even a tiny gap can catch a sliding foot.
      const gate = i === 0 || i === pts.length - 2 ? w * Math.min(Math.abs(cos), Math.abs(sin)) : 0
      const pad =
        Math.max(
          Math.abs(get(i, width).sub(a).dot(dir)),
          Math.abs(
            get(i + 1, width)
              .sub(b)
              .dot(dir),
          ),
          gate,
        ) + 0.074
      const half = (flat + pad) / 2
      const h = mid.y
      const f = {
        x1: mid.x - width,
        x2: mid.x + width,
        z1: mid.z - width,
        z2: mid.z + width,
        x: mid.x,
        z: mid.z,
        h,
        span: name,
        cos,
        sin,
        w: width / 2 - 0.06,
        half,
      }
      if (Math.abs(tan) > 1e-6) f.grade = (x, z) => h + tan * ((x - mid.x) * cos + (z - mid.z) * sin)
      nav.paths.push(f)
      const face = mid.clone().addScaledVector(up, -0.141 - (i % 2) * 0.001)
      k.box(face.x, face.y, face.z, l + pad, 0.28, width, steel, 2, q)
      k.box(mid.x, h - 0.51, mid.z, l + pad, 0.56, width - 0.46, black, 0, q)
      for (const s of [-1, 1]) {
        const edge = (j) => s * streetSection(name, w, j / (pts.length - 1)) * 0.5
        const offset = edge(i),
          next = edge(i + 1)
        for (const [y, d, c, mode] of [
          [1.025, 0.079, steel, 0],
          [0.97, 0.033, tint, 1],
          [0.51, 0.036, black, 0],
          [0.2, 0.061, brass, 0],
          [-0.26, 0.09, tint, 1],
        ]) {
          k.bar(get(i, offset, y), get(i + 1, next, y), d, c, mode, null, d)
        }
        const p = get(i, offset)
        k.box(p.x, p.y + 0.45, p.z, 0.088, 1.19, 0.1, steel)
        k.box(p.x, p.y + 0.91, p.z, 0.13, 0.11, 0.13, tint, 4)
        if (i % 2 === 0) {
          const u = get(i, offset, -0.5)
          k.bar(u, get(i + 1, next, -1.51), 0.16, slate, 0, null, 0.17)
          k.bar(
            get(i + 1, next, -1.51),
            get(Math.min(i + 2, pts.length - 1), edge(i + 2), -0.5),
            0.16,
            slate,
            0,
            null,
            0.17,
          )
        }
        if (i % 8 === 4) {
          const p = get(i, offset, 0.8)
          k.lamp(p.x, p.y, p.z, tint, 0.52, 5.1)
        }
      }
    }
    // Crossbeams carry the actual destination at each end of a crossing.
    for (const [i, j, id] of [
      [0, 1, to],
      [pts.length - 1, pts.length - 2, from],
    ]) {
      if (!id) continue
      const p = pts[i],
        d = p.clone().sub(pts[j])
      const a = Math.atan2(d.x, d.z)
      k.at(p.x, p.y + 3.26, p.z, a, () => {
        const width = Math.min(w - 0.16, 3.58)
        k.box(0, 0, 0, width + 0.06, 0.76, 0.15, black)
        k.card(0, 0, 0.081, width, 0.71, id, bone)
        k.card(0, 0, -0.081, width, 0.71, id === to ? from : to, bone, Math.PI)
      })
      for (const s of [-1, 1]) {
        const u = get(i, (s * w) / 2)
        k.box(u.x, u.y + 1.73, u.z, 0.146, 3.58, 0.146, black)
        k.box(u.x, u.y + 1.86, u.z, 0.16, 1.32, 0.16, tint, 1)
      }
      k.box(p.x, p.y + 3.6, p.z, w + 0.33, 0.114, 0.24, steel, 0, a)
    }
    return ramp
  }
  // Three levels around the whale hall. The ferry departs underneath.
  pier(45, -17, 26, -94, -64, 0, ice, {
    n: [
      [-8, 4],
      [21, 4],
    ],
    s: [
      [-13, 4],
      [-1, 4],
    ],
    w: [[-79, 5]],
    e: [[-79, 4]],
  })
  pier(53, 14, 26, -94, -64, 12, mint, { n: [[21, 4]], s: [[20, 4]], e: [[-85, 4]] })
  pier(49, -17, 26, -94, -64, -14, violet, {
    n: [[21, 4]],
    w: [
      [-79, 4],
      [-68, 4],
    ],
  })
  lift(21, -96, 1, [-14, 0, 12], [49, 45, 57])
  span('Whalebone Way', 4, ice, 52, 45, [-1, -22], [-1, -27], [-5, -40], [-4, -51], [-1, -60], [-1, -64])
  span('Bell Lane', 4, mint, 0, 0, [20, -60, 12], [20, -64, 12])
  // The arcades and their utility basements.
  pier(46, -115, -76, -101, -55, 0, amber, { n: [[-97, 4]], e: [[-79, 5]], s: [[-85, 4]] })
  pier(49, -115, -76, -101, -55, -14, blue, {
    n: [
      [-97, 4],
      [-83, 4],
    ],
    e: [
      [-85, 3],
      [-79, 4],
      [-62, 4],
    ],
  })
  pier(60, -115, -76, -101, -55, 32, rose, {
    n: [
      [-97, 4],
      [-109, 4],
    ],
    s: [[-85, 4]],
  })
  lift(-97, -103, 1, [-14, 0, 32], [49, 46, 60])
  span(
    'Copper Crossing',
    5,
    amber,
    45,
    46,
    [-17, -79],
    [-23, -79],
    [-40, -88],
    [-60, -87],
    [-71, -79],
    [-76, -79],
  )
  span('Pipe Organ', 4, violet, 49, 46, [-17, -79, -14], [-76, -79, -14])
  pier(49, -57, -35, -65, -43, -14, coral, {
    w: [[-62, 4]],
    e: [
      [-54, 4],
      [-62, 4],
    ],
  })
  span(
    'The Flue',
    4,
    flame,
    58,
    49,
    [-7, -28, -14],
    [-12, -28, -14],
    [-21, -39, -14],
    [-28, -53, -14],
    [-35, -54, -14],
  )
  span('Hiss Alley', 4, coral, 49, 46, [-57, -62, -14], [-76, -62, -14])
  span(
    'Switchback',
    4,
    amber,
    49,
    45,
    [-35, -62, -14],
    [-31, -62, -14],
    [-26, -65, -14],
    [-23, -68, -14],
    [-17, -68, -14],
  )
  pier(58, -95, -51, -183, -154, -32, violet, {
    s: [
      [-83, 4],
      [-60, 4],
    ],
  })
  span(
    'The Descent',
    4,
    violet,
    46,
    58,
    [-83, -101, -14],
    [-83, -108, -14],
    [-85, -132, -23],
    [-83, -150, -32],
    [-83, -154, -32],
  )
  // A second approach to the pool skirts the condenser hall.
  pier(58, -65, -55, -113, -101, -14, mint, { n: [[-60, 4]], s: [[-60, 4]] })
  span(
    'Glass Incline',
    4,
    mint,
    49,
    58,
    [-60, -113, -14],
    [-60, -118, -14],
    [-59, -135, -24],
    [-60, -150, -32],
    [-60, -154, -32],
  )
  span(
    'Condensers',
    3,
    mint,
    58,
    49,
    [-60, -101, -14],
    [-60, -95, -14],
    [-72, -91, -14],
    [-72, -86, -14],
    [-76, -85, -14],
  )
  // The east spans open like two halves of a fan.
  pier(47, 80, 119, -101, -55, 0, flame, {
    n: [[103, 4]],
    w: [[-79, 4]],
    s: [[94, 4]],
    e: [
      [-80, 4],
      [-70, 4],
    ],
  })
  pier(50, 80, 119, -101, -55, 32, mint, {
    n: [
      [90, 4],
      [103, 4],
    ],
    s: [[94, 4]],
  })
  lift(103, -103, 1, [0, 32, 144], [47, 50, 54])
  span(
    'Glasshouse Rise',
    4,
    mint,
    57,
    50,
    [26, -85, 12],
    [36, -85, 12],
    [56, -89, 12],
    [69, -98, 13],
    [74, -122, 17],
    [88, -143, 22],
    [100, -142, 26],
    [90, -123, 31],
    [90, -101, 32],
  )
  span('East approach', 4, flame, 45, 47, [26, -79], [38, -79])
  span('West approach', 4, flame, 47, 45, [80, -79], [68, -79])
  drawbridge(k, nav)
  // Behind the market, the rain canopy joins a second ring of roads.
  pier(48, -18, 18, 78, 106, 0, rose, {
    n: [[0, 4]],
    w: [[92, 5]],
    e: [[92, 5]],
    s: [
      [-10, 4],
      [0, 4],
      [8, 4],
    ],
  })
  pier(59, -18, 18, 78, 106, -14, blue, { n: [[0, 4]], w: [[92, 4]], s: [[-10, 4]] })
  lift(-10, 108, -1, [-14, 0], [59, 48])
  pier(59, -88, -63, 38, 65, 0, amber, { n: [[-72, 4]], s: [[-78, 4]], e: [[54, 5]] })
  pier(59, -88, -63, 38, 65, -14, blue, { e: [[54, 4]], s: [[-78, 4]] })
  lift(-78, 67, -1, [-14, 0], [49, 59])
  pier(62, 75, 107, 41, 69, 0, flame, {
    n: [[94, 4]],
    s: [
      [94, 4],
      [99, 4],
    ],
    w: [
      [48, 4],
      [64, 4],
    ],
  })
  pier(54, 75, 107, 41, 69, 32, rose, { n: [[94, 4]], s: [[99, 4]], w: [[64, 4]] })
  lift(99, 71, -1, [0, 32], [62, 54])
  span(
    'Umbrella Row',
    4,
    rose,
    52,
    48,
    [0, 11],
    [0, 19],
    [9, 34, 2],
    [13, 51, 4],
    [6, 67, 2],
    [0, 73],
    [0, 78],
  )
  span(
    'Backwash',
    4,
    violet,
    52,
    59,
    [-20, 11, -14],
    [-20, 20, -14],
    [-12, 41, -14],
    [3, 57, -14],
    [0, 72, -14],
    [0, 78, -14],
  )
  span(
    'Laundry Line',
    4,
    blue,
    59,
    59,
    [-63, 54, -14],
    [-52, 54, -14],
    [-40, 76, -14],
    [-31, 91, -14],
    [-18, 92, -14],
  )
  span('Lily Street', 5, rose, 48, 59, [-18, 92], [-27, 92], [-43, 81], [-52, 58], [-63, 54])
  span('Monsoon', 5, amber, 48, 62, [18, 92], [30, 92], [50, 104], [71, 101], [92, 85], [94, 69])
  span('Spindle Gate', 4, flame, 52, 62, [24, 11], [24, 21], [38, 35], [54, 49], [75, 48])
  span('Jetty Nine', 4, ice, 62, 47, [94, 41], [94, 30], [79, 10], [84, -17], [94, -44], [94, -55])
  span(
    'Fruit Bats',
    4,
    mint,
    54,
    50,
    [94, 41, 32],
    [94, 31, 32],
    [111, 18, 36],
    [110, -13, 39],
    [96, -39, 34],
    [94, -55, 32],
  )
  span('Pearl Road', 4, amber, 59, 46, [-72, 38], [-72, 32], [-85, 17], [-87, -16], [-85, -43], [-85, -55])
  // High-altitude walk. The near and far overlooks are a loop.
  pier(51, -108, -57, -213, -177, 144, creamLight, {
    s: [
      [-80, 4],
      [-99, 4],
    ],
    e: [[-199, 4]],
  })
  pier(61, -115, -76, -101, -55, 144, ice, {
    n: [
      [-109, 4],
      [-99, 4],
    ],
    e: [[-75, 4]],
    s: [[-104, 4]],
  })
  lift(-109, -103, 1, [32, 144], [60, 61], 32)
  pier(54, 80, 119, -101, -55, 144, amber, {
    n: [
      [103, 4],
      [92, 4],
    ],
    w: [
      [-75, 4],
      [-93, 4],
    ],
  })
  span(
    'The Long Blue',
    4,
    ice,
    61,
    51,
    [-99, -101, 144],
    [-99, -114, 144],
    [-83, -133, 146],
    [-92, -155, 146],
    [-99, -170, 144],
    [-99, -177, 144],
  )
  span(
    'Cirrus',
    4,
    creamLight,
    51,
    54,
    [-57, -199, 144],
    [-45, -199, 144],
    [-10, -174, 146],
    [30, -177, 152],
    [66, -175, 152],
    [92, -147, 147],
    [92, -101, 144],
  )
  span(
    'The Slipstream',
    4,
    amber,
    61,
    54,
    [-76, -75, 144],
    [-60, -75, 144],
    [-16, -57, 150],
    [16, -64, 154],
    [43, -81, 148],
    [66, -75, 144],
    [80, -75, 144],
  )
  nav.spans = spans
  nav.stops = stops
  nav.region = (p) => {
    if (p.y === 0 && p.x >= 38 && p.x <= 68 && Math.abs(p.z + 79) <= 2) return 'Iris Crossing'
    for (const { x1, x2, z1, z2, y, id } of stops)
      if (p.x >= x1 && p.x <= x2 && p.z >= z1 && p.z <= z2 && Math.abs(p.y - y) < 0.3)
        return lineNames[id - 45]
    for (const l of lifts) if (Math.abs(p.x - l.x) < 2.1 && Math.abs(p.z - l.z) < 2.1) return l.names[p.y]
    for (const f of nav.near(p.x, p.z)) {
      if (!f.span) continue
      const dx = p.x - f.x,
        dz = p.z - f.z
      if (
        Math.abs(dx * f.cos + dz * f.sin) <= f.half &&
        Math.abs(dz * f.cos - dx * f.sin) <= f.w + 0.1 &&
        Math.abs(p.y - f.h) < 2
      )
        return f.span
    }
  }
  return { spans, stops, lifts }
}
const creamLight = [1.58, 1.04, 0.62]

function drawbridge(k, nav) {
  const pivot = V(53, 0, -79)
  let start = -10,
    unfolded = false
  const lane = { x1: 38, x2: 68, z1: -81, z2: -77, h: 0, open: () => unfolded }
  nav.paths.push(lane)
  const leaves = []
  for (const s of [-1, 1]) {
    const x = 53 + 15 * s
    const control = V(x + s * 0.85, 0, -77.55)
    k.cyl(control.x, 0.67, control.z, 0.38, 1.35, steel)
    k.cyl(control.x, 1.37, control.z, 0.46, 0.098, amber, 4)
    k.lamp(control.x, 1.48, control.z, flame, 1, 4)
    k.actions.push({
      pos: V(x + s, 0, -79),
      aim: V(x, 1.4, -79),
      size: 1.65,
      range: 4.2,
      sound: 'bridge',
      text: 'Unfold the crossing',
      active: () => start === -10,
      use(t) {
        start = t
        return 'The lock opens. A path unfolds to Iris Works.'
      },
    })
    for (let i = 0; i < 10; i++) {
      const m = new T.Matrix4()
      leaves.push({ s, x, i, m })
      k.box(0, -0.145, 0, 1.498, 0.29, 4, steel, 2, 0, m)
      for (const a of [-1, 1]) {
        k.box(0, 0.94, a * 1.94, 1.5, 0.062, 0.067, amber, 1, 0, m)
        k.box(0, 0.48, a * 1.94, 0.062, 0.96, 0.087, brass, 0, 0, m)
        k.box(0, 0.034, a * 1.8, 1.5, 0.04, 0.09, flame, 1, 0, m)
      }
    }
  }
  k.pads.push((t) => {
    if (unfolded) return
    for (const { i, s, x, m } of leaves) {
      const p = start === -10 ? 0 : smoothstep(t - start, i * 0.21, 1.22 + i * 0.21)
      m.makeRotationZ(-s * (1 - p) * 1.46).setPosition(
        x - s * (0.75 + 1.5 * i) * p,
        -(1 - p) * (1.6 + i * 1.54),
        pivot.z,
      )
    }
    unfolded = start !== -10 && t - start > 3.15
  })
}
