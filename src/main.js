import '@fontsource-variable/space-grotesk/index.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './style.css'
import * as T from 'three'
import { fly, smoothstep } from './flight.js'
import { buildMaps } from './textures.js'
import { material, animateMachines } from './blocks.js'
import { medusae } from './medusae.js'
import { weather } from './weather.js'
import { traffic } from './traffic.js'
import { city } from './city.js'
import { machines } from './machines.js'
import { sky, lens } from './lens.js'
import { District, hub, unit } from './street/kit.js'
import { districts } from './street/districts.js'
import { trams } from './street/tram.js'
import { tides } from './street/tides.js'
import { network } from './street/network.js'
import { Routes, streets, buildLifts } from './street/routes.js'
import { ferry } from './street/ferry.js'
import { life } from './street/life.js'
import { people } from './street/people.js'
import { places } from './street/places.js'
import { walker } from './street/walker.js'
import { arcades } from './street/arcades.js'
import { interiors, shelters } from './street/interiors.js'
import { meridian } from './meridian.js'
import { sunlight } from './sunlight.js'
import { bellwater } from './bellwater.js'
import { strata, caves } from './strata.js'
import { atlas } from './atlas.js'
import { localEye } from './journey.js'
import { controls } from './controls.js'
import { ports, hangars } from './air/ports.js'
import { personalFlight } from './air/pilot.js'

const canvas = document.querySelector('#city')
const context = canvas.getContext('webgl2', { powerPreference: 'high-performance' })
if (!context) {
  document.querySelector('#veil').textContent =
    '垂城需要 WebGL 2，请开启浏览器硬件加速并刷新页面。 / Nadir requires WebGL 2. Enable hardware acceleration and reload.'
  throw new Error('WebGL 2 unavailable')
}
const renderer = new T.WebGLRenderer({ canvas, context })
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(62, 1, 0.13, 1020)
const state = { walk: true, elapsed: 0, t: 0, cycle: 0, playing: true, pan: 0, tilt: 0, dirty: true }
state.direct = import.meta.env.DEV && new URLSearchParams(location.search).has('direct')
state.home = !state.direct && !['#walk', '#meridian', '#bellwater'].includes(location.hash)
state.walk = !state.home
await Promise.all([
  document.fonts.load('800 100px Kana'),
  document.fonts.load('700 32px "Space Grotesk Variable"'),
])
const uniforms = {
  density: { value: 1 / 6 },
  rainfall: { value: 1 },
  glare: { value: 1 },
  time: { value: 0 },
  resolution: { value: 900 },
  under: { value: 0 },
  dawn: { value: 0 },
  shelters: { value: [...shelters, ...hangars, ...caves] },
  pilot: { value: new T.Vector4(0, 0, 0, 0) },
  vector: { value: new T.Vector3() },
  lamps: { value: Array.from({ length: 12 }, () => new T.Vector4()) },
  ...buildMaps(),
}
const mat = material(uniforms)
sky(scene, camera, uniforms)
city(scene, mat)
machines(scene, mat)
const crossings = traffic(scene, uniforms)
medusae(scene, uniforms)
const district = new District(scene, uniforms)
const nav = new Routes()
network(district, nav, streets(district, nav))
buildLifts(district, nav)
places(district, nav)
people(district, nav)
trams(district, nav)
tides(district, nav)
districts(district, nav)
interiors(district, nav)
ports(district, nav)
strata(district, nav)
bellwater(district, nav)
meridian(district, nav)
life(district, nav)
ferry(district, nav)
arcades(district, nav)
weather(scene, uniforms)
nav.index()
district.build()
sunlight(renderer, district)
const air = personalFlight(scene, district, nav, uniforms, crossings)
state.player = walker(nav, district, state, canvas)
if (location.hash === '#bellwater') state.player.pose(-1.38, -3200, 3.42, -0.043, 0.145)
if (location.hash === '#meridian') state.player.pose(8, 888, 6, 0, 0.119)
nav.mapMeshes = district.shells
const map = atlas(scene, state, nav)
const screen = lens(renderer, scene, camera, uniforms)

let quality = 1,
  frames = 0,
  interval = 0
function resize() {
  const ratio = Math.min(1.7, devicePixelRatio, Math.sqrt(3300000 / (innerWidth * innerHeight))) * quality
  uniforms.resolution.value = innerHeight * ratio
  screen.resize(Math.round(innerWidth * ratio), Math.round(innerHeight * ratio), quality > 0.8)
  state.dirty = true
}
window.addEventListener('resize', resize)
canvas.addEventListener('webglcontextrestored', resize)
const tick = controls(state, canvas, {
  camera,
  district,
  nav,
  map,
  screen,
  uniforms,
  renderQuality(value) {
    quality = value === 'eco' ? 0.66 : 1
    frames = interval = 0
    resize()
  },
})
resize()

function draw(target = null) {
  if (target) {
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  } else if (!state.direct && (state.home || !state.walk || state.entry))
    state.director(camera, innerWidth / innerHeight)
  else if (state.walk) state.player.eye(camera, innerWidth / innerHeight)
  else {
    camera.near = 0.13
    fly(camera, state.t, innerWidth / innerHeight, state.pan, state.tilt)
  }
  const age = state.elapsed
  air.render(state.walk && !state.entry && !target)
  uniforms.time.value = age
  uniforms.under.value = smoothstep(-camera.position.y, 100, 252)
  uniforms.dawn.value = smoothstep(camera.position.y, 35, 136) * smoothstep(camera.position.z, 30, 151)
  const memory = district.memory
  if (memory.sun && age - memory.switchAt > 420) {
    memory.sun = false
    memory.switchAt = age
    memory.firstLight = 1
  }
  if (memory.switchAt !== undefined) {
    const p = smoothstep(age - memory.switchAt, 0, 5)
    memory.glow = (1 - p) * memory.firstLight + (memory.sun ? p : 0)
    uniforms.dawn.value = Math.max(uniforms.dawn.value, memory.glow)
  }
  if (state.walk || (!state.direct && !target))
    uniforms.dawn.value = Math.max(uniforms.dawn.value, 0.28 * smoothstep(camera.position.y, 21, 43))
  animateMachines(age, camera, uniforms)
  const point = localEye(camera)
  district.root.visible = !state.direct || state.walk || point.length() < 940
  if (district.root.visible) district.update(age, point)
  if (!target && !state.direct) state.ambience(point)
  const cinemaFloor =
    point.y > 888 && point.y < 896
      ? 888
      : point.y > 0 && point.y < 6
        ? 0
        : point.y < -3192 && point.y > -3200
          ? -3200
          : point.y < -3181 && point.y > -3188
            ? -3188
            : null
  const y = state.walk ? state.player.pos.y : cinemaFloor
  district.uniforms.reflection.value = 0
  district.reflectCanal(
    renderer,
    scene,
    camera,
    -3204.04,
    (state.walk || !state.direct) &&
      point.y < -3146 &&
      point.z < 27 &&
      point.z > -280 &&
      Math.abs(point.x) < 39 &&
      quality > 0.75,
    district.details,
  )
  district.reflect(
    renderer,
    scene,
    camera,
    y,
    (state.walk ? !air.active && !state.player.sailing : !state.home && !state.direct && quality > 0.75) &&
      y != null &&
      nav.elevations.has(y) &&
      !nav.dryDeck(point),
    district.floors,
  )
  if (!target) map.guide(camera, age)
  screen.render(target)
  if (!target) map.render(camera, performance.now())
  state.dirty = false
}

let last
function frame(now) {
  const dt = last === undefined ? 0 : Math.min(0.12, (now - last) / 1000)
  last = now
  if (!state.mapping) tick(dt)
  else map.render(camera, now)
  if (state.dirty) {
    draw()
    if (state.prefs.quality === 'auto' && (state.walk || state.playing) && quality > 0.63) {
      interval += dt
      if (++frames === 90) {
        if (interval > 3.2) {
          quality *= 0.79
          resize()
        }
        frames = interval = 0
      }
    }
  }
  requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange', () => {
  last = undefined
})
if (import.meta.env.DEV)
  window.street = { map, state, nav, district, camera, renderer, draw, screen, uniforms }
if (import.meta.env.DEV)
  window.shot = (t) => {
    document.getElementById('film').click()
    state.elapsed = t
    state.direct = true
    state.t = t
    state.playing = true
    tick(0)
    state.playing = false
    state.dirty = true
    draw()
  }
draw()
document.body.classList.add('ready')
if (!import.meta.env.DEV || !new URLSearchParams(location.search).has('direct')) requestAnimationFrame(frame)
