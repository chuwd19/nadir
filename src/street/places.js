import * as T from 'three'
import { V } from '../flight.js'
import {
  black,
  slate,
  steel,
  bone,
  rust,
  brass,
  jade,
  wine,
  flame,
  coral,
  blue,
  mint,
  amber,
  cream,
  violet,
  mul,
  rng as r,
  pick,
  rot,
  transform,
} from './kit.js'

const east = Math.PI * 0.5,
  west = -east
const wood = [0.69, 0.31, 0.132]
export function lantern(k, x, y, z, c, s = 1) {
  k.ball(x, y, z, 0.47 * s, 0.62 * s, 0.47 * s, c, 7)
  for (let i = -4; i <= 4; i++) {
    k.cyl(x, y + i * 0.06 * s, z, 0.478 * Math.sqrt(1 - (i * 0.19) ** 2) * s, 0.011 * s, mul(c, 0.42), 1)
  }
  for (const a of [-1, 1]) k.cyl(x, y + 0.3 * a * s, z, 0.213 * s, 0.059 * s, black)
  k.cyl(x, y - 0.413 * s, z, 0.034 * s, 0.18 * s, rust)
}
function crate(k, x, y, z, col) {
  k.box(x, y + 0.18, z, 0.54, 0.36, 0.43, col)
  for (let i = 0; i < 5; i++) k.box(x, y + 0.065 * i + 0.032, z, 0.56, 0.018, 0.45, black)
  k.box(x, y + 0.23, z + 0.224, 0.19, 0.067, 0.02, black)
}
export function plant(k, x, y, z, size = 1) {
  k.part(
    'taper',
    x,
    y + 0.23 * size,
    z,
    0.54 * size,
    0.47 * size,
    0.54 * size,
    pick([rust, slate, steel]),
    0,
    rot(Math.PI),
  )
  k.cyl(x, y + 0.46 * size, z, 0.554 * size, 0.055 * size, steel)
  for (let i = 0; i < 18; i++) {
    const a = i * 2.41,
      sp = r(0.09, 0.33) * size
    k.ball(
      x + Math.sin(a) * sp,
      y + 0.61 * size,
      z + Math.cos(a) * sp,
      0.14 * size,
      r(0.34, 1.03) * size,
      0.042 * size,
      pick([jade, [0.22, 0.61, 0.14], [0.32, 0.53, 0.21]]),
      8,
      rot((sp * 3) / size, a),
    )
  }
}
export function board(k, x, y, z, w, h, id, angle, col = bone) {
  k.at(x, y, z, angle, () => {
    k.box(0, 0, 0, w + 0.096, h + 0.092, 0.145, black)
    k.card(0, 0, 0.077, w, h, id, col)
    k.card(0, 0, -0.077, w, h, id, col, Math.PI)
    for (const a of [-1, 1]) k.box(0, h * 0.5 * a, 0, w + 0.18, 0.065, 0.24, steel)
  })
}
export function stall(k, x, y, z, a, type, nav) {
  const accent = [wine, jade, jade, rust][type],
    glow = [flame, blue, mint, amber][type]
  const side = a > 0 ? 1 : -1
  nav.block(Math.min(x, x - side * 3.7), Math.max(x, x - side * 3.7), z - 3.1, z + 3.1, y)
  nav.block(Math.min(x, x + 1.24 * side), Math.max(x, x + 1.24 * side), z - 3, z + 3, y)
  k.at(x, y, z, a, () => {
    k.box(0, 1.62, -2.95, 6.2, 3.28, 0.26, black)
    k.box(0, 1.11, -2.72, 5.92, 1.9, 0.16, accent)
    k.box(0, 3.28, -1, 6.38, 0.27, 4.34, steel)
    k.box(0, 2.9, 0.67, 6.48, 0.09, 1.9, accent, 0, rot(0.21))
    for (let i = -8; i <= 8; i++) k.box(i * 0.38, 2.95, 0.69, 0.053, 0.035, 1.87, rust, 0, rot(0.21))
    for (const s of [-1, 1]) {
      k.box(s * 3, 1.47, -1.5, 0.15, 3.12, 3, wood)
      k.cyl(s * 2.92, 1.55, 0.15, 0.099, 3.1, steel)
      k.box(s * 2.92, 0.47, 0.073, 0.25, 0.94, 0.21, black)
      k.box(s * 2.92, 1.23, 0.079, 0.13, 0.4, 0.14, brass)
      k.box(s * 2.92, 2.61, 0.14, 0.15, 0.77, 0.14, wood)
      k.box(s * 2.92, 2.81, 0.65, 0.09, 0.09, 1.89, wood)
      k.box(s * 2.92, 1.99, 0.23, 0.106, 0.47, 0.082, cream, 1)
      k.bar(V(s * 2.92, 2, 0.17), V(s * 2.92, 2.71, 1.43), 0.057, steel)
    }
    k.box(0, 0.54, -0.39, 5.93, 1.09, 0.72, accent)
    for (let j = -14; j <= 14; j++) k.box(j * 0.195, 0.52, -0.002, 0.137, 0.96, 0.064, wood)
    k.box(0, 0.11, 0.081, 5.81, 0.125, 0.15, black)
    k.box(0, 1.05, -0.21, 6.17, 0.17, 1.12, wood)
    k.box(0, 0.945, 0.22, 5.98, 0.049, 0.049, glow, 1)
    k.box(0, 1.15, -0.21, 6.1, 0.038, 1.13, wood)
    for (let i = 0; i < 3; i++) {
      k.box(0, 1.06 + 0.48 * i, -2.36, 5.81, 0.091, 0.61, wood)
      k.box(0, 1.01 + 0.48 * i, -2.36, 5.76, 0.043, 0.21, cream, 1)
      for (let j = 0; j < 24; j++) {
        const u = j * 0.231 - 2.6,
          v = 1.13 + i * 0.48
        const height = r(0.127, 0.32)
        const col = pick([jade, black, wine, brass, bone])
        if (type === 0 || type === 2) {
          k.cyl(u, v + height * 0.5, -2.31, 0.137, height, col)
          k.cyl(u, v + height + 0.033, -2.31, 0.066, 0.084, col)
          k.cyl(u, v + height * 0.46, -2.31, 0.139, 0.078, bone)
        } else k.box(u, v + height * 0.54, -2.31, 0.2, height, 0.37, col)
      }
    }
    k.box(0, 2.63, -1.32, 5.98, 0.081, 0.11, mul(cream, 0.76), 1)
    k.card(0, 2.49, -2.03, 4.48, 0.73, type === 0 ? 34 : type, bone)
    k.lamp(0, 2.18, -0.74, type === 1 ? blue : amber, 0.97, 6)
    k.lamp(1.63, 2.16, 0.63, glow, 0.71, 5)
    k.lamp(-1.75, 2.16, 0.82, glow, 0.77, 5)
    k.sound(0, 1, -0.42, type === 0 || type === 2 ? 'stove' : 'coil')
    k.sound(1, 1, 0.4, 'voices', 9)
    k.sound(0, 2.45, 0.42, 'rain', 5.25)
    board(k, 0, 3.31, 1.49, 5.92, 1.07, type, 0, mul(bone, 1.1))
    k.box(0, 2.69, 1.49, 6.44, 0.112, 0.12, wood)
    for (let i = -3; i <= 3; i++) {
      k.part('plane', i * 0.565, 2.426, 1.41, 0.54, 0.51, 1, mul(bone, 0.94), 80 + 16 + type)
    }
    for (const j of [-1, 1]) {
      const u = j * 2.52
      k.cyl(u, 2.55, 1.39, 0.033, 0.4, black)
      lantern(k, u, 2.046, 1.39, type === 1 ? blue : type === 2 ? cream : [1.78, 0.225, 0.05], 1.25)
      if (type === 0) k.card(u, 2.047, 1.69, 0.31, 0.42, 38, mul(black, 0.4))
    }
    board(k, -2.76, 1.73, 0.475, 0.69, 1.09, 4 + type, 0.48, bone)
    board(k, 2.68, 1.75, 0.47, 0.7, 1.1, 4 + type, -0.48, bone)
    for (let i = 0; i < 5; i++) {
      const u = -2.13 + i * 1.04
      if (type === 0 || type === 2) {
        k.part('taper', u, 1.246, 0.09, 0.27, 0.134, 0.27, bone, 8, rot(Math.PI))
        k.cyl(u, 1.314, 0.09, 0.222, 0.009, wood)
        for (const a of [-1, 1])
          k.cyl(u + 0.104 + a * 0.012, 1.416, 0.084, 0.012, 0.33, brass, 0, rot(0.08, 0, -0.4))
        k.cyl(u + 0.37, 1.233, 0.092, 0.089, 0.135, bone)
        k.cyl(u, 0.41, 0.91, 0.075, 0.82, black)
        k.cyl(u, 0.09, 0.91, 0.36, 0.082, steel)
        k.cyl(u, 0.796, 0.91, 0.403, 0.11, wood)
        k.cyl(u, 0.86, 0.91, 0.392, 0.046, wine)
        k.shadow(u, 0, 0.91, 0.93, 0.78)
      } else {
        for (let j = 0; j < 6; j++)
          k.box(
            u,
            1.185 + j * 0.062,
            -0.06,
            0.38,
            0.058,
            0.32,
            pick([wine, black, bone, slate]),
            0,
            r(-0.1, 0.1),
          )
        k.box(u, 1.404, 0.119, 0.31, 0.023, 0.058, blue, 1)
      }
    }
    if (type === 0 || type === 2) {
      for (let j = 0; j < 3; j++) {
        k.cyl(-1 + j * 0.64, 1.18, -1.94, 0.51, 0.34, steel)
        k.steam.push(k.point(-1 + j * 0.64, 1.32, -1.94))
      }
      k.steam.push(k.point(-1.12, 1.3, 0.1))
    }
    counter(k, type, glow)
    crate(k, 2.63, 0, 0.85, rust)
    crate(k, 2.63, 0.37, 0.85, slate)
    plant(k, -2.53, 0, 0.93, 0.82)
    k.people.push({ p: k.point(0.32, 0, -1.22), a, role: 'vendor', c: accent })
    for (const j of type === 0 ? [-1, 1, 2] : [-1, 1])
      k.people.push({
        p: k.point(j * 1.04, 0, type === 1 || type === 3 ? 1.12 : 0.93),
        a: a + Math.PI,
        role: type === 1 || type === 3 ? 'read' : 'sit',
      })
  })
}
// The middle seat has been left empty. Each counter has its own small ritual.
function counter(k, type, glow) {
  const pos = k.point(0, 0, 1.81)
  const indicator = k.lamp(0, 1.52, 0.43, glow, 0.15, 2)
  let last = -60,
    visit = 0
  const [text, sound, lines] = [
    [
      'Order midnight noodles',
      'stove',
      ['The cook slips you an extra egg. “Long way up.”', 'A second bowl waits for the last ferry pilot.'],
    ],
    [
      'Tune the radio',
      'radio',
      [
        'A signal from Deck 12. Three notes, then rain.',
        'A weather report for a sea that vanished years ago.',
      ],
    ],
    [
      'Share a pot of tea',
      'tea',
      ['The steam smells of citrus and summer pavement.', 'The owner turns your cup over to read the sky.'],
    ],
    [
      'Read the margin',
      'book',
      [
        '“If you get lost, follow the violet rails to the ferry.”',
        '“I’ll wait by the wind bell. Bring the paper wings.”',
      ],
    ],
  ][type]
  k.actions.push({
    pos,
    text,
    range: 2.18,
    aim: k.point(0, 1.45, 0.18),
    size: 0.89,
    ritual: sound,
    sound,
    use(t) {
      last = t
      return lines[visit++ % lines.length]
    },
  })
  if (type === 1) {
    k.box(0, 1.455, 0.074, 0.62, 0.531, 0.386, steel)
    k.box(0, 1.469, 0.27, 0.55, 0.432, 0.035, black)
    k.cyl(-0.095, 1.464, 0.295, 0.269, 0.052, slate, 0, rot(Math.PI / 2))
    for (let i = 0; i < 9; i++) k.box(-0.095, 1.36 + i * 0.026, 0.324, 0.268, 0.012, 0.012, steel)
    for (let j = 0; j < 2; j++) k.cyl(0.158, 1.37 + j * 0.08, 0.311, 0.062, 0.07, brass, 0, rot(Math.PI / 2))
    k.box(0.158, 1.53, 0.295, 0.126, 0.057, 0.033, glow, 4)
    k.bar(V(0.21, 1.73, 0.064), V(0.435, 2.148, 0.073), 0.015, steel)
  } else if (type === 3) {
    for (const s of [-1, 1]) {
      k.box(s * 0.136, 1.571, 0.027, 0.275, 0.062, 0.307, bone, 0, rot(0.24, 0, s * 0.146))
      for (let j = 0; j < 10; j++)
        k.box(
          s * 0.14,
          1.654 - j * 0.0062,
          -0.086 + j * 0.025,
          0.205,
          0.003,
          0.007,
          steel,
          0,
          rot(0.24, 0, s * 0.146),
        )
    }
  } else if (type === 2) {
    k.ball(0.36, 1.398, 0.07, 0.29, 0.263, 0.26, jade)
    k.cyl(0.36, 1.51, 0.07, 0.136, 0.048, brass)
    k.bar(V(0.48, 1.399, 0.07), V(0.597, 1.543, 0.07), 0.064, jade)
  }
  k.pads.push((t) => {
    const age = t - last
    indicator.power = 0.11 + (age < 4 ? (0.48 + 0.23 * Math.sin(t * 11)) * (1 - age / 4) : 0)
  })
}
export function housing(k, x, y, z, a, rows, n) {
  k.at(x, y, z, a, () => {
    // Leave a two-storey portal where the crown bridge enters the housing.
    const portal = y === 3.85
    if (portal) {
      for (const v of [-1, 1]) {
        k.box(6.45 + v * 2.08, 9.65, -2.07, 0.19, 6.6, 4.2, slate)
        k.box(6.45 + v * 1.94, 9.61, -2.07, 0.09, 0.081, 4.21, flame, 1)
      }
      for (let j = 0; j < 4; j++) k.box(6.45, 12.82, -j - 0.5, 4.03, 0.04, 0.083, amber, 1)
      k.lamp(6.45, 10.43, -2.1, flame, 1.5, 6)
    }
    for (let j = 0; j < rows; j++) {
      const h = j * 3.28
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) * 0.5) * 4.3
        if (portal && i === 4 && (j === 2 || j === 3)) continue
        k.box(u, h + 1.64, -2.07, 4.3, 3.28, 4.13, black)
        const tone = pick([
          mul(amber, 0.61),
          mul(cream, 0.41),
          mul(blue, 0.29),
          mul(cream, 0.69),
          mul(black, 0.35),
        ])
        k.box(u, h + 1.59, -0.06, 4.16, 3.16, 0.32, pick([slate, steel, rust]))
        k.box(u, h + 1.6, 0.17, 3.52, 2.43, 0.35, black)
        k.box(u, h + 1.61, 0.38, 3.23, 2.24, 0.13, tone, 1)
        for (let a = -1; a <= 1; a++) k.box(u + a * 0.83, h + 1.6, 0.56, 0.06, 2.39, 0.08, black)
        for (let a = 0; a < 4; a++) k.box(u, h + 2.09 + a * 0.145, 0.52, 3.45, 0.065, 0.12, steel)
        k.box(u, h + 0.11, 0.46, 4.21, 0.17, 2.58, slate)
        k.box(u, h + 1.19, 1.65, 4.27, 0.065, 0.065, steel)
        for (let l = 0; l < 12; l++) k.box(u - 2.04 + l * 0.36, h + 0.69, 1.65, 0.035, 0.96, 0.034, black)
        if (r() > 0.44) {
          const float = transform(0, 0, 0)
          const p = k.point(u, h, 0.47)
          k.ball(u, h + 1.81, 0.48, 0.32, 0.39, 0.081, black, 8, 0, float)
          k.ball(u, h + 1.17, 0.48, 0.65, 1.11, 0.076, slate, 8, 0, float)
          k.pads.push((time) =>
            float.makeTranslation(0, 0.039 * Math.sin(2 * time + p.y), 0.76 * Math.sin(time * 0.37 + p.z)),
          )
        }
        if (r() > 0.51) plant(k, u + 1.49, h + 0.19, 1.31, r(0.64, 1.14))
        else {
          k.box(u - 1.21, h + 0.61, 1.18, 1.02, 0.9, 0.6, steel)
          k.cyl(u - 1.21, h + 0.61, 1.49, 0.67, 0.082, black, 0, rot(east))
          for (let v = -3; v <= 3; v++)
            k.box(u - 1.21, h + 0.61 + 0.083 * v, 1.541, 0.72, 0.021, 0.027, slate)
        }
        if (r() > 0.54) {
          k.wire(V(u - 2, h + 2.41, 1.61), V(u + 2, h + 2.63, 1.61), 0.34, 0.022)
          for (let t = -2; t <= 2; t++)
            k.part(
              'plane',
              u + t * 0.65,
              h + 1.86 + 0.06 * t * t,
              1.61,
              0.55,
              r(0.52, 1.13),
              1,
              pick([wine, bone, jade, brass, steel]),
              6,
            )
        }
      }
    }
    for (let i = 0; i <= n; i++) k.cyl((i - n * 0.5) * 4.3, rows * 1.64, 0.78, 0.144, rows * 3.28, steel)
  })
}
export function kiosk(k, nav, x, y, z, a) {
  const sign = Math.sign(a)
  nav.block(x - 0.56, x + 0.56, z - 0.8, z + 0.8, y)
  k.at(x, y, z, a, () => {
    k.box(0, 1.13, 0, 1.54, 2.26, 0.89, steel)
    k.box(0, 1.13, 0.39, 1.42, 2.14, 0.19, black)
    k.card(0.49, 1.52, 0.496, 0.32, 0.81, 32, bone)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 6; j++) {
        const u = -0.545 + j * 0.143,
          v = 0.96 + i * 0.294
        k.cyl(u, v + 0.083, 0.523, 0.093, 0.178, pick([wine, rust, jade, bone, blue]), 8)
        k.cyl(u, v + 0.07, 0.523, 0.096, 0.047, pick([cream, blue, flame]), 1)
        k.box(u, v - 0.039, 0.554, 0.071, 0.02, 0.047, blue, 1)
      }
      k.box(-0.19, 0.944 + i * 0.294, 0.505, 0.94, 0.031, 0.18, steel)
    }
    for (const n of [-1, 1]) k.box(n * 0.678, 1.18, 0.505, 0.032, 1.73, 0.024, blue, 1)
    k.box(0, 0.42, 0.496, 0.94, 0.31, 0.105, slate)
    k.box(0, 0.42, 0.55, 0.8, 0.24, 0.042, black)
    k.box(0.489, 0.927, 0.526, 0.19, 0.18, 0.101, mint, 4)
    k.lamp(0, 1.48, 0.92, blue, 1.26, 4)
    k.sound(0, 1, 0.42, 'coil', 4.8)
    const motion = transform(0, 0, 0)
    k.cyl(0, 0.411, 0.61, 0.133, 0.206, coral, 1, 0, motion)
    k.cyl(0, 0.411, 0.61, 0.138, 0.076, bone, 1, 0, motion)
    let last = -100
    k.pads.push((t) => {
      const dt = t - last
      motion.makeTranslation(0, dt < 0.35 ? 0.17 - (0.17 * dt) / 0.35 : dt > 6 ? -3 : 0, 0)
    })
    k.actions.push({
      pos: k.point(0, 0, 1.08),
      text: 'Vend moon tea',
      range: 2.1,
      aim: k.point(0, 1.36, 0.52),
      size: 0.79,
      sound: 'can',
      use(t) {
        last = t
        return 'The can is warm. Someone has drawn a little moon on it.'
      },
    })
  })
}
function support(k, x, z, y, max) {
  k.box(x, (max + y) * 0.5, z, 1.22, max - y, 1.44, black)
  for (const n of [-1, 1]) {
    k.box(x + n * 0.58, (max + y) * 0.5, z, 0.23, max - y, 1.74, steel)
    k.cyl(x + n * 0.41, (max + y) * 0.5, z + 0.85, 0.14, max - y, brass)
  }
  for (let h = y; h < max; h += 3.68) {
    k.box(x, h, z, 1.61, 0.42, 1.95, slate)
    k.box(x, h + 0.22, z, 1.6, 0.052, 1.96, blue, 1)
  }
}
export function places(k, nav) {
  // A row of late-night businesses under inhabited cantilevers.
  stall(k, -2.82, 0, -4.76, east, 0, nav)
  stall(k, -2.82, 0, -13.34, east, 2, nav)
  stall(k, -2.82, 0, 3.41, east, 3, nav)
  housing(k, -4, 3.85, -5.11, east, 5, 6)
  k.box(-5.12, -4.6, -5.23, 3.84, 9.2, 23.58, black)
  for (const z of [-16.9, -8.97, -0.76, 6.68]) {
    support(k, -4.19, z, -28, 20)
    nav.block(-6, -3.06, z - 0.69, z + 0.69, 0)
    for (let j = 0; j < 6; j++) k.cyl(-3.32, -4, z - 0.48 + j * 0.18, 0.11, 20, j % 3 ? steel : rust)
  }
  board(k, -2.08, 4.78, -8.78, 1.14, 4.31, 8, 0.22, mul(bone, 1.7))
  board(k, -2.34, 6.85, -15.8, 1.38, 5.23, 10, 0.39, mul(bone, 1.68))
  kiosk(k, nav, -2.62, 0, -9.01, east)
  kiosk(k, nav, -2.7, 0, -0.6, east)
  nav.block(-22.24, -20, -22, -20.76, 0)
  for (const z of [-16.8, -8.59, 4.63]) {
    k.cyl(3.36, 4.08, z, 0.126, 8.34, black)
    k.box(3.36, 1.11, z, 0.33, 0.53, 0.35, steel)
    k.cyl(3.36, 3.7, z, 0.149, 2.5, blue, 1)
    for (let i = 0; i < 4; i++)
      k.wire(V(-4, 5.28 + i * 0.57, z - 3), V(3.36, 5.8 + i * 0.62, z), r(0.5, 1.18), r(0.027, 0.055))
  }
  board(k, 3.4, 4.62, -8.63, 1.03, 4.01, 9, -0.5, mul(bone, 1.73))
  k.lamp(3, 3, -7, blue, 1.91, 7)
  k.wire(V(-3.17, 4.86, -3.47), V(3.36, 5.38, -8.59), 0.81, 0.036)
  for (let i = 0; i < 11; i++) {
    const t = i * 0.094
    const y = 4.86 + 0.52 * t - 0.81 * 4 * t * (1 - t)
    lantern(k, -3.17 + 6.53 * t, y - 0.22, -3.47 - 5.12 * t, i % 3 ? flame : cream, 0.69)
  }
  k.wire(V(3.36, 6.2, -16.8), V(3.36, 5.49, 4.63), 1.71, 0.044)
  for (let i = 0; i < 3; i++) k.wire(V(-2.84, 4 + i * 0.63, -15.5), V(-2.91, 5.31, 7.1), r(0.47, 1.86), 0.063)
  for (let i = 0; i < 16; i++) {
    const z = 4.97 - i * 1.33
    k.box(2.91, 0.011, z, 0.078, 0.02, 0.92, brass)
    k.box(3.12, 0.012, z, 0.044, 0.022, 1.33, brass)
  }
  for (const z of [-2.8, -12.2, 3.22]) {
    k.box(3.22, 0.091, z, 0.46, 0.162, 1.19, black)
    for (let i = 0; i < 11; i++) k.box(3.22, 0.185, z - 0.47 + i * 0.094, 0.4, 0.035, 0.043, steel)
    k.steam.push(V(3.24, 0.24, z))
  }
  // Side streets and the independent repair colony.
  housing(k, -28, -15, -5.31, east, 9, 7)
  housing(k, -19.36, -11, -5.48, west, 6, 5)
  for (let i = 0; i < 2; i++) stall(k, -25.16, 0, -11 + i * 8, east, i === 0 ? 1 : 3, nav)
  kiosk(k, nav, -25, 0, 2.22, east)
  for (let j = 0; j < 10; j++) {
    const z = -17 + 2.5 * j
    k.wire(V(-26, 4.8, z), V(-20, 4.85, z + 0.62), r(0.61, 1.47), 0.041)
    k.box(-21.38, 0.4, z, 0.61, 0.8, 1.08, steel)
    nav.block(-21.8, -21, z - 0.56, z + 0.56, 0)
    if (j % 2) plant(k, -21.33, 0.86, z, 0.64)
    else if (z !== -12) lantern(k, -21.32, 1.21, z, amber, 0.83)
  }
  for (const z of [-17, -8, 4]) {
    k.box(-23.66, 5, z, 7.6, 0.52, 0.51, slate)
    k.box(-23.66, 4.72, z, 3.6, 0.064, 0.091, blue, 1)
    k.lamp(-23, 4.22, z, blue, 1.72, 7)
    board(k, -21.7, 2.81, z, 0.71, 2.84, 12, 0.16, bone)
  }
  housing(k, 31.61, -18, -11.26, west, 14, 11)
  for (let i = 0; i < 4; i++) {
    const z = -25 + i * 9.37
    stall(k, 27.55, 0, z, west, [1, 2, 3, 0][i], nav)
    board(k, 27.13, 3.87, z + 3.24, 0.91, 3.44, 9 + i, -0.47, mul(bone, 1.48))
    support(k, 30.98, z + 3.54, -36, 28)
    k.box(26.21, 5.42, z, 9.55, 0.42, 1, black)
    k.bar(V(30, 2, z), V(24, 5.29, z), 0.32, steel)
    k.wire(V(30, 8, z + 3.45), V(19, 5.17, z - 2), 1.74, 0.075)
    const pot = [-24.2, -13.02, -6.26, 5.24][i]
    plant(k, 19.51, 0, pot, 0.81)
    nav.block(19.3, 19.72, pot - 0.21, pot + 0.21, 0)
  }
  kiosk(k, nav, 26.91, 0, -20, west)
  kiosk(k, nav, 26.91, 0, -2.09, west)
  stall(k, 27.5, 12, -21, west, 2, nav)
  stall(k, 27.5, 12, -13.2, west, 3, nav)
  for (const z of [-45, -39, -33, -27, -21, -15]) {
    for (const x of [11.48, 15.49]) {
      plant(k, x, 12, z, r(0.81, 1.6))
      nav.block(x - 0.31, x + 0.31, z - 0.32, z + 0.32, 12)
    }
    k.wire(V(11, 15.8, z), V(16, 15.81, z), 0.43, 0.027)
    for (let i = 0; i < 8; i++) {
      k.part(
        'plane',
        11.4 + i * 0.6,
        15.26 - 0.35 * Math.sin((Math.PI * i) / 7),
        z,
        0.39,
        0.68,
        1,
        pick([rust, bone, jade, wine]),
        6,
      )
    }
    for (const x of [11, 16]) k.cyl(x, 14, z, 0.077, 4, black)
  }
  for (const [x, z, y] of [
    [-7, -19, 0],
    [-15, 8, 0],
    [21, -18, 0],
    [21, -15, 12],
    [22, 4, -14],
    [-22, 5, -14],
  ]) {
    for (let i = 0; i < 3; i++) crate(k, x + i * 0.61, y, z, pick([rust, slate, steel]))
    crate(k, x, y + 0.37, z, rust)
    nav.block(x - 0.29, x + 1.55, z - 0.23, z + 0.23, y)
  }
  // Low rail-mounted map cases and hanging wayfinding panels.
  for (const [x, z, a] of [
    [-5.12, -21.91, 0],
    [-12.46, -93.9, 0],
    [8.31, -93.9, 0],
    [-91.27, -100.9, 0],
    [89.1, -100.9, 0],
    [11.91, 105.91, Math.PI],
    [-84.57, 64.91, Math.PI],
    [-72.44, -177.09, Math.PI],
    [91.14, 68.9, Math.PI],
    [-3.32, 10.9, Math.PI],
    [-26.89, -18.22, east],
    [19.12, -23.46, east],
  ]) {
    k.at(x, 0, z, a, () => {
      k.box(0, 1.36, 0, 1.39, 0.94, 0.09, black)
      k.card(0, 1.36, 0.052, 1.28, 0.84, 41, bone)
      k.box(0, 1.81, 0, 1.43, 0.038, 0.15, steel)
      k.box(0, 0.96, 0, 1.41, 0.034, 0.12, brass)
    })
  }
  for (const [x, h, z, id, a] of [
    [20.5, -11, -26, 42, Math.PI],
    [20.5, 15, -29, 43, Math.PI],
    [13.5, 15, -28, 43, east],
    [19.7, -11, 7.5, 44, -east],
  ]) {
    k.at(x, h, z, a, () => {
      k.box(0, 0, 0, 2.83, 0.72, 0.165, black)
      k.card(0, 0, 0.088, 2.74, 0.62, id, bone)
      for (const s of [-1, 1]) k.cyl(1.3 * s, 1, 0, 0.044, 2.14, brass)
    })
  }
  // Ferry berths and signal booths under the rail deck.
  stall(k, -24.83, -14, -7.5, east, 1, nav)
  stall(k, 27.4, -14, -22, west, 0, nav)
  stall(k, 27.4, -14, -4, west, 3, nav)
  for (const z of [-29, -18, -8, 3]) {
    k.box(24, -9.11, z, 11, 0.56, 0.73, black)
    k.box(24, -9.43, z, 7.6, 0.09, 0.2, violet, 1)
    k.lamp(24, -10, z, violet, 2, 9)
    for (const x of [19.45, 29.48]) {
      k.cyl(x, -6.9, z, 0.44, 14, slate)
      nav.block(x - 0.23, x + 0.23, z - 0.23, z + 0.23, -14)
    }
    k.wire(V(20, -9, z), V(29, -9, z - 3), 1.7, 0.04)
  }
  for (const x of [-5, 5]) {
    nav.block(x - 0.08, x + 0.08, -33.08, -32.92, -14)
    k.cyl(x, -10.58, -33, 0.13, 6.98, steel)
    board(k, x, -10.9, -32.88, 1.41, 2.46, 33, 0, bone)
    k.lamp(x, -11, -32, blue, 1.54, 6)
  }
  for (let i = 0; i < 4; i++) {
    const z = -30 + i * 1.95
    plant(k, -6, -14, z)
    nav.block(-6.3, -5.7, z - 0.3, z + 0.3, -14)
  }
  kiosk(k, nav, -5.74, -14, -32.13, east)
  for (const [x, y, z, id, a] of [
    [-5.13, 2.88, -19, 21, 0],
    [4, 2.92, -20, 20, west],
    [-23.92, 3.63, 6, 22, Math.PI],
    [23.66, 3.09, -7, 20, 0],
    [13.53, 15.9, -17, 23, 0],
    [0, -10.4, -33, 25, 0],
    [-20, 2.85, 9, 27, east],
    [-8, 15.4, -11.5, 26, west],
  ]) {
    board(k, x, y, z, 2.52, 0.64, id, a, bone)
    for (const s of [-1, 1])
      k.cyl(x + s * Math.cos(a) * 1.07, y + 2.41, z - s * Math.sin(a) * 1.07, 0.034, 4.33, steel)
  }
}
