import * as T from 'three'
import { V } from '../src/flight.js'
import { city } from '../src/city.js'
import { machines, lanes } from '../src/machines.js'
import { traffic } from '../src/traffic.js'
import { hub, unit } from '../src/street/kit.js'
const scene = new T.Scene(),
  mat = new T.MeshBasicMaterial()
city(scene, mat)
machines(scene, mat)
scene.updateMatrixWorld()
const solids = []
scene.traverse((m) => {
  if (!m.isMesh || !m.geometry.attributes.origin) return
  const f = m.geometry.attributes.origin.data.array
  for (let j = 0; j < f.length; j += 18) {
    let p = V(...f.slice(j, j + 3))
      .applyMatrix4(m.matrixWorld)
      .sub(hub)
      .divideScalar(unit)
    const axes = [3, 6, 9].map((i) =>
      V(...f.slice(j + i, j + i + 3))
        .applyMatrix3(new T.Matrix3().setFromMatrix4(m.matrixWorld))
        .divideScalar(unit * 2),
    )
    const size = axes.reduce((a, b) => a.add(V(Math.abs(b.x), Math.abs(b.y), Math.abs(b.z))), V())
    if (
      Math.abs(p.x) > size.x + 180 ||
      Math.abs(p.z + 34) > size.z + 199 ||
      Math.abs(p.y - 55) > size.y + 111
    )
      continue
    solids.push({ p, axes: axes.map((a) => ({ d: a.length(), n: a.normalize() })), size })
  }
})
traffic(scene, {})
const paths = lanes
  .map((l) =>
    new T.CatmullRomCurve3(l.points)
      .getSpacedPoints(1100)
      .map((p) => p.sub(hub).divideScalar(unit))
      .filter((p) => Math.abs(p.x) < 178 && Math.abs(p.z + 34) < 200 && Math.abs(p.y) < 160),
  )
  .filter((a) => a.length)

export function checkClearance(points) {
  const conflicts = new Map()
  for (const [id, x, y, z] of points) {
    const q = V(x, y + 1.4, z)
    const found = solids.find(
      ({ p, axes, size }) =>
        Math.abs(p.x - x) < size.x + 0.35 &&
        Math.abs(p.z - z) < size.z + 0.35 &&
        Math.abs(p.y - q.y) < size.y + 0.65 &&
        axes.every(({ n, d }) => Math.abs(n.dot(q.clone().sub(p))) < d + 0.38),
    )
    const flow = paths.some((a) => a.some((p) => q.distanceToSquared(p) < 8))
    if (found || flow) conflicts.set(id, [found ? 'structure' : 'traffic', x, y, z])
  }
  return Object.fromEntries(conflicts)
}
