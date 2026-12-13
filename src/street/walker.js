import { tr } from '../locale.js'
import { V, clamp, smoothstep } from '../flight.js'
import { hub, unit } from './kit.js'

const id = (n) => document.getElementById(n)
const names = { '-14': 'Ferry Pier', 0: 'Lantern Walk', 12: 'Sky Shrine' }
export function walker(nav, district, state, canvas) {
  const air = nav.air
  const pos = V(0.31, 0, 0.48),
    vel = V()
  let yaw = 0,
    pitch = 0.035,
    viewY = 0,
    viewRate = 0,
    zoom = 0,
    sway = 0,
    focus = null,
    focusTime = -1,
    leanIn = 0,
    right = false,
    drag = null,
    prompt,
    ride = null,
    voyage = null,
    gait = 0,
    stride = 0,
    bob = 0,
    room = '',
    audio,
    toast = 0,
    touchX = 0,
    touchY = 0,
    clock = 0
  const held = new Set()
  function reset() {
    if (ride) return
    air.recover()
    if (voyage) {
      voyage.skip(pos)
      voyage = null
    }
    yaw = 0
    pitch = 0.035
    pos.set(0.31, 0, 0.48)
    vel.set(0, 0, 0)
    viewY = viewRate = zoom = sway = toast = bob = gait = stride = 0
  }
  function look(dx, dy) {
    dx *= state.sensitivity ?? 1
    dy *= state.sensitivity ?? 1
    yaw -= dx
    pitch = clamp(pitch - dy, -1.48, 1.48)
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (state.blocked || !state.walk) return
    if (e.button === 2) {
      right = true
      return
    }
    if (e.button !== 0) return
    if (document.pointerLockElement === canvas) {
      act(1)
      return
    }
    if (e.pointerType === 'mouse' && canvas.requestPointerLock) {
      // Lock on the initial press, irrespective of mouse movement before release.
      capture()
      return
    }
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    canvas.setPointerCapture(e.pointerId)
  })
  function capture() {
    try {
      canvas.requestPointerLock()?.catch(fallback)
    } catch {
      fallback()
    }
  }
  function fallback() {
    id('mouse').lastChild.textContent = tr(' Arrow keys to look')
  }
  window.addEventListener('pointerup', (e) => {
    if (e.button === 2) right = false
  })
  canvas.addEventListener('contextmenu', (e) => {
    if (state.walk) e.preventDefault()
  })
  document.addEventListener('pointerlockerror', fallback)
  document.addEventListener('mousemove', (e) => {
    if (state.walk && !state.blocked && document.pointerLockElement === canvas)
      look(e.movementX * 0.00205 * (1 - 0.41 * leanIn), e.movementY * 0.00205 * (1 - 0.41 * leanIn))
  })
  canvas.addEventListener('pointermove', (e) => {
    if (state.blocked || !state.walk || !drag || drag.id !== e.pointerId) return
    const scale = 2.42 / Math.min(innerWidth, innerHeight)
    look((e.clientX - drag.x) * scale, (e.clientY - drag.y) * scale)
    drag.x = e.clientX
    drag.y = e.clientY
  })
  let releasing = false
  document.addEventListener('pointerlockchange', () => {
    // The lock can be acquired and released before the first change event
    // runs. Track requests made by the game instead of inferring them from
    // a previous change event that may already see a null pointer.
    const locked = document.pointerLockElement === canvas
    const requested = releasing
    releasing = false
    document.body.classList.toggle('locked', locked)
    drag = null
    if (locked) {
      if (!state.walk || state.blocked || state.mapping) clear()
      else id('mouse').lastChild.textContent = tr(' Click to look')
    } else {
      clear()
      if (!requested) state.onRelease?.()
    }
  })
  canvas.addEventListener('lostpointercapture', () => {
    drag = null
  })
  const joy = id('stick')
  function pad(e) {
    if (!joy.hasPointerCapture(e.pointerId)) return
    const rect = joy.getBoundingClientRect(),
      dx = e.clientX - rect.x - rect.width / 2,
      dy = e.clientY - rect.y - rect.height / 2
    const d = Math.max(Math.hypot(dx, dy), rect.width * 0.36)
    touchX = dx / d
    touchY = dy / d
    joy.firstChild.style.transform = 'translate(' + touchX * 30 + 'px,' + touchY * 30 + 'px)'
  }
  joy.onpointerdown = (e) => {
    joy.setPointerCapture(e.pointerId)
    pad(e)
  }
  joy.onpointermove = pad
  joy.onlostpointercapture = () => {
    touchX = touchY = 0
    joy.firstChild.style.transform = ''
  }
  function clear() {
    held.clear()
    air.clear()
    right = false
    leanIn = 0
    document.body.classList.remove('taking-in-view')
    touchX = touchY = 0
    drag = null
    vel.set(0, 0, 0)
    if (document.pointerLockElement === canvas) {
      releasing = true
      document.exitPointerLock()
    }
  }
  window.addEventListener('blur', clear)
  window.addEventListener('keyup', (e) => held.delete(e.code))
  window.addEventListener('keydown', (e) => {
    if (
      state.blocked ||
      !state.walk ||
      e.altKey ||
      e.metaKey ||
      (e.ctrlKey && !(air.active && e.code.startsWith('Control')))
    )
      return
    if (e.code === 'Escape') return clear()
    held.add(e.code)
    if (e.code === 'Space') e.preventDefault()
    if (e.code.startsWith('Arrow') || e.code === 'Home') e.preventDefault()
    if (e.repeat) return
    if (!ride && !voyage && ['KeyJ', 'KeyV', 'KeyP', 'KeyG'].includes(e.code)) {
      air.key(e.code, pos, yaw, pitch, say, audio, clock)
      if (air.active) vel.set(0, 0, 0)
    }
    if (e.code === 'KeyE' || e.code === 'KeyQ') act(e.code === 'KeyQ' ? -1 : 1)
    if (e.code === 'Home') reset()
    if (e.code === 'KeyR') {
      yaw = 0
      pitch = 0.035
    }
  })
  // Proximity gates reach. Angular size, aim and a small amount of
  // hysteresis keep adjacent targets from fighting over the reticle.
  function find() {
    if (ride) return null
    if (voyage) return voyage.name ? null : { text: 'Return to pier', leave: true }
    const airborne = air.find(pos, yaw, pitch)
    if (air.active || airborne) return airborne
    if (pos.distanceTo(nav.ferry.boarding) < 2.19 && Math.cos(yaw) > 0.16)
      return { text: 'Board night ferry', board: true }
    for (const l of nav.lifts) {
      if (Math.abs(l.x - pos.x) > 1.78 || Math.abs(pos.z - l.z) > 4.1) continue
      const idx = l.levels.findIndex((y) => Math.abs(y - pos.y) < 0.1)
      if (idx === -1) continue
      if (Math.abs(pos.z - l.z) > 2) {
        const dx = l.x - pos.x,
          dz = l.z - pos.z
        if ((-dx * Math.sin(yaw) - dz * Math.cos(yaw)) * Math.cos(pitch) < 0.66 * Math.hypot(dx, dz)) continue
      }
      if (l.y !== pos.y) return { text: 'Call lift', lift: l, to: pos.y, call: true }
      const up = l.levels[idx + 1],
        down = l.levels[idx - 1]
      if (l.express && up !== undefined && down !== undefined)
        return { lift: l, text: '\u2193  ' + l.names[down], to: down, other: up }
      return {
        lift: l,
        text: (up === undefined ? '↓  ' : '↑  ') + (l.names?.[up ?? down] || names[up ?? down]),
        to: up ?? down,
        other: up !== undefined ? down : undefined,
      }
    }
    const cos = Math.cos(pitch),
      dx = -Math.sin(yaw) * cos,
      dz = -Math.cos(yaw) * cos,
      dy = Math.sin(pitch)
    let best = null,
      score = Infinity
    for (const q of district.actions) {
      if (q.pos.distanceToSquared(pos) > q.range * q.range || (q.active && !q.active())) continue
      // Do not reach through the pressure doors or the walls of the workshop.
      if (q.building && !nav.inReach(pos, q.pos)) continue
      const a = q.aim || q.pos
      const x = a.x - pos.x,
        z = a.z - pos.z,
        y = a.y + (q.aim ? 0 : 1.45) - viewY - 1.63
      const dot = dx * x + dz * z + dy * y
      if (dot <= 0.035) continue
      const miss = Math.sqrt(Math.max(0, x * x + y * y + z * z - dot * dot))
      const rating = miss / (Math.min(dot * 0.78, q.size || 0.5) + 0.12 * dot) + 0.032 * dot
      if (rating < (focus === q ? 1.15 : 1) && rating < score) {
        best = q
        score = rating
      }
    }
    return best
  }
  function say(line) {
    toast = clock + 3.2
    id('whisper').dataset.en = line
    id('whisper').textContent = tr(line)
  }
  function act(dir) {
    const q = find()
    if (!q || clock - focusTime < 0.23) return
    focusTime = clock
    const source = q.aim || pos
    district.uniforms.wakeFront.value.set(source.x, source.y, source.z, clock)
    const aim = id('aim')
    aim.animate(
      [
        { scale: 1.65, opacity: 1 },
        { scale: 1, opacity: 1 },
      ],
      { duration: 310, easing: 'ease-out' },
    )
    if (q.air) {
      air.act(q, dir, pos, yaw, pitch, say, audio, clock)
      vel.set(0, 0, 0)
      bob = 0
      return
    }
    if (q.journey) {
      voyage = q.journey(pos.clone(), yaw, pitch)
      vel.set(0, 0, 0)
      bob = 0
      audio?.event('tram')
      return
    }
    if (q.leave) {
      voyage.skip(pos)
      voyage = null
      yaw = Math.PI
      pitch = 0
      audio?.event('bell')
      return
    }
    if (q.board) {
      voyage = nav.ferry.start(pos.clone(), yaw, pitch)
      vel.set(0, 0, 0)
      bob = 0
      audio?.event('lift')
      return
    }
    if (q.lift) {
      const to = dir < 0 && q.other !== undefined ? q.other : q.to
      const l = q.lift
      ride = {
        l,
        to,
        from: l.y,
        initial: pos.clone(),
        call: q.call,
        elapsed: 0,
        duration: l.freight
          ? Math.min(31, 2.8 + Math.abs(l.y - to) * 0.0086)
          : Math.min(9.2, Math.abs(l.y - to) * 0.145 + 1.25),
      }
      vel.set(0, 0, 0)
      bob = 0
      audio?.event?.(l.freight ? 'freight' : 'lift')
    } else {
      const msg = q.use(clock, pos)
      if (q.ritual) district.signal?.(q.ritual, clock)
      if (msg) say(msg)
      audio?.event?.(q.sound || 'bell', district.memory.song)
    }
  }
  id('use').onclick = () => act(1)
  id('down').onclick = () => act(-1)
  function travel(dt) {
    const { l, initial, call, from, to, duration } = ride
    ride.elapsed += dt
    const t = ride.elapsed,
      delay = call ? 0 : 0.7
    const p = smoothstep(t, delay, duration + delay)
    l.y = from + (to - from) * p
    if (!call) {
      pos.copy(initial).lerp(V(l.x, from, l.z), smoothstep(t, 0, delay))
      pos.y = l.y
    }
    if (p === 1) {
      l.y = to
      ride = null
      audio?.event?.('bell')
    }
  }
  function walk(dt) {
    const down = (n) => Number(held.has(n))
    look(
      (down('ArrowRight') - down('ArrowLeft')) * dt * 1.88,
      (down('ArrowDown') - down('ArrowUp')) * dt * 1.44,
    )
    if (voyage) {
      const { turn, tilt, done } = voyage.update(dt, pos)
      look(-turn, -tilt)
      if (done) {
        if (voyage.arrival) say(voyage.arrival)
        voyage = null
        audio?.event('bell')
      }
      return
    }
    if (ride) {
      travel(dt)
      return
    }
    if (air.active) {
      const view = air.step(dt, pos, yaw, pitch, held, touchX, touchY, audio, clock)
      yaw = view.yaw
      pitch = view.pitch
      bob = 0
      return
    }
    let dx = down('KeyD') - down('KeyA') + touchX,
      dz = down('KeyS') - down('KeyW') + touchY
    const len = Math.hypot(dx, dz),
      sprint = down('ShiftLeft') || down('ShiftRight') || Math.hypot(touchX, touchY) > 0.985
    let speed = (sprint ? 4.9 : 2.49) / Math.max(len, 1)
    const step = pos.y > 0 && pos.y < 12 && pos.x < -16 && pos.z < -17 && pos.z > -27
    if (step) speed *= 0.78
    const s = Math.sin(yaw),
      c = Math.cos(yaw)
    vel.lerp(
      V(dx * c + dz * s, 0, dz * c - dx * s).multiplyScalar(speed),
      1 - Math.exp(-dt * (len ? 10.5 : 15)),
    )
    const prev = pos.clone()
    const count = Math.max(1, Math.ceil((vel.length() * dt) / 0.07))
    for (let i = 0; i < count; i++) nav.slide(pos, (vel.x * dt) / count, (vel.z * dt) / count)
    const dist = prev.distanceTo(pos)
    stride += dist / (step ? 0.47 : sprint ? 0.98 : 0.76)
    gait += (dist / (step ? 0.47 : sprint ? 0.98 : 0.76)) * Math.PI
    const pace = dist / Math.max(dt, 0.001)
    bob += (Math.min(1, pace * 0.39) - bob) * (1 - Math.exp(-dt * 7))
    zoom += (Math.max(0, pace - 2.65) * 0.54 - zoom) * (1 - Math.exp(-dt * 6.5))
    sway += ((vel.x * c - vel.z * s) * 0.00085 - sway) * (1 - Math.exp(-dt * 8))
    if (stride >= 1) {
      stride %= 1
      audio?.step?.(sprint, step)
    }
  }
  function neighborhood(h, region) {
    if (voyage) return voyage.name || 'Night Ferry'
    if (ride) return 'Vertical transit'
    if (region) return region
    if (h === 12) return pos.z < -41 ? 'Sky Shrine' : 'Kite Gardens'
    if (h > 100) return 'Upper air'
    if (h > 0) return 'Coil Stair'
    if (h === -14) return pos.z < -20 ? 'Ferry Pier' : 'The Undercroft'
    if (pos.x < -8) return 'Radio Row'
    if (pos.x > 11) return 'East Arcade'
    return 'Lantern Walk'
  }
  function hud() {
    const h = pos.y
    document.body.classList.toggle('in-transit', !!(ride || voyage))
    const region = air.active ? air.name : !ride && !voyage && nav.region(pos)
    const next = neighborhood(h, region)
    if (room !== next) {
      room = next
      id('location').textContent = tr(next)
    }
    let level = 'Deck 01'
    if (region || ride || voyage?.name) level = 'Altitude ' + Math.round(h) + ' m'
    else if (voyage) level = 'Luna Transit'
    else if (h === 12) level = 'Deck 12'
    else if (h === -14) level = 'Deck B2'
    else if (h > 0) level = '01 \u2194 12'
    level = tr(level)
    if (id('level').textContent !== level) id('level').textContent = level
    const q = find()
    focus = q
    id('aim').classList.toggle('ready', !!q && !q.leave)
    const line = (q?.text || '') + (q?.other ?? '') + (q?.service || '')
    if (prompt !== line) {
      prompt = line
      id('use').hidden = !q
      id('down').hidden = q?.other === undefined && !q?.service
      if (q) id('action').textContent = tr(q.text)
      if (q?.service) id('other').textContent = tr(q.service)
      if (q?.other !== undefined)
        id('other').textContent =
          (q.other > pos.y ? '\u2191  ' : '\u2193  ') + tr(q.lift.names?.[q.other] || names[q.other])
    }
    id('whisper').hidden = toast <= clock
  }
  function update(dt, sound, t) {
    clock = t
    audio = sound
    district.doorSound = sound ? doorSound : null
    const carried = ride || voyage || air.active
    const looking = !air.active && (held.has('Space') || right)
    leanIn += ((looking ? 1 : 0) - leanIn) * (1 - Math.exp(-dt * 7.6))
    document.body.classList.toggle('taking-in-view', looking)
    walk(dt)
    // Critically damped eye spring with an exact step for irregular frames.
    if (carried) {
      viewY = pos.y
      viewRate = 0
      sway = zoom = 0
    } else {
      const diff = viewY - pos.y,
        omega = 19,
        decay = Math.exp(-omega * dt),
        v = viewRate + diff * omega
      viewY = pos.y + (diff + dt * v) * decay
      viewRate = (viewRate - omega * v * dt) * decay
    }
    hud()
    if (!air.active) sound?.air?.(null)
    sound?.street?.(
      pos,
      yaw,
      district.sounds,
      !!(ride || voyage),
      leanIn,
      nav.acoustics(pos),
      district.depth,
      clock,
    )
  }
  function doorSound(open) {
    if (state.walk) audio?.event?.(open ? 'unseal' : 'latch')
  }
  function eye(cam, aspect) {
    if (air.active) return air.camera(cam, aspect)
    const lean = Math.sin(gait) * bob
    const rise = 0.0075 * Math.sin(2 * gait) * bob + 0.002 * Math.sin(1.43 * clock)
    cam.position
      .copy(pos)
      .add(V(lean * 0.009 * Math.cos(yaw), viewY - pos.y + 1.63 + rise, -lean * 0.009 * Math.sin(yaw)))
      .add(V(-Math.sin(yaw), 0.22, -Math.cos(yaw)).multiplyScalar(leanIn * 0.12))
      .multiplyScalar(unit)
      .add(hub)
    cam.rotation.set(pitch, yaw, sway + lean * 0.00068, 'YXZ')
    cam.fov = 68 + clamp((1.35 - aspect) * 22, 0, 23) + zoom - leanIn * 23
    cam.near = 0.018
    cam.aspect = aspect
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    air.compass(cam, pos, yaw)
  }
  return {
    update,
    eye,
    find,
    act,
    clear,
    capture,
    pos,
    reset,
    nav,
    translate() {
      room = ''
      prompt = null
      hud()
      id('whisper').textContent = tr(id('whisper').dataset.en || '')
    },
    relocate([x, y, z, a, b, hover]) {
      clear()
      if (ride) {
        ride.l.y = ride.to
        ride = null
      }
      if (voyage) {
        voyage.skip(pos)
        voyage = null
      }
      air.recover()
      this.pose(x, y, z, a, b)
      toast = leanIn = 0
      if (hover) air.hover(pos, a, b, say, audio, clock)
    },
    get location() {
      return room
    },
    get sailing() {
      return !!voyage
    },
    get riding() {
      return !!ride
    },
    pose(x, y, z, a = 0, b = 0.035) {
      pos.set(x, y, z)
      viewY = y
      viewRate = 0
      bob = sway = zoom = 0
      yaw = a
      pitch = b
      vel.set(0, 0, 0)
    },
  }
}
