import { streetAudio } from './street/audio.js'
import { random, clamp, smoothstep } from './flight.js'

// All sound is synthesised locally. The engine wash follows the camera's
// descent while the chord changes and fly-bys run on the audio clock.
export function createSound(ac = new AudioContext(), arrangement) {
  const r = random(195)
  const gain = (v, to) => {
    const g = ac.createGain()
    g.gain.value = v
    g.connect(to)
    return g
  }
  const pan = (v, to) => {
    const p = ac.createStereoPanner()
    p.pan.value = v
    p.connect(to)
    return p
  }
  const filter = (type, hz, q, to) => {
    const f = ac.createBiquadFilter()
    f.type = type
    f.frequency.value = hz
    f.Q.value = q
    f.connect(to)
    return f
  }
  function noise(length, channels, decay = 0) {
    const b = ac.createBuffer(channels, Math.round(ac.sampleRate * length), ac.sampleRate)
    for (let j = 0; j < channels; j++) {
      const data = b.getChannelData(j)
      for (let i = 0; i < data.length; i++) data[i] = r(-1, 1) * Math.pow(1 - i / data.length, decay)
    }
    return b
  }
  const master = gain(0, ac.destination)
  const comp = ac.createDynamicsCompressor()
  comp.threshold.value = -17
  comp.knee.value = 18
  comp.ratio.value = 4.5
  comp.release.value = 0.42
  comp.connect(master)
  const dry = gain(0.82, comp)
  const room = ac.createConvolver()
  room.buffer = noise(5.3, 2, 3)
  room.connect(filter('lowpass', 5200, 0.15, comp))
  const wet = gain(0.77, room)
  const fx = gain(1, dry),
    fxRoom = gain(1, wet),
    score = gain(1, dry),
    scoreRoom = gain(1, wet)
  const space = gain(0.6, scoreRoom)
  space.connect(score)
  let traffic = 1
  function mix(settings) {
    const smooth = (bus, v) => bus.gain.setTargetAtTime(v, ac.currentTime, 0.05)
    for (const bus of [score, scoreRoom]) smooth(bus, settings.bgm ? settings.music / 80 : 0)
    for (const bus of [fx, fxRoom]) smooth(bus, settings.effects / 80)
    traffic = settings.traffic / 17
  }
  function touch(click = false) {
    if (!enabled) return
    const start = ac.currentTime
    for (const [hz, amp, decay] of click
      ? [
          [485, 0.061, 0.12],
          [970, 0.03, 0.24],
          [121, 0.06, 0.18],
        ]
      : [
          [791, 0.029, 0.062],
          [1582, 0.012, 0.051],
        ]) {
      const g = gain(0.00001, fx)
      const o = osc(hz, g)
      o.frequency.exponentialRampToValueAtTime(hz * (click ? 1.51 : 1.04), start + 0.036)
      g.gain.exponentialRampToValueAtTime(amp, start + 0.005)
      g.gain.exponentialRampToValueAtTime(0.00001, start + decay)
      o.stop(start + decay)
    }
  }
  const hiss = noise(6, 2)
  function atmosphere(to) {
    const s = ac.createBufferSource()
    s.buffer = hiss
    s.loop = true
    s.connect(to)
    s.start(ac.currentTime, r(0, 5.8))
    return s
  }
  // Only the air and passing traffic are behind the glass. Room sounds,
  // conversation and the music retain their high frequencies.
  const exterior = gain(1, fx)
  const glazing = filter('lowpass', 20000, 0.63, exterior)
  const wind = gain(0.19, glazing)
  const air = filter('lowpass', 375, 0.61, wind)
  atmosphere(air)
  atmosphere(filter('highpass', 3500, 0.45, gain(0.014, glazing)))
  atmosphere(filter('bandpass', 78, 0.8, gain(0.39, glazing)))
  const turbulence = gain(0.12, glazing)
  atmosphere(filter('bandpass', 172, 1.5, turbulence))
  function osc(hz, to, wave = 'sine') {
    const o = ac.createOscillator()
    o.type = wave
    o.frequency.value = hz
    o.connect(to)
    o.start(ac.currentTime)
    return o
  }
  const tones = [
    [38, 45, 53, 57, 60, 64],
    [34, 41, 50, 53, 57, 60],
    [31, 38, 48, 53, 57, 58],
    [34, 41, 48, 53, 57, 62],
    [29, 36, 48, 52, 55, 57],
    [33, 40, 48, 52, 55, 60],
  ]
  const hz = (n) => 440 * 2 ** ((n - 69) / 12)
  const padFilter = filter('lowpass', 620, 0.28, space)
  const voices = []
  for (let j = 0; j < 6; j++) {
    const g = gain([0.092, 0.052, 0.035, 0.024, 0.022, 0.022][j], padFilter)
    const pair = []
    for (let k = 0; k < 2; k++) {
      const o = osc(hz(tones[0][j]), pan(k ? 0.65 : -0.65, g), j === 0 ? 'sine' : 'triangle')
      o.detune.value = (k ? 1 : -1) * r(2.1, 7.1)
      osc(r(0.061, 0.19), gain(3.1, o.detune))
      pair.push(o)
    }
    voices.push({ pair, g })
  }
  const sub = gain(0.01, fx)
  osc(36.71, sub)
  osc(36.84, sub)
  const hum = gain(0.018, fx)
  for (let i = 0; i < 4; i++) {
    const o = osc(73.42 * (i + 1), gain(1 / (i + 1), hum), 'triangle')
    osc(0.13 + i * 0.12, gain(4, o.detune))
  }
  function flyby(side, power = 1, rush = 0) {
    const t = ac.currentTime,
      len = r(1.75, 4.3) / (1 + rush * 2.7)
    const p = pan(-side, glazing)
    p.pan.setValueAtTime(-side, t)
    p.pan.linearRampToValueAtTime(side, t + len)
    const v = gain(0.0001, p)
    v.gain.setValueAtTime(0.0001, t)
    v.gain.exponentialRampToValueAtTime(0.36 * power, t + len * 0.44)
    v.gain.exponentialRampToValueAtTime(0.0001, t + len)
    const f = filter('bandpass', r(430, 870), 1.6, v)
    f.frequency.setValueAtTime(f.frequency.value, t)
    f.frequency.linearRampToValueAtTime(104, t + len * 0.79)
    const s = atmosphere(f)
    s.stop(t + len)
    const o = osc(r(148, 245) * (1 + rush * 0.61), gain(0.071, v), 'triangle')
    o.frequency.setValueAtTime(o.frequency.value, t)
    o.frequency.exponentialRampToValueAtTime(62, t + len)
    o.stop(t + len)
  }
  function chime(n, level) {
    const t = ac.currentTime
    const g = pan(r(-0.73, 0.73), scoreRoom)
    g.connect(gain(0.38, score))
    for (const h of [1, 2.002, 3.006, 4.99]) {
      const v = gain(0.00001, g)
      v.gain.setValueAtTime(0.00001, t)
      v.gain.exponentialRampToValueAtTime(level / (h * h), t + 0.16)
      v.gain.exponentialRampToValueAtTime(0.00001, t + 7 / Math.sqrt(h))
      const o = osc(hz(n) * h, v)
      o.stop(t + 7)
    }
  }
  let lastChord = -1,
    nextTone = 0,
    nextPass = 1.6,
    enabled = false
  let stopTimer
  function set(active) {
    enabled = active
    clearTimeout(stopTimer)
    if (active && ac.state === 'suspended') ac.resume()
    master.gain.setTargetAtTime(active ? 0.84 : 0, ac.currentTime, active ? 0.49 : 0.068)
    if (!active) stopTimer = setTimeout(() => ac.suspend(), 500)
  }
  const local = streetAudio({ ac, r, osc, atmosphere, filter, pan, gain, dry: fx, wet: fxRoom, score })
  function update(t, walking = false) {
    if (!enabled) return
    local.blend(walking)
    const now = ac.currentTime
    const under = walking ? local.depth() : 0
    const inside = walking ? Math.max(local.shelter(), under * 0.83) : 0
    exterior.gain.setTargetAtTime(1 - 0.79 * inside, now, 0.165)
    glazing.frequency.setTargetAtTime(20000 * Math.pow(0.032, inside), now, 0.12)
    const deep = smoothstep(t, 20, 37) * (1 - smoothstep(t, 47, 64))
    const gate = Math.exp(-((t - 20) ** 2) / 6)
    const lift = smoothstep(t, 76, 90) * (1 - smoothstep(t, 92, 103))
    const speed = clamp(0.27 + deep * 0.68 + gate + lift * 0.64, 0, 1)
    sub.gain.setTargetAtTime(0.012 + 0.057 * deep + 0.087 * gate, now, 0.3)
    wind.gain.setTargetAtTime(0.12 + 0.29 * speed, now, 0.45)
    air.frequency.setTargetAtTime(186 + speed * 430, now, 0.45)
    hum.gain.setTargetAtTime(0.011 + 0.068 * gate + 0.017 * lift, now, 0.33)
    turbulence.gain.setTargetAtTime(0.057 + 0.12 * speed, now, 0.27)
    padFilter.frequency.setTargetAtTime(
      (395 + 360 * lift + 246 * Math.sin(t * 0.21)) * (1 - 0.84 * under),
      now,
      0.7,
    )
    const chord = [0, 1, 2, 0, 1, 5, 0, 2, 1, 4, 5, 0][Math.floor((walking ? now % 130 : t) / 11)]
    if (chord !== lastChord) {
      voices.forEach(({ g, pair }, i) => {
        g.gain.cancelScheduledValues(now)
        g.gain.setTargetAtTime(0.0001, now, 0.18)
        for (const o of pair) o.frequency.setValueAtTime(hz(tones[chord][i]), now + 0.63)
        g.gain.setTargetAtTime([0.092, 0.052, 0.035, 0.024, 0.022, 0.022][i], now + 0.67, 1.21)
      })
      lastChord = chord
    }
    if (traffic > 0 && now > nextPass && under < 0.88) {
      const rush = walking ? Math.min(1, local.airSpeed() / 64) : 0
      flyby(r() > 0.5 ? 1 : -1, (walking ? 0.46 : 1) * (r(0.55, 1.07) + speed * 0.56) + rush * 0.71, rush)
      nextPass = now + ((1 / Math.sqrt(traffic)) * (r(10.5, 21.3) * (1 - speed * 0.51))) / (1 + rush * 3.7)
    }
    if (now > nextTone && under < 0.61) {
      chime(tones[chord][r(2, 6) | 0] + (t > 93 ? 17 : 12), t > 93 ? 0.061 : 0.032)
      nextTone = now + r(2.5, 5.7) * (t > 93 ? 0.57 : 1)
    }
  }
  arrangement?.({ ac, dry, wet, pan, filter, gain, master, padFilter, hz, hiss })
  return { set, mix, touch, update, ...local, pass: flyby }
}
