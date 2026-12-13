import * as T from 'three'
import { V, TAU, clamp } from '../flight.js'
import { black, steel, bone, brass, slate, blue, amber, flame, mint, violet, mul, transform } from './kit.js'

export const base = -14,
  crown = 12

export class Routes {
  constructor() {
    this.paths = []
    this.elevations = new Set([0, 12, -14])
    this.walls = []
    this.lifts = [
      { x: 24, z: -35, side: 1, levels: [base, 0, crown], y: 0, matrix: transform(0, 0, 0) },
      { x: -25, z: 13, side: -1, levels: [base, 0], y: 0, matrix: transform(0, 0, 0) },
    ]
  }
  rect(x1, x2, z1, z2, h) {
    this.paths.push({ x1, x2, z1, z2, h })
  }
  block(x1, x2, z1, z2, h) {
    this.walls.push({ x1, x2, z1, z2, h })
  }
  // A small horizontal grid keeps stacked floors together. Height disambiguates
  // overlapping decks and the sloped spans between them.
  index() {
    const grid = (list) => {
      const bins = new Map()
      for (const item of list) {
        for (let i = Math.floor((item.x1 - 1) / 8); i <= Math.floor((item.x2 + 1) / 8); i++)
          for (let j = Math.floor((item.z1 - 1) / 8); j <= Math.floor((item.z2 + 1) / 8); j++) {
            const key = i + 4096 * j
            if (!bins.has(key)) bins.set(key, [])
            bins.get(key).push(item)
          }
      }
      const empty = []
      return (x, z) => bins.get(Math.floor(x / 8) + 4096 * Math.floor(z / 8)) || empty
    }
    this.near = grid(this.paths)
    this.solids = grid(this.walls)
  }
  // Resolve contact against the local contour, retaining the tangential
  // component of the desired step even on oblique rails or a spiral.
  slide(p, dx, dz) {
    const h = this.stand(p.x + dx, p.z + dz, p.y)
    if (h !== null) {
      p.set(p.x + dx, h, p.z + dz)
      return
    }
    let nx = 0,
      nz = 0
    for (let i = 0; i < 16; i++) {
      const x = Math.cos((i * TAU) / 16),
        z = Math.sin((i * TAU) / 16)
      if (this.stand(p.x + 0.105 * x, p.z + 0.105 * z, p.y) === null) {
        nx += x
        nz += z
      }
    }
    const l = Math.hypot(nx, nz)
    if (!l) return
    nx /= l
    nz /= l
    const tangent = dz * nx - dx * nz
    if (Math.abs(tangent) < Math.hypot(dx, dz) * 0.075) return
    for (const bias of [0, 0.09, 0.21, 0.41]) {
      const x = p.x - tangent * nz - nx * Math.abs(tangent) * bias
      const z = p.z + tangent * nx - nz * Math.abs(tangent) * bias
      const y = this.stand(x, z, p.y)
      if (y !== null) {
        p.set(x, y, z)
        break
      }
    }
  }
  surface(x, z, y) {
    for (const f of this.near(x, z)) {
      if (x < f.x1 || x > f.x2 || z < f.z1 || z > f.z2 || (f.open && !f.open())) continue
      const level = f.grade ? f.grade(x, z) : f.h
      if (Math.abs(level - y) > (f.grade ? 0.82 : 0.41)) continue
      if (f.line || f.span) {
        const dx = x - f.x,
          dz = z - f.z
        if (Math.abs(dx * f.cos + dz * f.sin) > f.half || Math.abs(dz * f.cos - dx * f.sin) > f.w) continue
      }
      return level
    }
    for (const l of this.lifts) {
      if (Math.abs(y - l.y) < 0.25 && Math.abs(x - l.x) <= 2 && Math.abs(z - l.z) <= 2.04) return l.y
    }
    const r = Math.hypot(x + 21, z + 22)
    if (r > 1.82 && r < 4.18) {
      let a = Math.atan2(-z - 22, -x - 21)
      if (a < -0.01) a += TAU
      for (let t = a; t <= 3 * Math.PI + 0.01; t += TAU) {
        const h = 12 * clamp(t / (3 * Math.PI), 0, 1)
        if (Math.abs(y - h) < 0.64) return h
      }
    }
    return null
  }
  stand(x, z, y) {
    const h = this.surface(x, z, y)
    if (h === null) return null
    for (const f of this.solids(x, z)) {
      if (f.open?.()) continue
      if (Math.abs(f.h - h) < 1.6 && x > f.x1 - 0.23 && x < f.x2 + 0.23 && z > f.z1 - 0.23 && z < f.z2 + 0.23)
        return null
    }
    for (let i = 0; i < 8; i++) {
      if (this.surface(x + 0.32 * Math.cos((i * TAU) / 8), z + 0.32 * Math.sin((i * TAU) / 8), h) === null)
        return null
    }
    return h
  }
}
export function streets(k, nav) {
  function deck(x1, x2, z1, z2, h) {
    nav.rect(x1, x2, z1, z2, h)
    const w = x2 - x1,
      d = z2 - z1,
      x = (x1 + x2) / 2,
      z = (z1 + z2) / 2
    k.box(x, h - 0.18, z, w, 0.36, d, slate, 2)
    k.box(x, h - 0.57, z, w - 0.24, 0.55, d - 0.24, black)
    k.box(x, h - 0.59, z, w - 0.22, 0.064, d - 0.22, h > 0 ? mint : h < 0 ? violet : flame, 1)
    for (let i = x1 + 0.3; i < x2; i += 2.6) k.box(i, h - 0.93, z, 0.18, 0.48, d - 0.1, steel)
  }
  function post(x, h, z, color) {
    k.box(x, h + 0.52, z, 0.095, 1.04, 0.095, steel)
    k.box(x, h + 0.12, z, 0.19, 0.24, 0.19, black)
    k.box(x, h + 0.9, z, 0.124, 0.14, 0.124, brass)
    k.box(x, h + 0.945, z, 0.13, 0.041, 0.13, color, 1)
    k.box(x, h + 1.045, z, 0.15, 0.12, 0.15, black)
  }
  function rail(x1, z1, x2, z2, h, color = amber, h2 = h, guard = true) {
    const a = V(x1, h, z1),
      b = V(x2, h2, z2),
      n = Math.ceil(a.distanceTo(b) / 1.9)
    for (const t of [0.18, 0.44, 0.67, 1.08, 1.025]) {
      const up = V(0, t, 0)
      k.bar(
        a.clone().add(up),
        b.clone().add(up),
        t === 1.08 ? 0.091 : t === 0.18 ? 0.075 : 0.023,
        t === 1.025 ? mul(color, 0.71) : t === 1.08 ? steel : black,
        t === 1.025 ? 1 : 0,
      )
    }
    for (let i = 0; i < n; i++) {
      const p = a.clone().lerp(b, i / n)
      post(p.x, p.y, p.z, color)
    }
    if (guard) {
      post(x2, h, z2, color)
      nav.block(
        Math.min(x1, x2) - 0.04,
        Math.max(x1, x2) + 0.04,
        Math.min(z1, z2) - 0.04,
        Math.max(z1, z2) + 0.04,
        h,
      )
    }
  }
  function bend(nodes, w, h, color) {
    const path = new T.CatmullRomCurve3(nodes.map(([x, z]) => V(x, h, z)))
    const points = path.getSpacedPoints(Math.ceil(path.getLength() / 1.12))
    function point(i, u) {
      const dir = points[Math.min(i + 1, points.length - 1)]
        .clone()
        .sub(points[Math.max(0, i - 1)])
        .normalize()
      return points[i].clone().add(V(-dir.z * u, 0, dir.x * u))
    }
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i],
        b = points[i + 1],
        len = a.distanceTo(b),
        m = a.clone().lerp(b, 0.5),
        dir = b.clone().sub(a).normalize()
      const angle = Math.atan2(-dir.z, dir.x),
        w2 = w / 2
      const cross = point(i, 1).sub(a)
      const pad = Math.abs(cross.dot(dir)) * w + 0.042
      k.box(m.x, h - 0.16 - i * 0.00009, m.z, len + pad, 0.32, w, steel, 2, angle)
      k.box(m.x, h - 0.53, m.z, len + 0.13, 0.55, w - 0.33, black, 0, angle)
      nav.paths.push({
        x: m.x,
        z: m.z,
        x1: m.x - w,
        x2: m.x + w,
        z1: m.z - w,
        z2: m.z + w,
        h,
        line: true,
        cos: dir.x,
        sin: dir.z,
        half: (len + pad) / 2,
        w: w2 - 0.063,
      })
      for (const side of [-1, 1]) {
        const p = point(i, w2 * side),
          q = point(i + 1, w2 * side)
        rail(p.x, p.z, q.x, q.z, h, color, h, false)
        for (const y of [-0.24, -0.53])
          k.bar(
            p.clone().add(V(0, y, 0)),
            q.clone().add(V(0, y, 0)),
            0.09,
            y === -0.24 ? steel : color,
            y === -0.53 ? 1 : 0,
          )
        const rim = point(i, (w2 - 0.24) * side).lerp(point(i + 1, (w2 - 0.24) * side), 0.5)
        k.box(rim.x, h + 0.006, rim.z, 0.67, 0.012, 0.052, brass, 0, angle)
      }
    }
  }
  // Lantern Walk and the enclosed back route through Radio Row.
  deck(-6, 3.5, -22, 11, 0)
  deck(-27, -6, -22, -18, 0)
  deck(-27, -6, 7, 11, 0)
  deck(-27, -21, -18, 7, 0)
  rail(-6, -18, -6, 7, 0)
  rail(-27, -22, -27, 11, 0, blue)
  rail(-21, -18, -21, 7, 0, blue)
  rail(-21, -18, -6, -18, 0)
  rail(-21, 7, -6, 7, 0)
  rail(-22.79, -22, -15, -22, 0)
  rail(-11, -22, -3, -22, 0)
  rail(1, -22, 3.5, -22, 0)
  rail(-27, -22, -25.2, -22, 0)
  rail(3.5, -18, 3.5, -7.8, 0, blue)
  rail(3.5, -4.8, 3.5, 6, 0, blue)
  // East gate to the Deep Express.
  rail(-23, 11, -11, 11, 0)
  rail(-7, 11, -2, 11, 0)
  rail(2, 11, 3.5, 11, 0)
  bend(
    [
      [3.4, -20],
      [6, -20],
      [11, -23],
      [14, -26],
      [17, -27],
      [19.1, -27],
    ],
    3.5,
    0,
    blue,
  )
  rail(3.5, -22, 3.5, -21.75, 0)
  bend(
    [
      [3.4, 7.75],
      [6, 7.75],
      [11, 5],
      [16, 3],
      [19.12, 3],
    ],
    3.1,
    0,
    amber,
  )
  function east(h) {
    const hi = h === crown
    const stop = hi ? -9 : 11
    deck(19, 30, -33, stop, h)
    rail(19, -33, 22, -33, h, blue)
    rail(26, -33, 30, -33, h, blue)
    rail(30, -33, 30, stop, h, h === 0 ? amber : blue)
    if (h === 0) {
      rail(19, stop, 22, stop, h, blue)
      rail(26, stop, 30, stop, h, blue)
    } else rail(19, stop, 30, stop, h, blue)
    const gaps = hi
      ? [
          [-31, -28],
          [-13, -10],
        ]
      : h === 0
        ? [
            [-28.75, -25.25],
            [-9.1, -6.1],
            [1.45, 4.55],
          ]
        : [
            [-28, -25],
            [6, 9],
          ]
    let z = -33
    for (const [a, b] of gaps) {
      rail(19, z, 19, a, h, blue)
      z = b
    }
    rail(19, z, 19, stop, h, blue)
  }
  for (const y of [base, 0, crown]) east(y)
  // A continuous 540 degree stair. Only the treads are discrete.
  const stair = (a, r, h) => V(-21 - r * Math.cos(a), h, -22 - r * Math.sin(a))
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 24,
      b = a + Math.PI / 24,
      h = i / 6
    const m = stair((a + b) / 2, 3, h)
    k.box(m.x, h - 0.035, m.z, 2.38, 0.25, 0.565, steel, 2, -(a + b) / 2)
    const edge = stair(a, 3, h + 0.096)
    k.box(edge.x, edge.y, edge.z, 2.33, 0.026, 0.047, i % 4 ? brass : amber, i % 4 ? 0 : 1, -a)
    for (const r of [1.82, 4.18]) {
      const p = stair(a, r, h),
        q = stair(b, r, h + 1 / 6)
      rail(p.x, p.z, q.x, q.z, h, amber, h + 1 / 6, false)
      k.bar(p.add(V(0, -0.22)), q.add(V(0, -0.22)), 0.19, black)
    }
  }
  k.cyl(-21, -3, -22, 2.1, 45, black)
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16
    k.cyl(-21 + Math.sin(a) * 1.1, -3, -22 + Math.cos(a) * 1.1, 0.1, 43, i % 3 ? steel : blue, i % 3 ? 0 : 3)
  }
  for (let h = -15; h < 19; h += 2) k.cyl(-21, h, -22, 2.6, 0.26, steel)
  // Crown level splits toward a cantilevered shrine.
  deck(-19.5, 19, -13, -10, crown)
  deck(-19.5, -14.5, -22, -13, crown)
  rail(-19.5, -22, -19.5, -10, crown, mint)
  rail(-14.5, -22, -14.5, -13, crown, mint)
  rail(-16.8, -22, -14.5, -22, crown, mint)
  rail(-19.5, -10, 19, -10, crown, mint)
  rail(-14.5, -13, 11, -13, crown, mint)
  rail(16, -13, 19, -13, crown, mint)
  deck(11, 16, -47, -13, crown)
  rail(11, -47, 11, -13, crown, mint)
  rail(16, -47, 16, -31, crown, mint)
  rail(16, -28, 16, -13, crown, mint)
  deck(16, 19, -31, -28, crown)
  for (const z of [-28, -31]) rail(16, z, 19, z, crown, mint)
  deck(8, 24, -60, -47, crown)
  rail(8, -60, 18, -60, crown, mint)
  rail(22, -60, 24, -60, crown, mint)
  rail(8, -60, 8, -47, crown, mint)
  rail(24, -60, 24, -47, crown, mint)
  rail(8, -47, 11, -47, crown, mint)
  rail(16, -47, 24, -47, crown, mint)
  // Underdeck ferry terminal.
  deck(-27, -17, -13, 11, base)
  rail(-27, -13, -27, 11, base, violet)
  rail(-27, -13, -17, -13, base, violet)
  rail(-17, -13, -17, 6, base, violet)
  rail(-17, 9, -17, 11, base, violet)
  rail(-23, 11, -22, 11, base, violet)
  rail(-18, 11, -17, 11, base, violet)
  bend(
    [
      [-17.1, 7.5],
      [-13, 7.5],
      [-5, 3],
      [1, -2],
      [7, 1],
      [15, 7.5],
      [19.1, 7.5],
    ],
    3,
    base,
    violet,
  )
  deck(-7, 7, -35, -22, base)
  rail(-7, -35, -1.6, -35, base, violet)
  rail(1.6, -35, 7, -35, base, violet)
  rail(-7, -35, -7, -30, base, violet)
  rail(-7, -26, -7, -22, base, violet)
  rail(-7, -22, 7, -22, base, violet)
  rail(7, -35, 7, -28, base, violet)
  rail(7, -25, 7, -22, base, violet)
  deck(7, 19, -28, -25, base)
  for (const z of [-28, -25]) rail(7, z, 19, z, base, violet)
  return { rail, deck }
}
export function buildLifts(k, nav) {
  for (const lift of nav.lifts) {
    const { x, z, side, levels, matrix } = lift
    const top = levels.at(-1),
      base = levels[0]
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        k.box(x + a * 2, (top + base) * 0.5, z + b * 2, 0.24, top - base + 10, 0.25, slate)
        k.box(x + a * 1.86, (top + base) * 0.5, z + b * 1.89, 0.077, top - base + 8, 0.076, blue, 3)
      }
    for (const y of levels) {
      const front = z + side * 2
      k.box(x, y + 3.34, front, 4.45, 0.84, 0.57, black)
      k.card(
        x,
        y + 3.34,
        front + side * 0.3,
        3.4,
        0.73,
        lift.title ?? (side === 1 ? 28 : 29),
        bone,
        side === 1 ? 0 : Math.PI,
      )
      k.box(x + 1.55 * side, y + 1.77, z - side * 2.03, 0.72, 1.04, 0.071, black)
      k.card(
        x + 1.55 * side,
        y + 1.77,
        z - side * 1.99,
        0.67,
        0.99,
        lift.signs?.[y] ?? (y === 0 ? 36 : y === 12 ? 37 : 35),
        bone,
        side === 1 ? 0 : Math.PI,
      )
      k.lamp(x, y + 2.5, front, blue, 1.32, 6)
      k.card(
        x,
        y + 0.012,
        front + side * 0.9,
        1.41,
        0.82,
        39,
        bone,
        new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, side === 1 ? 0 : Math.PI)),
      )
    }
    const part = (dx, y, dz, w, h, d, c, knd = 0) => k.box(x + dx, y, z + dz, w, h, d, c, knd, 0, matrix)
    part(0, -0.16, 0, 4, 0.32, 4, steel)
    for (const a of [-1, 1]) {
      for (const y of [0.25, 0.65, 1.08]) {
        part(a * 1.96, y, 0, 0.08, 0.081, 4, brass)
        part(0, y, -side * 1.94, 4, 0.081, 0.08, brass)
      }
      part(a * 1.91, 0.04, 0, 0.076, 0.08, 3.82, blue, 1)
    }
    part(0, 0.03, -side * 1.92, 4, 0.073, 0.071, blue, 1)
    k.pads.push(() => matrix.makeTranslation(0, lift.y, 0))
  }
}
