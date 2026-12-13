import * as T from 'three'
import { V } from '../flight.js'
import { hub, unit } from '../street/kit.js'

// Local broad phase. Borrow the exact baked instance bases of nearby towers,
// footbridges, floors and glass. No second collision mesh for the skyline.
export function airspace(scene, k, n) {
  const staticGroups = [],
    towers = [],
    moving = []
  k.root.updateMatrixWorld()
  scene.updateMatrixWorld()
  scene.traverse((m) => {
    if (m.geometry?.attributes.origin?.data?.stride === 18) towers.push(m)
  })
  for (const m of k.root.children) {
    if (!m.isInstancedMesh || !m.geometry.attributes.surface) continue
    const type = m.geometry.type
    if (!['BoxGeometry', 'CylinderGeometry', 'PlaneGeometry'].includes(type)) continue
    if (m.instanceMatrix.usage === T.DynamicDrawUsage) {
      const surfaces = m.geometry.attributes.surface
      const entries = []
      const items = k.movers.find((batch) => batch.mesh === m)?.items
      for (let i = 0; i < m.count; i++) {
        if (items?.[i].motion?.serviceTool) continue
        const kind = surfaces.getW(i)
        if (kind === 0 || kind === 2 || kind === 9 || kind === 11) entries.push(16 * i)
      }
      moving.push({ m, entries })
    } else staticGroups.push(m)
  }
  const center = V(1e8, 0, 0)
  let local = [],
    solids = [],
    count = 0
  const orient = new T.Matrix3(),
    pt = V()
  const axes = [V(), V(), V()]
  function collect(arr, j, world, plane, out) {
    const off = world ? 3 : 0
    if (world) pt.fromArray(arr, j).applyMatrix4(world).sub(hub).divideScalar(unit)
    else pt.fromArray(arr, j + 12)
    const dx = Math.abs(pt.x - center.x),
      dy = Math.abs(pt.y - center.y),
      dz = Math.abs(pt.z - center.z)
    const step = world ? 3 : 4
    let w = 0,
      h = 0,
      d = 0
    for (let i = 0; i < 3; i++) {
      const a = axes[i].fromArray(arr, j + off + i * step)
      if (world) a.applyMatrix3(orient).divideScalar(unit)
      w += Math.abs(a.x) * 0.5
      h += Math.abs(a.y) * 0.5
      d += Math.abs(a.z) * 0.5
    }
    if (dx > 13 + w || dy > 13 + h || dz > 13 + d || w + h + d < 0.38) return
    const basis = []
    let longest = 0
    for (let i = 0; i < 3; i++) {
      const a = axes[i],
        len = a.length()
      if (len < 0.00001) return
      const radius = plane && i === 2 ? 0.022 : len * 0.5
      longest = Math.max(longest, radius)
      basis.push(a.x / len, a.y / len, a.z / len, radius)
    }
    if (longest < 0.27) return
    out.push({ x: pt.x, y: pt.y, z: pt.z, w, h, d, basis })
  }
  function rebuild(p) {
    center.copy(p)
    local = []
    for (const m of staticGroups) {
      if (m.boundingSphere.distanceToPoint(p) > 24) continue
      const a = m.instanceMatrix.array,
        plane = m.geometry.type === 'PlaneGeometry'
      for (let j = 0; j < a.length; j += 16) {
        const kind = m.geometry.attributes.surface.getW(j / 16)
        if ((plane && kind !== 9 && kind !== 11) || kind === 5 || kind === 10) continue
        if (Math.abs(a[j + 12] - p.x) > 14 + 0.5 * (Math.abs(a[j]) + Math.abs(a[j + 4]) + Math.abs(a[j + 8])))
          continue
        collect(a, j, null, plane, local)
      }
    }
    const world = p.clone().multiplyScalar(unit).add(hub)
    for (const m of towers) {
      const sph = m.geometry.boundingSphere
      if (pt.copy(sph.center).applyMatrix4(m.matrixWorld).distanceTo(world) > sph.radius + 8) continue
      const a = m.geometry.attributes.origin.data.array
      orient.setFromMatrix4(m.matrixWorld)
      for (let j = 0; j < a.length; j += 18) {
        if (a[j + 15] === 12) continue
        collect(a, j, m.matrixWorld, false, local)
      }
    }
  }
  function prepare(p, car) {
    if (center.distanceToSquared(p) > 30) rebuild(p)
    solids = local.slice()
    for (const { m, entries } of moving) {
      if (!m.visible) continue
      const a = m.instanceMatrix.array
      for (const i of entries) {
        if (
          Math.abs(a[i + 12] - p.x) > 16 ||
          Math.abs(a[i + 13] - p.y) > 18 ||
          Math.abs(a[i + 14] - p.z) > 16
        )
          continue
        collect(a, i, null, m.geometry.type === 'PlaneGeometry', solids)
      }
    }
    for (const b of n.ports) {
      if (!b.car || b.car === car || p.distanceToSquared(b.p) > 400) continue
      const w = b.i === 5 ? 2.64 : 1.46,
        d = b.i === 5 ? 1.46 : 2.64
      solids.push({
        x: b.p.x,
        y: b.p.y + 0.94,
        z: b.p.z,
        w,
        h: 0.9,
        d,
        basis: [1, 0, 0, w, 0, 1, 0, 0.9, 0, 0, 1, d],
      })
    }
    count = solids.length
  }
  // The car has an elongated footprint. Project a rounded airframe onto
  // each slab axis, then cancel only the inward component of its velocity.
  function test(p, car, yaw, r = 0.24) {
    const x = p.x,
      y = p.y + (car ? 1 : r === 0.24 ? 0.92 : 0),
      z = p.z
    const tall = car ? 0.89 : r === 0.24 ? 0.84 : r
    const span = car ? 2.68 : r
    const sx = Math.sin(yaw),
      sz = Math.cos(yaw)
    let best = 0,
      axis = null,
      sense = 1,
      off = 0
    outer: for (let j = 0; j < count; j++) {
      const b = solids[j],
        dx = x - b.x,
        dy = y - b.y,
        dz = z - b.z
      if (Math.abs(dx) > b.w + span || Math.abs(dy) > b.h + tall || Math.abs(dz) > b.d + span) continue
      const a = b.basis
      let shallow = 1e6,
        k = 0,
        sign = 1
      for (let i = 0; i < 12; i += 4) {
        const distance = a[i] * dx + a[i + 1] * dy + a[i + 2] * dz
        const v = Math.abs(a[i + 1]),
          h = Math.sqrt(Math.max(0, 1 - v * v))
        const size = car
          ? Math.sqrt(2.26 * h * h + 4.68 * (a[i] * sx + a[i + 2] * sz) ** 2) + tall * v
          : r * h + tall * v
        const depth = a[i + 3] + size - Math.abs(distance)
        if (depth <= 0) continue outer
        if (depth < shallow) {
          shallow = depth
          k = i
          sign = distance < 0 ? -1 : 1
        }
      }
      if (shallow > best) {
        best = shallow
        axis = a
        sense = sign
        off = k
      }
    }
    if (!axis) return null
    return { normal: V(axis[off], axis[off + 1], axis[off + 2]).multiplyScalar(sense), depth: best }
  }
  function move(p, v, dt, car, yaw) {
    const steps = Math.max(1, Math.ceil((v.length() * dt) / 0.16))
    let hit = 0
    const q = V()
    for (let i = 0; i < steps; i++) {
      q.copy(p).addScaledVector(v, dt / steps)
      for (let j = 0; j < 4; j++) {
        const wall = test(q, car, yaw)
        if (!wall) break
        const { normal, depth } = wall
        const inward = v.dot(normal)
        if (inward < 0) {
          hit = Math.max(hit, -inward)
          v.addScaledVector(normal, -inward)
        }
        // Limit depenetration on rotation or when a gate sweeps past.
        q.addScaledVector(normal, Math.min(0.19, depth + 0.001))
      }
      p.copy(q)
    }
    return hit
  }
  function clear(a, b, car = false, yaw = 0, r = 0.14) {
    const n = Math.ceil(a.distanceTo(b) / 0.27),
      q = V()
    for (let i = 1; i <= n; i++) if (test(q.lerpVectors(a, b, i / n), car, yaw, r)) return (i - 1) / n
    return 1
  }
  return { prepare, move, clear, test }
}
