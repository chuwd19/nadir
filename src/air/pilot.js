import { tr } from '../locale.js'
import * as T from 'three'
import { V, clamp, smoothstep } from '../flight.js'
import { hub, unit, rot } from '../street/kit.js'
import { airspace } from './clearance.js'
import { bodyGeometry, vehicle, cockpit, suit, exhaust, liveries } from './craft.js'
import { column } from './ports.js'

const el = (id) => document.getElementById(id)
const short = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const storage = 'nadir.air.v1'
const names = ['Kestrel', 'Mako', 'Ibis', 'Sable', 'Shrike', 'Lumen']
const homes = [0, 5, 4, 8, 12, 13]
const services = {
  paint: 'Cycle ceramic finish',
  noodles: 'Order the night special',
  wash: 'Flush the turbines',
  charge: 'Draw an ion tether',
}
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
export function personalFlight(scene, k, nav, uniforms, crossings) {
  const ports = nav.ports,
    field = airspace(scene, k, nav)
  const hull = bodyGeometry(),
    rig = suit(k),
    cab = cockpit(k),
    plume = exhaust(k)
  const cars = names.map((name, i) => ({ ...vehicle(k, hull, i), name, home: homes[i], berth: null }))
  let previous
  try {
    previous = JSON.parse(localStorage.getItem(storage))
  } catch {}
  // Keep berths and paint from four-car saves.
  if (Array.isArray(previous) && previous.length === 4) previous.push([homes[4], 4, false])
  if (Array.isArray(previous) && previous.length === 5) previous.push([homes[5], 5, false])
  const valid =
    Array.isArray(previous) &&
    previous.length === cars.length &&
    previous.every(
      (row) =>
        Array.isArray(row) &&
        Number.isInteger(row[0]) &&
        ports[row[0]] &&
        Number.isInteger(row[1]) &&
        liveries[row[1]],
    ) &&
    new Set(previous.map((row) => row[0])).size === cars.length
  function park(c, b) {
    b.car = c
    c.berth = b
    c.root.visible = true
    c.root.position.copy(b.p)
    c.root.rotation.set(0, b.a, 0)
    c.uniforms.parked.value = 1
    c.uniforms.livery.value.set(...liveries[c.color])
    c.uniforms.thrust.value = 0
  }
  for (const b of ports) b.standard = b.a
  cars.forEach((c, i) => {
    const b = ports[valid ? previous[i][0] : homes[i]]
    if (valid) {
      c.color = previous[i][1]
      if (previous[i][2]) b.a += Math.PI
    }
    park(c, b)
  })
  function save() {
    try {
      localStorage.setItem(
        storage,
        JSON.stringify(
          cars.map((c) => {
            const b = c.berth || c.from
            return [b.i, c.color, Math.cos(b.a - b.standard) < 0]
          }),
        ),
      )
    } catch {}
  }
  const velocity = V(),
    point = V(),
    eye = V(),
    vehiclePivot = V()
  const data = { rain: 1, power: 0, speed: 0, heat: 0, height: 0, name: '', goal: '', status: '' }
  const plumeRotation = new T.Quaternion()
  let inVent = false,
    locate = false,
    flight = '',
    car = null,
    transition = null,
    heading = 0,
    bank = 0,
    nose = 0,
    heat = 0,
    cutout = false,
    power = 0,
    zoom = 0,
    chase = false,
    follow = 0,
    target = 1,
    time = 0,
    dtFrame = 0,
    bodyYaw = 0,
    bodyPitch = 0,
    boost = false,
    engaged = false,
    serviceUntil = 0,
    audio,
    say,
    shown = false,
    impactAt = -50,
    landAt = 0,
    pulse = 0
  const buttons = new Set()
  const touch = window.matchMedia('(pointer: coarse), (max-width: 760px)')
  function mode(next) {
    locate = false
    document.body.classList.remove('locate')
    flight = next
    el('foot').lastChild.textContent = tr(next === 'car' ? 'Pilot' : next ? 'Pack' : 'Walk')
    el('foot').title = tr(next ? 'Resume personal flight (C)' : 'Explore on foot (C)')
    el('film').lastChild.textContent = tr(next ? 'Film' : 'Flight')
    document.body.classList.toggle('aloft', !!next)
    document.body.classList.toggle('in-car', next === 'car')
    document.body.classList.toggle('in-pack', next === 'pack')
    if (!next) {
      document.body.classList.remove('cockpit')
      transition = null
      chase = false
      follow = 0
      buttons.clear()
      car = null
      zoom = power = bank = nose = heat = 0
      inVent = false
      cutout = false
      engaged = false
      boost = false
      velocity.set(0, 0, 0)
      uniforms.pilot.value.w = 0
      audio?.air?.(null)
    }
  }
  function select(step = 1) {
    for (let j = 0; j < ports.length; j++) {
      target = (target + step + ports.length) % ports.length
      if (!ports[target].car || flight === 'pack') break
    }
  }
  function choose() {
    target = flight === 'car' && car.from.i === 0 ? 1 : 0
    if (ports[target].car || ports[target] === car?.from) {
      const list = ports.filter((p) => !p.car && p !== car?.from)
      list.sort((a, b) => a.p.distanceToSquared(point) - b.p.distanceToSquared(point))
      target = list[0].i
    }
  }
  function begin(p, yaw, pitch, announce, sound, t) {
    time = t
    say = announce
    audio = sound
    heading = bodyYaw = yaw
    bodyPitch = pitch
    point.copy(p)
    velocity.set(0, 0, 0)
    chase = false
    follow = 0
    heat = 0
    landAt = t + 1.45
    serviceUntil = t
    boost = engaged = false
    field.prepare(p, null)
  }
  function enter(c, p, yaw, pitch, announce, sound, t) {
    begin(p, yaw, pitch, announce, sound, t)
    car = c
    mode('car')
    const b = c.berth
    pulse = t
    car.from = b
    b.car = null
    c.berth = null
    c.uniforms.parked.value = 0
    transition = { kind: 'ignition', elapsed: 0, b, start: p.clone(), yaw, pitch }
    audio?.event('ignition')
    choose()
    say(
      b.i === 13
        ? 'The gardens are west of the pier. Rise above the dome for clear sky.'
        : b.i === 12
          ? 'Follow the canal toward Root Station. Hold Z for fine control.'
          : touch.matches
            ? 'Fly the blue rings. Use View to follow the car.'
            : 'Fly the blue rings    \u00b7    Hold Z for fine control',
    )
  }
  function recover() {
    if (car) {
      park(car, car.from)
      save()
    }
    mode('')
  }
  function choosePack(p) {
    target =
      ports.filter((b) => b.car).sort((a, b) => a.p.distanceToSquared(p) - b.p.distanceToSquared(p))[0]?.i ??
      0
  }
  function launch(p, yaw, pitch, announce, sound, t) {
    if (flight) {
      if (flight === 'pack') settle()
      return
    }
    begin(p, yaw, pitch, announce, sound, t)
    mode('pack')
    velocity.y = 9.2
    pulse = t + 0.61
    landAt = t + 0.68
    choosePack(p)
    audio?.event('jet')
    say(
      touch.matches
        ? 'Tap the compass to change destination.'
        : 'G to guide   \u00b7   J to land on a walkway',
    )
  }
  function floorAt(p, max = 4) {
    // Only certified pedestrian surfaces can end a flight. Test the stacked
    // decks from the top down, including ramps and the old spiral stair.
    for (let i = 0; i <= max + 0.25; i += 0.34) {
      const y = nav.stand(p.x, p.z, p.y - i)
      if (y !== null && y <= p.y + 0.28) return y
    }
    return null
  }
  function landPack(y) {
    if (transition) return
    const to = point.clone()
    to.y = y
    velocity.set(0, 0, 0)
    transition = { kind: 'touch', start: point.clone(), to, elapsed: 0, yaw: bodyYaw, pitch: bodyPitch }
    audio?.event('settle')
  }
  function settle() {
    if (transition) return
    const y = floorAt(point, 7.5)
    if (y !== null) {
      const dest = point.clone()
      dest.y = y
      if (field.clear(point, dest, false, 0, 0.24) > 0.94 || point.y - y < 0.37) {
        landPack(y)
        return
      }
    }
    say('Descend over a walkable deck to land.')
  }
  function berth() {
    return ports.find(
      (b) =>
        !b.car &&
        point.y >= b.p.y - 0.1 &&
        point.y < b.p.y + 8.2 &&
        Math.hypot(point.x - b.p.x, point.z - b.p.z) < 6.48,
    )
  }
  function dock(b) {
    if (!car || transition || b.car) return
    const hover = b.p.clone()
    hover.y += 2.41
    if (field.clear(point, hover, true, heading) < 0.91) {
      say('Move clear of the roof and centre over the halo.')
      return
    }
    transition = { kind: 'dock', b, elapsed: 0, start: point.clone(), yaw: bodyYaw, pitch: bodyPitch, hover }
    velocity.set(0, 0, 0)
    audio?.event('magnet')
  }
  function service(b) {
    serviceUntil = time + 4
    heat = 0
    cutout = false
    velocity.multiplyScalar(0.14)
    b.pulse = time
    if (b.service === 'paint') {
      car.color = (car.color + 1) % liveries.length
      car.uniforms.livery.value.set(...liveries[car.color])
      save()
      audio?.event('lacquer')
      say(
        touch.matches
          ? 'New finish cured. Tap View to see it.'
          : 'New finish cured. Press V to inspect the hull.',
      )
    } else if (b.service === 'noodles') {
      audio?.event('stove')
      say('Extra ginger. Twelve seconds of cold boost.')
      pulse = time + 12
    } else {
      audio?.event(b.service === 'wash' ? 'wash' : 'tether')
      pulse = time + 9
      say(
        b.service === 'charge'
          ? 'Tether live. Nine seconds of cold boost.'
          : 'Turbines clear. Nine seconds of cold boost.',
      )
    }
  }
  function find(p, yaw, pitch) {
    if (transition) return null
    if (!flight) {
      const dir = V(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
      for (const c of cars) {
        const b = c.berth
        if (!b || b.turn || Math.abs(b.p.y - p.y) > 0.56 || p.distanceToSquared(b.p) > 33.64) continue
        const towards = b.p.clone().sub(p)
        towards.y -= 0.52
        if (dir.dot(towards.normalize()) > 0.76) return { text: 'Pilot ' + c.name, air: 'pilot', c }
      }
      return null
    }
    if (flight === 'pack') {
      if (time < landAt) return null
      const ground = floorAt(p, 5.5)
      return ground !== null ? { text: 'Land on deck', air: 'land' } : null
    }
    if (time < landAt) return null
    const b = berth()
    if (b)
      return {
        text: 'Dock at ' + b.name,
        air: 'dock',
        b,
        service: b.service && time >= serviceUntil ? services[b.service] : null,
      }
    return null
  }
  function act(q, dir, ...args) {
    if (q.air === 'pilot') enter(q.c, ...args)
    if (q.air === 'dock') {
      if (dir < 0) {
        if (q.service) service(q.b)
      } else dock(q.b)
    }
    if (q.air === 'land') settle()
  }
  function key(code, ...args) {
    if (code === 'KeyG' && !flight) {
      locate = !locate
      document.body.classList.toggle('locate', locate)
      target = ports
        .filter((b) => b.car)
        .sort((a, b) => a.p.distanceToSquared(args[0]) - b.p.distanceToSquared(args[0]))[0].i
    } else if (code === 'KeyJ') launch(...args)
    else if (flight === 'car' && code === 'KeyP' && !transition) {
      const b = berth()
      if (b) dock(b)
      else say('Descend inside a free landing halo.')
    } else if (flight && code === 'KeyV' && !transition) chase = !chase
    else if (flight && code === 'KeyG') select()
  }
  function path(dt, p) {
    const a = transition
    a.elapsed += dt
    const t = a.elapsed,
      s = (lo, hi) => smoothstep(t, lo, hi)
    if (a.kind === 'touch') {
      p.lerpVectors(a.start, a.to, s(0, 0.21 + a.start.distanceTo(a.to) * 0.105))
      follow *= Math.exp(-dt * 17)
      if (p.distanceToSquared(a.to) < 0.00001) {
        p.copy(a.to)
        mode('')
      }
      return
    }
    const { b } = a
    const turn = short(b.a - a.yaw)
    if (a.kind === 'ignition') {
      p.lerpVectors(a.start, b.p, s(0, 0.68))
      p.y += Math.sin(Math.PI * s(0, 0.68)) * 0.55 + 2.77 * s(0.57, 1.78)
      bodyYaw = a.yaw + turn * s(0, 0.76)
      bodyPitch = a.pitch * (1 - s(0, 0.74)) - 0.051 * s(0.3, 1.29)
      heading = bodyYaw
      power = 0.37 + 0.43 * Math.sin(Math.PI * s(0, 1.78))
      car.root.position.copy(b.p)
      car.root.position.y += 2.77 * s(0.57, 1.78)
      if (t >= 1.78) transition = null
    } else {
      const f = s(0, 1.08)
      p.lerpVectors(a.start, a.hover, f).lerp(b.p, s(1.08, 2.1))
      bodyYaw = a.yaw + turn * f
      bodyPitch = a.pitch * (1 - f) - 0.083 * f
      heading = bodyYaw
      power = 0.52 * (1 - s(1.2, 2.1))
      car.root.position.copy(p)
      if (t >= 1.99 && !a.clicked) {
        a.clicked = true
        b.landed = time
        audio?.event('clamp')
      }
      if (t > 2.1) {
        const exit = b.p.clone()
        const side = Math.cos(b.a) < 0 ? -1 : 1
        const lateral = Math.abs(Math.sin(b.a)) > 0.7
        if (lateral) exit.z += 3.59
        else exit.x += side * 3.59
        const u = s(2.1, 2.95)
        p.lerpVectors(b.p, exit, u)
        p.y += Math.sin(Math.PI * u) * 0.53
        bodyYaw += short(Math.atan2(exit.x - b.p.x, exit.z - b.p.z) - bodyYaw) * u
        bodyPitch -= u * 0.097
        if (t >= 2.95) {
          park(car, b)
          save()
          say(
            b.bay
              ? 'Clamps set. A service drone is checking the hull.'
              : car.name + ' parked at ' + b.name + '.',
          )
          mode('')
        }
      }
    }
  }
  function step(dt, p, yaw, pitch, held, touchX, touchY, sound, t) {
    time = t
    dtFrame = dt
    audio = sound
    bodyYaw = yaw
    bodyPitch = pitch
    const drive = flight === 'car'
    const down = (code) => Number(held.has(code) || buttons.has(code))
    field.prepare(p, car)
    const parked = transition
    if (parked) {
      bank = damp(bank, 0, 6, dt)
      nose = damp(nose, 0, 6, dt)
      path(dt, p)
    } else {
      // Planar thrust follows the view, pitch trims forward climb and dive.
      const dx = down('KeyD') - down('KeyA') + touchX,
        dz = down('KeyW') - down('KeyS') - touchY
      const rise = down('Space') - Math.max(down('KeyX'), down('ControlLeft'), down('ControlRight'))
      const hard = down('ShiftLeft') || down('ShiftRight')
      const fine = down('KeyZ')
      const throttle = Math.min(1, Math.hypot(dx, dz, rise))
      boost = !!(hard && throttle && !cutout && !fine)
      if (boost && !engaged) audio?.event('blaze')
      engaged = boost
      heat = clamp(heat + dt * (boost && time > pulse ? (drive ? 0.129 : 0.178) : -0.24), 0, 1)
      if (heat >= 0.999) cutout = true
      if (heat < 0.48) cutout = false
      const slip = short(yaw - heading)
      heading += slip * (1 - Math.exp(-dt * (drive ? 6.8 : 13)))
      const yawForDrive = drive ? heading : yaw
      const a = Math.sin(yawForDrive),
        c = Math.cos(yawForDrive)
      const pitchTrim = Math.sign(pitch) * Math.max(0, Math.abs(pitch) - 0.11)
      const tilt = Math.sin(pitchTrim) * (drive ? 0.79 : 1)
      const thrust = V(
        dx * c - dz * a * Math.cos(pitchTrim),
        rise + dz * tilt,
        -dx * a - dz * c * Math.cos(pitchTrim),
      )
      if (thrust.lengthSq() > 1) thrust.normalize()
      const speed = drive ? (fine ? 5.9 : boost ? 79 : 23) : fine ? 3.6 : boost ? 43 : 12.6
      thrust.multiplyScalar(speed)
      if (!boost) thrust.y *= 0.79
      const vent = Math.hypot(p.x - column.x, p.z - column.z)
      const deepVent = !drive && rise >= 0 && p.y < 24 && Math.hypot(p.x + 12, p.z - 142) < 5.2
      const lift = deepVent || (!drive && vent < 4.2 && p.y >= -0.1 && p.y < 95 && rise >= 0)
      if (lift && !inVent && p.y < 82) {
        audio?.event('jet')
        pulse = Math.max(pulse, time + 4)
        say(
          touch.matches
            ? 'Updraft. Steer out to leave the current.'
            : 'Updraft   \u00b7   steer out or hold X to break free',
        )
      }
      inVent = lift
      if (deepVent) thrust.y = Math.max(thrust.y, 128 * (1 - smoothstep(p.y, -88, 20)))
      else if (lift) thrust.y = Math.max(thrust.y, 36 * (1 - smoothstep(p.y, 83, 95)))
      for (const gate of nav.gates)
        if (p.distanceToSquared(gate.p) < 20 && time - gate.hit > 2.4) {
          gate.hit = time
          heat = Math.max(0, heat - 0.36)
          pulse = Math.max(pulse, t + 2.1)
          audio?.event('ring')
        }
      if (!drive && vent < 9 && (Math.abs(p.y - 46) < 4 || Math.abs(p.y - 86) < 4))
        heat = Math.max(0, heat - dt * 1.21)
      const moving = throttle > 0.012
      const acceleration = drive ? (fine ? 6.9 : moving ? 2.91 : 4.46) : moving ? 5.93 : 7
      velocity.lerp(thrust, 1 - Math.exp(-dt * acceleration))
      const pad = drive && berth()
      if (
        pad &&
        rise < 0 &&
        time > landAt &&
        Math.hypot(p.x - pad.p.x, p.z - pad.p.z) < 5.44 &&
        p.y - pad.p.y < 4.9
      ) {
        velocity.x = damp(velocity.x, (pad.p.x - p.x) * 1.67, 8, dt)
        velocity.z = damp(velocity.z, (pad.p.z - p.z) * 1.67, 8, dt)
        if (p.y - pad.p.y < 2.8) dock(pad)
      }
      const old = p.clone()
      const impact = field.move(p, velocity, dt, drive, heading)
      // Keep free flight inside the visual envelope of the generated city.
      const limits = [
        [-1510, 1690],
        [-3203, 1250],
        [-1780, 1240],
      ]
      for (let i = 0; i < 3; i++) {
        const v = p.getComponent(i),
          [low, high] = limits[i]
        if (v < low || v > high) {
          p.setComponent(i, clamp(v, low, high))
          velocity.setComponent(i, 0)
        }
      }
      if (impact > 5.9 && t - impactAt > 0.81) {
        impactAt = t
        audio?.event('buffer')
      }
      if (!drive && time > landAt && rise < 0 && !lift) {
        const y = floorAt(p, 0.67)
        if (y !== null && p.y - y < 0.54) landPack(y)
      }
      if (!drive && time < landAt - 0.18 && velocity.y > 0) velocity.y = Math.max(3.23, velocity.y)
      if (!Number.isFinite(p.x + p.y + p.z)) {
        p.copy(old)
        velocity.setScalar(0)
      }
      bank = damp(bank, clamp(-dx * 0.17 - slip * 0.53, -0.53, 0.53) * (drive ? 1 : 0.44), 5.23, dt)
      nose = damp(nose, clamp(velocity.y * 0.008 - dz * 0.076, -0.36, 0.32), 4.9, dt)
      power = damp(
        power,
        Math.max(boost ? 1 : 0.1, 0.31 * throttle + (0.34 * velocity.length()) / speed),
        6,
        dt,
      )
      if (car) car.root.position.copy(p)
    }
    point.copy(p)
    const exiting = transition?.kind === 'dock' && transition.elapsed > 1.97
    follow = damp(follow, chase && !exiting ? 1 : 0, exiting ? 12 : 6.6, dt)
    zoom = damp(zoom, Math.min(12, 0.164 * velocity.length()), 4.1, dt)
    if (flight) {
      const q = rot(nose, heading, bank)
      if (car && transition?.kind !== 'ignition') car.root.quaternion.copy(q)
      if (!car) {
        rig.position.copy(p)
        rig.position.y += 1.02
        rig.quaternion.copy(rot(nose - 0.21 * power, heading, bank))
        rig.material.uniforms.thrust.value = power + 0.35
      } else car.uniforms.thrust.value = 0.26 + power
      const pilot = uniforms.pilot.value
      pilot.set(p.x * unit + hub.x, (p.y + 1) * unit + hub.y, p.z * unit + hub.z, drive ? 1 : 0.52)
      uniforms.vector.value.copy(velocity).multiplyScalar(unit)
      crossings(t, yaw, sound)
      data.speed = velocity.length()
      data.height = p.y
      data.power = power
      data.heat = heat
      if (car) data.rain = damp(data.rain, 1 - nav.acoustics(p).amount, 1.65, dt)
      data.name = car?.name || 'Rocket pack'
      data.goal = ports[target].name
      data.status = cutout
        ? 'COOLING'
        : transition
          ? 'MAGNETIC LINK'
          : boost
            ? 'AFTERBURN'
            : time < pulse
              ? 'COLD BOOST'
              : 'VECTOR HOLD'
      sound?.air?.({ drive, power, boost, speed: data.speed, chase, link: !!transition })
    }
    return { yaw: bodyYaw, pitch: bodyPitch }
  }

  function camera(cam, aspect) {
    const drive = !!car,
      a = transition
    const fades =
      a?.kind === 'ignition'
        ? smoothstep(a.elapsed, 0.15, 0.63)
        : a?.kind === 'dock'
          ? 1 - smoothstep(a.elapsed, 2.18, 2.8)
          : 1
    const forward = V(0, 0, -1).applyQuaternion(rot(bodyPitch, bodyYaw, 0))
    const center = point.clone()
    center.y += drive ? 1.63 - 0.27 * fades : 1.63
    const offset = (drive ? 8.33 : 4.66) + power * 1.23
    const goal = center.clone().addScaledVector(forward, -offset * follow)
    goal.y += (drive ? 2.27 : 0.95) * follow
    const free = follow > 0.001 ? field.clear(center, goal) : 1
    eye.copy(center).lerp(goal, Math.max(0, free - (free === 1 ? 0 : 0.06)))
    const gap = eye.distanceTo(center)
    const exterior = drive ? gap > 3.35 : gap > 1.11
    document.body.classList.toggle('cockpit', drive && !exterior)
    if (!exterior) eye.copy(center)
    eye.y += 0.018 * Math.sin(time * 2.31) + 0.011 * power * Math.sin(time * 32)
    cam.position.copy(eye).multiplyScalar(unit).add(hub)
    cam.rotation.set(bodyPitch - (exterior ? 0.14 : 0), bodyYaw, bank * (exterior ? 0.27 : 0.67), 'YXZ')
    cam.fov = (drive ? 78 : 73) + zoom + clamp((1.23 - aspect) * 24, 0, 17)
    cam.near = 0.014
    cam.aspect = aspect
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    const enter = a?.kind === 'ignition' && a.elapsed < 0.24
    const exit = a?.kind === 'dock' && a.elapsed > 2.66
    if (car) car.root.visible = exterior || enter || exit
    rig.visible = !car && exterior
    cab.frame.visible = !exterior && !enter && !exit
    cab.frame.position.copy(eye)
    cab.frame.quaternion.copy(cam.quaternion)
    cab.dash.visible = drive
    cab.gloves.visible = !drive
    cab.gloves.position.y = -0.068 + power * 0.046
    cab.dash.position.y = -(1 - fades) * 0.77 + Math.sin(time * 3.3) * 0.003
    cab.frame.scale.set(Math.min(1, aspect / 1.53), 1, 1)
    if (cab.frame.visible && drive) cab.display(time, data)
    const origin = car ? car.root : rig
    vehiclePivot.copy(origin.position)
    plumeRotation.copy(origin.quaternion)
    plume(exterior, drive, vehiclePivot, plumeRotation, eye, power, floorAt(point, 2.91), dtFrame)
    if (!exterior) {
      const lamp = k.airGlow
      lamp.pos.copy(point).addScaledVector(forward, 1.61)
      lamp.pos.y += 0.5
      lamp.power = 1.31 + power * 4.92
    } else k.airGlow.power = 0
    route(cam)
    shown = true
  }
  function render(manualView) {
    if (!manualView || !flight) {
      if (shown) {
        cab.frame.visible = rig.visible = false
        if (car) car.root.visible = true
        plume(false, false)
        k.airGlow.power = 0
        shown = false
      }
      uniforms.pilot.value.w = 0
    }
    for (const c of cars)
      if (c.berth) {
        const b = c.berth
        c.root.rotation.y = b.a + (b.angle || 0)
        c.uniforms.thrust.value = 0.34 * Math.exp(-Math.max(0, k.uniforms.streetTime.value - b.landed) * 0.82)
      }
  }
  function route(cam) {
    const b = ports[target],
      d = b.p.clone().sub(point)
    const bearing = short(Math.atan2(-d.x, -d.z) - bodyYaw)
    const hud = el('guide')
    const text =
      (locate ? tr(b.car.name) + ' / ' : '') +
      tr(b.name) +
      '  ·  ' +
      Math.round(d.length()) +
      ' m  ' +
      (d.y > 0 ? '↑' : '↓') +
      Math.round(Math.abs(d.y))
    if (el('bearing').textContent !== text) el('bearing').textContent = text
    el('needle').style.transform = 'rotate(' + -bearing + 'rad)'
    const marker = b.p.clone()
    marker.y += 2.6
    marker.multiplyScalar(unit).add(hub).project(cam)
    const visible =
      marker.z < 1 && marker.z > 0 && Math.abs(marker.x) < 0.94 && Math.abs(marker.y) < 0.7 && d.length() > 10
    el('port-marker').hidden = !visible
    if (visible)
      el('port-marker').style.transform = 'translate(' + marker.x * 50 + 'vw,' + -marker.y * 50 + 'vh)'
    hud.classList.toggle('hot', heat > 0.76)
    el('reserve').style.transform = 'scaleX(' + (1 - heat) + ')'
    const status =
      (cutout || boost ? tr(cutout ? 'Cooling' : 'Boost') + '  \u00b7  ' : '') +
      Math.round(data.speed * 3.6) +
      ' km/h'
    if (el('velocity').textContent !== status) el('velocity').textContent = status
  }
  k.airGlow = k.lamp(0, -999, 0, [0.096, 1.21, 2.12], 0, 6)
  for (const b of document.querySelectorAll('[data-air]')) {
    const key = b.dataset.air
    if (key === 'Space' || key === 'KeyX' || key === 'ShiftLeft') {
      b.onpointerdown = (e) => {
        e.preventDefault()
        b.setPointerCapture(e.pointerId)
        buttons.add(key)
      }
      b.onlostpointercapture = () => buttons.delete(key)
      b.onpointercancel = () => buttons.delete(key)
    } else
      b.onclick = () => {
        for (const type of ['keydown', 'keyup'])
          window.dispatchEvent(new KeyboardEvent(type, { code: key, key: key.slice(-1) }))
      }
  }
  function compass(cam, p, yaw) {
    if (!locate) return
    point.copy(p)
    bodyYaw = yaw
    route(cam)
  }
  const api = {
    compass,
    find,
    act,
    step,
    key,
    render,
    camera,
    recover,
    hover(p, yaw, pitch, announce, sound, t) {
      begin(p, yaw, pitch, announce, sound, t)
      mode('pack')
      landAt = t
      velocity.set(0, 0, 0)
      choosePack(p)
    },
    save,
    position: point,
    clear: () => buttons.clear(),
    cars,
    velocity,
    field,
    get active() {
      return flight
    },
    get name() {
      return car?.name || 'Rocket pack'
    },
    get car() {
      return car
    },
    get chase() {
      return chase
    },
    get phase() {
      return transition?.kind
    },
    get target() {
      return target
    },
  }
  nav.air = api
  return api
}
