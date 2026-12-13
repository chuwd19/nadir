import { Vector3, CatmullRomCurve3, MathUtils } from 'three'

export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export const TAU = Math.PI * 2
export const { clamp, smoothstep } = MathUtils
export const wrap = (x) => x - Math.floor(x)
export function random(seed) {
  return (min = 0, max = 1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0
    return min + (max - min) * ((seed >>> 0) / 4294967296)
  }
}

// Every key defines eye, focal point, bank angle and vertical field of view.
// Repeating the spline lets the final ascent lead straight into the first shot.
const keys = [
  [-6, 30, 76, 0, 4, -104, -3, 62],
  [-1, 23, 42, 2, 5, -105, 1, 61],
  [12, 15, 2, 3, 5, -112, 6, 65],
  [13, 7, -45, -5, 2, -128, 1, 68],
  [-3, 9, -102, -20, -6, -192, -9, 73],

  [-24, -1, -161, 0, -67, -224, -18, 72],
  [-17, -53, -209, 22, -160, -232, -38, 76],
  [12, -135, -224, 52, -250, -196, -56, 80],
  [34, -214, -195, 69, -270, -128, -24, 76],
  [67, -244, -139, 125, -236, -71, 4, 65],

  [114, -239, -78, 189, -214, -45, 14, 65],
  [175, -222, -56, 260, -174, -67, 4, 68],
  [233, -192, -67, 308, -145, -102, -9, 69],
  [289, -148, -91, 361, -124, -105, -8, 71],
  [345, -120, -98, 405, -93, -47, 11, 65],

  [383, -106, -58, 389, -87, 31, 21, 68],
  [382, -86, 3, 342, -42, 81, 12, 69],
  [353, -56, 61, 303, 27, 99, -8, 70],
  [313, 4, 91, 272, 121, 105, -33, 74],
  [283, 79, 112, 231, 155, 141, -17, 72],

  [238, 128, 141, 155, 141, 163, 4, 67],
  [178, 132, 161, 110, 114, 175, 6, 63],
  [114, 109, 189, 28, 78, 181, 5, 65],
  [47, 80, 195, -36, 39, 150, 17, 70],
  [0, 57, 160, -20, 23, 75, 16, 68],
  [-10, 40, 115, -7, 9, -14, 2, 64],
]
export const chapters = [
  ['The Aperture', 0],
  ['Undertow', 5],
  ['The Inversion', 10],
  ['Helix Rise', 15],
  ['Afterlight', 20],
]
export const duration = keys.length * 5
const curve = (i) =>
  new CatmullRomCurve3(
    keys.map((k) => V(...k.slice(i, i + 3))),
    true,
    'catmullrom',
    0.5,
  )
const path = curve(0),
  focus = curve(3),
  lens = curve(6)
const lane = Array.from({ length: 520 }, (_, i) => path.getPoint(i / 520))
export function clearOfFlight(x, z, rx, rz) {
  return !lane.some((p) => Math.abs(x - p.x) < rx && Math.abs(z - p.z) < rz)
}
export function clearBox(x, y, z, w, h, d, margin = 6) {
  return !lane.some(
    (p) =>
      Math.abs(x - p.x) < w * 0.5 + margin &&
      Math.abs(y - p.y) < h * 0.5 + margin &&
      Math.abs(z - p.z) < d * 0.5 + margin,
  )
}
export function fly(cam, seconds, aspect, pan, tilt) {
  const t = wrap(seconds / duration)
  path.getPoint(t, cam.position)
  const aim = focus.getPoint(t)
  const { x: roll, y: fov } = lens.getPoint(t)
  cam.aspect = aspect
  cam.fov = fov + clamp((1.35 - aspect) * 27, 0, 26)
  cam.updateProjectionMatrix()
  cam.lookAt(aim)
  cam.rotateZ((roll * Math.PI) / 180)
  cam.rotateY(pan)
  cam.rotateX(tilt)
  cam.updateMatrixWorld()
}
