import * as T from 'three'
export const lineNames = [
  'Tide Exchange',
  'Pearl Arcade',
  'Iris Works',
  'Rain Court',
  'The Foundry',
  'Sky Orchard',
  'Zenith',
  'Lantern Walk',
  'Sky Tram',
  'Cloud Wharf',
  'Night Line',
  'Lift',
  'Sky Shrine',
  'Moon Pool',
  'Bath House',
  'Bird Market',
  'High Water',
  'The Spindle',
  'Observatory',
]

export function atlas() {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 3072
  const c = sheet.getContext('2d')
  const red = '#ff3318',
    ice = '#5deaff',
    shell = '#ffe7ae',
    dark = '#0b1119'
  function tile(n, base, w, h) {
    c.setTransform(384 / w, 0, 0, 384 / h, (n % 8) * 384, Math.floor(n / 8) * 384)
    if (base) {
      c.fillStyle = base
      c.fillRect(0, 0, w, h)
    }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
  }
  function text(s, x, y, sz, max, col, font = 'Kana') {
    c.font = '800 ' + sz + 'px ' + font + ',sans-serif'
    c.fillStyle = col
    c.fillText(s, x, y, max)
  }
  const latin = (s, x, y, sz, max, col = shell) => text(s, x, y, sz, max, col, '"Space Grotesk Variable"')
  const rect = (x, y, w, h, col) => {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  const box = (x, y, w, h, col, l = 2) => {
    c.strokeStyle = col
    c.lineWidth = l
    c.strokeRect(x, y, w, h)
  }
  const seal = (x, y, d, col) => {
    c.beginPath()
    c.arc(x, y, d, 0, Math.PI * 2)
    c.fillStyle = col
    c.fill()
  }
  const banners = ['夜行食堂', '東亜修理', '雲海茶屋', '月面古本']
  const en = ['MIDNIGHT   NOODLES', 'RADIO   REPAIR', 'CLOUD   TEA', 'LUNAR   BOOKS']
  for (let i = 0; i < 4; i++) {
    const fg = [shell, ice, shell, shell][i]
    tile(i, ['#8b1706', dark, '#07474b', '#502539'][i], 640, 128)
    box(7, 7, 626, 114, fg)
    seal(71, 64, 42, fg)
    text(banners[i][0], 71, 63, 61, 85, dark)
    text(banners[i], 254, 63, 75, 258, fg)
    latin(en[i], 502, 50, 27, 210, fg)
    latin(
      ['S I N C E   2 0 8 7', 'A U D I O    •    0 8', 'D E C K    1 2', 'D E C K    0 1'][i],
      502,
      81,
      14,
      203,
      fg,
    )
  }
  const offers = [
    ['YAKITORI', 'SAKE', 'GREEN TEA', 'FISH', 'SOBA', 'TEA'],
    ['RELAY', 'AUDIO', 'SCAN', 'MEMORY', 'CASSETTE', 'TUNING'],
    ['SENCHA', 'OCHA', 'MOON TEA', 'OOLONG', 'JASMINE', 'MATCHA'],
    ['FICTION', 'POETRY', 'HISTORY', 'ATLAS', 'ESSAY', 'COMICS'],
  ]
  for (let i = 0; i < 4; i++) {
    const a = i === 1 ? ice : shell
    tile(4 + i, dark, 240, 370)
    rect(4, 6, 232, 88, i === 1 ? '#145a6c' : '#ae2714')
    text(banners[i], 120, 35, 38, 184, a)
    latin(en[i], 120, 69, 17, 200)
    for (let j = 0; j < 6; j++) {
      const y = 120 + j * 39
      if (i === 0) text(['焼鳥', '酒', '青茶', '魚飯', '麺', '温茶'][j], 48, y, 19, 61, a)
      else latin('0' + (j + 1), 38, y, 14, 32, a)
      latin(offers[i][j], 110, y, 14, 76, a)
      latin(4 + j + '.' + (j % 2 ? '50' : '00'), 193, y, 21, 52, a)
      rect(17, y + 18, 202, 1, '#6a645b')
    }
    box(3, 3, 234, 364, a, 3)
  }
  const names = ['夜行食堂', '青猫修理', '雲海茶屋', '古本屋', '深夜営業', '未来工業', '電脳', '空港']
  for (let i = 0; i < 8; i++) {
    const fg = i % 2 ? ice : '#ff4525'
    tile(8 + i, dark, 144, 560)
    box(6, 6, 132, 548, fg, 4)
    for (let j = 0; j < names[i].length; j++)
      text(names[i][j], 72, 51 + ((j + 0.5) * 416) / names[i].length, 104, 108, fg)
    latin('0' + (i + 1), 72, 511, 42, 113, shell)
    rect(32, 34, 80, 5, fg)
  }
  for (let i = 0; i < 4; i++) {
    tile(16 + i, ['#9e180b', '#13424e', '#1c5764', '#82233f'][i], 208, 320)
    seal(104, 112, 68, shell)
    text(['麺', '電', '茶', '月'][i], 104, 109, 100, 125, dark)
    text(['営業中', '修理', '雲海', '古本'][i], 104, 235, 49, 154, shell)
    rect(34, 285, 140, 3, shell)
  }
  const guides = [
    'EAST LIFT   ↑',
    '←   SPIRAL',
    'WEST LIFT   ↑',
    'SKY SHRINE   ↑',
    'NIGHT MARKET',
    'FERRY PIER',
    'ROOF GARDEN',
    'RADIO ROW',
    'LIFT   01',
    'LIFT   02',
    'LANTERN WALK',
    'SKY SHRINE',
  ]
  for (let i = 0; i < 12; i++) {
    const fg = [0, 2, 8, 9].includes(i) ? ice : shell
    tile(i + 20, dark, 512, 120)
    rect(7, 7, 9, 106, fg)
    box(6, 6, 500, 108, fg, 2)
    latin(guides[i], 267, 60, 58, 434, fg)
  }
  tile(32, '#072731', 230, 340)
  text('自販機', 115, 56, 65, 199, ice)
  latin('COOL  /  24H', 115, 114, 26, 201)
  seal(115, 215, 52, ice)
  text('水', 115, 210, 58, 88, dark)
  latin('U N K A I', 115, 302, 28, 192, ice)
  tile(33, '#176675', 200, 300)
  seal(100, 113, 64, shell)
  text('月', 100, 110, 91, 110, dark)
  latin('LUNA', 100, 229, 56, 165)
  latin('T R A N S I T', 100, 271, 15, 166)
  tile(34, '#20150d', 360, 178)
  for (let i = 0; i < 8; i++) rect(8 + i * 43, 5, 39, 169, shell)
  for (let i = 0; i < 8; i++) {
    text(
      ['焼鳥', '魚飯', '青茶', '牛肉', '夜麺', '料理', '茶', '酒'][i].replace('牛肉', '焼魚')[0],
      28 + i * 43,
      45,
      32,
      32,
      dark,
    )
    text(['鳥', '飯', '茶', '魚', '麺', '理', '屋', '場'][i], 28 + i * 43, 84, 32, 32, dark)
    latin('0' + (i + 1), 28 + i * 43, 143, 18, 31, red)
  }
  for (let j = 0; j < 3; j++) {
    tile(35 + j, dark, 148, 220)
    latin(['B2', '01', '12'][j], 74, 80, 89, 122, ice)
    latin(['PIER', 'MARKET', 'SHRINE'][j], 74, 162, 26, 130, shell)
  }
  tile(40, '#8f1813', 180, 260)
  box(5, 5, 170, 250, shell)
  seal(90, 110, 67, shell)
  text('空', 90, 110, 101, 120, dark)
  latin('S K Y', 90, 213, 29, 142)
  // Schematic of the two circuits and their vertical transfer stations.
  tile(41, '#05121e', 580, 388)
  box(4, 4, 572, 380, ice, 3)
  latin('N A D I R     /     T R A N S I T', 288, 30, 23, 501, ice)
  const nodes = [
    [79, 136, 'Pearl Arcade'],
    [290, 136, 'Tide Exchange'],
    [499, 136, 'Iris Works'],
    [79, 303, 'Bath House'],
    [290, 303, 'Rain Court'],
    [499, 303, 'Spindle'],
    [290, 222, 'Lantern Walk'],
    [290, 72, 'Zenith'],
    [79, 72, 'Bird Market'],
    [499, 72, 'Sky Orchard'],
  ]
  function path(list, color, w) {
    c.strokeStyle = color
    c.lineWidth = w
    c.beginPath()
    for (const i of list) c.lineTo(nodes[i][0], nodes[i][1])
    c.stroke()
  }
  path([0, 1, 2, 5, 4, 3, 0], shell, 5)
  path([2, 9, 7, 8, 0], ice, 4)
  path([1, 6, 4], shell, 5)
  c.setLineDash([5, 6])
  path([1, 7], '#ff694b', 6)
  path([8, 4], '#ff694b', 6)
  c.setLineDash([])
  for (const [x, y, n] of nodes) {
    seal(x, y, 10, shell)
    seal(x, y, 5, dark)
    rect(x - 65, y + 12, 130, 24, dark)
    latin(n.toUpperCase(), x, y + 23, 18, 126)
  }
  for (const [i, label, col] of [
    [0, 'DECK 01', shell],
    [1, 'UPPER', ice],
    [2, 'TRAM', '#ff694b'],
  ]) {
    rect(88 + i * 150, 355, 21, 6, col)
    latin(label, 159 + i * 150, 358, 16, 87, col)
  }
  tile(42, dark, 512, 120)
  box(5, 5, 502, 110, ice, 3)
  latin('FERRY PIER   →', 256, 61, 56, 434, ice)
  tile(43, dark, 512, 120)
  box(5, 5, 502, 110, shell, 3)
  latin('SKY SHRINE   →', 256, 61, 56, 434, shell)
  tile(44, dark, 512, 120)
  box(5, 5, 502, 110, shell, 3)
  latin('←   EAST LIFT', 256, 61, 53, 449, shell)
  lineNames.forEach((name, i) => {
    const a = [
      ice,
      shell,
      '#ff964c',
      '#ffc2ec',
      ice,
      '#5bffd8',
      shell,
      shell,
      ice,
      '#ffa4ee',
      ice,
      ice,
      shell,
      ice,
      '#90e5ff',
      '#fed469',
      shell,
      '#ffaa48',
      shell,
    ][i]
    tile(45 + i, '#04111e', 560, 130)
    box(6, 6, 548, 118, a, 3)
    rect(16, 16, 85, 98, a)
    latin(String(i + 1).padStart(2, '0'), 59, 67, 48, 70, dark)
    latin(name.toUpperCase(), 326, 55, 51, 401, a)
    for (let j = 0; j < 19; j++) rect(128 + j * 21, 95, 15, 5, a)
  })
  tile(38, null, 220, 280)
  text('麺', 110, 132, 174, 199, dark)
  tile(39, null, 300, 200)
  latin('CAUTION', 150, 73, 61, 280, '#ffb32c')
  latin('MIND THE GAP', 150, 141, 30, 260, shell)
  const t = new T.CanvasTexture(sheet)
  t.anisotropy = 8
  return t
}
