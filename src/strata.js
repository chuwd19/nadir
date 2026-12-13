import * as T from 'three'
import { V, random, TAU, clamp, smoothstep } from './flight.js'
import {
  rot,
  transform,
  amber,
  blue,
  mint,
  cream,
  bone,
  black,
  steel,
  slate,
  rust,
  brass,
  jade,
  flame,
  violet,
  mul,
} from './street/kit.js'
import { tools, H, gold, pink } from './street/house.js'
import { person } from './street/people.js'
import { plant } from './street/places.js'

const B = -3200,
  G = -3148,
  L = -3096,
  D = -1480,
  W = -284,
  U = 258
const r = random(202612),
  pi = Math.PI,
  green = [0.18, 1.75, 0.67],
  verdigris = [0.11, 0.4, 0.31],
  ivory = [1.47, 1.41, 1.18],
  coal = [0.21, 0.14, 0.14]
const horizontal = rot(H)
export const caves = [V(11, B, 54), V(26, B + 6, 76), V(-73, B, 115), V(-52, B + 12, 154)]
export function strata(k, n) {
  const { floor, solid, sign, wall, pane, switchAt } = tools(k, n)
  const mem = (k.depth = { radio: false, pump: false, bloom: -100, chord: -50, blaze: 0 })
  k.uniforms.depthLife = { value: new T.Vector4() }
  const prior = n.region,
    rooms = n.acoustics
  n.acoustics = (p) => {
    const sound = rooms(p)
    if (p.y > B + 14) return sound
    for (let i = 0; i < caves.length; i += 2) {
      const a = caves[i],
        b = caves[i + 1]
      if (p.y < a.y || p.y > b.y) continue
      const reach = smoothstep(Math.min(p.x - a.x, b.x - p.x, p.z - a.z, b.z - p.z), -0.7, 2)
      if (reach) return { ...sound, amount: reach, hall: i ? reach : 0 }
    }
    return sound
  }
  n.region = (p) => {
    const original = prior(p)
    if (n.ports.some((b) => original === b.name)) return original
    if (p.y === U) return 'Sun Orchard'
    if (p.y === D) return 'Drift Station'
    if (p.y === W) return 'The Weir'
    if (p.y < L + 1) {
      if (p.y === L) return 'Graft Market'
      if (p.y === G) return 'Spore Garden'
      if (p.y > B + 0.1) return 'Coil Stair'
      if (p.x >= 11 && p.z > 54 && p.z < 76) return 'Silt Radio'
      if (p.x < -52 && p.z > 115 && p.z < 154) return 'The Cistern'
      if (p.z < 35) return 'Root Station'
      if (p.z < 94) return 'Rust Arcade'
      if (p.z > 165) return 'Vapour Club'
      return 'The Roots'
    }
    return original
  }
  function arch(x, y, z, id, c, w = 6) {
    for (const s of [-1, 1]) {
      k.box(x + s * w * 0.5, y + 2.36, z, 0.28, 4.78, 0.48, steel)
      k.box(x + s * (w * 0.5 - 0.17), y + 2, z, 0.079, 3.91, 0.19, c, 1)
      k.bar(V(x + s * w * 0.5, y + 3, z), V(x + s * w * 0.31, y + 4.45, z), 0.19, brass)
      sign(x, y + 4.44, z + 0.16 * s, Math.min(7.41, w * 0.91), id, s > 0 ? 0 : pi, cream)
      solid(x + s * w * 0.5, y, z, 0.31, 0.41)
    }
    k.lamp(x, y + 3.4, z, c, 2.21, 7)
  }
  function rail(x, z, X, Z, y, c = amber) {
    const a = V(x, y, z),
      b = V(X, y, Z),
      d = a.distanceTo(b)
    for (const [h, t, col, j] of [
      [1.05, 0.084, rust, 0],
      [0.58, 0.032, steel, 0],
      [0.97, 0.033, c, 1],
    ]) {
      k.bar(a.clone().add(V(0, h, 0)), b.clone().add(V(0, h, 0)), t, col, j)
    }
    for (let i = 0; i <= Math.ceil(d / 2.9); i++) {
      const p = a.clone().lerp(b, i / Math.ceil(d / 2.9))
      k.box(p.x, y + 0.47, p.z, 0.092, 1.24, 0.1, brass)
    }
    solid((x + X) / 2, y, (z + Z) / 2, Math.abs(x - X) + 0.06, Math.abs(z - Z) + 0.06)
  }
  function deck(x, X, z, Z, y, c = amber) {
    const a = (x + X) / 2,
      b = (z + Z) / 2,
      w = X - x,
      d = Z - z
    floor(x, X, z, Z, y, y === U ? ivory : y === G ? verdigris : [0.4, 0.29, 0.23], y === U ? 112 : 2)
    k.box(a, y - 0.61, b, w - 0.13, 0.6, d - 0.13, y === U ? bone : coal)
    k.box(a, y - 0.47, b, w + 0.01, 0.059, d + 0.01, c, 1)
    if (y < 0) for (let s of [-1, 1]) k.box(a + s * (w * 0.5 - 0.18), y - 0.96, b, 0.22, 0.42, d, brass)
    n.elevations.add(y)
  }
  function alley(x, z, Z, w, y, c = amber) {
    deck(x - w / 2, x + w / 2, z, Z, y, c)
    for (let s of [-1, 1]) rail(x + (s * w) / 2, z, x + (s * w) / 2, Z, y, c)
  }
  function cross(x, X, z, w, y, c = green) {
    deck(x, X, z - w / 2, z + w / 2, y, c)
    for (let s of [-1, 1]) rail(x, z + (s * w) / 2, X, z + (s * w) / 2, y, c)
  }
  function control(x, y, z, c, title, sound, activate, a = 0) {
    const q = switchAt(x, y, z, a, c, title, sound, activate)
    q.building = false
  }
  // Long-travel lifts run on the existing door, boarding and return-call logic.
  function freight(x, z, levels, names, ids, express = false) {
    const matrix = transform(0, 0, 0),
      l = { x, z, levels, y: 0, side: -1, names, matrix, freight: true, express }
    n.lifts.push(l)
    const low = levels[0],
      high = levels.at(-1),
      c = express ? mint : amber
    for (const s of [-1, 1]) {
      for (const a of [-1, 1]) {
        k.box(x + 2.11 * s, (high + low) / 2, z + 2 * a, 0.32, high - low + 13, 0.33, slate)
        k.box(x + 1.91 * s, (high + low) / 2, z + 2 * a, 0.047, high - low + 11, 0.077, c, 1)
      }
      k.box(x + 1.96 * s, 1.07, z, 0.12, 0.1, 4, brass, 0, 0, matrix)
      k.box(x + 1.96 * s, 0.91, z, 0.09, 0.06, 4, c, 1, 0, matrix)
      k.part('plane', x + 1.96 * s, 0.49, z, 4, 0.98, 1, c, 9, H, matrix)
      k.box(x + 1.6 * s, 3.36, z, 0.11, 0.082, 4, c, 1, 0, matrix)
    }
    k.box(x, -0.22, z, 4, 0.44, 4, slate, 0, 0, matrix)
    k.box(x, -0.33, z, 4.06, 0.07, 4.06, c, 1, 0, matrix)
    k.box(x, 1.05, z + 2, 4, 0.099, 0.14, brass, 0, 0, matrix)
    k.box(x, 3.61, z, 4, 0.32, 4, steel, 0, 0, matrix)
    for (let h = low; h < high; h += 24) {
      k.box(x, h - 1, z + 2.24, 5, 0.42, 0.61, brass)
      k.box(x, h - 1, z + 1.91, 3.48, 0.102, 0.04, c, 1)
    }
    levels.forEach((y, i) => {
      arch(x, y, z - 2.28, ids[i], y === U ? gold : c, 4.45)
      for (const s of [-1, 1]) k.box(x + 1.47 * s, y + 0.02, z - 4.04, 0.08, 0.04, 3, c, 1)
    })
    k.sound(x, 1, z, 'motor', 8)
    const audio = k.sounds.at(-1)
    k.pads.push(() => {
      matrix.makeTranslation(0, l.y, 0)
      audio.pos.y = l.y + 1
    })
  }
  // The upper border and the two southern freight stops.
  deck(3.34, 12, 9.5, 16, 0, mint)
  rail(12, 9.5, 12, 16, 0, mint)
  sign(4.62, 2.93, 10.55, 3.47, 33, -H - 0.12, cream)
  k.box(4.62, 1.56, 12, 0.12, 3.12, 0.12, brass)
  for (let i = 0; i < 9; i++) k.box(3.9 + i * 0.486, 0.012, 10.32, 0.18, 0.023, 0.073, mint, 1)
  freight(
    8,
    18,
    [B, 0, U, 888],
    { [B]: 'The Roots   -3200 m', 0: 'Lantern Walk', [U]: 'Sun Orchard', 888: 'Meridian' },
    [39, 33, 43, 62],
    true,
  )
  alley(0, 106, 112, 4, 0, amber)
  freight(
    0,
    114,
    [B, G, L, D, W, 0],
    {
      [B]: 'The Roots',
      [G]: 'Spore Garden',
      [L]: 'Graft Market',
      [D]: 'Drift Station',
      [W]: 'The Weir',
      0: 'Rain Court',
    },
    [39, 38, 37, 36, 35, 34],
  )
  for (const y of [W, D]) {
    deck(-16, 19, 90, 112, y, y === W ? blue : violet)
    if (y === W) cross(-38, -16, 104, 4, y)
    else {
      cross(-38, -27, 104, 4, y)
      deck(-27, -12, 109, 114, y)
    }
    deck(-45, -38, 85, 117, y)
    alley(13, 60, 90, 5, y)
    deck(1, 28, 46, 60, y)
    rail(1, 46, 28, 46, y)
    arch(13, y, 74, y === D ? 36 : 35, y === D ? violet : mint, 5)
    for (let j = 0; j < 8; j++) {
      const z = 61 + j * 3.66,
        c = j < 4 ? blue : flame
      for (let s of [-1, 1]) {
        k.box(13 + s * 2.58, y + 2.46, z, 0.37, 5.36, 0.53, j < 4 ? bone : rust)
        k.box(13 + s * 2.31, y + 2.81, z, 0.054, 3, 0.2, c, 1)
      }
      k.box(13, y + 5, z, 5.3, 0.28, 0.5, j < 4 ? ivory : slate)
      k.lamp(13, y + 3, z, c, 0.91, 6)
    }
    if (y === W) deck(-27, -16, 97, 102, y)
    if (y === D) deck(-26, -14, 109, 116, y)
    for (let j = 0; j < 6; j++) {
      k.steam.push(V(7 + j, y, 103))
      k.box(9 + j * 1.2, y + 1.03, 107, 1.1, 2.11, 1.24, rust)
    }
    person(k, { p: V(-6, y, 98), end: V(6, y, 100), c: rust })
  }
  crown()
  shaft()
  basin()
  market()
  machines()
  colonies()
  function crown() {
    deck(1, 16, 5, 16, U, gold)
    deck(-20, 14, -62, -24, U, cream)
    // Brass-edged ribbon between the orchard and the express.
    for (let i = 0; i < 36; i++) {
      const at = (t) => V(8 - 14 * Math.sin(t * pi), U, -24 + t * 29)
      const a = at(i / 36),
        b = at((i + 1) / 36)
      plank(a, b, 5.5, U, 'Sun line', gold)
    }
    arch(8, U, -24, 43, gold, 6)
    for (let s of [-1, 1]) {
      const x = s < 0 ? -18 : 12
      for (let i = 0; i < 6; i++) {
        const z = -58 + i * 5.74
        k.cyl(x, U + 1, z, 3.25, 2, ivory)
        k.cyl(x, U + 1.76, z, 3.38, 0.11, gold, 1)
        solid(x, U, z, 3.31, 3.31)
        plant(k, x, U + 2, z, 4.11)
        k.lamp(x, U + 3.48, z, gold, 1.35, 9)
        for (let j = 0; j < 10; j++) {
          const archPoint = (v) => V(x - s * (1 - Math.cos(v * H)) * 15, U + 19 * Math.sin(v * H), z)
          k.bar(archPoint(j / 10), archPoint((j + 1) / 10), 0.45, ivory)
          k.bar(
            archPoint(j / 10).add(V(0, -0.31, 0)),
            archPoint((j + 1) / 10).add(V(0, -0.31, 0)),
            0.077,
            gold,
            1,
          )
        }
        k.part('plane', x, U + 10, z, 5.68, 17, 1, blue, 9, H)
      }
      rail(x, -62, x, -24, U, gold)
      for (let j = 0; j < 13; j++) {
        const u = x + s * (12 + (j % 4) * 5),
          z = -64 + j * 7.4,
          h = 36 + 87 * Math.sin((j + 1) * 0.232)
        k.part('taper', u, U + h * 0.26, z, 6.3, h * 1.52, 6.3, ivory)
        k.part('cone', u, U + h * 1.02 + 12, z, 4.54, 24, 4.54, bone)
        k.cyl(u, U + h * 1.02, z, 4.85, 0.44, cream, 1)
        for (let i = 0; i < 6; i++)
          k.box(
            u - 2.51 * s,
            U + h * 0.44,
            z + (i - 2.5) * 0.46,
            0.25,
            h,
            0.12,
            i % 2 ? brass : mint,
            i % 2 ? 0 : 1,
          )
      }
    }
    for (let j = 0; j < 10; j++)
      k.part(
        'ring',
        -3,
        U + 7 + 0.76 * j,
        -43,
        6 + j * 0.63,
        6 + j * 0.63,
        0.8,
        j % 2 ? blue : gold,
        7,
        rot(H + 0.21 * Math.cos(j), 0.39 * j),
      )
    person(k, { p: V(3, U, -50), end: V(-6, U, -34), c: bone })
    control(-3, U, -43, gold, 'Call the morning', 'sky', (t) => {
      const m = k.memory
      m.firstLight = m.glow || 0
      m.sun = !m.sun
      m.switchAt = t
      return m.sun ? 'Light runs down the whole tower.' : 'Night settles back on the glass.'
    })
  }
  function plank(a, b, width, y, name, c) {
    const v = b.clone().sub(a),
      l = Math.hypot(v.x, v.z),
      cos = v.x / l,
      sin = v.z / l,
      h = (a.y + b.y) / 2,
      x = (a.x + b.x) / 2,
      z = (a.z + b.z) / 2
    const pad = 0.29
    n.paths.push({
      x,
      z,
      h,
      x1: x - width,
      x2: x + width,
      z1: z - width,
      z2: z + width,
      span: name,
      w: width * 0.5,
      half: l * 0.5 + pad,
      cos,
      sin,
      grade: (u, w) => h + (v.y / l) * ((u - x) * cos + (w - z) * sin),
    })
    const side = V(-sin, 0, cos),
      dir = v.clone().normalize(),
      up = side.clone().cross(dir)
    const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(dir, up, side))
    k.box(x, h - 0.146, z, v.length() + pad * 2, 0.29, width, y === U ? ivory : rust, y === U ? 112 : 2, q)
    for (const s of [-1, 1]) {
      const offset = side.clone().multiplyScalar(s * width * 0.5)
      const start = a.clone().add(offset),
        end = b.clone().add(offset)
      k.bar(start, end, 0.18, slate)
      start.y += 1
      end.y += 1
      k.bar(start, end, 0.087, c, 1)
      k.box(start.x, start.y - 0.5, start.z, 0.073, 1.04, 0.075, brass)
    }
  }

  function shaft() {
    // Split the masonry into bands. Only the nearest bands are detailed.
    for (let i = 0; i < 23; i++) {
      const a = ((i + 0.31) * TAU) / 23,
        rad = 154 + r(0, 43),
        x = rad * Math.sin(a),
        z = 94 + rad * Math.cos(a)
      for (let j = 0; j < 15; j++) {
        const y = -3150 + j * 209
        // Keep the aqueduct and the light well beyond it clear.
        if (z < 0 && Math.abs(x) < 68 && y < -2440) continue
        const w = r(25, 47),
          d = r(23, 39)
        k.box(x, y, z, w, 212, d, coal, 16, a)
        const u = x - Math.sin(a) * d * 0.51,
          v = z - Math.cos(a) * d * 0.51
        k.box(u, y, v, 1.8, 210, 1.62, i % 3 ? rust : jade, 0, a)
        k.box(
          u - 1.17 * Math.sin(a),
          y,
          v - 1.17 * Math.cos(a),
          0.26,
          210,
          0.21,
          i % 3 ? amber : green,
          12,
          a,
        )
        k.box(x, y + 78, z, w + 6, 6, d + 6, steel, 0, a)
        k.box(x, y + 79, z, w + 6.4, 0.35, d + 6.4, i % 4 ? amber : violet, 1, a)
      }
    }
    for (const [cx, cz, rad, segments] of [
      [0, 145, 39, 12],
      [8, 18, 27, 9],
    ]) {
      const loc = (a, r, y) => V(cx + Math.sin(a) * r, y, cz + Math.cos(a) * r)
      for (let j = 0; j < segments; j++) {
        const a = (TAU * (j + 0.53)) / segments
        const c = j % 3 === 0 ? green : j % 3 === 1 ? amber : violet
        for (let i = 0; i < 19; i++) {
          const y = -2850 + i * 146
          const p = loc(a, rad, y)
          if (cz === 145 && p.z < 114 && Math.abs(p.x) < 27 && (Math.abs(y - W) < 80 || Math.abs(y - D) < 80))
            continue
          k.box(p.x, y, p.z, 5.6, 146.2, 4.9, coal, 16, a)
          k.box(p.x, y + 65, p.z, 8.4, 7, 6.8, steel, 0, a)
          for (let s of [-1, 1]) {
            const pipe = loc(a + s * 0.058, rad - 2.88, y)
            k.cyl(pipe.x, y, pipe.z, 1.32, 146.2, s === 1 ? brass : verdigris)
            const lamp = loc(a + s * 0.058, rad - 3.57, y)
            k.box(lamp.x, y, lamp.z, 0.134, 146.2, 0.136, c, 17)
          }
          const b = a + TAU / segments
          k.bar(loc(a, rad, y - 32), loc(b, rad, y + 24), 1.14, rust)
          k.bar(loc(a, rad, y + 24), loc(b, rad, y + 24), 1.9, steel)
          k.bar(loc(a, rad - 0.82, y + 23), loc(b, rad - 0.82, y + 23), 0.25, c, 1)
          if ((j + i) % 3 === 0) {
            const box = loc(a, rad + 1, y + r(-54, 36))
            k.box(box.x, box.y, box.z, 12, r(16, 39), 14, rust, 16, a)
          }
        }
      }
      for (let i = 0; i < 54; i++) {
        const h = -3060 + i * 55
        const c = h < -2050 ? green : h < -900 ? violet : amber
        k.part('ring', cx, h, cz, rad * 1.69, rad * 1.69, 2.1, i % 3 ? steel : c, i % 3 ? 0 : 1, horizontal)
        if (i % 4 === 0) k.part('ring', cx, h + 1, cz, rad * 1.7, rad * 1.7, 0.92, c, 1, horizontal)
      }
    }
    // The mint column is an unbroken jetpack lane out of the cistern.
    for (let j = 0; j < 122; j++) {
      const y = B + 2 + j * 25.5
      k.part('ring', -12, y, 142, 10.74, 10.74, 0.61, green, 7, horizontal)
      if (j % 4 === 0)
        for (const s of [-1, 1]) k.box(-12 + 5.24 * s, y + 48, 142, 0.053, 101, 0.051, green, 17)
    }
    for (let i = 0; i < 11; i++) {
      const m = new T.Matrix4()
      k.part('ring', 0, 0, 0, 9.7, 9.7, 0.87, mint, 1, horizontal, m)
      k.pads.push((t, p) =>
        m.makeTranslation(-12, Math.min(-208, Math.max(B, p.y - 66)) + ((i * 14 + t * 18) % 154), 142),
      )
    }
    k.sound(-12, B + 2, 142, 'wind', 26)
  }
  function basin() {
    // The open canal spans the bottom of the generated city.
    k.box(0, B - 4.64, 90, 1110, 1.2, 1060, mint, 15)
    for (let i = 0; i < 96; i++) {
      const a = (TAU * i) / 96,
        d = r(92, 143),
        h = r(57, 330)
      const x = Math.sin(a) * d,
        z = 96 + Math.cos(a) * d
      if ((Math.abs(x) < 51 && z < 37) || (Math.abs(x) < 32 && z > 168)) continue
      k.box(x, B + h * 0.5 - 4, z, 12, h, 11, slate, 16, a)
      for (let j = 0; j < 5; j++) {
        const y = B + r(4, h),
          u = x - 6.3 * Math.sin(a),
          w = z - 6.3 * Math.cos(a)
        k.box(u, y, w, 13, r(3.5, 10.4), 6.81, j % 2 ? rust : coal, 16, a)
        k.box(u, y - 1.94, w, 14.3, 0.17, 7.8, j % 2 ? amber : green, 7, a)
      }
    }
    deck(-14, 24, 0, 16, B)
    alley(-5, 16, 50, 5, B, green)
    arch(-5, B, 24, 49, green)
    for (let i = 0; i < 7; i++) {
      const z = 17 + i * 5.4
      k.bar(V(-11, B - 4, z), V(-8, B + 7, z), 0.78, rust)
      k.bar(V(-8, B + 7, z), V(-1, B + 8, z), 0.62, steel)
      k.bar(V(-1, B + 8, z), V(2, B - 4, z), 0.82, rust)
      k.box(-4.5, B + 6.87, z, 0.175, 0.15, 2.41, green, 1)
      k.lamp(-4.5, B + 3, z, i % 2 ? green : flame, 1.8, 7)
    }
    deck(-29, 27, 50, 92, B)
    cross(-40, -29, 80, 5, B)
    deck(-58, -40, 71, 94, B)
    arch(-46, B, 74, 52, amber)
    alley(-46, 94, 115, 7, B)
    deck(-73, -39, 115, 154, B)
    // North end of the spiral faces the freight shaft. Each turn falls
    // seventeen metres, with landings at three complete revolutions.
    for (const y of [L, G, B]) {
      const c = y === G ? green : y === L ? amber : violet
      deck(-16, 16, 92, 112, y, c)
      for (let s of [-1, 1]) {
        const x = 42 * s
        cross(s < 0 ? -38 : 16, s < 0 ? -16 : 38, 102, 5, y, c)
        deck(x - 4, x + 4, 95, 182, y, c)
        for (let j = 0; j < 10; j++) {
          const z = 98 + j * 8.66
          if (y === L && s === 1 && Math.abs(z - 124) < 3) continue
          k.box(x + s * 4.2, y + 2.17, z, 0.27, 6, 0.34, rust)
          k.box(x + s * 4, y + 2.44, z, 0.12, 3.1, 0.22, c, 1)
          k.lamp(x + s * 3, y + 2, z, c, 1.77, 7)
        }
      }
      if (y !== B) cross(-38, 38, 178, 5, y, c)
      else deck(-38, 38, 175.5, 180.5, y, c)
      deck(26, 38, 143, 147, y, c)
      sign(34, y + 2.52, 147, 3.96, 42, pi, cream)
      k.box(35, y + 1.33, 147, 0.144, 2.67, 0.13, rust)
      arch(0, y, 95, y === B ? 39 : y === L ? 37 : 38, c)
      if (y === L) {
        deck(51, 65, 118, 129, y)
        cross(46, 51, 124, 5, y)
        deck(-29, 29, 52, 92, y)
        alley(0, 28, 52, 6, y, amber)
        deck(-16, 16, 23, 28, y)
        rail(-16, 23, 16, 23, y)
        arch(0, y, 51, 37, amber)
      }
      if (y === G) {
        deck(-26, 26, 60, 92, y, green)
        arch(0, y, 75, 50, green)
        alley(0, 27, 60, 4.6, y, green)
        deck(-9, 9, 23, 27, y, green)
      }
    }
    for (let j = 0; j < 576; j++) {
      const at = (t) =>
        V(27 * Math.cos((t * TAU) / 96), L - (t * 104) / 576, 145 + 27 * Math.sin((t * TAU) / 96))
      plank(at(j), at(j + 1), 3.75, B, 'Coil Stair', j < 288 ? green : amber)
      if (j % 12 === 0) {
        const v = at(j)
        k.lamp(v.x, v.y + 1, v.z, j % 24 ? green : amber, 2.1, 8)
        k.box(v.x, v.y - 0.51, v.z, 2.71, 0.35, 2.48, slate)
      }
    }
    // An observation island at the mouth of the thermal.
    alley(-12, 112, 136, 4, B, green)
    deck(-19, -5, 136, 150, B, green)
    arch(-12, B, 134, 44, mint)
    k.cyl(-12, B + 0.011, 142, 10, 0.04, black)
    for (let j = -11; j <= 11; j++) k.box(-12 + j * 0.4, B + 0.069, 142, 0.21, 0.09, 8.86, green, 12)
    deck(-20, 20, 180.5, 208, B, pink)
    arch(0, B, 183, 45, pink)
    rail(-20, 208, 20, 208, B, pink)
    cross(46, 86, 145, 5, B)
    deck(86, 101, 125, 167, B)
    // Helicopter-size capstans with cables climbing out of sight.
    for (const x of [-34, 34, -80, 79]) {
      for (const z of [45, 88, 162, 190]) {
        k.box(x, B + 189, z, 6.22, 391, 6.43, coal, 80)
        for (let j = 0; j < 13; j++) {
          const h = B + j * 17.2 + 5
          k.box(x, h, z, 8.38, 2.21, 8.23, brass)
          k.box(x, h + 0.27, z, 8.46, 0.18, 8.32, j % 3 ? amber : green, 1)
        }
      }
    }
  }

  function market() {
    // Two banks of impellers from decommissioned lift cars. Their housings
    // hang from the canopy and each rotor answers its own note in the chord.
    control(
      3.75,
      L,
      76,
      violet,
      'Tune the lift engines',
      'impellers',
      (t) => {
        mem.chord = t
        return 'Ten salvaged motors. One long breath.'
      },
      -H,
    )
    k.actor = 'motors'
    k.groups.set(k.actor, new T.Box3(V(-12, L, 49), V(12, L + 12, 93)))
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1,
        z = 81 - Math.floor(i / 2) * 6.45 + s * 0.8
      const x = s * 4.88,
        h = L + 3.14,
        tint = s > 0 ? violet : amber
      const frame = new T.Matrix4(),
        wheel = new T.Matrix4()
      k.bar(V(x, h + 1.46, z), V(1.73 * x, L + 6.87, z - 0.37), 0.11, brass)
      k.bar(V(x, h + 1.46, z), V(1.73 * x, L + 6.87, z + 0.37), 0.11, rust)
      k.part('ring', 0, 0, 0, 3.86, 3.86, 3.8, steel, 0, 0, frame)
      k.part('ring', 0, 0, 0.11, 3.6, 3.6, 1.8, tint, 1, 0, frame)
      k.part('ring', 0, 0, 0.24, 3.3, 3.3, 0.84, cream, 7, 0, frame)
      k.ball(0, 0, 0, 0.75, 0.75, 0.89, brass, 0, 0, wheel)
      k.part('ring', 0, 0, 0.38, 0.51, 0.51, 0.72, tint, 1, 0, wheel)
      for (let j = 0; j < 9; j++) {
        const a = (j * TAU) / 9,
          u = Math.cos(a),
          v = Math.sin(a)
        k.box(0.99 * u, 0.99 * v, 0, 1.21, 0.4, 0.14, j % 2 ? rust : brass, 0, rot(0.42, 0, a - 0.16), wheel)
        k.box(1.34 * u, 1.34 * v, 0.16, 0.43, 0.063, 0.08, tint, 7, rot(0, 0, a - 0.32), wheel)
      }
      const glow = k.lamp(x, h, z, tint, 1, 7)
      k.pads.push((t, p) => {
        if (Math.abs(p.y - L) > 130) return
        const age = t - mem.chord - i * 0.28,
          live = smoothstep(age, 0, 0.34) * (1 - smoothstep(age, 6, 12))
        const yaw = -s * (0.86 + 0.12 * Math.cos(t * 1.4 + i) - 0.64 * live)
        frame.makeRotationY(yaw).setPosition(x, h + live * 0.6, z)
        const phase = 0.36 * t + i + TAU * 0.8 * clamp(age, 0, 10)
        wheel.makeRotationFromQuaternion(rot(0, yaw, s * phase)).setPosition(x, h + live * 0.6, z)
        glow.power = 1.2 + 3.64 * live
      })
    }
    k.actor = null
    // Narrow residential fronts are cantilevered over the stalls. Copper
    // rain chains and salvaged, mismatched radiator panels carry their weight.
    function stall(x, y, z, s, j) {
      const c =
        y === L
          ? s > 0
            ? violet
            : amber
          : [amber, mint, pink, green, flame, violet][(j + (s > 0 ? 3 : 0)) % 6]
      k.at(x, y, z, -s * H, () => {
        k.box(0, 1.71, -1.47, 5.1, 3.5, 0.19, coal)
        k.box(0, 0.51, 0.71, 4.66, 1.02, 0.94, rust)
        k.box(0, 1.06, 0.74, 4.8, 0.14, 1.19, brass)
        k.box(0, 0.85, 1.21, 4.52, 0.06, 0.05, c, 1)
        for (let i = 0; i < 3; i++) {
          k.box(0, 0.74 + i * 0.67, -1.14, 4.51, 0.079, 0.55, steel)
          for (let q = 0; q < (y === L ? 5 : 10); q++) {
            if (y === L) {
              k.part('ring', q * 0.91 - 1.8, 1.08 + i * 0.67, -1.01, 0.57, 0.57, 1.15, brass, 0)
              k.part('ring', q * 0.91 - 1.8, 1.08 + i * 0.67, -1, 0.41, 0.41, 0.62, c, 7)
              continue
            }
            const a = q * 0.42 - 1.98,
              h = r(0.19, 0.57)
            k.cyl(a, 0.79 + i * 0.67 + h * 0.5, -1.14, 0.22, h, q % 3 === 1 ? verdigris : brass)
            k.cyl(a, 0.79 + i * 0.67 + h * 0.65, -1.14, 0.227, 0.063, c, 7)
          }
        }
        for (let d = -1; d < 2; d++) {
          k.box(d * 1.68, 3.21, 0, 1.72, 0.11, 4.3, d === 0 ? rust : verdigris, 0, rot(0.13))
          k.part('plane', d * 1.68, 2.59, 2.07, 1.6, 0.74, 1, d === 0 ? rust : c, 6)
          k.cyl(1.68 * d, 2.63, 1.72, 0.041, 0.64, steel)
          k.ball(1.68 * d, 2.27, 1.72, 0.42, 0.62, 0.42, c, 1)
          if (y === L) {
            k.cyl(d * 1.52, 1.46, 0.78, 0.67, 0.68, slate)
            for (let j = 0; j < 4; j++)
              k.cyl(d * 1.52, 1.22 + j * 0.165, 0.78, 0.73, 0.036, j === 2 ? c : brass, j === 2 ? 1 : 0)
            continue
          }
          k.part('taper', d * 1.52, 1.28, 0.88, 0.63, 0.29, 0.61, black, 0, rot(pi))
          for (let q = 0; q < 4; q++)
            k.ball(d * 1.52 + r(-0.16, 0.16), 1.46, 0.86 + r(-0.12, 0.14), 0.19, 0.18, 0.2, c, 7)
        }
        for (let q = 0; q < 5; q++) {
          const h = 3.73 + q * 3.4,
            u = r(-1.73, -0.75)
          k.box(0, h + 1.51, u - 2.17, 5.14, 3.27, 4.2, q % 2 ? coal : rust)
          k.part('plane', 0.36, h + 1.61, u + 0.01, 3.63, 1.91, 1, q % 3 ? cream : mint, 14)
          k.box(0, h + 0.1, u, 5.8, 0.2, 1.72, slate)
          k.box(0, h + 0.86, u + 0.73, 5.43, 0.063, 0.071, brass)
          k.box(-1.88, h + 1.08, u + 0.44, 1.08, 1.01, 0.7, steel)
          for (let i = 0; i < 7; i++) k.box(-1.88, h + 0.77 + i * 0.11, u + 0.81, 0.89, 0.042, 0.04, black)
        }
        k.lamp(0, 2.23, 1.76, c, 2.33, 6.41)
        k.sound(0, 1.2, 1.41, y === L || j % 2 === 0 ? 'voices' : 'stove', 9)
      })
      solid(x + s * 0.6, y, z, 3.65, 5.01)
      k.steam.push(V(x - s * 0.83, y + 1.47, z))
      person(k, { p: V(x, y, z), a: -s * H, role: 'vendor', c: verdigris })
    }
    for (const y of [B, L]) {
      for (let j = 0; j < 7; j++) {
        const z = 54 + j * 5.6
        const gap = y === B ? 6.5 : 9 + 2 * Math.cos(j)
        for (let s of [-1, 1]) {
          if (j !== 2 && j !== 5) stall(s * gap, y, z, s, j)
          k.cyl(s * (gap - 1.34), y + 3.5, z + 2.61, 0.11, 7.4, rust)
        }
        k.wire(V(-gap, y + 6, z), V(gap, y + 6.9, z + 3), 1.07, 0.05)
        for (let i = 0; i < 9; i++) {
          const f = i / 9
          k.ball(
            -gap + gap * 2 * f,
            y + 5.84 + 0.9 * f - 4.28 * f * (1 - f),
            z + 3 * f,
            0.25,
            0.31,
            0.25,
            i % 3 ? amber : mint,
            1,
          )
        }
        if (y === L || j % 2 === 1) {
          // Irregular layers of salvaged canvas and pennants shelter the queue.
          for (let i = 0; i < 6; i++) {
            const x = (i - 2.5) * gap * 0.32
            k.part(
              'plane',
              x,
              y + 4.6 + 0.014 * x * x,
              z + 1 + i * 0.17,
              gap * 0.33,
              3.5,
              1,
              [verdigris, rust, brass][(i + j) % 3],
              6,
              rot(H + 0.13, 0.04, 0.15 * Math.sign(x)),
            )
            k.wire(
              V(x, y + 4.71 + 0.014 * x * x, z),
              V(x + 0.33, y + 4.96 + 0.014 * x * x, z + 4),
              0.31,
              0.045,
            )
          }
        }
        person(k, { p: V(r(-2, 2), y, z), end: V(r(-2, 2), y, 144 - z), c: j % 2 ? rust : slate, col: green })
      }
      arch(0, y, 85, y === L ? 37 : 49, y === L ? amber : flame, 6.83)
    }
    for (const [x, X, z, Z, id, h, c] of [
      [11, 26, 54, 76, 40, 5, pink],
      [-73, -52, 115, 154, 41, 11, green],
    ]) {
      const s = x > 0 ? 1 : -1,
        u = s === 1 ? x : X,
        v = s === 1 ? X : x,
        w = s === 1 ? 65 : 136
      wall(v, B, (z + Z) / 2, 0.36, h, Z - z, coal)
      for (const a of [z, Z]) wall((x + X) / 2, B, a, X - x, h, 0.39, rust)
      for (const [a, b] of [
        [z, w - 2.14],
        [w + 2.14, Z],
      ])
        wall(u, B, (a + b) / 2, 0.36, h, b - a, slate)
      k.box((x + X) * 0.5, B + h, (z + Z) * 0.5, X - x, 0.5, Z - z, black)
      sign(u - s * 0.33, B + 3.69, w, 5.71, id, -s * H, cream)
      for (let j = 0; j < 7; j++) {
        const a = z + 1 + (j * (Z - z - 2)) / 6
        k.bar(V(u, B + h - 0.6, a), V(v, B + h - 0.6, a), 0.29, brass)
        k.box((x + X) / 2, B + h - 0.76, a, (X - x) * 0.62, 0.071, 0.123, c, 1)
        k.lamp((x + X) / 2, B + 3.7, a, c, 2.67, 9)
      }
      k.sound(v, B + 2, w, 'coil', 17)
    }
    for (let s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const z = 65 + s * (3 + i * 2)
        wall(24.7, B, z, 1.62, 3.9, 1.89, black)
        for (let j = 0; j < 2; j++) {
          const y = B + 1.09 + j * 1.63
          k.cyl(23.86, y, z, 1.38, 0.173, steel, 0, rot(0, 0, H))
          k.part('ring', 23.72, y, z, 1.32, 1.32, 0.53, pink, 18, H)
          k.cyl(23.68, y, z, 0.61, 0.18, black, 0, rot(0, 0, H))
        }
      }
    sign(25.63, B + 2.87, 65, 4.62, 40, -H, cream)
    wall(21.2, B, 65, 1.33, 1.05, 5.2, brass)
    for (let i = 0; i < 22; i++)
      k.box(20.51, B + 0.74, 63 + i * 0.19, 0.062, 0.32, 0.054, i % 3 ? amber : pink, 18)
    person(k, { p: V(22.54, B, 65), a: -H, role: 'read', c: rust })
    control(
      19.8,
      B,
      65,
      pink,
      'Broadcast to the Roots',
      'radio',
      () => {
        mem.radio = !mem.radio
        return mem.radio ? '86.2 FM. Every window has a speaker.' : 'Only the hum of the receivers remains.'
      },
      -H,
    )
    for (let i = 0; i < 18; i++) {
      const a = (i * TAU) / 18,
        x = 14 * Math.cos(a),
        z = 194 + 10 * Math.sin(a)
      k.cyl(x, B + 3, z, 0.18, 6, rust)
      k.cyl(x, B + 4, z, 0.22, 3, pink, 18)
      person(k, {
        p: V(x * 0.76, B, 194 + (z - 194) * 0.66),
        a: Math.atan2(-x, 194 - z),
        role: 'dance',
        c: i % 2 ? jade : rust,
      })
    }
    // A crown of articulating speaker horns folds down over the dancers.
    k.actor = 'choir'
    k.groups.set(k.actor, new T.Box3(V(-21, B, 175), V(21, B + 24, 214)))
    const choir = []
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24,
        m = new T.Matrix4()
      choir.push({ a, m })
      k.box(0, 0, 4.8, 0.29, 0.19, 9.7, brass, 0, 0, m)
      k.part('leaf', 0, -0.21, 5.8, 1.74, 0.63, 8.47, i % 2 ? jade : rust, 0, 0, m)
      k.bar(V(0, -0.4, 1.1), V(0, -0.67, 9), 0.088, i % 3 ? pink : blue, 18, m)
      k.part('taper', 0, -0.7, 9.4, 1.31, 1.23, 1.31, brass, 0, 0, m)
      k.part('ring', 0, -1.36, 9.4, 1.26, 1.26, 0.84, cream, 1, horizontal, m)
      k.ball(0, -1.29, 9.4, 0.79, 0.44, 0.79, pink, 18, 0, m)
      if (i % 3 === 0) k.part('plane', 0, -4.45, 9.4, 3.7, 6.5, 1, violet, 10, 0, m)
    }
    k.actor = null
    k.ball(0, B + 9, 194, 4.1, 4.1, 4.1, black)
    k.part('ring', 0, B + 8, 194, 4.9, 4.9, 0.67, blue, 1, horizontal)
    for (const d of [4.6, 8.3, 12.5, 18.71])
      k.part('ring', 0, B + 0.032, 194, d, d, 0.84, pink, 18, horizontal)
    const stage = k.lamp(0, B + 4, 194, pink, 4, 16)
    let spread = 0,
      last = 0
    k.pads.push((t, p) => {
      if (p.y > B + 118) return
      spread += ((mem.radio ? 1 : 0) - spread) * (1 - Math.exp(-2 * Math.max(0, t - last)))
      last = t
      const beat = Math.sin(3 * pi * t)
      stage.power = 3 + spread * (8 + beat * 5)
      for (const { a, m } of choir) {
        const pitch = -0.82 + spread * (0.96 + 0.25 * Math.sin(3 * a + 3 * t) + 0.08 * beat)
        m.makeRotationFromQuaternion(rot(pitch, a + t * 0.17, 0)).setPosition(0, B + 9, 194)
      }
    })
    k.sound(1, B + 2, 194, 'voices', 28)
    control(0, B, 194, pink, 'Pulse the dance floor', 'radio', () => {
      mem.radio = !mem.radio
      return mem.radio ? 'Silt Radio, all the way down.' : 'The last bass note hangs in the water.'
    })
  }
  function machines() {
    function fan(x, y, z, size) {
      const spin = new T.Matrix4()
      k.part('ring', x, y, z, size, size, 3.1, brass, 0, H)
      k.part('ring', x + 0.13, y, z, size * 0.92, size * 0.92, 2.41, green, 17, H)
      k.cyl(x, y, z, size * 0.23, 0.92, steel, 0, rot(0, 0, H))
      for (let j = 0; j < 13; j++) {
        const a = (j * TAU) / 13
        k.box(
          0,
          size * 0.275 * Math.sin(a),
          size * 0.275 * Math.cos(a),
          0.34,
          size * 0.083,
          size * 0.36,
          j % 2 ? steel : rust,
          0,
          rot(-a, 0, 0.41),
          spin,
        )
        k.box(
          0.43,
          size * 0.389 * Math.sin(a),
          size * 0.389 * Math.cos(a),
          0.083,
          size * 0.021,
          size * 0.116,
          amber,
          1,
          rot(-a),
          spin,
        )
      }
      k.pads.push((t) => spin.makeRotationX(mem.blaze + t * 0.34).setPosition(x, y, z))
      k.sound(x, y, z, 'motor', size * 2)
    }
    fan(-72, B + 5.6, 136, 10.52)
    fan(-78, B + 34, 100, 49)
    fan(-78, B + 86, 152, 42)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const z = 136 + s * (6.26 + i * 1.65)
        k.cyl(-67, B + 4, z, 1.29, 10.71, verdigris)
        for (let j = 0; j < 6; j++) k.cyl(-67, B + 1 + j * 1.42, z, 1.32, 0.15, green, 17)
      }
      k.lamp(-68, B + 4, 136 + s * 4, green, 7, 15)
    }
    let before = 0
    k.pads.push((t, p) => {
      mem.blaze += Math.min(0.15, Math.max(0, t - before)) * (mem.pump ? 3.4 : 0)
      before = t
      k.uniforms.depthLife.value.set(mem.pump ? 1 : 0, mem.radio ? 1 : 0, t - mem.bloom, t - mem.chord)
    })
    control(
      -63,
      B,
      136,
      green,
      'Reverse the drainage fans',
      'engine',
      () => {
        mem.pump = !mem.pump
        return mem.pump
          ? 'The runoff ignites. All twelve mains answer.'
          : 'The current settles back to green.'
      },
      H,
    )
    for (const [x, z] of [
      [-11, 7],
      [-25, 88],
      [-57, 121],
      [78, 106],
    ]) {
      for (let j = 0; j < 6; j++) k.cyl(x + j * 1.28, B + 19, z, 0.89, 46, brass)
    }
  }
  function colonies() {
    for (let i = 0; i < 68; i++) {
      const s = i % 2 ? 1 : -1,
        x = s * r(3.4, 23),
        z = r(61, 91),
        h = r(0.56, 4.9),
        w = r(0.83, 3.92),
        c = i % 3 ? green : violet
      k.cyl(x, G + h * 0.5, z, 0.18, h, verdigris)
      k.part('dome', x, G + h, z, w, w * 0.54, w, c, 19)
      k.part('ring', x, G + h, z, w, w, 0.73, c, 1, horizontal)
      for (let j = 0; j < 4; j++)
        k.cyl(x + Math.cos(j) * w * 0.28, G + h - 0.31, z + Math.sin(j) * w * 0.28, 0.042, 0.65, cream, 7)
      if (i % 4 === 0) {
        k.steam.push(V(x, G + 0.4, z))
        k.lamp(x, G + h, z, c, 1.41, 6)
      }
    }
    control(0, G, 63, mint, 'Sing to the spore beds', 'migration', (t) => {
      mem.bloom = t
      return 'The spores remember the shape of rain.'
    })
    for (const [x, y, z] of [
      [-16, B + 4, 36],
      [3, G + 3, 69],
      [4, B + 4, 144],
    ]) {
      const colony = new T.Box3(V(x - 23, y - 14, z - 23), V(x + 23, y + 14, z + 23))
      k.actor = 'moth' + z
      k.groups.set(k.actor, colony)
      for (let i = 0; i < 19; i++) {
        const m = new T.Matrix4(),
          l = new T.Matrix4(),
          b = new T.Matrix4()
        k.ball(0, 0, 0, 0.17, 0.14, 0.52, mint, 1, 0, b)
        for (const [s, mx] of [
          [-1, l],
          [1, m],
        ]) {
          k.part('leaf', s * 0.28, 0, 0, 0.69, 0.088, 0.47, i % 2 ? green : violet, 7, 0, mx)
          k.box(s * 0.19, 0.025, 0.12, 0.027, 0.031, 0.53, cream, 1, rot(0, s * 0.5), mx)
        }
        const a = (TAU * i) / 19
        k.pads.push((t, p) => {
          if (colony.distanceToPoint(p) > 110) return
          const call = 1 - smoothstep(t - mem.bloom, 7, 13),
            angle = a + t * (0.32 + 0.11 * Math.sin(i))
          const radius = 3 + 5 * (0.5 + 0.5 * Math.cos(a * 5 + t * 0.53))
          const pos = V(
            x + radius * Math.sin(angle),
            y + 2.2 * Math.cos(a * 3 + t) + 5 * call,
            z + radius * Math.cos(angle),
          )
          if (pos.distanceTo(p) < 3.4)
            pos.addScaledVector(pos.clone().sub(p).normalize(), (3.4 - pos.distanceTo(p)) * 0.82)
          const flap = 0.89 * Math.sin(t * 13 + a * 11)
          b.makeRotationY(angle - H).setPosition(pos)
          m.copy(b).multiply(new T.Matrix4().makeRotationZ(flap))
          l.copy(b).multiply(new T.Matrix4().makeRotationZ(-flap))
        })
      }
      k.actor = null
    }
  }
}
