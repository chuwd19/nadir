import * as T from 'three'
import { V } from './flight.js'
import { unit, hub } from './street/kit.js'

// Compare rides and changes in seconds. Each state is the landing at
// one specific stop, so changing lifts costs a walk across the deck.
export function liftRoute(lifts, start, finish) {
  const wait = [{ p: start, time: 0, legs: [] }]
  const reached = new Map()
  let best = Infinity,
    result = []
  while (wait.length) {
    wait.sort((a, b) => b.time - a.time)
    const { p, time, legs } = wait.pop()
    if (time >= best) break
    if (p.y === finish.y) {
      const cost = time + p.distanceTo(finish) / 4
      if (cost < best) {
        result = legs
        best = cost
      }
      continue
    }
    for (const l of lifts) {
      const index = l.levels.indexOf(p.y)
      if (index < 0) continue
      const a = V(l.x, p.y, l.z + l.side * 2.72)
      // Opposite tram platforms share a height but have no connecting pavement.
      if ((p.y === 32 || p.y === 144) && p.x * a.x < 0) continue
      const board = time + p.distanceTo(a) / 4 + (legs.length && legs.at(-1).lift !== l ? 4 : 0)
      for (const step of [-1, 1]) {
        const y = l.levels[index + step]
        if (y === undefined) continue
        const b = V(a.x, y, a.z),
          rise = Math.abs(y - p.y)
        const next = board + (l.freight ? 2.8 + rise * 0.0086 : Math.min(9.2, rise * 0.145 + 1.25))
        const id = l.x + '/' + l.z + '/' + y
        if (next >= (reached.get(id) ?? Infinity)) continue
        reached.set(id, next)
        wait.push({ p: b, time: next, legs: [...legs, { lift: l, a, b }] })
      }
    }
  }
  return result
}

// Incremental A* uses the same headroom, rail and step tests as walking.
// The search yields to the renderer even if the target is on a detached pier.
// A straight-line estimate across Meridian's open oculus leads straight into
// the railing. Split the search at the foot and crest of the return ramps.
export function* walkRoute(nav, start, end, radius) {
  if (Math.min(start.y, end.y) >= 888) {
    const rising = start.y === 888 && end.y === 900
    const falling = start.y === 900 && end.y === 888
    const goingNorth = start.z >= -22 && end.z <= -81
    const goingSouth = end.z >= -22 && start.z <= -81
    const side = (start.x + end.x) / 2 < 8 ? -1 : 1
    const X = 8 + 25 * side
    const bridge = V(8 + 20 * side, 888, -51.5)
    const milestones = []
    if (falling) milestones.push(V(X, 900, -161), V(X, 888, -112))
    if ((goingNorth || goingSouth) && Math.min(start.x, end.x) > -42 && Math.max(start.x, end.x) < 56)
      milestones.push(bridge)
    if (rising) milestones.push(V(X, 888, -112), V(X, 900, -161))
    if (milestones.length) {
      let route = [],
        p = start
      for (const target of [...milestones, end]) {
        const segment = yield* search(nav, p, target, target === end ? radius : 1.12)
        if (!segment.length) break
        route.push(...segment)
        p = segment.at(-1)
        if (target === end) return route
      }
    }
  }
  return yield* search(nav, start, end, radius)
}
function* search(nav, start, end, radius) {
  const d = 0.72,
    open = [],
    visited = new Map()
  const enqueue = (p, cost, parent) => {
    const key = Math.round(p.x / d) + 2048 * Math.round(p.z / d) + 4194304 * Math.round(p.y / 2)
    if ((visited.get(key) ?? Infinity) <= cost) return
    visited.set(key, cost)
    const node = { p, cost, parent, key, score: cost + 1.23 * p.distanceTo(end) }
    let i = open.length
    while (i) {
      const j = (i - 1) >> 1
      if (open[j].score <= node.score) break
      open[i] = open[j]
      i = j
    }
    open[i] = node
  }
  function take() {
    const first = open[0],
      tail = open.pop()
    if (open.length === 0) return first
    let i = 0
    while (2 * i + 1 < open.length) {
      let j = i * 2 + 1
      if (j + 1 < open.length && open[j + 1].score < open[j].score) j++
      if (tail.score <= open[j].score) break
      open[i] = open[j]
      i = j
    }
    open[i] = tail
    return first
  }
  enqueue(start, 0, null)
  let limit = performance.now() + 1.6
  while (open.length && visited.size < 29000) {
    const n = take()
    if (n.cost !== visited.get(n.key)) continue
    if (n.p.distanceTo(end) < radius) {
      const path = []
      for (let step = n; step; step = step.parent) path.push(step.p)
      return path.reverse()
    }
    const { x, y, z } = n.p
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        if (!i && !j) continue
        const u = x + i * d,
          v = z + j * d,
          h = nav.stand(u, v, y)
        if (h == null || nav.stand((x + u) * 0.5, (z + v) * 0.5, y) == null) continue
        enqueue(V(u, h, v), n.cost + Math.hypot(i * d, h - y, j * d), n)
      }
    if (performance.now() > limit) {
      yield
      limit = performance.now() + 1.6
    }
  }
  return []
}
export function walkingTrail(scene, nav) {
  const marks = new T.InstancedMesh(
    new T.CylinderGeometry(0.092, 0.092, 0.018, 6),
    new T.MeshBasicMaterial({ color: 0xff603a }),
    46,
  )
  marks.frustumCulled = false
  marks.visible = false
  marks.position.copy(hub)
  marks.scale.setScalar(unit)
  scene.add(marks)
  let request,
    last,
    source,
    route = [],
    cursor = 0
  const m = new T.Matrix4()
  return function update(player, destination, berth, t) {
    marks.visible = false
    if (
      !destination ||
      nav.air.active ||
      player.riding ||
      player.sailing ||
      Math.abs(destination.y - player.pos.y) >
        (Math.max(destination.y, player.pos.y) <= -3188 || Math.min(destination.y, player.pos.y) >= 888
          ? 12
          : 7)
    ) {
      route = []
      last = null
      request = null
      return route
    }
    const p = player.pos
    if (!last || last.distanceToSquared(destination) > 0.04 || source.distanceTo(p) > 4) {
      last = destination.clone()
      source = p.clone()
      request = walkRoute(nav, source.clone(), last, berth ? 3.75 : 1.16)
      route = []
      cursor = 0
    }
    if (request) {
      const result = request.next()
      if (result.done) {
        request = null
        route = result.value
      }
    }
    if (!route.length) return []
    for (let i = cursor + 1; i < Math.min(route.length, cursor + 9); i++)
      if (route[i].distanceToSquared(p) < route[cursor].distanceToSquared(p)) cursor = i
    source = route[cursor]
    const count = Math.min(route.length - cursor - 1, marks.instanceMatrix.count)
    marks.visible = count > 0
    marks.count = count
    for (let i = 0; i < count; i++) {
      const q = route[i + cursor + 1],
        s = 0.88 + 0.39 * Math.sin((i + cursor) * 0.84 - t * 5)
      marks.setMatrixAt(i, m.makeScale(s, 1, s).setPosition(q.x, q.y + 0.084, q.z))
    }
    marks.instanceMatrix.needsUpdate = true
    return route.slice(cursor)
  }
}
