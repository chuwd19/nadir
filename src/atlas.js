import { tr, L } from './locale.js'
import * as T from 'three'
import { V, clamp, TAU } from './flight.js'
import { hub, unit } from './street/kit.js'
import './atlas.css'
import { walkingTrail, liftRoute } from './breadcrumbs.js'

// Heights remain in street metres. The atlas compresses only the long
// stretches of uninhabited shaft between the two clusters of decks.
const datum = [
  [-3200, -361],
  [-3096, -258],
  [-1480, -182],
  [-284, -111],
  [-32, -42],
  [40, 30],
  [258, 131],
  [888, 235],
  [900, 247],
]
function elevation(h) {
  for (let i = 1; i < datum.length; i++) {
    const [a, b] = datum[i - 1],
      [u, v] = datum[i]
    if (h <= u || i === datum.length - 1) return b + ((h - a) * (v - b)) / (u - a)
  }
}
const color = (h) =>
  h > 735
    ? '#fff8ba'
    : h >= 90
      ? '#ffcf85'
      : h >= 0
        ? '#70e8ff'
        : h > -230
          ? '#71aaff'
          : h > -2500
            ? '#c09aff'
            : h > -3120
              ? '#ff9453'
              : h > -3170
                ? '#adf781'
                : '#39ffbf'
const tier = (h) =>
  h > 735
    ? 'Meridian'
    : h >= 90
      ? 'Aureole'
      : h >= -6
        ? 'Lantern'
        : h > -225
          ? 'Undercroft'
          : h > -2400
            ? 'The Seam'
            : h > -3120
              ? 'Graft'
              : h > -3175
                ? 'Spore'
                : 'The Roots'
const metre = (h) => (h > 0 ? '+' : '') + Math.round(h).toLocaleString('en-US') + ' m'
const stations = [
  [
    'Sun Orchard',
    258,
    -7,
    -39,
    'A glasshouse hanging above Solstice. The morning dial changes the light throughout the city.',
  ],
  [
    'Meridian',
    888,
    8,
    4,
    'Daylight Exchange. Ride the Deep Express up twice from Lantern Walk with Q. The flower is across the twin bridges.',
  ],
  [
    'Heliograph',
    888,
    8,
    -94,
    'Open the thirty sun mirrors. Look for the reply from the canal at the bottom of the city.',
  ],
  [
    'Saffron Arcade',
    888,
    -64,
    -58.75,
    'The early market. Look for the little orange press under the awning.',
  ],
  [
    'The Reed',
    888,
    -32,
    -52.72,
    'Turn west halfway along the bridge. Play the brass console beside the organ, then cut through to Saffron Arcade.',
  ],
  [
    'Salt Baths',
    888,
    48,
    -52,
    'The mirrored tower above the baths opens onto the east bridge and the Rookery.',
  ],
  ['The Rookery', 888, 82, -48, 'A nesting ground for porcelain sunbirds. Whistle from the rail.'],
  [
    'High Table',
    900,
    8,
    -122,
    'A belvedere above the solar court. Climb either ramp to watch the mirrors unfold.',
  ],
  ['Zenith', 144, -81, -192, 'The highest stop of the night tram.'],
  ['Cloud Garden', 116, -27, -26, 'Above Vesper House. Cross the glass keys to reach the garden.'],
  ['Wind Organ', 40, -27, -38, 'A resonant chamber in the ribs of Vesper House.'],
  [
    'Deep Express',
    0,
    8,
    14.7,
    'From Lantern Walk turn toward Rain Court and follow the mint lights left. Take E to the Roots or Q to Sun Orchard.',
  ],
  ['Lantern Walk', 0, 0.31, 0.48, 'The market at the city datum. Gold lights lead to the flight deck.'],
  ['Monsoon', 0, 52, 104, 'A covered night market on the long road east out of Rain Court.'],
  ['Pearl Road', 0, -87, -13, 'Follow the blue shop lights to Bird Market. The Night Line passes above.'],
  ['Night Kitchen', 0, 8, -7, 'A late counter. Listen for the supper bell.'],
  ['Vesper House', 0, -27, -36, 'Atrium, Wind Organ and Cloud Garden. Enter from Tide Exchange.'],
  ['Eclipse Archive', 0, 130, -80, 'A hidden gallery projecting a migration through the tower.'],
  ['Tide Exchange', 0, 0, -74, 'West for Copper Crossing, east for the archive.'],
  ['Rain Court', 0, 0, 86, 'Follow the centre walkway to the freight lift.'],
  [
    'Freight Line',
    0,
    0,
    110.7,
    'All stops down to bedrock. Use Q at intermediate platforms to keep descending.',
  ],
  ['Moon Pool', -32, -73, -159, 'A quiet pool on the lower tram line.'],
  ['The Weir', -284, 13, 70, 'The glass border gives way to a rusted suspension bridge.'],
  ['Drift crossing', -1480, 0, 108, 'The long stop halfway down. Charging berths are west of the lift.'],
  [
    'Graft Market',
    -3096,
    2,
    76,
    'Strike the brass dial beneath the turbines to hear the salvagers tune their engines.',
  ],
  ['Spore Garden', -3148, 0, 65, 'Touch the resonator to wake the colony.'],
  ['Coil Stair', -3148, 30, 145, 'Six turns around the flight shaft connect three inhabited decks.'],
  [
    'Root Station',
    -3200,
    8,
    13.5,
    'Walk out of the lift toward the Bellwater canal. The green bridge behind you leads to Rust Arcade.',
  ],
  [
    'Bellwater',
    -3200,
    -3.2,
    3.1,
    'Face the canal at Root Station. Ring the tide bell to call the lanterns home. The west ramp leads to Nine Bells.',
  ],
  [
    'Indigo',
    -3200,
    19.46,
    -26.5,
    'Dyers on the east quay. The back aisle runs through the pier into Slow Boil.',
  ],
  [
    'Night Shift',
    -3200,
    -19.42,
    -59.5,
    'Wake the dynamo. Take the stairs at the south end of the shop to Paper Moon and Nine Bells.',
  ],
  [
    'Quay Stairs',
    -3194,
    -21.4,
    -59.5,
    'The half landing inside Night Shift. Up to Paper Moon or down to the ferry works.',
  ],
  ['Moth Hall', -3188, 0, -76, 'The greenhouse bridge joins the upper galleries above both banks.'],
  [
    'Fern Glass',
    -3200,
    -19.64,
    -92.5,
    'Pollinate the beds under the glass roofs. The pier passage leads to the pump house.',
  ],
  ['Air & Oil', -3200, -19.55, -125.5, 'Bleed the boilers in the red hall below the stacks.'],
  ['Radio Reef', -3200, -19.53, -158.5, 'Listen to a recording recovered from the last flood.'],
  ['Tin Kettle', -3200, 15, -53, 'Workers keep the broth warm with heat from the return pipes.'],
  ['Flood Mark', -3200, 0, -166, 'The last crossing before the water disappears under the city.'],
  ['Rust Arcade', -3200, 0, 72, 'A canopy of cables, ceramic masks and neon broth.'],
  ['Silt Radio', -3200, 17, 65, 'A transmitter hidden through the east doors of Rust Arcade.'],
  ['The Cistern', -3200, -60, 136, 'Reverse the fans to send a pulse through the canal.'],
  [
    'Draft Tube',
    -3200,
    -12,
    142,
    'Launch the pack from the grate to ride the return current. Steer out to leave it.',
  ],
  [
    'Vapour Club',
    -3200,
    0,
    191,
    'The last dance floor in the city. Its speakers share a signal with Silt Radio.',
  ],
  [
    'Flight shaft',
    0,
    0,
    145,
    'Descend vertically here by car. Stay inside the spiral all the way to the canal.',
  ],
]
const layers = [
  ['Meridian', 900],
  ['Aureole', 258],
  ['High bridges', 144],
  ['Lantern', 0],
  ['Moon Pool', -32],
  ['The Weir', -284],
  ['Drift', -1480],
  ['Graft', -3096],
  ['Spore', -3148],
  ['Bellwater', -3188],
  ['Bedrock', -3200],
]
const id = (s) => document.getElementById(s)
const ink = '#a5fff1',
  pin = '#ff745e'
export function atlas(scene, state, n) {
  const trail = walkingTrail(scene, n)
  let route = [],
    rides = [],
    origin
  const a = document.createElement('section')
  a.id = 'atlas'
  a.innerHTML = `
  <canvas id="projection" aria-label="Three-dimensional elevation map"></canvas>
  <button id="openMap" title="Open vertical atlas (Tab)" aria-label="Open 3D map"><span id="stratum"></span><kbd>Tab</kbd></button>
  <div id="table">
   <div id="mapTitle"><small>N A D I R  &nbsp; / &nbsp;  01—02</small><strong>Vertical atlas</strong></div>
   <button id="closeMap">Return <kbd>Esc</kbd></button>
   <div id="slices"><small>Altitude cut</small><div id="cuts"></div><input id="cutHeight" type="range" min="-3200" max="900" value="900" aria-label="Upper cut height"><output id="ceiling"></output></div>
   <div id="scope"><button id="allLevels">All tiers</button><button id="myDeck">Locate me</button><button id="plus" aria-label="Zoom in">+</button><button id="minus" aria-label="Zoom out">−</button></div>
   <div id="mapRead"><small id="tag"></small><h2 id="site"></h2><p id="annotation"></p><button id="setPin"></button><button id="dropPin">Clear beacon</button></div>
   <div id="mapHelp">Drag to orbit &nbsp; / &nbsp; Scroll to zoom &nbsp; / &nbsp; Right drag to pan &nbsp; / &nbsp; Click a deck to mark it</div>
   <div id="legend"><span>▲ You</span><span>▱ Parked</span><span>◇ Place</span><span>║ Lift</span></div>
   <div id="tip"></div>
  </div>`
  document.body.insertBefore(a, id('cut'))
  const beacon = document.createElement('div')
  beacon.id = 'waypoint'
  beacon.hidden = true
  document.body.appendChild(beacon)
  const c = id('projection'),
    g = c.getContext('2d'),
    player = state.player
  const places = stations.map(([name, y, x, z, info]) => ({ name, p: V(x, y, z), info }))
  for (const port of n.ports) places.push({ name: port.name, p: port.p.clone(), port })
  const buildings = [
    [-72, -60, 888, 907, 13, 49],
    [-32, -52, 888, 929, 16, 13],
    [48, -52, 888, 923, 14, 17],
    [97, -43, 888, 903, 12, 38],
    [8, -99, 888, 922, 4, 4],
    [-10, -11, 888, 902, 6, 24],
    [26, -11, 888, 902, 6, 24],
    [-27, -45, -9, 131, 33, 32],
    [11, -8.5, 0, 5, 14, 15],
    [131, -75, 0, 22, 25, 28],
    [-4, -43, 258, 277, 30, 36],
    [18, 65, -3200, -3194, 15, 22],
    [-62, 134, -3200, -3189, 21, 39],
    [-7, 70, -3200, -3179, 4, 40],
    [7, 70, -3200, -3179, 4, 40],
    ...[-1, 1].flatMap((s) =>
      [-21, -53, -84, -122, -152].map((z, i) => [s * 23, z, -3200, -3185 + (i % 3) * 4, 8, 18]),
    ),
    [56, 64, 0, 42, 20, 16],
    [-9, 70, -3096, -3075, 5, 37],
    [9, 70, -3096, -3075, 5, 37],
  ]
  // Retain substantial masses of the actual city, omitting trim, lights
  // and interiors. The small projection can then show the local streets.
  const bodies = []
  // Architectural shells from the instanced skyline give flight mode context
  // outside the pedestrian network. Keep the local outlines in horizontal cells.
  const blocks = new Map()
  scene.traverse((m) => {
    if (
      !m.geometry?.attributes.origin ||
      m.geometry.attributes.origin.data?.stride !== 18 ||
      m.parent !== scene
    )
      return
    const a = m.geometry.attributes.origin.data.array
    for (let i = 0; i < a.length; i += 18) {
      if (a[i + 15] >= 6) continue
      const X = (a[i] - hub.x) / unit,
        Y = (a[i + 1] - hub.y) / unit,
        Z = (a[i + 2] - hub.z) / unit
      const pad = (j) => (Math.abs(a[i + j]) + Math.abs(a[i + j + 3]) + Math.abs(a[i + j + 6])) / unit
      const w = pad(3),
        h = pad(4),
        d = pad(5)
      if (w < 4 || d < 4 || h < 14 || w + d > 198) continue
      const key = Math.floor(X / 128) + 1024 * Math.floor(Z / 128)
      if (!blocks.has(key)) blocks.set(key, [])
      blocks.get(key).push([X, Z, Y - h / 2, Y + h / 2, w, d])
    }
  })
  for (const m of n.mapMeshes || []) {
    const f = m.geometry.attributes.surface,
      d = m.instanceMatrix.array
    for (let j = 0; j < m.count; j++) {
      const i = j * 16,
        h = Math.abs(d[i + 5]),
        w = Math.abs(d[i]) + Math.abs(d[i + 8]),
        z = Math.abs(d[i + 2]) + Math.abs(d[i + 10])
      if (f.getW(j) > 0 || h < 4 || h > 260 || Math.min(w, z) < 1.6 || w + z > 55) continue
      bodies.push([d[i + 12], d[i + 14], d[i + 13] - h / 2, d[i + 13] + h / 2, w, z])
    }
  }
  // Precompute actual corners of the oriented paths, including graded bridges.
  const faces = []
  for (const f of n.paths) {
    const x = f.x ?? (f.x1 + f.x2) / 2,
      z = f.z ?? (f.z1 + f.z2) / 2
    const w = f.half ?? (f.x2 - f.x1) / 2,
      d = f.w ?? (f.z2 - f.z1) / 2
    const u = f.cos ?? 1,
      v = f.sin ?? 0
    const corners = []
    for (const [i, j] of [
      [-w, -d],
      [w, -d],
      [w, d],
      [-w, d],
    ]) {
      const a = x + i * u - j * v,
        b = z + i * v + j * u
      corners.push([a, elevation(f.grade ? f.grade(a, b) : f.h), b])
    }
    faces.push({
      x,
      z,
      h: f.h,
      height: elevation(f.h),
      corners,
      source: f,
      span: !!(f.line || f.span),
      tone: color(f.h),
      extent: w + d,
    })
  }
  faces.sort((a, b) => a.height - b.height)
  // Physical beacon in street coordinates. Its edge indicator remains
  // readable when the destination is behind a wall or outside the lens.
  const beam = new T.Group()
  const mat = new T.MeshBasicMaterial({
    color: 0xff4d2b,
    transparent: true,
    opacity: 0.76,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const column = new T.Mesh(new T.CylinderGeometry(0.045, 0.098, 29, 12), mat)
  column.position.y = 14.5
  beam.add(column)
  for (let j = 0; j < 3; j++) {
    const m = new T.Mesh(new T.TorusGeometry(0.8 + j * 0.29, 0.036, 6, 40), mat)
    m.rotation.x = Math.PI / 2
    beam.add(m)
  }
  beam.scale.setScalar(unit)
  scene.add(beam)
  beam.visible = false
  let open = false,
    restore = false,
    selected =
      location.hash === '#bellwater'
        ? places.find((l) => l.name === 'Bellwater')
        : places.find((l) => l.name === (location.hash === '#meridian' ? 'Meridian' : 'Deep Express')),
    goal = null,
    over = null,
    cut = 900,
    zoom = 1,
    pivot = V(0, -24, -32),
    angle = -0.49,
    tilt = 0.45
  let project,
    scale,
    lastFrame = -100,
    hit = [],
    decks = [],
    lastWidth = 0,
    lastHeight = 0,
    dirty = true,
    panX = 0,
    panY = 0
  const pointers = new Map()
  function siteName(l) {
    return l.port?.car ? tr(l.port.car.name) + ' \u00b7 ' + tr(l.name) : tr(l.name)
  }
  function select(l) {
    selected = l
    const b = l.port
    id('site').textContent = siteName(l)
    id('tag').textContent = tr(b?.car ? 'Parked car' : b ? 'Air berth' : tier(l.p.y)) + '  /  ' + metre(l.p.y)
    id('tag').style.color = color(l.p.y)
    id('annotation').textContent = tr(
      l.info ||
        (b?.car
          ? 'Your craft is here. Approach it on foot and press E.'
          : b
            ? 'A vacant magnetic landing ring. Descend and press P to dock.'
            : 'A point on the pedestrian network.'),
    )
    id('setPin').textContent = tr(state.home ? 'Start here' : goal === l ? 'Follow beacon' : 'Set beacon')
    id('dropPin').hidden = state.home || !goal
    dirty = true
  }
  const point = (p) => p.clone().multiplyScalar(unit).add(hub)
  function mark(l) {
    goal = l
    origin = null
    rides = []
    route = []
    beam.visible = !!l
    if (l) beam.position.copy(point(l.p))
    beacon.hidden = !l
    select(l || selected)
  }
  function toggle(show) {
    if (show === open || (!state.walk && !state.home) || state.blocked) return
    open = show
    state.mapping = show
    id('prelude').inert = show || !state.home
    id('interface').inert = show || state.home
    if (show) {
      restore = !!document.pointerLockElement
      player.clear()
      document.body.classList.remove('hidden-ui')
      if (state.home) home()
      select(state.home ? state.start || places.find((l) => l.name === 'Lantern Walk') : goal || selected)
    } else {
      pointers.clear()
      over = null
      id('tip').hidden = true
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        // Let the projection recede independently while the camera is already live.
        const echo = document.createElement('canvas')
        echo.width = c.width
        echo.height = c.height
        echo.style.cssText =
          'position:fixed;inset:0;width:100%;height:100%;background:#061522c0;pointer-events:none;z-index:5;transform-origin:91% 18%'
        echo.getContext('2d').drawImage(c, 0, 0)
        document.body.appendChild(echo)
        echo
          .animate([{ opacity: 0.83 }, { opacity: 0, transform: 'scale(.15)' }], {
            duration: 260,
            easing: 'ease-out',
          })
          .finished.then(() => echo.remove())
      }
      if (restore) player.capture()
    }
    document.body.classList.toggle('mapping', show)
    id('openMap').setAttribute('aria-expanded', String(show))
    state.dirty = true
    dirty = true
  }
  function ceiling(y) {
    cut = y
    id('cutHeight').value = y
    id('ceiling').textContent = metre(y)
    for (const btn of id('cuts').children) btn.classList.toggle('current', +btn.dataset.y === cut)
    dirty = true
  }
  function center(p, z) {
    pivot.set(p.x, elevation(p.y), p.z)
    zoom = z
    panX = panY = 0
    dirty = true
  }
  function focusTier(y) {
    ceiling(y)
    if (y === 900) {
      center(V(5, 888, -54), 2.72)
      tilt = 0.77
      select(places.find((l) => l.name === 'Meridian'))
      return
    }
    if (y === -3188) {
      center(V(0, y, -64), 3.12)
      tilt = 0.77
      select(places.find((l) => l.name === 'Bellwater'))
      return
    }
    const p =
      y === -3200
        ? V(0, y, 29)
        : y === 258
          ? V(-3, y, -24)
          : y < -2500
            ? V(0, y, 107)
            : y < -100
              ? V(0, y, 99)
              : V(0, y, -27)
    center(p, y === -3200 ? 1.91 : y < -2500 ? 2.31 : y === 258 ? 3.53 : y < -100 ? 2.81 : 1.79)
    tilt = 0.77
    const q = places.find((l) => (y === 0 ? l.name === 'Lantern Walk' : l.p.y === y))
    if (q) select(q)
  }
  for (const [name, y] of layers) {
    const b = document.createElement('button')
    b.dataset.y = y
    b.style.setProperty('--hue', color(y))
    b.innerHTML = '<i></i><span>' + name + '</span><b>' + metre(y) + '</b>'
    b.onclick = () => focusTier(y)
    id('cuts').appendChild(b)
  }
  function home() {
    angle = -0.49
    tilt = 0.45
    zoom = 1
    pivot.set(0, -24, -32)
    panX = panY = 0
    ceiling(900)
  }
  id('cutHeight').oninput = (e) => ceiling(Number(e.target.value))
  id('myDeck').onclick = () => {
    center(player.pos, 3.63)
    ceiling(clamp(Math.ceil(player.pos.y + 1), -3200, 900))
    tilt = 0.84
    select({
      name: 'Your position',
      p: player.pos.clone(),
      info: 'Choose a landmark or mark a point on a walkway.',
    })
  }
  id('allLevels').onclick = home
  id('plus').onclick = () => magnify(1.37)
  id('minus').onclick = () => magnify(1 / 1.37)
  id('setPin').onclick = () => {
    toggle(false)
    if (state.home) state.startAt(selected)
    else mark(selected)
  }
  id('dropPin').onclick = () => mark(null)
  id('openMap').onclick = () => toggle(true)
  id('closeMap').onclick = () => toggle(false)
  id('tip').hidden = true
  home()
  window.addEventListener(
    'keydown',
    (e) => {
      if (state.blocked || (!state.walk && !open) || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.code === 'Tab' || (open && e.code === 'Escape')) {
        e.preventDefault()
        e.stopImmediatePropagation()
        if (!e.repeat) toggle(!open)
      } else if (open) {
        e.stopImmediatePropagation()
        if (e.code === 'Enter') {
          e.preventDefault()
          id('setPin').click()
        }
        if (e.code === 'KeyM') id('audio').click()
        if (e.code === 'ArrowUp' || e.code === 'ArrowDown')
          ceiling(clamp(cut + (e.code === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 50 : 1), -3200, 900))
      }
    },
    true,
  )
  function magnify(f, x = c.clientWidth / 2, y = c.clientHeight / 2) {
    const next = clamp(zoom * f, 0.58, 17),
      r = next / zoom
    panX = panX * r + (x - c.clientWidth / 2) * (1 - r)
    panY = panY * r + (y - c.clientHeight / 2) * (1 - r)
    zoom = next
    dirty = true
  }
  c.onwheel = (e) => {
    e.preventDefault()
    magnify(Math.exp(-0.00126 * e.deltaY), e.clientX, e.clientY)
  }
  c.oncontextmenu = (e) => e.preventDefault()
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, drag: 0, pan: e.shiftKey || e.button !== 0 })
  }
  function closest(x, y) {
    let best = null,
      near = 16
    for (const q of hit) {
      const d = Math.hypot(x - q.x, y - q.y)
      if (q.label && x >= q.label[0] && y >= q.label[1] && x <= q.label[2] && y <= q.label[3]) return q.l
      if (d < near) {
        best = q.l
        near = d
      }
    }
    return best
  }
  c.onpointermove = (e) => {
    const p = pointers.get(e.pointerId),
      x = e.clientX,
      y = e.clientY
    if (!p) {
      over = closest(x, y)
      const tip = id('tip')
      tip.hidden = !over
      if (over) {
        tip.textContent = siteName(over) + '  /  ' + metre(over.p.y)
        tip.style.left = Math.min(innerWidth - 215, x + 14) + 'px'
        tip.style.top = Math.max(8, y - 38) + 'px'
      }
    } else {
      const dx = x - p.x,
        dy = y - p.y
      id('tip').hidden = true
      if (pointers.size > 1) {
        const q = [...pointers.values()].find((v) => v !== p)
        magnify(
          Math.hypot(x - q.x, y - q.y) / Math.max(0.1, Math.hypot(p.x - q.x, p.y - q.y)),
          (x + q.x) / 2,
          (y + q.y) / 2,
        )
        p.drag = q.drag = 10
      } else if (p.pan) {
        panX += dx
        panY += dy
      } else {
        angle += dx * 0.007
        tilt = clamp(tilt + dy * 0.006, -1.48, 1.54)
      }
      p.drag += Math.hypot(dx, dy)
      p.x = x
      p.y = y
    }
    dirty = true
  }
  c.onpointerup = (e) => {
    const p = pointers.get(e.pointerId)
    if (p && p.drag < 6 && !p.pan) {
      const x = e.clientX,
        y = e.clientY,
        q = closest(x, y)
      if (q) {
        select(q)
      } else
        for (let i = decks.length - 1; i >= 0; i--) {
          const { f, v } = decks[i]
          // Barycentric hit on the projected parallelogram also resolves ramps.
          const u = v[1].x - v[0].x,
            w = v[1].y - v[0].y,
            s = v[3].x - v[0].x,
            t = v[3].y - v[0].y,
            den = u * t - w * s
          if (Math.abs(den) < 0.001) continue
          const a = ((x - v[0].x) * t - (y - v[0].y) * s) / den,
            b = ((y - v[0].y) * u - (x - v[0].x) * w) / den
          if (a < 0 || a > 1 || b < 0 || b > 1) continue
          const [o, i, , j] = f.corners,
            at = (d) => o[d] + (i[d] - o[d]) * a + (j[d] - o[d]) * b
          ;(state.home ? select : mark)({
            name: f.source.span || 'Deck beacon',
            p: V(at(0), f.source.grade?.(at(0), at(2)) ?? f.h, at(2)),
          })
          break
        }
    }
    pointers.delete(e.pointerId)
  }
  c.onlostpointercapture = (e) => pointers.delete(e.pointerId)
  c.onpointerleave = () => {
    over = null
    id('tip').hidden = true
  }

  function line(points, col, width = 1, fill = null) {
    g.beginPath()
    g.moveTo(points[0].x, points[0].y)
    for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y)
    if (fill) {
      g.closePath()
      g.fillStyle = fill
      g.fill()
    }
    if (col) {
      g.strokeStyle = col
      g.lineWidth = width
      g.stroke()
    }
  }
  function dot(x, y, r, col, fill = null, w = 1) {
    g.beginPath()
    g.arc(x, y, r, 0, TAU)
    if (fill) {
      g.fillStyle = fill
      g.fill()
    }
    if (col) {
      g.lineWidth = w
      g.strokeStyle = col
      g.stroke()
    }
  }
  function label(text, x, y, col, size = 10, align = 'center') {
    g.fillStyle = col
    g.font = size + 'px "IBM Plex Mono",monospace'
    g.textAlign = align
    g.fillText(text, x, y)
  }
  function prism(x, z, b, t, w, d, hue, dim) {
    const q = (h) => [
      project(x - w / 2, h, z - d / 2),
      project(x + w / 2, h, z - d / 2),
      project(x + w / 2, h, z + d / 2),
      project(x - w / 2, h, z + d / 2),
    ]
    const low = q(b),
      hi = q(t)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      line(
        [low[i], low[j], hi[j], hi[i]],
        hue + (dim ? '24' : '5a'),
        0.65,
        hue + (dim ? '07' : i % 2 ? '12' : '22'),
      )
    }
    line(hi, hue + (dim ? '47' : '98'), 0.91, hue + (dim ? '0d' : '27'))
  }
  function render(camera, now) {
    if ((!state.walk && !open) || document.body.classList.contains('hidden-ui')) return
    if (!dirty && now - lastFrame < (open ? 32 : 66)) return
    dirty = false
    lastFrame = now
    const w = c.clientWidth,
      h = c.clientHeight
    if (!w || !h) return
    if (w !== lastWidth || h !== lastHeight) {
      lastWidth = w
      lastHeight = h
      const ratio = Math.min(2, Math.max(devicePixelRatio, open ? 1.15 : 1.55))
      c.width = w * ratio
      c.height = h * ratio
      g.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const P = player.pos,
      Y = elevation(P.y),
      dir = camera.getWorldDirection(V()),
      yaw = Math.atan2(-dir.x, -dir.z)
    const flying = !!n.air.active
    const mobile = innerWidth <= 720,
      full = Math.min(w / (mobile ? 535 : 670), h / (mobile ? 994 : 859))
    const az = open ? angle : yaw,
      pitch = open ? tilt : 0.79,
      C = Math.cos(az),
      S = Math.sin(az),
      U = Math.sin(pitch),
      D = Math.cos(pitch)
    scale = open ? full * zoom : w / (flying ? 205 : 118)
    const cx = w / 2 + (open ? panX : 0),
      cy = h / 2 + (open ? panY + (mobile ? -40 : -h * 0.062) : 5)
    const ox = open ? pivot.x : P.x,
      oy = open ? pivot.y : Y,
      oz = open ? pivot.z : P.z
    // Orthographic view basis. All vertices, lift tracks and hit tests
    // share this projection. In the corner, screen up follows the camera.
    project = (x, y, z) => ({
      x: cx + scale * ((x - ox) * C - (z - oz) * S),
      y: cy + scale * (((z - oz) * C + (x - ox) * S) * U - (y - oy) * D),
    })
    const top = open ? elevation(cut) : Y + (flying ? 80 : 26)
    const bottom = open ? -400 : Y - (flying ? 118 : 48)
    const limit = open ? 1e4 : flying ? 128 : 75
    const focus = color(P.y)
    g.clearRect(0, 0, w, h)
    g.lineJoin = 'round'
    g.save()
    hit = []
    decks = []
    if (!open) {
      id('stratum').textContent = tr(tier(P.y)) + '  /  ' + metre(P.y)
      a.style.setProperty('--mapHue', focus)
      const edge = Math.min(w * 0.483, h * 0.512)
      g.beginPath()
      g.ellipse(w * 0.5, h * 0.51, w * 0.49, h * 0.47, 0, 0, TAU)
      g.clip()
      const fade = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, edge)
      fade.addColorStop(0, '#041727b5')
      fade.addColorStop(1, '#02111ce0')
      g.fillStyle = fade
      g.fillRect(0, 0, w, h)
    }
    const center = open ? -361 : Y - 2,
      step = open ? 50 : 10,
      radius = open ? 300 : Math.ceil(limit / step) * step
    const gx = open ? 0 : Math.floor(ox / step) * step,
      gz = open ? -40 : Math.floor(oz / step) * step
    for (let i = -radius; i <= radius; i += step) {
      const q = Math.sqrt(radius * radius - i * i)
      line([project(gx + i, center, gz - q), project(gx + i, center, gz + q)], '#82dbc822', 0.61)
      line([project(gx - q, center, gz + i), project(gx + q, center, gz + i)], '#82dbc822', 0.61)
    }
    function halo(x, y, z, r, hue, th = 1) {
      const points = []
      for (let i = 0; i <= 68; i++)
        points.push(project(x + r * Math.sin((i * TAU) / 68), y, z + r * Math.cos((i * TAU) / 68)))
      line(points, hue, th)
    }
    if (open) {
      for (const r of [244, 292, 304]) halo(0, center, -40, r, '#71cfbc40', 0.93)
      if (cut < 900) halo(0, top, 0, 181, color(cut) + '77')
    }
    const visible = (x, z, y) =>
      Math.abs(x - ox) < limit && Math.abs(z - oz) < limit && y <= top && y >= bottom
    if (!open) {
      for (let u = -1; u <= 1; u++)
        for (let v = -1; v <= 1; v++) {
          const list = blocks.get(Math.floor(ox / 128) + u + 1024 * (Math.floor(oz / 128) + v))
          if (!list) continue
          for (const [x, z, low, high, w, d] of list) {
            if (
              Math.abs(x - ox) > limit + w * 0.5 ||
              Math.abs(z - oz) > limit + d * 0.5 ||
              low > P.y + 40 ||
              high < P.y - 70
            )
              continue
            prism(x, z, Y + Math.max(-34, low - P.y), Y + Math.min(28, high - P.y), w, d, focus, true)
          }
        }
    }
    for (const [x, z, low, high, width, depth] of bodies) {
      const b = Math.max(bottom, elevation(low)),
        t = Math.min(top, elevation(high))
      if (
        t <= b ||
        !visible(x, z, b) ||
        (open && (high - low < 9 || Math.hypot(x, z) > 133 || (low < -250 && high > -2910)))
      )
        continue
      prism(x, z, b, t, width, depth, color(low), true)
    }
    for (const [x, z, low, high, width, depth] of buildings) {
      const b = Math.max(bottom, elevation(low)),
        t = Math.min(top + 6, elevation(high))
      if (t > b && visible(x, z, b)) prism(x, z, b, t, width, depth, color(low), false)
    }
    for (const f of faces) {
      if (!visible(f.x, f.z, f.height) || (f.source.open && !f.source.open())) continue
      const v = f.corners.map((p) => project(...p)),
        q = v[0]
      if (
        q.x < -f.extent * scale * 2 ||
        q.x > w + f.extent * scale * 2 ||
        q.y < -f.extent * scale * 2 ||
        q.y > h + f.extent * scale * 2
      )
        continue
      const active = Math.abs(P.y - f.h) < 0.7
      if (f.span) {
        line(
          [
            project(
              (f.corners[0][0] + f.corners[3][0]) * 0.5,
              f.corners[0][1],
              (f.corners[0][2] + f.corners[3][2]) * 0.5,
            ),
            project(
              (f.corners[1][0] + f.corners[2][0]) * 0.5,
              f.corners[1][1],
              (f.corners[1][2] + f.corners[2][2]) * 0.5,
            ),
          ],
          f.tone + (active ? 'cf' : '80'),
          Math.max(1.12, scale * f.source.w * 1.81),
        )
      } else {
        if (f.extent > 6) {
          const base = v.map((q) => ({ x: q.x, y: q.y + Math.min(12, scale * 3.7 * D) }))
          for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4
            line([v[i], v[j], base[j], base[i]], f.tone + '40', 0.64, f.tone + '19')
          }
        }
        line(v, f.tone + (active ? 'ff' : 'cd'), active ? 1.18 : 0.85, f.tone + (active ? '74' : '3e'))
      }
      if (open) decks.push({ f, v })
    }
    for (const l of n.lifts) {
      const b = Math.max(bottom, elevation(l.levels[0])),
        t = Math.min(top, elevation(l.levels.at(-1)))
      if (b > t || !visible(l.x, l.z, b)) continue
      const c = l.freight ? '#ffd97d' : '#9de8ea'
      for (const s of [-1, 1]) line([project(l.x + s, b, l.z), project(l.x + s, t, l.z)], c + 'b9', 1)
      const car = elevation(l.y)
      if (car <= t && car >= b) {
        const q = project(l.x, car, l.z)
        dot(q.x, q.y, 2.8, c, '#0a3041')
      }
    }
    const labels = [],
      icons = []
    for (const l of places) {
      const { x, z, y } = l.p,
        v = elevation(y)
      if (!visible(x, z, v)) continue
      const q = project(x, v, z)
      if (q.x < -20 || q.x > w + 20 || q.y < -20 || q.y > h + 20) continue
      if (l.port) halo(x, v, z, 5, l.port.car ? '#ffcf75' : '#ffffffb0', 1.5)
      icons.push({
        x: q.x,
        y: q.y,
        l,
        priority: l === goal ? 9 : l === selected ? 8 : l.port?.car ? 6 : l.name === 'Deep Express' ? 5 : 1,
      })
    }
    icons.sort((a, b) => b.priority - a.priority)
    for (const item of icons) {
      const { x, y, l } = item,
        car = l.port?.car,
        key = (l === over && open) || (l === selected && open) || l === goal
      const col = key ? pin : car ? '#ffcf75' : color(l.p.y)
      if (!open && !car && !key && Math.abs(l.p.y - P.y) > 4) continue
      g.save()
      g.translate(x, y)
      if (car) {
        g.fillStyle = '#10232c'
        g.strokeStyle = col
        g.lineWidth = 1.7
        g.beginPath()
        g.moveTo(-6, 2)
        g.lineTo(-3, -3)
        g.lineTo(3, -3)
        g.lineTo(6, 2)
        g.closePath()
        g.fill()
        g.stroke()
        g.fillStyle = col
        g.fillRect(-5, 3, 2, 2)
        g.fillRect(3, 3, 2, 2)
      } else {
        g.rotate(Math.PI / 4)
        g.fillStyle = key ? pin : '#041c28'
        g.strokeStyle = col
        g.lineWidth = 1.3
        const d = key ? 4.9 : open ? 3.18 : 2.09
        g.fillRect(-d, -d, 2 * d, 2 * d)
        g.strokeRect(-d, -d, 2 * d, 2 * d)
      }
      g.restore()
      if (key) dot(x, y, 10 + 1.35 * Math.sin(now * 0.006), col)
      if (!open) continue
      hit.push(item)
      const text = tr(car ? car.name : l.name)
      const width = text.length * L(6.61, 12) + 15
      if (mobile && !key && !car && labels.length >= 5) continue
      for (const [ox, oy] of [
        [13, -21],
        [-width - 13, 4],
        [16, 14],
        [-width - 14, -33],
        [13, -49],
      ]) {
        const dx = x + ox,
          dy = y + oy
        if (dx < 6 || dx + width > w - 9 || dy < 6 || dy > h - 30) continue
        if (labels.some(([a, b, c, d]) => dx < c + 6 && dx + width > a - 6 && dy < d + 4 && dy + 18 > b - 4))
          continue
        item.label = [dx, dy, dx + width, dy + 18]
        labels.push(item.label)
        line(
          [
            { x, y },
            { x: dx + (ox < 0 ? width : 0), y: dy + 9 },
          ],
          col + '94',
          0.85,
        )
        g.fillStyle = key ? '#512426e8' : '#041521de'
        g.fillRect(dx, dy, width, 18)
        label(text, dx + 7, dy + 13, key ? '#ffeae4' : col, 11, 'left')
        break
      }
    }
    if (route.length > 1) {
      const pts = route.map((p) => project(p.x, elevation(p.y), p.z))
      line(pts, '#411508ae', 3.62)
      line(pts, '#ff9875', 1.94)
    }
    if (goal) {
      const q = project(goal.p.x, elevation(goal.p.y), goal.p.z)
      const from = project(P.x, Y, P.z)
      if (open && rides.length) {
        const at = (p) => project(p.x, elevation(p.y), p.z)
        let previous = route.length ? at(route.at(-1)) : from
        for (const { a, b } of rides) {
          g.setLineDash([4, 5])
          line([previous, at(a)], pin + 'dc', 1.6)
          g.setLineDash([])
          line([at(a), at(b)], pin, 2.2)
          previous = at(b)
          dot(previous.x, previous.y, 3.1, '#241c2a', pin)
        }
        g.setLineDash([4, 5])
        line([previous, q], pin + 'dc', 1.6)
        g.setLineDash([])
      } else if (!route.length) {
        g.setLineDash([4, 5])
        line([from, q], pin + 'c9', 1.44)
        g.setLineDash([])
      }
      dot(q.x, q.y, 7, pin, '#371616')
      dot(q.x, q.y, 3, null, pin)
    }
    if (Y <= top || !open || cut === 900) {
      const q = project(P.x, Y, P.z),
        A = yaw - az
      dot(q.x, q.y, 10 + 2.1 * Math.sin(now * 0.004), '#edffff88', '#022435c7')
      g.save()
      g.translate(q.x, q.y)
      g.rotate(Math.atan2(-Math.sin(A), Math.cos(A) * U))
      g.shadowBlur = 9
      g.shadowColor = ink
      line(
        [
          { x: 0, y: -9 },
          { x: 6.7, y: 6 },
          { x: 0, y: 3.9 },
          { x: -6.7, y: 6 },
        ],
        '#042333',
        1,
        '#ffffff',
      )
      g.restore()
    }
    g.restore()
    if (!open) {
      const cx = w / 2,
        cy = h * 0.51
      for (let i = 0; i < 60; i++) {
        const angle = (i * TAU) / 60 + yaw,
          s = Math.sin(angle),
          d = Math.cos(angle)
        const at = (t) => ({ x: cx + s * (w * 0.48 - t), y: cy - d * (h * 0.46 - t) })
        line([at(0), at(i % 5 ? 2.5 : 5)], i === 0 ? pin : focus + '96', 1)
        if (i === 0) {
          const { x, y } = at(11)
          label('N', x, y + 3, '#ff987d', 10)
        }
      }
    }
  }

  let highlighted
  function highlight(button) {
    if (button === highlighted) return
    highlighted?.classList.remove('nextStop')
    highlighted = button
    highlighted?.classList.add('nextStop')
  }
  function guide(cam, t) {
    if (!goal || !state.walk || open) {
      beacon.hidden = true
      highlight()
    }
    beam.visible = !!goal && state.walk && !open
    if (open) return
    if (!goal || !state.walk) {
      route = trail(player, null, false, t)
      return
    }
    for (let i = 1; i <= 3; i++) beam.children[i].position.y = ((i * 0.33 + t * 0.41) % 1) * 3.2
    const p = player.pos
    let dest = goal.p,
      name = goal.name
    // First lead a pedestrian to the appropriate lift before pointing out
    // a destination on the other side of the seam.
    let instruction
    // Rookery Walk shares the Root Station lift and continues up two ramps.
    const landing = (point) =>
      point.y >= 888 && point.y <= 900
        ? V(point.x, 888, point.z)
        : point.z < 0 && point.y >= -3200 && point.y <= -3188
          ? V(point.x, -3200, point.z)
          : point
    if (!n.air.active && !player.riding && !player.sailing && Math.abs(landing(dest).y - landing(p).y) > 8) {
      if (!origin || origin.y !== landing(p).y || origin.distanceToSquared(landing(p)) > 256) {
        origin = landing(p).clone()
        rides = liftRoute(n.lifts, origin, landing(dest))
      }
      if (rides.length) {
        const { lift: l, a, b } = rides[0]
        dest = a
        name = l.express ? 'Deep Express' : l.freight ? 'Freight Line' : 'Lift'
        if (dest.distanceToSquared(p) < 16) {
          const prompt = player.find()
          if (prompt?.lift === l) instruction = prompt.other === b.y ? 'down' : 'use'
        }
      }
    } else {
      origin = null
      rides = []
    }
    if (n.air.active && Math.abs(p.y - dest.y) > 420 && Math.min(p.y, dest.y) < -515) {
      const approach = Math.hypot(p.x, p.z - 145) > 19
      dest = V(0, approach ? Math.max(p.y, -3192) : clamp(dest.y + 13, -3190, 25), 145)
      name = approach ? 'Flight shaft' : p.y > dest.y ? 'Dive' : 'Climb'
    }
    route = trail(player, dest, !!goal.port?.car && dest === goal.p, t)
    const q = point(dest)
    q.y += unit * 1.75
    q.project(cam)
    if (!Number.isFinite(q.x + q.y + q.z)) {
      q.set(0, 1, 0)
    }
    const behind = q.z > 1
    if (behind) {
      q.x = -q.x
      q.y = -q.y
    }
    if (behind || Math.abs(q.x) > 0.78 || Math.abs(q.y) > 0.63) {
      if (Math.abs(q.x) + Math.abs(q.y) < 0.01) q.x = 1
      const size = Math.max(Math.abs(q.x) / 0.78, Math.abs(q.y) / 0.63)
      q.x /= size
      q.y /= size
    }
    if (instruction) {
      beacon.hidden = true
      highlight(id(instruction))
      return
    }
    beacon.hidden = false
    highlight()
    beacon.style.left = 50 + q.x * 50 + '%'
    beacon.style.top = 50 - q.y * 50 + '%'
    const text = tr(name) + '  /  ' + Math.round(dest.distanceTo(p)) + ' m' + (behind ? '  ↩' : '')
    if (text !== beacon.textContent) beacon.textContent = text
  }
  return {
    render,
    guide,
    toggle,
    places,
    clear() {
      mark(null)
    },
    translate() {
      for (const [i, b] of [...id('cuts').children].entries())
        b.querySelector('span').textContent = tr(layers[i][0])
      for (const el of a.querySelectorAll('button, #mapTitle strong,#slices small,#mapHelp,#legend span')) {
        if (el.closest('#cuts') || ['site', 'setPin', 'openMap'].includes(el.id)) continue
        const text = el.firstChild
        if (!text || text.nodeType !== 3) continue
        el.dataset.en ??= text.textContent
        text.textContent = tr(el.dataset.en)
      }
      id('openMap').title = tr('Open vertical atlas (Tab)')
      id('openMap').setAttribute('aria-label', tr('Open 3D map'))
      for (const [key, name] of [
        ['projection', 'Open 3D map'],
        ['cutHeight', 'Upper cut height'],
        ['plus', 'Zoom in'],
        ['minus', 'Zoom out'],
      ])
        id(key).setAttribute('aria-label', tr(name))
      select(selected)
      dirty = true
    },
    get active() {
      return open
    },
    get target() {
      return goal
    },
    get cut() {
      return cut
    },
  }
}
