import * as T from 'three'
import { V, clamp, smoothstep, fly } from './flight.js'
import { hub, unit } from './street/kit.js'

// Street-space camera rails. The lens, roll and unwrapped angles are independent
// of travel, so even the vertical fall can keep a level horizon.
export const vistas = [
  ['The Aperture', [64, 72, 77, 0.562, -0.177], [-9, 7, -11, 0.01, -0.014]],
  ['Meridian', [7, 919, 4, 0.332, -0.027], [-9, 15, 9, -0.043, -0.091]],
  ['Bellwater', [1, -3193, -84, 0.29, 0.109], [-4, 3, -3, -0.05, 0.055]],
  ['The Inversion', [12, 103, 230, 0.32, -0.25], [14, 15, -25, 0.064, -0.036]],
]
export function vista(index, t) {
  const [, p, d] = vistas[index]
  return p.map((n, i) => n + d[i] * Math.sin(t * 0.056))
}
const sequence = [
  [
    'Upper Spires',
    'Meridian',
    18,
    [
      [2, 978, 66, 0.07, -0.51, 0, 54],
      [8, 945, 18, 0.04, -0.23, 0.044, 56],
      [12, 922, -11, -0.07, -0.18, 0.07, 64],
      [17, 911, -31, -0.54, -0.27, 0.13, 69],
    ],
  ],
  [
    '',
    'Salt Baths',
    16,
    [
      [29, 891, -52, -1.57, 0.13, 0, 67],
      [38, 890.4, -52, -1.71, 0.071, -0.034, 72],
      [48, 891, -52, -2.04, 0.02, 0.021, 69],
      [57, 890.5, -52, -1.62, 0.16, 0.01, 66],
      [65, 891, -52, -1.59, 0.071, 0, 61],
    ],
  ],
  [
    '',
    'The Reed',
    15,
    [
      [-13, 890.1, -52, 1.6, 0.14, 0, 72],
      [-22, 890.1, -52, 1.31, 0.26, -0.05, 68],
      [-32, 890.7, -52, 0.51, 0.36, -0.04, 67],
      [-38, 892, -52, -0.21, 0.3, 0.035, 67],
      [-44, 893, -52, -0.69, 0.19, 0, 63],
    ],
  ],
  [
    '',
    'High Table',
    15,
    [
      [8, 904, -161, 3.14, -0.17, 0, 57],
      [8, 907, -141, 3.05, -0.09, 0.01, 64],
      [8, 916, -121, 3.08, -0.46, -0.04, 70],
      [8, 931, -107, 3.29, -0.91, -0.1, 76],
    ],
  ],
  ['City of Rain', 'The Aperture', 25, null],
  [
    '',
    'Night Line',
    14,
    [
      [-86, 2.5, -19, 3.12, 0.12, 0, 68],
      [-86.4, 2.56, -6, 3.128, 0.044, -0.04, 66],
      [-86.1, 2.4, 8, 3.43, 0.013, 0.03, 70],
      [-82, 3.1, 21, 3.78, 0.16, -0.03, 74],
    ],
  ],
  [
    '',
    'Monsoon',
    13,
    [
      [29, 2.15, 92, -2.04, 0.06, 0, 68],
      [40, 2.5, 98, -2.15, 0.08, 0.044, 66],
      [52, 2.1, 104, -1.64, 0.07, 0.02, 72],
      [67, 2.64, 103, -1.27, 0.11, -0.052, 72],
    ],
  ],
  [
    'The Seam',
    'Flight shaft',
    28,
    [
      [0, 43, 145, 0, -0.81, 0, 65],
      [0, 9, 145, 0, -1.34, -0.09, 75],
      [0, -73, 145, -0.23, -1.48, -0.15, 80],
      [0, -256, 145, -0.9, -1.38, -0.23, 85],
      [0, -677, 145, -1.6, -1.33, -0.32, 84],
      [0, -1180, 145, -2.8, -1.39, -0.41, 80],
      [0, -1480, 145, -3.65, -1.26, -0.28, 78],
      [0, -1780, 145, -4.51, -1.42, -0.24, 82],
      [0, -2370, 145, -5.21, -1.48, -0.13, 84],
      [0, -2850, 145, -5.86, -1.41, 0.07, 86],
      [0, -3058, 145, -6.26, -1.31, 0.03, 78],
      [0, -3108, 145, -6.59, -1.16, 0, 70],
    ],
  ],
  [
    '',
    'Coil Stair',
    14,
    [
      [0, -3108, 145, -6.59, -1.16, 0, 70],
      [8, -3130, 145, -7.36, -0.71, -0.216, 68],
      [0, -3155, 138, -8.6, -0.56, -0.14, 73],
      [-5, -3176, 144, -10.8, -0.31, -0.151, 74],
      [0, -3193, 145, -12.566, 0.13, 0, 68],
    ],
  ],
  [
    'Deep Undercity',
    'Rust Arcade',
    17,
    [
      [0, -3197.2, 104, 0, 0.13, 0, 71],
      [0, -3197.67, 90, -0.05, 0.029, 0.03, 66],
      [0, -3197.6, 74, -0.31, 0.071, -0.04, 69],
      [0, -3197.32, 61, 0.12, 0.18, 0.04, 73],
      [0, -3197.5, 54, 0.015, 0.26, 0, 72],
    ],
  ],
  [
    '',
    'Root Station',
    15,
    [
      [8, -3197.1, 14.8, 0, 0.12, 0, 65],
      [8, -3197.4, 7, 0.19, 0.061, 0, 68],
      [6, -3196.6, 1, 0.301, 0.121, -0.08, 70],
      [3, -3195, -8, 0.07, 0.2, -0.12, 74],
      [1, -3195, -23, -0.21, 0.23, 0, 69],
    ],
  ],
  [
    '',
    'Nine Bells',
    14,
    [
      [3, -3183, -44, 0.97, -0.39, -0.12, 70],
      [2, -3183, -55, 1.52, -0.37, -0.03, 63],
      [1, -3182, -66, 2.24, -0.43, 0.1, 64],
      [0, -3182, -70, 2.82, -0.13, 0, 66],
    ],
  ],
  [
    '',
    'Moth Hall',
    12,
    [
      [-15.57, -3185.97, -76, -1.57, 0.08, 0, 66],
      [-7, -3186.06, -76, -1.52, 0.075, 0.03, 69],
      [2, -3185.94, -76, -1.63, 0.054, -0.026, 70],
      [11, -3185.99, -76, -1.78, 0.05, 0, 67],
    ],
  ],
  [
    '',
    'Bellwater',
    20,
    [
      [0, -3201.8, -82, 0, 0.075, 0, 69],
      [1, -3201.8, -98, 0.29, 0.19, 0.062, 73],
      [2, -3197, -115, 0.73, 0.31, 0.053, 73],
      [1, -3195.8, -132, 1.89, 0.24, -0.1, 70],
      [0, -3195.2, -143, 2.86, 0.09, -0.068, 65],
      [0, -3194.3, -134, 3.14, 0.26, 0, 61],
    ],
  ],
]
export const tour = [],
  chapters = []
export let duration = 0
for (const [section, name, time, points] of sequence) {
  if (section) chapters.push({ name: section, start: duration })
  tour.push({ name, time, points, start: duration })
  duration += time
}
export const segment = (t) => tour.findLastIndex((k) => t >= k.start)
export function rail(points, x) {
  const v = clamp(x, 0, 1) * (points.length - 1)
  const i = Math.min(Math.floor(v), points.length - 2),
    f = v - i
  const b = points[i],
    c = points[i + 1],
    a = points[i - 1] || b,
    d = points[i + 2] || c
  return b.map(
    (u, k) =>
      u +
      f *
        0.5 *
        (c[k] - a[k] + f * (2 * a[k] - 5 * u + 4 * c[k] - d[k] + f * (3 * u - 3 * c[k] + d[k] - a[k]))),
  )
}
export function lensAt(cam, aspect, [x, y, z, yaw, pitch, bank = 0, fov = 68]) {
  cam.position.set(x, y, z).multiplyScalar(unit).add(hub)
  cam.rotation.set(pitch, yaw, bank, 'YXZ')
  cam.aspect = aspect
  cam.near = 0.018
  cam.fov = fov + clamp((1.35 - aspect) * 27, 0, 23)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
}
export function viewAt(cam, aspect, t, pan = 0, tilt = 0, radius = 0, zoom = 1, field) {
  const shot = tour[segment(t)]
  const elapsed = t - shot.start
  if (shot.points) lensAt(cam, aspect, rail(shot.points, elapsed / shot.time))
  else {
    cam.near = 0.072
    fly(cam, elapsed, aspect, 0, 0)
  }
  if (!pan && !tilt && zoom === 1) return
  const old = cam.getWorldDirection(V())
  cam.rotateY(pan)
  cam.rotateX(tilt)
  if (radius > 0) {
    const eye = localEye(cam)
    const offset = old.multiplyScalar(radius).addScaledVector(cam.getWorldDirection(V()), -radius * zoom)
    // Constrain the boom on both sides of a narrow interior.
    let limit = 1
    if (field) {
      field.prepare(eye, null)
      limit = field.clear(eye, eye.clone().add(offset))
    }
    cam.position.addScaledVector(offset, limit * unit)
  }
  cam.updateMatrixWorld()
}
export const localEye = (cam) => cam.position.clone().sub(hub).divideScalar(unit)
export function cameraPose(cam) {
  const a = new T.Euler().setFromQuaternion(cam.quaternion, 'YXZ')
  return [...localEye(cam).toArray(), a.y, a.x, a.z, cam.fov]
}
// A safe standing spot takes precedence over a label's centre. Labels at
// parked vehicles point at the hull. Stand on the apron looking back at it.
export function landing(nav, place) {
  const { p, port, name } = place
  const facing = {
    Indigo: -1.57,
    'Night Shift': 1.57,
    'Fern Glass': 1.57,
    'Radio Reef': 1.57,
    'Air & Oil': 1.57,
    'Moth Hall': -1.57,
    'Deep Express': Math.PI,
    'High Table': Math.PI,
    'The Rookery': Math.PI,
    'Saffron Arcade': 1.57,
    'Salt Baths': 1.57,
    'Quay Stairs': -1.57,
    'Night Kitchen': -1.57,
    'Silt Radio': -1.57,
  }
  if (name === 'Bellwater') return [-1.38, -3200, 3.42, -0.043, 0.145]
  if (name === 'Meridian') return [8, 888, 6, 0, 0.119]
  if (name === 'Flight shaft') return [0, 0, 145, 0, -0.87, true]
  const field = nav.air.field
  for (let r = port ? 4.1 : 0; r < 10; r += 0.45) {
    for (let j = 0; j < (r === 0 ? 1 : 16); j++) {
      const a = (j * Math.PI) / 8,
        x = p.x + r * Math.sin(a),
        z = p.z + r * Math.cos(a)
      const y = nav.stand(x, z, p.y)
      if (y == null) continue
      const test = V(x, y + 0.04, z)
      field.prepare(test, null)
      if (field.test(test, false, 0)) continue
      return [x, y, z, r > 0.92 ? a : facing[name] || 0, 0.048]
    }
  }
  return safeHover(nav, [p.x, p.y + 3, p.z, 0, 0])
}
export function safeHover(nav, pose) {
  const [x, y, z, yaw, pitch] = pose
  const p = V(x, y - 1.63, z)
  const field = nav.air.field
  for (let r = 0; r <= 24; r += 0.31) {
    for (let j = 0; j < (r === 0 ? 1 : 10); j++) {
      const a = (j * Math.PI) / 5
      const q = p.clone().add(V(Math.sin(a) * r * 0.72, r * Math.cos(3 * a), Math.cos(a) * r * 0.72))
      if (q.y < -3202 || q.y > 1248) continue
      field.prepare(q, null)
      if (!field.test(q, false, yaw)) return [...q.toArray(), yaw, clamp(pitch, -1.47, 1.47), true]
    }
  }
  return [0, 0, 145, 0, -0.6, true]
}
