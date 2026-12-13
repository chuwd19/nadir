import * as T from 'three'
import { V, TAU, clamp, smoothstep } from '../flight.js'
import {
  black,
  slate,
  steel,
  brass,
  bone,
  rust,
  jade,
  wine,
  coral,
  blue,
  mint,
  amber,
  cream,
  violet,
  mul,
  rng as r,
  pick,
} from './kit.js'

const suit = [
  [0.13, 0.19, 0.24],
  [0.12, 0.12, 0.2],
  jade,
  [0.36, 0.24, 0.42],
  rust,
  slate,
  [0.8, 0.43, 0.15],
  wine,
]
const shade = [0.056, 0.076, 0.086]
const mat = () => new T.Matrix4()

function umbrella(k, m, tone, skin) {
  const y = 1.93
  k.cyl(0.14, 1.59, 0.06, 0.018, 1.06, steel, 0, 0, m)
  k.cyl(0.14, 1.09, 0.06, 0.037, 0.22, black, 0, 0, m)
  k.part('dome', 0, y, 0, 1.58, 0.547, 1.58, skin, 8, 0, m)
  k.ball(0, y + 0.286, 0, 0.074, 0.091, 0.074, black, 0, 0, m)
  for (let i = 0; i < 24; i++) {
    const at = (a, t) =>
      V(0.794 * Math.sin(t) * Math.sin(a), y + 0.279 * Math.cos(t), 0.794 * Math.sin(t) * Math.cos(a))
    const a = (TAU * i) / 24
    k.bar(at(a, 1.57), at(a + TAU / 24, 1.57), 0.021, tone, 1, m)
    if (i % 2 === 0) {
      for (let l = 0; l < 5; l++)
        k.bar(at(a, l * 0.314), at(a, (l + 1) * 0.314), 0.009, mul(tone, 0.58), 1, m)
      k.bar(V(0.14, 1.78, 0.06), at(a, 1.57), 0.011, steel, 0, m)
    }
  }
}

export function person(k, { p, a = 0, c, role = 'wait', end, route, parasol = false, col, scale }) {
  const center = end ? p.clone().lerp(end, 0.5) : p
  const key = [center.x, center.y, center.z].map((v) => Math.round(v / 44)).join(',')
  k.actor = key
  if (!k.groups.has(key)) k.groups.set(key, new T.Box3())
  const group = k.groups.get(key)
  group.expandByPoint(p)
  if (end) group.expandByPoint(end)
  if (route) for (const point of route.pts) group.expandByPoint(point)
  const body = mat(),
    head = mat(),
    base = mat(),
    canopy = mat()
  const cloth = c || pick(suit),
    lamp = col || pick([blue, amber, coral, mint, violet, cream])
  const mask = pick([black, shade, slate])
  const helmet = r() > 0.65,
    worker = role === 'vendor',
    sit = role === 'sit',
    read = role === 'read'
  const size = scale || r(0.94, 1.085),
    phase = r(0, TAU)
  const gait = r(1.11, 1.41)
  const travel = end && end.clone().sub(p)
  const len = route ? route.length : end ? travel.length() : 0
  const direction = end ? Math.atan2(travel.x, travel.z) : a
  const bodyPart = (x, y, z, w, h, d, c, knd = 8, m = body) => k.ball(x, y, z, w, h, d, c, knd, 0, m)
  const pack = (x, y, z, w, h, d, c, kind = 8, m = body) => k.box(x, y, z, w, h, d, c, kind, 0, m)
  const strip = (a, b, r, c, t, m) => k.bar(V(...a), V(...b), r, c, t, m)
  const cap = (x, y, z, d, h, c, m = body) => k.cyl(x, y, z, d, h, c, 8, 0, m)
  const limb = (m, l, d, c, t = 8) => {
    k.part('taper', 0, -l * 0.5, 0, d, l, d, c, t, 0, m)
    bodyPart(0, -l * 0.91, 0, d * 0.98, d * 0.88, d * 0.98, c, t, m)
  }
  // Tailored weather coats, ribbed collars, headsets and reflective tape.
  bodyPart(0, -0.31, 0, 0.409, 0.624, 0.297, cloth)
  bodyPart(0, -0.099, -0.012, 0.536, 0.289, 0.32, cloth)
  k.part('taper', 0, -0.524, 0, 0.451, sit ? 0.184 : 0.342, 0.332, cloth, 8, 0, body)
  pack(0, -0.348, 0.146, 0.018, 0.413, 0.014, shade)
  bodyPart(0, -0.49, 0, 0.44, 0.101, 0.339, shade)
  for (const s of [-1, 1]) {
    pack(s * 0.164, -0.466, 0.117, 0.113, 0.122, 0.072, mask)
    pack(s * 0.116, -0.171, 0.132, 0.103, 0.028, 0.015, lamp, 1)
  }
  if (worker) {
    pack(0, -0.409, 0.156, 0.317, 0.484, 0.015, bone)
    pack(0, -0.363, 0.173, 0.22, 0.058, 0.012, wine)
  } else {
    pack(0, -0.278, -0.162, 0.297, 0.412, 0.146, mask)
    pack(0, -0.255, -0.241, 0.236, 0.254, 0.032, cloth)
    pack(0, -0.245, -0.265, 0.146, 0.038, 0.02, lamp, 1)
    pack(0, -0.328, -0.264, 0.159, 0.057, 0.012, shade)
    for (const s of [-1, 1]) pack(s * 0.125, -0.285, -0.257, 0.022, 0.31, 0.017, steel)
  }
  cap(0, 0.021, 0, 0.32, 0.104, cloth)
  bodyPart(0, 0.029, -0.057, 0.41, 0.16, 0.38, cloth)
  bodyPart(0, 0.16, -0.014, 0.324, 0.372, 0.325, helmet ? mask : cloth, 8, head)
  bodyPart(0, 0.142, 0.071, 0.284, 0.263, 0.239, shade, 8, head)
  bodyPart(0, 0.154, 0.157, 0.251, 0.107, 0.092, black, 0, head)
  if (helmet) bodyPart(0, 0.145, 0.189, 0.232, 0.027, 0.041, lamp, 1, head)
  else for (const s of [-1, 1]) bodyPart(s * 0.044, 0.151, 0.201, 0.024, 0.043, 0.014, lamp, 1, head)
  for (const s of [-1, 1]) {
    bodyPart(s * 0.156, 0.139, 0.016, 0.063, 0.149, 0.124, mask, 8, head)
    bodyPart(s * 0.181, 0.151, 0.015, 0.023, 0.073, 0.067, lamp, 1, head)
  }
  if (worker) {
    cap(0, 0.256, 0.0, 0.36, 0.062, wine, head)
    pack(0, 0.259, 0.121, 0.32, 0.041, 0.231, wine, 8, head)
    cap(0.056, 0.329, -0.159, 0.087, 0.154, bone, head)
  } else if (!helmet) bodyPart(0, 0.247, 0.072, 0.363, 0.174, 0.271, cloth, 8, head)

  if (p.y > 250) {
    // Sun hats, porcelain shoulder guards and the heralds' brass capes.
    if (!worker) {
      cap(0, 0.284, -0.021, phase > 2 ? 0.732 : 0.501, 0.035, bone, head)
      cap(0, 0.314, -0.021, phase > 2 ? 0.737 : 0.506, 0.016, brass, head)
      cap(0, 0.36, -0.021, 0.309, 0.092, cloth, head)
      cap(0, 0.412, -0.021, 0.321, 0.016, brass, head)
      bodyPart(0.156, 0.373, 0.018, 0.079, 0.19, 0.075, cream, 1, head)
    }
    for (const s of [-1, 1]) {
      bodyPart(s * 0.241, -0.072, 0.011, 0.218, 0.131, 0.314, bone)
      pack(s * 0.2, -0.381, 0.091, 0.03, 0.385, 0.04, brass)
      bodyPart(s * 0.17, 0.071, 0.071, 0.034, 0.123, 0.037, brass, 8, head)
    }
    if (!sit && phase > 2.1) k.part('taper', 0, -0.704, 0, 0.621, 0.466, 0.456, cloth, 8, 0, body)
    cap(0, -0.476, 0, 0.457, 0.049, brass)
  }
  if (p.y < -200) {
    // Ceramic respirators, a wide scavenger brim and luminous twin filters.
    cap(0, 0.31, 0, 0.62, 0.053, rust, head)
    k.part('cone', 0, 0.418, 0, 0.62, 0.218, 0.62, cloth, 8, 0, head)
    bodyPart(0, 0.086, 0.18, 0.224, 0.127, 0.124, steel, 8, head)
    for (const s of [-1, 1]) {
      bodyPart(s * 0.091, 0.062, 0.219, 0.085, 0.086, 0.064, amber, 1, head)
      cap(0.14 * s, -0.25, -0.23, 0.11, 0.48, brass)
      cap(0.14 * s, -0.19, -0.23, 0.116, 0.14, mint)
    }
  }
  const rigs = []
  for (const s of [-1, 1]) {
    const thigh = mat(),
      shin = mat(),
      foot = mat(),
      arm = mat(),
      fore = mat()
    rigs.push({ thigh, shin, foot, arm, fore, s })
    limb(thigh, 0.425, 0.172, slate)
    limb(shin, 0.405, 0.144, mask)
    pack(0, -0.345, 0, 0.14, 0.041, 0.139, steel, 8, shin)
    pack(0, -0.29, -0.068, 0.099, 0.018, 0.018, lamp, 1, shin)
    pack(0, 0.073, 0.041, 0.168, 0.145, 0.279, shade, 8, foot)
    pack(0, 0.024, 0.033, 0.184, 0.042, 0.292, slate, 8, foot)
    bodyPart(0, -0.036, 0, 0.201, 0.192, 0.203, cloth, 8, arm)
    limb(arm, 0.287, 0.155, cloth)
    limb(fore, 0.254, 0.119, cloth)
    cap(0, -0.166, 0, 0.124, 0.046, mask, fore)
    cap(0, -0.13, 0, 0.122, 0.018, lamp, fore)
    bodyPart(0, -0.274, 0, 0.104, 0.152, 0.099, shade, 8, fore)
    if (worker && s === 1) {
      strip([0, -0.3, 0], [0.041, -0.59, 0.048], 0.024, steel, 8, fore)
      bodyPart(0.045, -0.61, 0.049, 0.127, 0.08, 0.123, steel, 0, fore)
    }
    if (read && s === -1) {
      pack(0, -0.31, 0.08, 0.212, 0.032, 0.288, shade, 8, fore)
      pack(0, -0.326, 0.08, 0.196, 0.012, 0.252, blue, 1, fore)
    }
  }
  if (parasol) umbrella(k, canopy, lamp, cloth)
  k.shadow(0, 0, 0, 0.92, 0.72, base)
  const h0 = sit ? 1.338 : 1.411
  const temp = mat()
  const joint = (target, parent, x, y, z, ax = 0, ay = 0, az = 0) => {
    temp.makeRotationFromEuler(new T.Euler(ax, ay, az, 'YXZ')).setPosition(x, y, z)
    target.multiplyMatrices(parent, temp)
  }
  const here = p.clone()
  let attention = 0,
    detour = 0
  k.pads.push((t, eye) => {
    t = k.peopleTime ?? t
    if (group.distanceToPoint(eye) > 105) return
    const beat = t * 1.77 + phase
    const d = Math.hypot(here.x - eye.x, here.y + 1.55 - eye.y, here.z - eye.z)
    const close = 1 - smoothstep(d, 1.2, 3.6)
    let angle = a,
      walk = 0,
      stride = 0
    if (end) {
      const seconds = len / gait,
        half = seconds + 1.4
      const f = (t + phase * 1.63) % (half * 2),
        fraction = f % half,
        way = f < half ? 1 : -1
      const m = clamp(fraction / seconds, 0, 1)
      const turn = smoothstep(fraction, seconds + 0.12, half - 0.14)
      angle = direction + Math.PI * (turn + (way < 0 ? 1 : 0))
      const dx = eye.x - here.x,
        dz = eye.z - here.z
      const side = dx * Math.cos(direction) - dz * Math.sin(direction)
      const avoid = (1 - smoothstep(Math.abs(side), 0.18, 0.86)) * (1 - smoothstep(d, 1, 2.3))
      detour += ((side < 0 ? 1 : -1) * avoid * 0.76 - detour) * 0.062
      const progress = way > 0 ? m : 1 - m
      let bearing = direction
      if (route) {
        const j = progress * (route.pts.length - 1),
          i = Math.min(Math.floor(j), route.pts.length - 2)
        const a = route.pts[i],
          b = route.pts[i + 1]
        bearing = Math.atan2(b.x - a.x, b.z - a.z)
        angle += bearing - direction
        here.lerpVectors(a, b, j - i)
      } else here.copy(p).lerp(end, progress)
      here.x += (detour + (route ? 0.47 : 0)) * Math.cos(bearing)
      here.z -= (detour + (route ? 0.47 : 0)) * Math.sin(bearing)
      walk = smoothstep(fraction, 0, 0.45) * (1 - smoothstep(fraction, seconds - 0.27, seconds))
      stride = t * gait * 4.07 + phase
    }
    const look = Math.atan2(eye.x - here.x, eye.z - here.z) - angle
    attention += (clamp(Math.atan2(Math.sin(look), Math.cos(look)), -0.86, 0.86) * close - attention) * 0.064
    base
      .makeRotationY(angle)
      .setPosition(here)
      .scale(V(size, size, size))
    const dancing = role === 'dance' && k.depth?.radio
    const swingBeat = t * 3 * Math.PI + phase * 0.35
    const lift =
      (dancing ? 0.047 * (1 + Math.sin(swingBeat)) : 0) +
      Math.sin(beat) * 0.009 +
      walk * (0.048 * Math.cos(stride * 2) - 0.047)
    joint(
      body,
      base,
      dancing ? 0.086 * Math.cos(swingBeat * 0.5) : 0.022 * walk * Math.cos(stride),
      h0 + lift,
      0,
      (worker ? 0.13 : sit ? 0.15 : 0.027) + 0.027 * Math.cos(beat),
      0.056 * Math.cos(beat) + 0.076 * walk * Math.sin(stride),
      dancing ? 0.18 * Math.sin(swingBeat * 0.5) : 0.024 * walk * Math.cos(stride),
    )
    joint(
      head,
      body,
      0,
      0.014,
      0,
      (read ? 0.4 : 0.014) + 0.081 * Math.cos(beat * 0.72),
      0.29 * Math.sin(beat * 0.5) + attention,
    )
    if (parasol)
      joint(
        canopy,
        base,
        0,
        lift * 0.62,
        0,
        0.017 * Math.sin(beat),
        0,
        -0.064 + 0.031 * Math.cos(beat * 0.92),
      )
    for (const { s, thigh, shin, foot, arm, fore } of rigs) {
      const phaseStep = stride + (s === 1 ? 0 : Math.PI)
      const swing = Math.sin(phaseStep) * walk
      const knee = walk * Math.max(0, Math.cos(phaseStep))
      joint(
        thigh,
        base,
        s * 0.105,
        h0 - 0.521 + lift * 0.55,
        0,
        sit ? -1.38 : -0.086 - 0.49 * swing - 0.31 * knee,
      )
      joint(shin, thigh, 0, -0.423, 0, sit ? 1.66 : 0.19 + 0.61 * knee)
      joint(foot, shin, 0, -0.45, 0, sit ? -0.21 : -0.063 + 0.47 * swing - 0.32 * knee)
      let upper = 0.16 + 0.45 * swing,
        lower = -0.38
      if (read || sit || worker) {
        upper = -0.48 + 0.109 * Math.sin(beat * s)
        lower = -0.88 + 0.16 * Math.cos(beat * 1.4)
      }
      if (dancing) {
        upper = -0.87 + 0.62 * Math.sin(swingBeat * 0.5 + s)
        lower = -1.11 + 0.47 * Math.cos(swingBeat + s)
      }
      if (parasol && s === 1) {
        upper = -0.57
        lower = -1.92
      }
      if (worker && s === 1) {
        upper = -0.89 + 0.31 * Math.sin(beat * 1.42)
        lower = -0.4 + 0.29 * Math.sin(beat * 1.23)
      }
      joint(arm, body, s * 0.234, -0.094, 0, upper, 0, s * 0.122)
      joint(fore, arm, 0, -0.289, 0, lower, 0, -s * (read || sit ? 0.57 : parasol ? 0.36 : 0.12))
    }
  })
  k.actor = null
}
export function people(k, nav) {
  for (const item of k.people) person(k, item)
  const walker = (x, y, z, bx, bz, parasol, col, c) =>
    person(k, { p: V(x, y, z), end: V(bx, y, bz), parasol, col, c })
  const stand = ({ p, ...opts }) => {
    nav.block(p.x - 0.18, p.x + 0.18, p.z - 0.18, p.z + 0.18, p.y)
    person(k, { p, ...opts })
  }
  stand({ p: V(2.41, 0, -4.61), a: 1.89, parasol: true, col: blue, c: [0.068, 0.23, 0.36] })
  stand({ p: V(-0.83, 0, -7.61), a: Math.PI - 0.24, parasol: true, col: coral, c: wine })
  stand({ p: V(1.75, 0, -20.9), a: 2.89, role: 'read', col: amber })
  stand({ p: V(2.47, 0, -20.82), a: 3.72, col: blue })
  walker(0.96, 0, -17.7, 0.96, 3.36, false, amber, rust)
  walker(-0.72, 0, 6.38, -0.72, -5.5, false, mint)
  walker(-20, 0, -20.08, -4, -20.08, true, mint)
  walker(-22.98, 0, -15, -22.98, 6, false, coral)
  walker(-4, 0, 9.38, -17.73, 9.38, true, blue)
  walker(23, 0, -28, 23, 8.4, true, amber)
  walker(24.67, 0, 5, 24.67, -18, false, blue)
  walker(12.52, 12, -15, 12.52, -44, true, coral)
  walker(23.75, 12, -12, 23.75, -30, false, cream)
  walker(-15, 12, -11.42, 11, -11.42, false, blue)
  walker(24.4, -14, -29, 24.4, 9, true, violet)
  for (const [x, y, z, a] of [
    [1, -14, -33, 3],
    [-4, -14, -32.8, 3.4],
    [19.7, 0, -16, -1.45],
    [19.7, 0, -15, -2],
    [22, 12, -20, 0],
    [21, 12, -19, 1.96],
    [-25.3, 0, -17, 2.47],
    [9.1, 12, -57, 2.76],
    [20.2, -14, 2, -1.69],
  ])
    stand({ p: V(x, y, z), a, role: r() > 0.52 ? 'read' : 'wait' })
}
