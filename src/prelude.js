import { L, tr, language, uiText } from './locale.js'
import { chapters, vistas } from './journey.js'
import './prelude.css'

const paths = {
  enter: 'M3 12h17m-7-7 7 7-7 7',
  auto: 'M4 17V7l11 5-11 5Zm12-9 5 4-5 4',
  map: 'm3 7 6-3 6 3 6-3v13l-6 3-6-3-6 3ZM9 4v13m6-10v13',
  settings: 'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8M7 4h4v4H7zm7 6h4v4h-4zM9 16h4v4H9z',
  sound: 'M3 10v4M7 6v12m5-15v18m5-14v10m4-7v4',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3q-8 9 0 18 8-9 0-18Z',
  left: 'm15 5-7 7 7 7',
  right: 'm9 5 7 7-7 7',
  down: 'm5 9 7 7 7-7',
  close: 'M5 5l14 14M19 5 5 19',
  screen: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  resume: 'm7 4 12 8-12 8Z',
  home: 'm3 11 9-8 9 8v10h-7v-7h-4v7H3z',
  pin: 'M12 22s7-8 7-13a7 7 0 0 0-14 0c0 5 7 13 7 13Zm3-13a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  card: 'M2 5h20v14H2zM6 10h12M6 14h8',
  drop: 'M5 4l7 7 7-7M5 11l7 7 7-7M5 22h14',
}
export const icon = (n) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[n] + '"/></svg>'
export const txt = (en, zh) => '<span data-en="' + en + '" data-zh="' + zh + '">' + en + '</span>'
const id = (x) => document.getElementById(x)
export const defaults = {
  lang: 'zh',
  bgm: true,
  music: 67,
  effects: 80,
  traffic: 17,
  rain: 100,
  bloom: 100,
  people: 100,
  look: 100,
  quality: 'auto',
  hud: 'full',
  cards: true,
}
const key = 'nadir.preferences.1'
export function preferences() {
  const prefs = { ...defaults }
  try {
    const old = JSON.parse(localStorage.getItem(key) || '{}')
    for (const k of Object.keys(defaults)) if (typeof old[k] === typeof defaults[k]) prefs[k] = old[k]
  } catch {}
  if (!['zh', 'en'].includes(prefs.lang)) prefs.lang = defaults.lang
  language(prefs.lang)
  return prefs
}
// A cut-metal wordmark with a shared horizon through the A and R.
const wordmark = `<svg id="wordmark" viewBox="0 0 547 86" aria-hidden="true" fill="currentColor">
<path d="M0 84V2H17L79 59V2H97V84H81L18 26V84ZM118 84 167 2H188L237 84H215L177.5 19 140 84ZM161 71l8-14h18l8 14Z"/>
<path fill-rule="evenodd" d="M258 2H317L352 30V56L317 84H258ZM277 18V68H311L332 51V35L311 18Z"/>
<path d="M380 2H400V84H380ZM431 84V2H521L544 21V42L524 58H517L547 84H519L471 42H515L524 35V25L515 18H450V84Z"/></svg>`
const btn = (i, name, en, zh) =>
  '<button id="' + i + '" data-tip="' + en + '|' + zh + '">' + icon(name) + '</button>'
const row = (i, name, en, zh) =>
  '<button class="menuRow" id="' + i + '">' + icon(name) + txt(en, zh) + icon('right') + '</button>'
const slider = (k, en, zh, max = 100, min = 0) =>
  `<label class="slider">${txt(en, zh)}<output id="${k}Val"></output><input type="range" id="pref-${k}" data-pref="${k}" min="${min}" max="${max}" step="1"></label>`
const options = (k, en, zh, items) =>
  `<div class="options">${txt(en, zh)}<div>${items.map(([v, a, b]) => '<button data-setting="' + k + '" data-value="' + v + '">' + txt(a, b) + '</button>').join('')}</div></div>`
const onoff = [
  [true, 'On', '开'],
  [false, 'Off', '关'],
]
export function mount(s) {
  document.body.insertAdjacentHTML(
    'beforeend',
    `
 ${btn('touchMenu', 'settings', 'Settings', '\u8bbe\u7f6e')}
 <canvas id="afterimage" aria-hidden="true"></canvas>
 <main id="prelude">
 <div class="upper"><div class="flag"><img src="./mark.svg" width="33" height="31" alt=""><i></i>${txt('VERTICAL METROPOLIS', '垂直都会')}</div>
 <div class="titleTools"><button id="musicToggle">${icon('sound')}<span id="bgmText"></span></button>
 <button id="language">${icon('globe')}<span></span></button>${btn('full', 'screen', 'Fullscreen', '全屏')}</div></div>
 <section class="opening"><div class="kicker"><b></b><strong>垂 城</strong><i></i><small>4,100 M</small></div>
 <h1 aria-label="NADIR · 垂城">${wordmark}</h1>
 <div id="choices">
 <button id="enter"><i></i><strong></strong>${icon('enter')}</button>
 ${row('tour', 'auto', 'Auto City View', '自动巡游')}
 ${row('choose', 'map', 'City Atlas', '城市地图')}
 ${row('options', 'settings', 'Settings', '设置')}
 </div>
 <button id="starting">${icon('pin')}<span></span></button>
 </section>
 <div class="sight"><span></span><b></b></div>
 <div class="lower"><div class="axis"><i></i><span>+900</span><b></b><span>−3200 M</span></div>
 <div class="sceneInfo"><div><small><i></i>${txt('LIVE VIEW', '实时视景')} &nbsp; <span id="pageNo"></span> / 04</small>
 <strong id="vista"></strong></div>${btn('prevView', 'left', 'Previous view', '上一景')}${btn('nextView', 'right', 'Next view', '下一景')}</div></div>
 </main>
 <div id="caption"><small></small><strong></strong></div>
 <div id="overlay" hidden><section id="panel" role="dialog" aria-modal="true" aria-labelledby="panelTitle">
 <div class="panelTop"><h2 id="panelTitle"></h2>${btn('return', 'close', 'Return (Esc)', '返回 (Esc)')}</div>
 <div id="pauseLinks">${row('continue', 'resume', 'Resume', '继续')}${row('swap', 'auto', 'Auto City View', '自动巡游')}${row('toTitle', 'home', 'Main Page', '主界面')}</div>
 <div id="controls">
 ${options('lang', 'Language', '语言', [
   ['en', 'English', 'English'],
   ['zh', '中文', '中文'],
 ])}
 <h3>${txt('Sound', '声音')}</h3>
 ${options('bgm', 'Background music', '背景音乐', onoff)}
 ${slider('music', 'Music volume', '音乐音量')}${slider('effects', 'City & effects', '环境与音效')}
 <h3>${txt('City', '城市')}</h3>
 ${slider('traffic', 'Flying vehicle density', '飞车密度')}${slider('people', 'Pedestrian pace', '行人步速', 160, 0)}
 ${slider('rain', 'Rain & particles', '降雨与粒子', 180)}${slider('bloom', 'Light bloom', '辉光', 170)}
 ${options('quality', 'Rendering', '画质', [
   ['eco', 'Eco', '节能'],
   ['auto', 'Auto', '自动'],
   ['high', 'High', '高'],
 ])}
 <h3>${txt('Camera & display', '镜头与显示')}</h3>
 ${slider('look', 'Look sensitivity', '视角灵敏度', 200, 15)}
 ${options('hud', 'Interface', '界面', [
   ['full', 'Full', '完整'],
   ['slim', 'Minimal', '精简'],
   ['off', 'Hidden', '隐藏'],
 ])}
 ${options('cards', 'District titles', '街区字幕', onoff)}
 <button id="restore">${txt('Reset settings', '恢复默认设置')}</button>
 </div></section></div>`,
  )
  document
    .querySelector('header')
    .insertAdjacentHTML(
      'afterbegin',
      '<div id="flightExit">' +
        btn('exitCinema', 'home', 'Main Page', '\u4e3b\u754c\u9762') +
        '<button id="backWalk">' +
        icon('left') +
        txt('Explore', '\u81ea\u7531\u63a2\u7d22') +
        '</button></div>',
    )
  document
    .querySelector('footer')
    .insertAdjacentHTML(
      'beforebegin',
      '<div id="orbitHint">' +
        txt('Drag to orbit   /   Scroll to zoom', '\u62d6\u52a8\u65cb\u8f6c   /   \u6eda\u8f6e\u7f29\u653e') +
        '</div>',
    )
  id('screen').before(
    Object.assign(document.createElement('button'), { id: 'pauseMenu', innerHTML: icon('settings') }),
  )
  id('pauseMenu').dataset.tip = 'Settings (Esc)|设置 (Esc)'
  const foot = document.querySelector('footer')
  foot.insertAdjacentHTML(
    'beforeend',
    `
 <div id="chapterList"><button id="chapters"><span></span>${icon('down')}</button><div id="flights" hidden></div></div>
 <button id="rate" data-tip="Flight speed|巡游速度"></button>${btn('cards', 'card', 'District titles', '街区字幕')}
 <button id="takeover">${icon('drop')}${txt('Explore here', '在此探索')}</button>`,
  )
  for (const [i, chapter] of [{ name: 'Grand Full Loop' }, ...chapters].entries()) {
    const b = document.createElement('button')
    b.dataset.chapter = i
    b.textContent = chapter.name
    id('flights').append(b)
  }
  const p = s.prefs
  function change(k, v) {
    p[k] = v
    try {
      localStorage.setItem(key, JSON.stringify(p))
    } catch {}
    if (k === 'lang') language(v)
    update()
    s.apply?.(k)
  }
  function update() {
    uiText()
    id('bgmText').textContent = L('BGM ' + (p.bgm ? 'On' : 'Off'), '音乐' + (p.bgm ? '开' : '关'))
    id('musicToggle').setAttribute('aria-pressed', p.bgm)
    id('language').lastChild.textContent = L('中文', 'EN')
    id('enter').querySelector('strong').textContent =
      s.visited && !s.start ? L('Resume', '继续探索') : L('Enter the City', '进入垂城')
    id('starting').lastChild.textContent =
      (s.visited && !s.start ? L('Resume', '继续') : L('Starting point', '起点')) +
      '  /  ' +
      tr(s.start?.name || (s.visited ? s.player.location : 'Lantern Walk'))
    id('panelTitle').textContent = s.home ? L('Settings', '设置') : L('Pause & settings', '暂停与设置')
    id('swap').querySelector('span').textContent = s.walk
      ? L('Auto City View', '自动巡游')
      : L('Explore', '自由探索')
    id('vista').textContent = tr(vistas[s.vista][0])
    id('pageNo').textContent = '0' + (s.vista + 1)
    for (const b of document.querySelectorAll('[data-setting]'))
      b.setAttribute('aria-pressed', String(p[b.dataset.setting]) === b.dataset.value)
    for (const x of document.querySelectorAll('[data-pref]')) {
      const k = x.dataset.pref
      x.value = p[k]
      id(k + 'Val').textContent = p[k] + '%'
      x.style.setProperty('--pct', (100 * (p[k] - Number(x.min))) / (Number(x.max) - Number(x.min)) + '%')
    }
    id('cards').setAttribute('aria-pressed', p.cards)
    document.body.dataset.hud = p.hud
    for (const [i, b] of [...id('flights').children].entries()) {
      b.textContent = i ? tr(chapters[i - 1].name) : tr('Grand Full Loop')
      b.setAttribute('aria-pressed', i === s.chapter)
    }
    id('chapters').firstChild.textContent = id('flights').children[s.chapter].textContent
  }
  id('language').onclick = () => change('lang', p.lang === 'en' ? 'zh' : 'en')
  id('musicToggle').onclick = () => change('bgm', !p.bgm)
  id('cards').onclick = () => change('cards', !p.cards)
  id('restore').onclick = () => {
    Object.assign(p, defaults)
    change('lang', defaults.lang)
    s.apply?.('quality')
  }
  for (const b of document.querySelectorAll('[data-setting]'))
    b.onclick = () =>
      change(
        b.dataset.setting,
        b.dataset.setting === 'bgm' || b.dataset.setting === 'cards'
          ? b.dataset.value === 'true'
          : b.dataset.value,
      )
  for (const x of document.querySelectorAll('[data-pref]')) x.oninput = () => change(x.dataset.pref, +x.value)
  update()
  return update
}
