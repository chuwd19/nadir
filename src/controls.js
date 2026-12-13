import { clamp, smoothstep, V } from './flight.js'
import { createSound } from './sound.js'
import { mount, preferences } from './prelude.js'
import { tr, L } from './locale.js'
import {
  vistas,
  vista,
  viewAt,
  landing,
  cameraPose,
  safeHover,
  tour,
  segment,
  chapters,
  duration,
  rail,
  lensAt,
} from './journey.js'

const el = (id) => document.getElementById(id),
  root = document.body
const pad = (n) => String(n).padStart(2, '0')
const stamp = (t) => pad(Math.floor(t / 60)) + ':' + pad(Math.floor(t % 60))
export function controls(s, canvas, { camera, district, nav, map, screen, uniforms, renderQuality }) {
  const player = s.player,
    seek = el('seek'),
    prefs = (s.prefs = preferences())
  Object.assign(s, { vista: 0, drift: 0, chapter: 0, visited: s.walk, panel: false, zoom: 1, blocked: false })
  const update = mount(s)
  let sound,
    soundOn = false,
    last = -1,
    idle,
    drag,
    rate = 1,
    captionUntil = 0,
    priorLock = false,
    scrubbing = false,
    orbit = 0,
    restoreMouse = false
  const echo = el('afterimage')
  function dissolve(ms = 850, zoom = 1.045) {
    if (s.direct) return
    screen.hold(echo)
    for (const a of echo.getAnimations()) a.cancel()
    echo.animate(
      [
        { opacity: 1, filter: 'blur(0px)', transform: 'scale(1)' },
        { opacity: 0, filter: 'blur(5px)', transform: 'scale(' + zoom + ')' },
      ],
      { duration: ms, easing: 'ease-in-out' },
    )
  }
  function wake() {
    root.classList.remove('idle')
    clearTimeout(idle)
    if (!s.home && !s.panel)
      idle = setTimeout(
        () => {
          if (el('flights').hidden && !scrubbing) root.classList.add('idle')
        },
        s.walk ? 4200 : 2750,
      )
  }
  function listen() {
    sound?.set(soundOn && !document.hidden)
    sound?.mix(prefs)
    el('audio').setAttribute('aria-pressed', soundOn)
    el('audio-label').textContent = tr(soundOn ? 'Sound on' : 'Sound off')
  }
  function unlock() {
    if (!sound && window.AudioContext) {
      sound = createSound()
      soundOn = true
      listen()
    }
  }
  let lastSound = 0
  document.addEventListener('pointerover', (e) => {
    const b = e.target.closest?.('button')
    if (!b || b.contains(e.relatedTarget) || performance.now() - lastSound < 55) return
    lastSound = performance.now()
    sound?.touch()
  })
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target.closest?.('#audio')) return
      if (s.home || s.panel || !s.walk) unlock()
      if (e.target.closest?.('button')) sound?.touch(true)
    },
    true,
  )
  el('audio').onclick = () => {
    if (!sound) unlock()
    else {
      soundOn = !soundOn
      listen()
    }
  }
  el('screen').onclick = el('full').onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen().catch(() => {})
  }
  if (!document.fullscreenEnabled) el('screen').hidden = el('full').hidden = true
  document.addEventListener('visibilitychange', listen)
  const strips = tour.map(({ start, time }) => {
    const lane = document.createElement('div'),
      fill = document.createElement('span')
    lane.style.flex = time
    lane.append(fill)
    el('timeline').append(lane)
    return { fill, start, time }
  })
  function limits() {
    return [
      chapters[s.chapter - 1]?.start || 0,
      s.chapter ? (chapters[s.chapter]?.start ?? duration) : duration,
    ]
  }
  let presentationKey, previousSecond
  function refresh() {
    const i = segment(s.t),
      shot = tour[i]
    const [a, b] = limits()
    if (i !== last) {
      captionUntil = s.elapsed + 4.55
      last = i
    }
    const bar = el('caption')
    bar.classList.toggle(
      'reveal',
      prefs.cards && !s.home && !s.walk && !s.panel && s.elapsed < captionUntil && s.playing,
    )
    const key = [i, s.chapter, s.playing, rate, prefs.lang].join('/')
    if (key !== presentationKey) {
      presentationKey = key
      previousSecond = null
      const districtName = tr(shot.name)
      el('title').textContent = districtName
      el('sector').textContent = pad(i + 1)
      bar.firstChild.textContent = pad(i + 1) + '   /   ' + tr(chapters.findLast((k) => k.start <= s.t).name)
      bar.lastChild.textContent = districtName
      root.classList.toggle('paused', !s.playing)
      el('play').title = (s.playing ? L('Pause', '暂停') : L('Play', '播放')) + ' (Space)'
      el('play').setAttribute('aria-label', el('play').title)
      seek.min = a
      seek.max = b - 0.01
      el('rate').textContent = rate + '\u00d7'
      for (const { fill, start } of strips) fill.parentNode.hidden = start < a || start >= b
    }
    if (!scrubbing) seek.value = s.t
    if (previousSecond !== Math.floor(s.t - a)) {
      previousSecond = Math.floor(s.t - a)
      seek.setAttribute('aria-valuetext', tr(shot.name) + ' ' + stamp(s.t - a))
    }
    for (const { fill, start, time } of strips) {
      fill.style.transform = 'scaleX(' + clamp((s.t - start) / time, 0, 1) + ')'
    }
  }
  function sync() {
    root.classList.toggle('walking', s.walk)
    root.classList.toggle('cinema', !s.walk && !s.home)
    root.classList.toggle('at-home', s.home)
    root.classList.toggle('entering', !!s.entry)
    root.classList.toggle('settings', s.panel)
    el('overlay').hidden = !s.panel
    el('prelude').inert = !s.home || s.panel || s.mapping
    el('interface').inert = s.home || s.panel || !!s.entry || s.mapping
    s.blocked = s.panel || !!s.entry
    el('foot').setAttribute('aria-pressed', s.walk)
    el('film').setAttribute('aria-pressed', !s.walk)
    el('flights').hidden = true
    root.classList.remove('hidden-ui')
    update()
    refresh()
    wake()
    s.dirty = true
  }
  s.apply = (k) => {
    uniforms.density.value = prefs.traffic / 100
    uniforms.rainfall.value = prefs.rain / 100
    uniforms.glare.value = prefs.bloom / 100
    s.sensitivity = prefs.look / 100
    if (k === 'quality') renderQuality(prefs.quality)
    if (k === 'lang' || k === 'quality') {
      map.translate()
      player.translate?.()
      localize()
    }
    if (k === 'cards') captionUntil = s.elapsed + 4.55
    if (!soundOn && ['effects', 'bgm', 'music'].includes(k)) soundOn = true
    listen()
    refresh()
    s.dirty = true
  }
  function panel(open) {
    if (s.mapping) return
    s.panel = open
    if (open) {
      restoreMouse = !!document.pointerLockElement
      player.clear()
      el('panel').scrollTop = 0
    }
    drag = null
    sync()
    if (open) el('return').focus({ preventScroll: true })
    else if (restoreMouse && s.walk && !s.entry) player.capture()
  }
  function showView(dir) {
    dissolve(1400)
    s.vista = (s.vista + dir + vistas.length) % vistas.length
    s.drift = 0
    update()
  }
  el('prevView').onclick = () => showView(-1)
  el('nextView').onclick = () => showView(1)
  el('return').onclick = el('continue').onclick = () => panel(false)
  el('overlay').onclick = (e) => {
    if (e.target === el('overlay')) panel(false)
  }
  el('touchMenu').onclick = el('pauseMenu').onclick = el('options').onclick = () => panel(true)
  el('choose').onclick = el('starting').onclick = () => map.toggle(true)
  s.startAt = (place) => {
    s.start = place
    sync()
  }
  el('exitCinema').onclick = el('toTitle').onclick = () => {
    dissolve()
    s.panel = s.walk = false
    s.home = true
    s.entry = null
    s.drift = 0
    player.clear()
    sync()
  }
  function auto() {
    if (!s.home && !s.walk) return
    if (s.walk) priorLock = !!document.pointerLockElement || (s.panel && restoreMouse)
    dissolve(980)
    s.entry = null
    s.panel = s.home = s.walk = false
    player.clear()
    drag = null
    last = -1
    sync()
  }
  function explore(drop = false) {
    if (s.walk && !s.home) return
    const here = drop ? safeHover(nav, cameraPose(camera)) : null
    const start = s.start
    const fresh = !s.visited || start
    const initial = s.home
    if (here || fresh) {
      const pose = here || (start ? landing(nav, start) : [0.31, 0, 0.48, 0, 0.035])
      player.relocate(pose)
      map.clear()
      s.start = null
    }
    s.walk = s.visited = true
    s.panel = s.home = false
    drag = null
    if (initial && fresh && !drop) {
      const to = new camera.constructor()
      player.eye(to, innerWidth / innerHeight)
      const end = cameraPose(to)
      const long = !s.vista && (!start || start.name === 'Lantern Walk')
      const from = cameraPose(camera)
      // The rail adds portrait lens compensation once, across the whole dive.
      const adjust = clamp((1.35 - innerWidth / innerHeight) * 27, 0, 23)
      from[6] -= adjust
      end[6] -= adjust
      const points = long
        ? [
            from,
            [58, 69, 68, 0.667, -0.374, 0.04, 72],
            [38, 55, 47, 0.774, -0.72, 0.146, 82],
            [12, 23, 21, 0.53, -0.94, -0.126, 88],
            [0.5, 6, 10, 0.056, -0.57, -0.083, 79],
            [0.31, 2.23, 3, 0, -0.035, 0, 69],
            end,
          ]
        : null
      s.entry = { from, end, points, length: long ? 3.85 : 2.65, age: 0 }
    } else dissolve(drop ? 500 : 810)
    sync()
    if (!initial && priorLock && !drop) player.capture()
  }
  el('enter').onclick = () => explore()
  el('film').onclick = auto
  el('tour').onclick = () => {
    s.playing = true
    auto()
  }
  el('takeover').onclick = () => explore(true)
  el('backWalk').onclick = el('foot').onclick = () => explore()
  el('swap').onclick = () => (s.walk ? auto() : explore())
  s.director = (cam, aspect) => {
    if (s.entry) {
      const { age, length, points, end, from } = s.entry
      const t = smoothstep(age / length, 0, 1)
      if (points) lensAt(cam, aspect, rail(points, t))
      else if (t < 0.5) {
        const k = t * 2
        lensAt(cam, aspect, [
          from[0] - Math.sin(from[3]) * k * k * 4,
          from[1] - 2 * k * k,
          from[2] - Math.cos(from[3]) * k * k * 4,
          from[3],
          from[4] - 0.74 * k * k,
          0.123 * k,
          from[6] + 19 * k,
        ])
      } else {
        const k = (1 - t) * 2
        lensAt(cam, aspect, [
          end[0],
          end[1] + 0.69 * k * k,
          end[2],
          end[3],
          end[4] - 0.58 * k * k,
          -0.086 * k,
          end[6] + 21 * k * k,
        ])
      }
    } else if (s.home) {
      const pose = vista(s.vista, s.drift)
      pose[3] -= Math.max(0, 1.54 - aspect) * 0.275
      lensAt(cam, aspect, pose)
    } else viewAt(cam, aspect, s.t, s.pan, s.tilt, orbit, s.zoom, nav.air.field)
  }
  s.ambience = (pos) => {
    if (!soundOn || !sound || (s.walk && !s.entry)) return
    sound.air(null)
    sound.street(
      pos,
      camera.rotation.y,
      district.sounds,
      false,
      0,
      nav.acoustics(pos),
      district.depth,
      s.elapsed,
    )
    sound.update(s.home ? 2 : s.entry ? 20 : s.t % 130, true)
  }
  function seekTo(t, blend = false) {
    if (blend) dissolve(780)
    s.t = t
    s.tilt = s.pan = orbit = 0
    s.zoom = 1
    refresh()
    wake()
    s.dirty = true
  }
  function advance(dir) {
    const i = segment(s.t) + dir
    const [a, b] = limits()
    const next = tour[i]?.start
    seekTo(
      next === undefined || next < a || next >= b
        ? dir > 0
          ? a
          : tour.findLast((k) => k.start < b).start
        : next,
      true,
    )
  }
  el('chapters').onclick = () => {
    el('flights').hidden = !el('flights').hidden
    wake()
  }
  for (const b of el('flights').children)
    b.onclick = () => {
      s.chapter = Number(b.dataset.chapter)
      s.playing = true
      el('flights').hidden = true
      last = -1
      seekTo(limits()[0], true)
      update()
    }
  el('rate').onclick = () => {
    const rates = [0.5, 0.75, 1, 1.5, 2]
    rate = rates[(rates.indexOf(rate) + 1) % rates.length]
    refresh()
  }
  el('next').onclick = () => advance(1)
  el('previous').onclick = () => advance(-1)
  function pause() {
    s.playing = !s.playing
    if (s.playing && orbit) dissolve(520)
    orbit = 0
    s.pan = s.tilt = 0
    s.zoom = 1
    refresh()
    wake()
    s.dirty = true
  }
  el('play').onclick = pause
  const tip = el('preview')
  seek.oninput = () => seekTo(+seek.value)
  seek.onpointerdown = () => (scrubbing = true)
  seek.onpointermove = (e) => {
    const rect = seek.getBoundingClientRect(),
      x = clamp(e.clientX - rect.left, 0, rect.width)
    const [a, b] = limits(),
      t = a + ((b - a) * x) / rect.width
    tip.textContent = tr(tour[segment(t)].name) + '  /  ' + stamp(t - a)
    tip.style.left = clamp(x, 69, rect.width - 69) + 'px'
    tip.style.display = 'block'
  }
  seek.onpointerleave = () => (tip.style.display = 'none')
  function release() {
    scrubbing = false
    tip.style.display = 'none'
    wake()
  }
  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', release)
  window.addEventListener('pointermove', wake)
  window.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#chapterList')) el('flights').hidden = true
    wake()
  })
  canvas.onpointerdown = (e) => {
    if (s.walk || s.home || s.panel || !e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    if (!s.playing && !orbit) orbit = 4
    drag = [e.clientX, e.clientY, s.pan, s.tilt]
  }
  canvas.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return
    const unit = (3.4 * s.sensitivity) / Math.min(innerWidth, innerHeight)
    s.pan = drag[2] + (e.clientX - drag[0]) * unit
    s.tilt = clamp(drag[3] + (e.clientY - drag[1]) * unit, -1.5, 1.5)
    s.dirty = true
  }
  canvas.onlostpointercapture = () => {
    drag = null
    s.pan = Math.atan2(Math.sin(s.pan), Math.cos(s.pan))
  }
  canvas.onwheel = (e) => {
    if (s.walk || s.home || s.playing || s.panel) return
    orbit = 4
    s.zoom = clamp(s.zoom * Math.exp(e.deltaY * 0.0016), 0.12, 8)
    wake()
    s.dirty = true
  }
  s.onRelease = () => {
    // Browsers can consume Escape themselves while the pointer is locked.
    if (s.walk && !s.mapping && !s.panel && !s.entry && !document.hidden) panel(true)
  }
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || s.mapping) return
    if (s.home && e.key !== 'Escape') unlock()
    wake()
    if (s.entry) {
      if (e.code === 'Escape' || e.code === 'Space') {
        s.entry = null
        sync()
      }
      return
    }
    if (e.code === 'Escape' && !e.repeat) {
      if (!el('flights').hidden) {
        el('flights').hidden = true
        return
      }
      if (root.classList.contains('hidden-ui')) root.classList.remove('hidden-ui')
      else if (s.panel || !s.home) panel(!s.panel)
      return
    }
    if (s.panel || e.repeat) return
    if (s.home) {
      if (e.key === 'Enter' && !e.target.closest('button')) {
        unlock()
        explore()
      }
      if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') showView(e.code === 'ArrowRight' ? 1 : -1)
      return
    }
    if (e.code === 'KeyC') {
      s.walk ? auto() : explore()
      return
    }
    if (e.code === 'KeyM') el('audio').click()
    if (e.code === 'KeyH') root.classList.toggle('hidden-ui')
    if (e.code === 'KeyF') el('screen').click()
    if (s.walk) return
    if (e.code === 'Space') {
      e.preventDefault()
      pause()
    }
    if (e.code === 'KeyE') explore(true)
    if (e.code === 'KeyR') seekTo(s.t)
    if (e.code === 'Home') seekTo(limits()[0], true)
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      const d = ['ArrowLeft', 'ArrowDown'].includes(e.code) ? -1 : 1
      if (e.target === seek) seekTo(clamp(s.t + d * 5, +seek.min, +seek.max))
      else advance(d)
    }
  })
  s.apply('quality')
  sync()
  return (dt) => {
    if (s.home || s.panel || s.walk || s.playing) {
      district.peopleTime = (district.peopleTime ?? 0) + (dt * prefs.people) / 100
      s.elapsed += dt
      s.dirty = true
    }
    if (s.home) {
      if ((s.drift += dt) > 24) showView(1)
    } else if (s.entry) {
      const k = s.entry
      k.age += dt
      if (!k.points && !k.blended && k.age >= k.length * 0.5) {
        dissolve(750, 1.48)
        k.blended = true
      }
      if (k.age >= k.length) {
        s.entry = null
        sync()
      }
    } else if (s.walk) {
      if (!s.panel) player.update(dt, soundOn ? sound : null, s.elapsed)
      sound?.update(2, true)
    } else if (!s.panel && s.playing && !scrubbing) {
      const [a, b] = limits()
      const next = s.t + dt * rate
      if (next >= b) {
        s.cycle++
        seekTo(a, true)
      } else {
        if (segment(next) !== segment(s.t) && tour[segment(next)].name !== 'Coil Stair') dissolve(860, 1.02)
        s.t = next
      }
      if (!drag) {
        s.pan *= Math.exp(-dt * 2.6)
        s.tilt *= Math.exp(-dt * 2.6)
      }
      refresh()
    }
  }
}
function localize() {
  document.querySelector('.chapter .index').childNodes[1].textContent = L('Sector ', '\u8857\u533a ')
  for (const [selector, en, zh] of [
    ['#guide button', 'Cycle destination (G)', '\u5207\u6362\u76ee\u7684\u5730 (G)'],
    ['#flypad [data-air=KeyG]', 'Find nearest car', '\u5bfb\u627e\u98de\u8f66'],
    ['#flypad [data-air=KeyJ]', 'Launch or land rocket pack', '\u706b\u7bad\u80cc\u5305\u8d77\u964d'],
  ])
    document.querySelector(selector).title = L(en, zh)
  document.querySelector('.modes').setAttribute('aria-label', L('Camera mode', '\u955c\u5934\u6a21\u5f0f'))
  const world = el('city')
  world.dataset.original ??= world.getAttribute('aria-label')
  world.setAttribute(
    'aria-label',
    L(
      world.dataset.original,
      '\u7528 WASD \u79fb\u52a8\uff0c\u70b9\u51fb\u9501\u5b9a\u89c6\u89d2\u3002Esc \u6682\u505c\uff0cG \u627e\u8f66\uff0cJ \u98de\u884c\uff0cC \u5de1\u6e38\uff0cH \u9690\u85cf\u754c\u9762\u3002',
    ),
  )
  for (const x of document.querySelectorAll('#hints span,#pilot-hints span,#flypad button')) {
    if (x.lastChild?.nodeType !== 3) continue
    x.dataset.base ??= x.lastChild.textContent.trim()
    x.lastChild.textContent = ' ' + tr(x.dataset.base)
  }
  el('film').lastChild.textContent = tr('Flight')
  el('foot').lastChild.textContent = tr(
    root.classList.contains('in-pack') ? 'Pack' : root.classList.contains('in-car') ? 'Pilot' : 'Walk',
  )
  el('foot').title = L('Explore (C)', '探索 (C)')
  el('film').title = L('Auto City View (C)', '自动巡游 (C)')
  for (const [id, en, cn] of [
    ['next', 'Next district', '下一街区'],
    ['previous', 'Previous district', '上一街区'],
    ['screen', 'Fullscreen (F)', '全屏 (F)'],
    ['audio', 'Toggle sound (M)', '声音 (M)'],
    ['seek', 'Flight time', '巡游进度'],
  ]) {
    el(id).title = L(en, cn)
    el(id).setAttribute('aria-label', el(id).title)
  }
}
