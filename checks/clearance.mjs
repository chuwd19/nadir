import { crossing } from '../src/street/ferry.js'
import * as T from 'three'
import { city } from '../src/city.js'
import { machines } from '../src/machines.js'
import { animateMachines } from '../src/blocks.js'
import { fly, V, duration } from '../src/flight.js'
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera()
const mat = new T.MeshBasicMaterial()
city(scene, mat)
machines(scene, mat)
const meshes = []
scene.traverse((o) => {
  if (o.isMesh) meshes.push(o)
})
console.log(
  meshes.length,
  meshes.reduce((sum, m) => sum + m.geometry.instanceCount, 0),
)
const u = { lamps: { value: Array.from({ length: 12 }, () => new T.Vector4()) } }
for (const route of ['flight', 'ferry']) {
  let near = Infinity
  for (let i = 0; i < duration * 24; i++) {
    const t = i / 24
    if (route === 'flight') fly(camera, t, 1.6, 0, 0)
    else camera.position.copy(crossing.getPointAt(t / duration))
    animateMachines(t, camera, u)
    scene.updateMatrixWorld()
    let closest = Infinity,
      desc
    for (const m of meshes) {
      const p = m.worldToLocal(camera.position.clone())
      if (m.geometry.boundingSphere.distanceToPoint(p) > 6) continue
      const f = m.geometry.attributes.origin.data.array
      for (let j = 0; j < f.length; j += 18) {
        let dx = p.x - f[j],
          dy = p.y - f[j + 1],
          dz = p.z - f[j + 2]
        if (f[j + 15] === 11) {
          const extension = 0.57 + 0.54 * Math.sin(t * f[j + 17] + f[j + 16] * 31)
          dx -= extension * f[j + 9]
          dy -= extension * f[j + 10]
          dz -= extension * f[j + 11]
        }
        if (f[j + 15] === 12) dy -= Math.sin(t * f[j + 17] + f[j + 16] * 6.28) * 56
        if (Math.abs(dx) > 6 + (Math.abs(f[j + 3]) + Math.abs(f[j + 6]) + Math.abs(f[j + 9])) / 2) continue
        if (Math.abs(dz) > 6 + (Math.abs(f[j + 5]) + Math.abs(f[j + 8]) + Math.abs(f[j + 11])) / 2) continue
        const ds = []
        let min = -Infinity
        for (let k = j + 3; k < j + 12; k += 3) {
          const len = Math.hypot(f[k], f[k + 1], f[k + 2])
          ds.push(len.toFixed(2))
          min = Math.max(min, Math.abs(dx * f[k] + dy * f[k + 1] + dz * f[k + 2]) / len - len / 2)
        }
        if (min < closest) {
          closest = min
          desc = [...f.slice(j, j + 3)].map((n) => n.toFixed(1)).join(',') + ' ' + ds.join(',')
        }
      }
    }
    if (closest < 4 && i % 6 === 0) console.log(t, closest.toFixed(2), desc)
    near = Math.min(near, closest)
  }
  console.log(route, 'minimum', near)
  if (!(near > 1)) throw new Error('Architecture intrudes into the ' + route + ' path')
}
