import * as T from 'three'
import { V, smoothstep } from '../flight.js'
import { hub, unit, black, steel, brass, rust, blue, violet, cream, transform } from './kit.js'

// World coordinates, shared by the pilot and the clearance check. Both
// approaches to the pier are straight and meet the same boarding gate.
const berth = V(0, -14, -37.62)
const pier = berth.clone().multiplyScalar(unit).add(hub)
export const crossing = new T.CatmullRomCurve3([
  pier,
  V(-4, -5.6, -13),
  V(-5, -7.5, -32),
  V(2, -7, -68),
  V(-4, -4, -102),
  V(-9, -5, -133),
  V(-7, -3, -151),
  V(4, 5, -161),
  V(14, 13, -152),
  V(10, 15, -130),
  V(2, 16, -102),
  V(-5, 11, -71),
  V(-10, -5, -43),
  V(-6, -7, -24),
  V(-4, -5.2, -14),
  pier,
])
crossing.arcLengthDivisions = 1000
export function ferry(k, nav) {
  const m = transform(...berth.toArray())
  const cabin = (x, y, z, w, h, d, c, t = 0) => k.box(x, y, z, w, h, d, c, t, 0, m)
  cabin(0, -0.13, 0, 4.25, 0.26, 5.18, steel)
  cabin(0, -0.34, 0, 4.08, 0.18, 5.16, rust)
  for (let i = -7; i <= 7; i++) cabin(i * 0.26, 0.008, 0, 0.021, 0.017, 5.1, black)
  for (const s of [-1, 1]) {
    cabin(s * 1.98, 0.37, 0, 0.16, 0.78, 4.97, black)
    cabin(s * 1.98, 0.84, 0, 0.14, 0.12, 4.97, brass)
    cabin(s * 1.88, 0.65, 0, 0.064, 0.046, 4.97, violet, 1)
    cabin(s * 1.28, 0.033, 0, 0.051, 0.067, 5.03, blue, 1)
    cabin(0, 0.016, s * 2.55, 4.05, 0.032, 0.062, violet, 1)
    for (const dir of [-1, 1]) {
      const x = s * 1.74,
        z = dir * 2.26
      k.cyl(x, 1.29, z, 0.13, 2.66, brass, 0, 0, m)
      k.cyl(x, 1.79, z, 0.143, 0.81, cream, 1, 0, m)
      k.cyl(x, -0.33, z, 0.76, 0.99, black, 0, 0, m)
      k.cyl(x, -0.78, z, 0.77, 0.14, violet, 1, 0, m)
      cabin(x, 0.52, z, 0.84, 1, 0.3, rust)
      cabin(x, 0.99, z, 0.91, 0.074, 0.33, brass)
    }
    cabin(0, 2.71, s * 2.32, 3.57, 0.19, 0.23, rust)
    cabin(0, 2.62, s * 2.34, 3.56, 0.049, 0.12, blue, 1)
    cabin(s * 1.74, 2.76, 0, 0.18, 0.23, 4.88, black)
    k.card(s * 1.74, 0.59, s * 2.42, 0.47, 0.72, 33, cream, 0, m)
  }
  // A thin sliding rail closes after boarding and opens before docking.
  const guard = new T.Matrix4()
  for (const s of [-1, 1]) {
    k.box(0, 0, 2.33 * s, 2.65, 0.086, 0.075, brass, 0, 0, guard)
    k.box(0, -0.047, 2.33 * s, 2.65, 0.016, 0.041, blue, 1, 0, guard)
  }
  const cabinLight = k.lamp(0, -11.7, -37.62, blue, 1.01, 4)
  const here = berth.clone()
  let gate = 0,
    heading = 0
  k.pads.push(() => {
    m.makeRotationY(heading).setPosition(here)
    guard.copy(m).multiply(new T.Matrix4().makeTranslation(0, gate - 0.1, 0))
    cabinLight.pos.copy(here)
    cabinLight.pos.y += 2.28
  })
  const boarding = V(0, -14, -33.92)
  const duration = 43
  function park() {
    heading = gate = 0
    here.copy(berth)
  }
  function start(initial, yaw, pitch) {
    const align = Math.atan2(Math.sin(yaw), Math.cos(yaw))
    let time = 0
    park()
    return {
      update(dt, pos) {
        const old = heading,
          board = smoothstep(time, 0, 1.46)
        time += dt
        const f = smoothstep(time, 0, 1.46)
        const u = smoothstep(time, 1.6, duration - 1.6)
        gate = 1.07 * smoothstep(time, 1.11, 1.72) * (1 - smoothstep(time, duration - 1.72, duration - 1.11))
        here.copy(crossing.getPointAt(u)).sub(hub).divideScalar(unit)
        const tangent = crossing.getTangentAt(u)
        const angle = Math.atan2(-tangent.x, -tangent.z)
        heading += Math.atan2(Math.sin(angle - heading), Math.cos(angle - heading))
        if (time <= 1.6) heading = 0
        const exit = smoothstep(time, duration - 1.46, duration)
        pos.copy(initial).lerp(here, f).lerp(boarding, exit)
        const done = time >= duration
        const turn = heading - old - align * (f - board)
        if (done) park()
        return { done, turn, tilt: -pitch * (f - board) }
      },
      skip(pos) {
        park()
        pos.copy(boarding)
      },
    }
  }
  nav.ferry = { start, boarding }
}
