import * as T from 'three'
import { V, random } from './flight.js'
import { buildingVertex, buildingFragment } from './shaders.js'

export const ink = [0.27, 0.32, 0.4],
  iron = [0.52, 0.56, 0.62],
  alloy = [0.84, 0.93, 1],
  pearl = [1.35, 1.33, 1.2]
export const ice = [0.26, 1.94, 2.55],
  teal = [0.085, 0.92, 1.23],
  white = [1.9, 2.3, 2.36],
  gold = [2.65, 1.16, 0.36],
  red = [3.3, 0.19, 0.035],
  fire = [4.6, 0.59, 0.14]
export const scale = (t, k) => t.map((v) => v * k)
const up = V(0, 1, 0),
  zAxis = V(0, 0, 1)
const cube = new T.BoxGeometry(1, 1, 1)
const rand = random(9343)
const lights = []
export const beacons = lights
export const lamps = []
const motions = []

export function material(uniforms) {
  return new T.ShaderMaterial({ uniforms, vertexShader: buildingVertex, fragmentShader: buildingFragment })
}

// Each batch stores a basis per solid. A district is culled as a unit, and
// individual articulated machines can turn about their own origin.
export class Blocks {
  constructor() {
    this.cells = new Map()
  }
  put(p, x, y, z, c, k = 0, seed = rand(), speed = 0) {
    const key = Math.floor(p.x / 100) + ',' + Math.floor(p.y / 145) + ',' + Math.floor(p.z / 100)
    if (!this.cells.has(key)) this.cells.set(key, [])
    this.cells.get(key).push(p.x, p.y, p.z, x.x, x.y, x.z, y.x, y.y, y.z, z.x, z.y, z.z, ...c, k, seed, speed)
  }
  box(x, y, z, w, h, d, c = iron, k = 0, angle = 0, seed = rand(), speed = 0) {
    const co = Math.cos(angle),
      si = Math.sin(angle)
    this.put(V(x, y, z), V(w * co, 0, -w * si), V(0, h, 0), V(d * si, 0, d * co), c, k, seed, speed)
  }
  beam(a, b, width, depth, color = iron, kind = 0, ref = up) {
    const x = b.clone().sub(a)
    const z = V()
      .crossVectors(x, Math.abs(x.y) > x.length() * 0.999 && ref === up ? zAxis : ref)
      .setLength(depth)
    const y = V().crossVectors(z, x).setLength(width)
    this.put(
      a.clone().lerp(b, 0.5),
      x,
      ref.equals(zAxis) ? z.clone().setLength(width) : y,
      ref.equals(zAxis) ? y.clone().setLength(-depth) : z,
      color,
      kind,
    )
  }
  light(x, y, z, c, size = 1, blink = false) {
    const phase = rand()
    this.box(x, y, z, size * 0.17, size * 0.22, size * 0.17, c, blink ? 9 : 8, 0, phase)
    lights.push([x, y, z, ...c, size, blink ? phase : -1])
  }
  cable(a, b, sag, width = 0.095, c = ink) {
    let prev = a
    for (let i = 1; i <= 18; i++) {
      const t = i / 18
      const pos = a.clone().lerp(b, t)
      pos.y -= sag * 4 * t * (1 - t)
      this.beam(prev, pos, width, width, c)
      prev = pos
    }
  }
  sign(x, y, z, w, h, angle, id, color, intensity = 1) {
    const co = Math.cos(angle),
      si = Math.sin(angle)
    const panel = (u, v, q, sx, sy, sz, c, k) =>
      this.box(x + u * co + q * si, y + v, z - u * si + q * co, sx, sy, sz, c, k, angle)
    panel(0, 0, 0, w + 0.44, h + 0.45, 0.65, ink)
    panel(0, 0, 0.36, w, h, 0.05, scale(color, intensity), 20 + id)
    for (const j of [-1, 1]) {
      panel(w * 0.51 * j, 0, 0.12, 0.12, h, 0.6, alloy)
      panel(w * 0.51 * j, 0, 0.44, 0.052, h * 0.83, 0.05, scale(color, 0.65), 8)
      panel(0, j * (h * 0.5 + 0.3), 0, w + 0.78, 0.25, 1.12, iron)
    }
    lamps.push(new T.Vector4(x + si * 3, y, z + co * 3, color[0] > color[2] ? intensity : -intensity))
    lights.push([x + si * 0.6, y, z + co * 0.6, ...scale(color, 0.095), h * 0.79, -1])
  }
  build(scene, mat, center, axis, angularSpeed = 0, angle = 0) {
    let parent = scene
    if (center) {
      parent = new T.Group()
      parent.position.copy(center)
      parent.rotation.x = angle
      scene.add(parent)
      if (angularSpeed)
        motions.push((t) => {
          parent.rotation[axis] = typeof angularSpeed === 'function' ? angularSpeed(t) : angularSpeed * t
        })
    }
    for (const d of this.cells.values()) {
      const geo = new T.InstancedBufferGeometry()
      geo.index = cube.index
      geo.attributes = { ...cube.attributes }
      const data = new T.InstancedInterleavedBuffer(new Float32Array(d), 18)
      for (const [name, n, offset] of [
        ['origin', 3, 0],
        ['axisX', 3, 3],
        ['axisY', 3, 6],
        ['axisZ', 3, 9],
        ['detail', 4, 12],
        ['motion', 2, 16],
      ]) {
        geo.setAttribute(name, new T.InterleavedBufferAttribute(data, n, offset))
      }
      const bounds = new T.Box3()
      for (let i = 0; i < d.length; i += 18) {
        const p = V(d[i], d[i + 1], d[i + 2])
        const extent = V(
          ...[3, 4, 5].map(
            (j) => (Math.abs(d[i + j]) + Math.abs(d[i + j + 3]) + Math.abs(d[i + j + 6])) * 0.5,
          ),
        )
        if (d[i + 15] === 12) extent.y += 56
        bounds.expandByPoint(p.clone().add(extent))
        bounds.expandByPoint(p.sub(extent))
      }
      geo.boundingSphere = bounds.getBoundingSphere(new T.Sphere())
      geo.instanceCount = d.length / 18
      parent.add(new T.Mesh(geo, mat))
    }
    this.cells.clear()
  }
}
export function animateMachines(t, camera, uniforms) {
  motions.forEach((f) => f(t))
  const { x, y, z } = camera.position
  const dist = (p) => (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2
  lamps.sort((a, b) => dist(a) - dist(b))
  const arr = uniforms.lamps.value
  for (let i = 0; i < arr.length; i++) arr[i].copy(lamps[i])
}
