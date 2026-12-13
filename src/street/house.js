import * as T from 'three'
import { V, random, smoothstep } from '../flight.js'
import { black, brass, steel, slate, cream, bone } from './kit.js'

export const oak = [0.66, 0.26, 0.092],
  lacquer = [0.33, 0.071, 0.027],
  gold = [1.74, 0.94, 0.37],
  jadeGlass = [0.16, 0.61, 0.74],
  pink = [2.15, 0.24, 0.58],
  dusk = [0.29, 0.2, 0.43]
export const H = Math.PI * 0.5
export const randomHouse = random(729333)
const labels = [
  ['01', 'NIGHT KITCHEN', 'NOODLES    /    OPEN ALL NIGHT', '#ff9b58'],
  ['02', 'RELAY REPAIR', 'AUDIO   /   PARTS   /   KEYS', '#5de9f7'],
  ['03', 'ROOM  303', 'M. YU    /    NIGHT OPERATOR', '#fedfa0'],
  ['04', 'EAST ARCADE', 'THROUGH TO THE LIFTS    →', '#e2fcf4'],
  ['05', 'LANTERN WALK', 'STREET    /    EXIT', '#ffd38e'],
  ['06', 'VESPER HOUSE', 'ATRIUM    /    GLASS EXPRESS', '#ffe1a0'],
  ['07', 'GLASS EXPRESS', '40   ORGAN      /      116   CANOPY', '#74f6f5'],
  ['08', 'WIND ORGAN', 'MANUAL    /    PRESSURE CONTROL', '#7effe9'],
  ['09', 'CLOUD GARDEN', 'FOLDING GLASS    /    LOUNGE', '#ffd492'],
  ['10', 'TIDE EXCHANGE', 'NORTH    /    EXIT', '#b4f7fa'],
  ['11', '←  VESPER HOUSE', 'GLASS EXPRESS    /    GARDENS', '#ffcf75'],
  ['12', 'THE LAST TREE', 'SUN LOUVRES    /    116 M', '#fdce81'],
  ['13', 'GLASS KEYS', 'DEPLOY    /    GARDEN WALK', '#8cfff4'],
  ['14', 'NIGHT BELL', 'FROM THE KITCHEN   /   TO THE SKY', '#ffb26f'],
  ['15', 'SOUND ARCHIVE', 'A VOICE FOR EVERY WINDOW', '#ada6ff'],
  ['16', 'THE ATRIUM', '00    /    SOUTH GATE', '#ffc372'],
  ['17', 'ECLIPSE ARCHIVE', 'IRIS WORKS    /    PELAGIC MEMORY', '#d1abff'],
  ['18', 'HIGH GALLERY', 'TIDAL ENGINE    /    RAMP', '#9bedff'],
  ['19', 'IRIS WORKS', 'EXIT    /    FREIGHT HALL', '#ffaa71'],
  ['20', 'MIGRATION', 'PROJECTION    /    NIGHT CYCLE', '#c0f7ff'],
  ['01', 'LANTERN AIR', 'HIRE   /   STEP ABOARD     E', '#ffd183'],
  ['02', 'KEEL HOUSE', 'ION WASH     /     LOWER BAY', '#80fff9'],
  ['03', 'LACQUER', 'CHROME SHOP     /     UPPER BAY', '#ff83bb'],
  ['04', 'LAST BOWL', 'HOVER SERVICE     /     104 M', '#ffae6e'],
  ['05', 'HIGH WATER', 'MAGNETIC BERTH     /     WEST', '#8ceaff'],
  ['06', 'CLOUD WHARF', 'TURNING DOCK     /     EAST', '#ffdf86'],
  ['07', 'UNDERTOW', 'SUBSTATION    /    BELOW DECKS', '#cdacff'],
  ['08', 'SOLSTICE', 'LIGHTHOUSE     /     HIGH AIR', '#ffebba'],
  ['09', 'THE NEEDLE', 'RING GATE     /    NORTH', '#a2fcec'],
  ['↑', 'FLYING CARS', 'LANTERN AIR    /   FOLLOW GOLD', '#ffd979'],
  ['↑', 'UPDRAFT', 'ROCKET PACK    /    J', '#96ffde'],
  ['↻', 'VALET', 'MAGNETIC TURNTABLE', '#affafa'],
  ['01', 'DEEP EXPRESS', 'THE ROOTS    /    -3 200 M', '#80ffd3'],
  ['02', 'FREIGHT LINE', 'THE DESCENT    /    UPPER CITY', '#ffb56b'],
  ['03', 'THE WEIR', 'EXCHANGE    /    -284 M', '#a0ffde'],
  ['04', 'DRIFT STATION', 'AIR EXCHANGE   /    -1 480 M', '#deacff'],
  ['05', 'GRAFT MARKET', 'CROWN OF THE ROOTS   /    -3 096 M', '#ffbb76'],
  ['06', 'SPORE GARDEN', 'MIST COLLECTIVE   /    -3 148 M', '#afff76'],
  ['07', 'THE ROOTS', 'BEDROCK    /    -3 200 M', '#87ffd5'],
  ['08', 'SILT RADIO', 'PIRATE FREQUENCY     86 . 2', '#ff8c6e'],
  ['09', 'THE CISTERN', 'PUMP HALL    /    FREE ENTRY', '#65ffd9'],
  ['10', 'COIL STAIR', 'ASCEND   /   SIX TURNS', '#ffda98'],
  ['11', 'SUN ORCHARD', 'ABOVE THE RAIN    /    +258 M', '#ffe8ac'],
  ['12', 'DRAFT TUBE', 'UPLIFT    /    ROCKET PACK', '#84ffda'],
  ['13', 'VAPOUR CLUB', 'LIVE FROM    /    THE ROOTS', '#ffa6dc'],
  ['14', 'STILL HOUSE', 'MUSHROOM TEA   /   OPEN ALL SHIFT', '#b5ffb8'],
  ['15', 'LANTERN WALK', 'EXPRESS   /   SURFACE', '#a0f6ff'],
  ['16', 'BELL FOUNDRY', 'DIVE    /    FLIGHT SHAFT', '#ffc275'],
  ['17', 'RUST ARCADE', 'LOANS    /    REPAIRS', '#ff8457'],
  ['18', 'THE NURSERY', 'FILTER BEDS   /    REST HERE', '#97ffbb'],
  ['19', 'SUN LINE', 'EXPRESS     /    +258 M', '#ffe8ac'],
  ['10', 'CINDER QUAY', 'AIR BERTH    /    -3 200 M', '#ffc77c'],
  ['11', 'THE AERIE', 'BORDER PORT    /    -3 096 M', '#70ffd0'],
  ['12', 'DRIFT STATION', 'MIDWAY     /    -1 480 M', '#d9adff'],
  ['13', 'NINE BELLS', 'BELLWATER    /    MAGNETIC PIER', '#ffcb87'],
  ['01', 'BELLWATER', 'RING THE TIDE BELL    /    QUAYS', '#ffb877'],
  ['02', 'TIN KETTLE', 'BROTH   /   BOILER NO. 3', '#ffb052'],
  ['03', 'SWALLOW', 'LAUNDRY    /    OVERNIGHT', '#7de5e2'],
  ['04', 'THE SPLICER', 'MEND   /   SALVAGE   /   REPEAT', '#cc95ff'],
  ['05', 'FLOOD MARK', 'RETURN TO ROOT STATION', '#9fe3c9'],
  ['06', 'NINE BELLS', 'ASCEND TO THE LANDING    /    12 M', '#ffbc72'],
  ['01', 'MERIDIAN', 'DAYLIGHT EXCHANGE   /    888 M', '#ffe7aa'],
  ['02', 'CORONA PIER', 'AIR BERTH    /    +888 M', '#fff3a9'],
  ['03', 'HIGH LIFT', 'MERIDIAN   /    ASCEND     Q', '#ffe7aa'],
  ['04', 'SAFFRON', 'FRESH PRESS    /    FIRST LIGHT', '#ffcf71'],
  ['05', 'ROOKERY', 'CALL    /    THE SUNBIRDS', '#8dfaff'],
  ['06', 'SOLAR COURT', 'SEND LIGHT    /    TO BELLWATER', '#ffe1a1'],
  ['07', 'HIGH TABLE', 'AFTERNOON TEA    /    900 M', '#ffc8b2'],
  ['08', 'SUN SILK', 'DYERS    /    RIBBON BOOTH', '#ffbea9'],
  ['09', 'CLOUD NINE', 'SWEET ROLLS   /   OOLONG', '#ffea9c'],
  ['10', 'DAYBREAK', 'FRESH CUTS    /    PETALS', '#ffcfcc'],
  ['11', 'FAR SHORE', 'HELIUM POST   /   ALL TIERS', '#baffea'],
  ['01', 'INDIGO', 'CLOTH DYERS     /     ANY COLOUR', '#7bf7ff'],
  ['02', 'SLOW BOIL', 'TEA HOUSE    /    CANAL SIDE', '#ffb94f'],
  ['03', 'NIGHT SHIFT', 'FERRY WORKS    /   GALLERY ABOVE', '#ff7946'],
  ['04', 'FERN GLASS', 'SPORES    /    BOTTLED LIGHT', '#83ffbd'],
  ['05', 'AIR & OIL', 'PUMP HOUSE    /    CALL FOR STEAM', '#ffbe58'],
  ['06', 'RADIO REEF', 'TAPES     /    LISTENING BOOTH', '#f49ffe'],
  ['07', 'DUSK MAIL', 'LOST LETTERS    /    QUAY 07', '#fba771'],
  ['08', 'LENS LOFT', 'CUT GLASS   /   BRIDGE ENTRANCE', '#8bfaff'],
  ['09', 'PAPER MOON', 'PRINTS   /   INK AND TYPE', '#ffa991'],
  ['10', 'MOTH HALL', 'BOTH BANKS     /    OPEN ALL NIGHT', '#90ffcf'],
  ['11', 'QUAY STAIRS', 'PRINT SHOP   /    NINE BELLS    +12', '#ffcf79'],
  ['12', 'LOW TIDE', 'PASSAGE    /     EAST BANK', '#7ffbe2'],
  ['13', 'RAIN COURT', 'COVERED WALK     /    LANTERN AIR', '#ffbd75'],
  ['14', 'THE REED', 'ORGAN HALL    /    WEST TERRACE', '#fff6bb'],
  ['15', 'SALT BATHS', 'STEAM    /     CHANGING ROOM', '#8cfafa'],
  ['16', 'PORTERS', 'CARGO ARCADE   /   UPPER CRADLE', '#ffac74'],
]
// Cloth dyers, tea house, ferry works, nursery, steam, radio, post,
// optician and print shop. The projecting signs can be read along the bank.
const trades = [
  ['DYES', 'M16 46Q45 -2 76 46T111 46M16 70Q45 22 76 70T111 70M16 94Q45 46 76 94T111 94'],
  [
    'TEA',
    'M18 55H94V66Q92 97 55 97Q18 97 18 66ZM94 58Q131 56 99 79M14 106H101M44 44Q54 35 44 19M68 44Q78 35 68 19',
  ],
  [
    'WORKS',
    'M63 11V41M104 28L82 50M116 66H87M102 103L79 82M63 117V89M24 103L46 81M11 66H40M25 27L46 49M63 42A23 23 0 1 1 62 42Z',
  ],
  ['FERN', 'M64 112V50M64 90Q19 90 18 48Q58 45 64 90M64 70Q63 21 107 19Q107 64 64 70'],
  [
    'STEAM',
    'M15 79H112M25 95H102M39 111H90M36 63C52 43 24 41 36 24M63 63C80 39 52 35 63 14M91 63C106 43 77 41 91 24',
  ],
  ['RADIO', 'M16 55V76M32 31V96M48 48V80M64 11V117M80 35V91M96 46V84M112 55V76'],
  ['MAIL', 'M12 30H116V99H12ZM12 30L64 71L116 30M12 99L47 60M116 99L81 60'],
  ['OPTIC', 'M10 64Q64 -12 118 64Q64 140 10 64ZM64 45A19 19 0 1 1 63 45Z'],
  ['PRESS', 'M35 18H108V88L86 110H35ZM86 110V88H108M20 37V111M49 34H92M49 49H92M49 64H75'],
]
export const quayMarks = labels.length + 1
function drawMarks(g) {
  trades.forEach(([word, path], i) => {
    for (const round of [false, true]) {
      const index = quayMarks - 1 + i * 2 + Number(round)
      g.setTransform(4, 0, 0, round ? 1 : 128 / 288, (index % 4) * 512, Math.floor(index / 4) * 128)
      g.fillStyle = '#0d131c'
      if (!round) g.fillRect(0, 0, 128, 288)
      g.strokeStyle = g.fillStyle = labels[72 + i][3]
      g.lineCap = 'round'
      g.lineJoin = 'round'
      g.lineWidth = round ? 8 : 6
      g.stroke(new Path2D(path))
      if (round) continue
      g.lineWidth = 3
      g.strokeRect(7, 7, 114, 274)
      g.fillRect(13, 125, 102, 3)
      g.textAlign = 'center'
      const size = 133 / word.length
      g.font = '900 ' + (size + 0.5) + 'px "Space Grotesk Variable"'
      for (let j = 0; j < word.length; j++) g.fillText(word[j], 64, 133 + (j + 0.93) * size, 91)
    }
  })
}
export function signage() {
  const sheet = document.createElement('canvas')
  sheet.width = 2048
  sheet.height = 128 * Math.ceil((labels.length + 2 * trades.length) / 4)
  const g = sheet.getContext('2d')
  for (const [i, [id, name, sub, col]] of labels.entries()) {
    g.setTransform(1, 0, 0, 1, (i % 4) * 512, Math.floor(i / 4) * 128)
    if (i >= 72) {
      // Hand-painted shop fascia, old inventory numbers and stamped lot marks.
      const style = i % 4
      g.fillStyle = ['#101b25', '#34191a', '#232526', '#0c2220'][style]
      g.fillRect(0, 0, 512, 128)
      g.strokeStyle = g.fillStyle = col
      g.lineWidth = style === 0 ? 6 : 2
      g.strokeRect(6, 7, 500, 114)
      g.font = 'bold 26px monospace'
      g.textAlign = 'center'
      g.fillText(id, 43, 73)
      g.fillRect(73, 19, 3, 91)
      g.font = [
        '900 54px Arial',
        'bold italic 54px Georgia',
        'bold 58px Impact, sans-serif',
        'bold 51px monospace',
      ][style]
      g.fillText(name, 288, 70, 394)
      g.font = 'bold 17px monospace'
      g.fillText(sub, 288, 102, 382)
      for (let j = 0; j < 74; j++) g.fillRect(16 + ((j * 133) % 45), 24 + (j % 2) * 70, 1, 7)
      continue
    }
    g.fillStyle = i < 61 ? '#080f18' : '#133742'
    g.fillRect(0, 0, 512, 128)
    g.fillStyle = col
    g.fillRect(5, 5, 502, 2)
    g.fillRect(5, 121, 502, 2)
    g.beginPath()
    g.arc(56, 64, 34, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#0c1016'
    g.font = 'bold 29px "Space Grotesk Variable"'
    g.textAlign = 'center'
    g.fillText(id, 56, 74)
    g.textAlign = 'left'
    g.fillStyle = col
    g.font = 'bold 45px "Space Grotesk Variable"'
    g.fillText(name, 108, 66, 382)
    g.font = 'bold 17px "Space Grotesk Variable"'
    g.fillText(sub, 111, 98, 370)
  }
  drawMarks(g)
  const tex = new T.CanvasTexture(sheet)
  tex.anisotropy = 8
  return tex
}
export function tools(k, nav) {
  function sign(x, y, z, w, id, a = 0, c = bone) {
    k.at(x, y, z, a, () => {
      k.box(0, 0, 0, w + 0.08, w * 0.25 + 0.08, 0.089, black)
      k.part('plane', 0, 0, 0.053, w, w * 0.25, 1, c, -id)
      k.box(0, w * 0.125 + 0.039, 0.018, w + 0.2, 0.037, 0.146, brass)
    })
  }
  function solid(x, y, z, w, d) {
    nav.block(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y)
    return nav.walls.at(-1)
  }
  function wall(x, y, z, w, h, d, c = slate, kind = 0) {
    k.box(x, y + h / 2, z, w, h, d, c, kind)
    return solid(x, y, z, w, d)
  }
  function pane(x, y, z, w, h, a = 0, tint = jadeGlass, m = null) {
    k.part('plane', x, y, z, w, h, 1, tint, 9, a, m)
  }
  function floor(x1, x2, z1, z2, y, c = slate, mode = 0) {
    nav.rect(x1, x2, z1, z2, y)
    k.box((x1 + x2) / 2, y - 0.16, (z1 + z2) / 2, x2 - x1, 0.32, z2 - z1, c, mode)
  }
  function rail(x, z, X, Z, y, tone = gold) {
    const along = Z === z,
      w = Math.hypot(X - x, Z - z),
      n = Math.ceil(w / 2.4)
    for (const [h, d, c, t] of [
      [0.11, 0.17, black, 0],
      [0.94, 0.021, tone, 1],
      [1, 0.073, brass, 0],
    ]) {
      k.box((x + X) / 2, y + h, (z + Z) / 2, along ? w : d, d, along ? d : w, c, t)
    }
    for (let i = 0; i <= n; i++)
      k.box(x + ((X - x) * i) / n, y + 0.49, z + ((Z - z) * i) / n, 0.053, 1, 0.053, steel)
    pane((x + X) / 2, y + 0.52, (z + Z) / 2, w, 0.83, along ? 0 : H)
  }
  // A brass touch instrument with a suspended dial at eye level.
  function switchAt(x, y, z, a, color, text, sound, use, active, range = 3.5) {
    k.at(x, y, z, a, () => {
      k.box(0, 0.56, 0, 0.45, 1.1, 0.34, black)
      k.box(0, 1.1, 0, 0.69, 0.12, 0.53, brass)
      for (const dx of [-0.19, 0.19]) k.box(dx, 0.59, 0.177, 0.022, 0.88, 0.031, color, 12)
      k.cyl(0, 1.18, 0, 0.37, 0.042, color, 1)
      k.part('ring', 0, 1.53, 0, 0.57, 0.57, 0.56, color, 7)
      k.part('ring', 0, 1.53, 0, 0.36, 0.36, 0.56, cream, 1)
      k.part('leaf', 0, 1.53, 0, 0.13, 0.23, 0.13, color, 4)
    })
    solid(x, y, z, 0.5, 0.5)
    k.lamp(x, y + 1.35, z, color, 1.27, 4)
    const q = {
      pos: V(x, y, z),
      aim: V(x, y + 1.53, z),
      range,
      size: 0.55,
      text,
      sound,
      use,
      active,
      building: true,
    }
    k.actions.push(q)
    return q
  }
  function gate(x, y, z, side, width, height, tint, lock = null) {
    const wall = solid(x, y, z, side ? 0.13 : width, side ? width : 0.13)
    const parts = []
    k.at(x, y, z, side ? H : 0, () => {
      for (const s of [-1, 1]) {
        const m = new T.Matrix4()
        parts.push([s, m])
        const b = (dx, h, w, d, c, type = 0, dz = 0) => k.box(s * dx, height / 2, dz, w, h, d, c, type, 0, m)
        b(width * 0.25, height - 0.035, width * 0.5 - 0.012, 0.087, slate)
        b(width * 0.235, height * 0.91, width * 0.392, 0.111, black)
        b(width * 0.233, height * 0.87, width * 0.367, 0.118, [0.24, 0.28, 0.31])
        b(0.049, height - 0.17, 0.032, 0.14, tint, 1)
        b(width * 0.346, height * 0.71, 0.031, 0.146, brass)
        for (const dir of [-1, 1]) {
          for (let i = 0; i < 6; i++)
            k.box(s * width * 0.239, 0.32 + i * 0.092, dir * 0.068, width * 0.26, 0.04, 0.028, black, 0, 0, m)
          k.box(s * 0.27, 1.46, dir * 0.072, 0.28, 0.04, 0.028, tint, 1, 0, m)
        }
        k.box(s * (width / 2 + 0.13), height / 2, 0, 0.25, height + 0.06, 0.42, black)
        k.box(s * (width / 2 + 0.09), height * 0.52, 0, 0.066, height * 0.78, 0.45, tint, 1)
      }
      k.box(0, height + 0.1, 0, width + 0.53, 0.21, 0.49, black)
      k.box(0, height + 0.014, 0, width - 0.09, 0.049, 0.51, tint, 1)
    })
    k.lamp(x, y + height - 0.2, z, tint, 1.69, 4.3)
    // Public entrances rest ajar. Private pressure locks still seal completely.
    const rest = lock ? 0 : 0.72
    let progress = rest,
      last,
      near = false
    wall.open = () => progress > 0.58
    k.pads.push((t, p) => {
      const depth = Math.abs(side ? p.x - x : p.z - z),
        across = Math.abs(side ? p.z - z : p.x - x)
      const on =
        depth < 5.2 && across < width * 0.5 + 1.1 && Math.abs(p.y - y - 1.55) < 2.1 && (!lock || lock())
      if (on !== near && last !== undefined && depth < 5.7) k.doorSound?.(on)
      near = on
      const dt = last === undefined ? 0 : Math.min(0.16, Math.max(0, t - last))
      last = t
      progress = Math.max(rest, Math.min(1, progress + dt * (on ? 3.1 : -1.29)))
      for (const [s, m] of parts) {
        let u = s * width * 0.49 * smoothstep(progress, 0, 1)
        m.makeTranslation(side ? 0 : u, 0, side ? -u : 0)
      }
    })
  }
  return { sign, solid, wall, rail, floor, pane, gate, switchAt }
}
