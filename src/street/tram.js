import * as T from 'three'
import { V, smoothstep } from '../flight.js'
import { black, steel, brass, bone, rust, amber, cream, mint, mul } from './kit.js'
import { board } from './places.js'

export function trams(k, nav) {
  nav.trams = []
  line(
    'Zenith Express',
    mint,
    16,
    [-8, 0, -94, -1, 'Tide Exchange', 45],
    [-80, 144, -177, 1, 'Zenith', 51],
    [
      [-8, 1, -104],
      [-19, 19, -114],
      [-47, 75, -129],
      [-71, 122, -146],
      [-80, 143, -165],
    ],
  )
  line(
    'The Night Line',
    amber,
    21,
    [8, 0, 106, 1, 'Rain Court', 48],
    [-85, 32, -55, 1, 'Bird Market', 60],
    [
      [8, 1, 118],
      [-16, 19, 151],
      [-68, 42, 140],
      [-91, 42, 86],
      [-99, 59, 19],
      [-98, 42, -29],
      [-85, 32, -42],
    ],
  )
  function line(name, color, duration, a, b, waypoints) {
    const stops = [a, b].map(([x, y, z, s, name, id]) => ({
      p: V(x, y, z + s * 2.24),
      dock: V(x, y, z - s * 1.7),
      s,
      name,
      id,
    }))
    const path = new T.CatmullRomCurve3([stops[0].p, ...waypoints.map((v) => V(...v)), stops[1].p])
    path.arcLengthDivisions = 800
    nav.trams.push({ path, stops, duration })
    // The cabin hangs below a twin rail. The yoke stays level on the climbs.
    const points = path.getSpacedPoints(Math.ceil(path.getLength() / 2.8))
    for (const s of [-1, 1]) {
      let last
      for (const [i, p] of points.entries()) {
        const d = points[Math.min(i + 1, points.length - 1)].clone().sub(points[Math.max(0, i - 1)])
        const f = Math.atan2(-d.x, -d.z)
        const v = p.clone().add(V(s * 0.73 * Math.cos(f), 8.38, -s * 0.73 * Math.sin(f)))
        if (last) {
          k.bar(last, v, 0.21, steel, 0, null, 0.17)
          k.bar(last.clone().add(V(0, -0.12)), v.clone().add(V(0, -0.12)), 0.057, mul(color, 0.63), 1)
        }
        if (i % 6 === 0) {
          k.box(v.x, v.y, v.z, 0.29, 0.53, 0.29, black)
          k.box(v.x, v.y + 0.24, v.z, 0.31, 0.14, 0.31, color, 3)
        }
        last = v
      }
    }
    const car = new T.Matrix4(),
      gate = new T.Matrix4()
    const panel = (x, y, z, w, h, d, c, type = 0) => k.box(x, y, z, w, h, d, c, type, 0, car)
    panel(0, -0.21, 0, 3.6, 0.42, 4.36, steel)
    panel(0, -0.48, 0, 3.5, 0.14, 4.3, color, 1)
    panel(0, -0.71, 0, 3.3, 0.38, 4.07, black)
    panel(0, 3.14, 0, 3.7, 0.26, 4.5, rust)
    panel(0, 3.38, 0, 3.31, 0.23, 4.14, black)
    for (const s of [-1, 1]) {
      panel(s * 0.73, 5.92, 0, 0.19, 4.86, 0.38, steel)
      panel(s * 1.69, 0.42, 0, 0.19, 0.83, 4.27, rust)
      panel(s * 1.69, 0.84, 0, 0.226, 0.055, 4.27, color, 1)
      panel(s * 1.69, 1.04, 0, 0.096, 0.09, 4.27, brass)
      panel(s * 1.26, 2.986, 0, 0.091, 0.054, 3.76, cream, 1)
      panel(s * 1.36, 0.28, 0, 0.53, 0.48, 2.69, black)
      panel(s * 1.36, 0.56, 0, 0.57, 0.12, 2.74, rust)
      for (const side of [-1, 1]) {
        panel(s * 1.47, 1.54, side * 2.06, 0.49, 3.08, 0.28, slateColor)
        panel(s * 1.22, 1.6, side * 2.04, 0.033, 2.44, 0.3, color, 1)
        panel(s * 1.47, 0.49, side * 2.22, 0.45, 0.16, 0.041, cream, 1)
      }
      k.box(0, 0, 2.056 * s, 2.52, 0.083, 0.063, brass, 0, 0, gate)
      k.box(0, -0.06, 2.056 * s, 2.52, 0.041, 0.071, color, 1, 0, gate)
      k.card(0, 2.72, s * 2.02, 2.13, 0.48, a[0] < 0 ? 53 : 55, bone, 0, car)
      panel(0, 2.72, s * 2.089, 2.41, 0.59, 0.11, black)
    }
    const lamp = k.lamp(0, 0, 0, color, 1.4, 4.3)
    let at = 0,
      u = 0,
      angle = a[3] === 1 ? Math.PI : 0,
      latch = 0,
      call = null
    const motor = k.sounds.length
    k.sound(0, 0, 0, 'motor', 7)
    function move(f) {
      u = f
      const tangent = path.getTangentAt(u)
      const next = Math.atan2(-tangent.x, -tangent.z)
      angle += Math.atan2(Math.sin(next - angle), Math.cos(next - angle))
    }
    move(0)
    k.pads.push((t) => {
      if (call) {
        const progress = smoothstep(t - call.t, 0, 5.4)
        move(call.i ? progress : 1 - progress)
        latch = 4 * progress * (1 - progress)
        if (progress === 1) {
          at = call.i
          call = null
        }
      }
      const p = path.getPointAt(u)
      car.makeRotationY(angle).setPosition(p)
      gate.copy(car).multiply(new T.Matrix4().makeTranslation(0, latch * 1.12 - 0.11, 0))
      lamp.pos.copy(p)
      lamp.pos.y += 2.61
      const age = t - k.memory.beacon
      lamp.power = 1.4 + (age < 5 ? 5.5 * Math.max(0, Math.sin(age * 4)) : 0)
      k.sounds[motor].pos.copy(p)
    })
    for (const [i, { p, dock, s }] of stops.entries()) {
      const z = p.z - 2.24 * s,
        other = stops[1 - i]
      board(k, p.x, p.y + 3.04, z, 3.97, 0.88, other.id, 0, bone)
      for (const side of [-1, 1]) {
        k.cyl(p.x + side * 2.05, p.y + 1.72, z, 0.23, 3.44, steel)
        k.cyl(p.x + side * 2.05, p.y + 1.81, z, 0.25, 1.51, color, 1)
        k.box(p.x + side * 1.74, p.y + 0.015, z - s * 1.91, 0.11, 0.031, 3.81, color, 1)
      }
      k.lamp(p.x, p.y + 2.88, z - s, color, 1.74, 7)
      const trigger = { pos: dock, range: 3.35, aim: V(p.x, p.y + 1.62, p.z), size: 2.04 }
      k.actions.push({
        ...trigger,
        text: 'Call ' + name,
        sound: 'tram',
        active: () => at !== i && !call,
        use(t) {
          call = { i, t }
          return 'The rails begin to sing.'
        },
      })
      k.actions.push({
        ...trigger,
        text: 'Ride to ' + other.name,
        active: () => at === i && !call,
        journey(initial, yaw, pitch) {
          let t = 0
          const dir = s === 1 ? Math.PI : 0
          const adjust = Math.atan2(Math.sin(dir - yaw), Math.cos(dir - yaw))
          return {
            name,
            arrival: other.name,
            skip(pos) {
              move(i)
              at = i
              latch = 0
              pos.copy(dock)
            },
            update(dt, pos) {
              const last = angle,
                f0 = smoothstep(t, 0, 1.4)
              t += dt
              const progress = smoothstep(t, 1.52, duration - 1.52)
              move(i ? 1 - progress : progress)
              const enter = smoothstep(t, 0, 1.4),
                leave = smoothstep(t, duration - 1.4, duration)
              latch = smoothstep(t, 0.91, 1.62) * (1 - smoothstep(t, duration - 1.62, duration - 0.91))
              pos.copy(initial).lerp(path.getPointAt(u), enter).lerp(other.dock, leave)
              const done = t >= duration
              if (done) at = 1 - i
              return { done, turn: angle - last + adjust * (enter - f0), tilt: -pitch * (enter - f0) }
            },
          }
        },
      })
    }
  }
}
const slateColor = [0.14, 0.3, 0.33]
