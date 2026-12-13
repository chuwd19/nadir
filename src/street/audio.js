import { clamp, smoothstep } from '../flight.js'

// Each emitter contributes energy and a first moment in listener space.
// Keeping one stereo bus per sound gives a continuous blend between neighbours.
export function streetAudio({ ac, r, osc, atmosphere, filter, pan, gain, dry, wet, score = dry }) {
  const mix = gain(0, dry)
  const music = gain(0, score)
  const tail = gain(0.18, wet)
  mix.connect(tail)
  let inside = 0
  const walls = ac.createGain()
  walls.gain.value = 0
  mix.connect(walls)
  for (const [side, delay] of [
    [-0.76, 0.087],
    [0.71, 0.142],
  ]) {
    const tap = ac.createDelay()
    tap.delayTime.value = delay
    tap.connect(filter('lowpass', 2170, 0.51, pan(side, dry)))
    walls.connect(tap)
  }
  const channels = {}
  function channel(kind, power) {
    const p = pan(0, mix),
      bus = gain(0, p)
    channels[kind] = { p, bus, power }
    return bus
  }
  const stove = channel('stove', 0.092)
  const rain = channel('rain', 0.095)
  const coil = channel('coil', 0.027)
  const people = channel('voices', 0.072)
  const motor = channel('motor', 0.19)
  const drone = channel('drone', 0.027)
  const spring = channel('spring', 0.094)
  atmosphere(filter('bandpass', 2630, 0.83, spring))
  const wind = channel('wind', 0.23)
  const sluice = channel('sluice', 0.215)
  atmosphere(filter('bandpass', 510, 0.67, sluice))
  atmosphere(filter('highpass', 1750, 0.78, gain(0.4, sluice)))
  const tone = gain(0, mix),
    pressure = gain(0, mix)
  for (const [i, f] of [73.42, 110.07, 146.84, 220.38].entries()) {
    osc(f, gain(1 / (1 + i), pan(i % 2 ? 0.42 : -0.42, tone)))
    osc(f * 1.501, gain(0.39 / (1 + i), pressure), 'triangle')
  }
  atmosphere(filter('highpass', 4200, 0.7, gain(0.38, stove)))
  atmosphere(filter('bandpass', 2860, 0.67, stove))
  atmosphere(filter('bandpass', 920, 1.9, rain))
  atmosphere(filter('highpass', 5700, 0.73, gain(0.21, rain)))
  atmosphere(filter('lowpass', 340, 0.73, wind))
  atmosphere(filter('bandpass', 124, 1.73, motor))
  osc(59, gain(0.17, motor), 'triangle')
  const whirr = osc(153, gain(0.45, drone), 'triangle')
  osc(3.24, gain(4.6, whirr.frequency))
  osc(235, gain(0.19, drone))
  const buzz = filter('lowpass', 1600, 1.1, coil)
  osc(100, gain(0.6, buzz), 'sawtooth')
  osc(201, gain(0.29, buzz), 'square')
  atmosphere(filter('bandpass', 2130, 1.66, coil))

  // Render a loop of little impacts on the awnings and oil, and irregular
  // groups of conversational syllables with changing pitch and formants.
  function layer(length, to, fill) {
    const rate = 24000,
      buffer = ac.createBuffer(1, rate * length, rate)
    const data = buffer.getChannelData(0)
    const add = (t, d, fn) => {
      const start = Math.floor(t * rate),
        n = Math.floor(d * rate)
      for (let i = 0; i < n; i++) data[(start + i) % data.length] += fn(i / rate, i / n)
    }
    fill(add)
    const src = ac.createBufferSource()
    src.buffer = buffer
    src.loop = true
    src.connect(to)
    src.start()
  }
  for (const [count, dest, f, scale] of [
    [790, spring, 1460, 0.78],
    [460, stove, 4400, 1],
    [790, rain, 790, 0.79],
    [31, coil, 1970, 2.7],
  ]) {
    layer(4.72, dest, (add) => {
      for (let i = 0; i < count; i++) {
        const pitch = r(0.52, 1.6) * f,
          level = r(0.02, 0.47) * scale
        add(
          r(0, 4.72),
          r(0.009, 0.065),
          (s, u) => level * (Math.sin(s * pitch * 6.28) + r(-1, 1)) * (1 - u) ** 6,
        )
      }
    })
  }
  layer(13.8, filter('lowpass', 1160, 0.52, people), (add) => {
    for (const pitch of [116, 137, 185, 216, 151]) {
      let time = r(0, 1.8)
      while (time < 13.8) {
        const n = Math.floor(r(3, 10))
        for (let j = 0; j < n; j++) {
          const f = pitch * (r(0.94, 1.21) - j * 0.015),
            a = r(0.065, 0.235),
            duration = r(0.091, 0.246)
          const f1 = Math.round(r(280, 730) / f),
            f2 = Math.round(r(790, 1680) / f),
            bend = r(-0.12, 0.13)
          add(time, duration, (s, u) => {
            const p = s * f * Math.PI * 2 * (1 + bend * u)
            return (
              a *
              (Math.sin(p) +
                0.42 * Math.sin(2 * p) +
                0.71 * Math.sin(f1 * p) +
                0.33 * Math.sin(f2 * p) +
                0.25 * r(-1, 1)) *
              Math.sin(Math.PI * u) ** 1.2
            )
          })
          time += duration + r(-0.035, 0.08)
        }
        time += r(0.43, 2.44)
      }
    }
  })
  function impact(to, hz, amp, d, delay = 0, tone = false, slide = 1) {
    const t = ac.currentTime + delay
    const v = gain(0.00001, to)
    v.gain.setValueAtTime(0.00001, t)
    v.gain.exponentialRampToValueAtTime(amp, t + 0.004)
    v.gain.exponentialRampToValueAtTime(0.00001, t + d)
    const source = tone ? osc(hz, v) : atmosphere(filter('bandpass', hz, 1.63, v))
    if (tone) source.frequency.exponentialRampToValueAtTime(hz * slide, t + d)
    source.stop(t + d + 0.005)
  }
  let foot = 1,
    signal = 6
  function step(run, stair) {
    const to = pan(foot * 0.21, mix),
      power = (run ? 1.28 : 1) * r(0.82, 1.07)
    foot = -foot
    impact(to, r(99, 132), 0.104 * power, 0.214, 0, true, 0.41)
    impact(to, r(300, 480), 0.44 * power, 0.158)
    impact(to, r(1500, 3200), (0.14 - 0.095 * inside) * power, 0.24, 0.044)
    impact(to, stair ? 640 : 428, (stair ? 0.05 : 0.022) * power, 0.46, 0.023, true, 0.98)
    if (inside > 0.3) impact(to, 201, 0.06 * inside * power, 0.23, 0.012, true, 0.58)
    for (let i = 0; i < 6; i++)
      impact(to, r(2600, 6000), r(0.025, 0.093) * (1 - 0.93 * inside), 0.081, r(0.051, 0.132))
  }
  // Keep the twin turbines phase-continuous while the governor changes pitch.
  // Only the outside air is low-passed by the canopy.
  let craft = null
  const thrust = gain(0, mix),
    hiss = gain(0, mix)
  const port = osc(43, pan(-0.36, thrust))
  const starboard = osc(44, gain(0.59, pan(0.38, thrust)), 'triangle')
  const rotor = osc(147, gain(0.14, thrust))
  const wash = filter('bandpass', 520, 0.76, hiss)
  atmosphere(wash)
  atmosphere(filter('lowpass', 181, 0.84, gain(1.37, hiss)))
  osc(7.12, gain(2.3, rotor.frequency))
  function air(value) {
    if (!value && !craft) return
    craft = value
    const ramp = (param, x, t = 0.11) => param.setTargetAtTime(x, ac.currentTime, t)
    if (!craft) {
      ramp(thrust.gain, 0, 0.28)
      ramp(hiss.gain, 0, 0.21)
      return
    }
    const { drive, speed, power, boost, chase } = craft
    const load = power * 0.64 + Math.min(1, speed / 62) * 0.36
    const f = (drive ? 36 : 61) + (drive ? 43 : 79) * load
    ramp(port.frequency, f)
    ramp(starboard.frequency, f * 1.021 + 0.74, 0.16)
    ramp(rotor.frequency, f * (drive ? 3 : 4.5), 0.22)
    ramp(thrust.gain, (drive ? 0.04 : 0.021) + 0.038 * load + (boost ? 0.021 : 0))
    ramp(hiss.gain, (drive && !chase ? 0.054 : 0.127) * (0.38 + load * 2.2))
    ramp(wash.frequency, (drive ? 201 : 637) + load * (chase || !drive ? 1770 : 391))
  }
  const tune = [293.66, 440, 493.88, 0, 440, 329.63, 293.66]
  function event(kind, song = 0) {
    if (kind === 'heliograph') {
      impact(mix, 69, 0.094, 5.8, 0, true, 2.01)
      for (const [i, n] of [0, 7, 12, 14, 19, 23, 26, 28, 35, 31, 26, 19].entries()) {
        const p = pan(0.83 * Math.sin(i * 0.73), mix),
          f = 146.832 * 2 ** (n / 12)
        impact(p, f, 0.056, 5.7, 0.312 * i, true, 1.001)
        impact(p, 2.002 * f, 0.017, 2.76, 0.312 * i, true)
      }
      return
    }
    if (kind === 'sunbirds') {
      for (const [i, n] of [12, 7, 14, 19, 12, 7, 16, 14, 19, 24].entries()) {
        const p = pan(Math.cos(i * 2.3) * 0.74, mix)
        impact(
          p,
          489 * 2 ** (n / 12),
          0.041,
          0.49,
          0.159 * i + (i > 3 ? 0.42 : 0),
          true,
          i % 3 === 0 ? 1.85 : 0.81,
        )
      }
      return
    }
    if (kind === 'citrus') {
      impact(mix, 172, 0.087, 0.55, 0, true, 0.52)
      impact(mix, 2210, 0.31, 2.71, 0.57)
      for (let i = 0; i < 12; i++) impact(mix, 633 + i * 44, 0.032, 0.22, 0.61 + i * 0.094, true, 1.71)
      impact(mix, 1174.66, 0.039, 1.71, 2.07, true)
      return
    }
    if (kind === 'freight') {
      for (const [i, f] of [92, 124, 84, 57].entries()) {
        impact(pan(i % 2 ? 0.43 : -0.43, mix), f, 0.104, 1.31, i * 0.19, true, 0.44)
        impact(mix, f * 3, 0.48, 0.36, i * 0.19)
      }
      impact(mix, 640, 0.33, 1.17, 0.58)
      impact(mix, 47, 0.09, 3, 0.82, true, 2.41)
      return
    }
    if (kind === 'ignition' || kind === 'jet' || kind === 'blaze') {
      const car = kind === 'ignition'
      const delay = car ? 0.43 : 0
      if (car) impact(mix, 231, 0.44, 0.32, 0.24)
      impact(mix, car ? 46 : 87, 0.146, 1.55, delay, true, car ? 3.72 : 0.42)
      impact(mix, car ? 360 : 1900, 0.43, 0.7, delay)
      for (let i = 0; i < 11; i++)
        impact(pan(r(-0.7, 0.7), mix), r(780, 3600), 0.16, r(0.041, 0.179), delay + r(0.01, 0.31))
      return
    }
    if (kind === 'clamp' || kind === 'settle' || kind === 'buffer') {
      impact(mix, 115, 0.148, 0.49, 0, true, 0.32)
      impact(mix, 273, 0.62, 0.29)
      impact(mix, kind === 'settle' ? 1800 : 612, 0.27, 0.41, 0.067)
      if (kind === 'clamp') {
        for (const [i, f] of [659, 494, 988].entries()) impact(mix, f, 0.045, 1.14, 0.17 + i * 0.16, true)
        for (let i = 0; i < 8; i++)
          impact(
            pan(i % 2 ? 0.58 : -0.58, mix),
            r(1300, 2400),
            0.025,
            0.139,
            0.73 + i * 0.23 + i * i * 0.045,
            true,
            0.86,
          )
      }
      return
    }
    if (kind === 'wash' || kind === 'tether') {
      if (kind === 'wash') {
        for (let j = 0; j < 10; j++)
          impact(pan(Math.sin(j * 0.85) * 0.83, mix), r(940, 4100), 0.22, 1.33, 0.29 * j)
      } else {
        impact(mix, 58, 0.138, 4.55, 0.14, true, 2.51)
        for (let j = 0; j < 12; j++)
          impact(pan(j % 2 ? 0.7 : -0.7, mix), 440 * 2 ** (j / 12), 0.022, 0.49, j * 0.16 + 0.3, true)
      }
      return
    }
    if (kind === 'magnet' || kind === 'ring' || kind === 'lacquer') {
      const slow = kind !== 'ring'
      if (slow) impact(mix, kind === 'magnet' ? 320 : 1670, 0.46, 3.62)
      for (const [i, f] of [220, 329.63, 440, 659.25].entries()) {
        impact(
          pan((i - 1.5) * 0.35, mix),
          f,
          0.036,
          1.53,
          i * (slow ? 0.186 : 0.061),
          true,
          kind === 'magnet' ? 0.51 : 1.008,
        )
      }
      return
    }
    if (kind === 'tide') {
      for (const [i, frequency] of [
        130.813, 196, 293.665, 329.628, 493.88, 587.33, 659.255, 987.77,
      ].entries()) {
        const out = pan(Math.sin(i * 2.27) * 0.84, mix)
        const delay = i * 1.27
        impact(out, frequency, 0.11, 6.4, delay, true, 0.997)
        impact(out, frequency * 1.008, 0.079, 5.9, delay + 0.054, true)
        impact(out, frequency * 2.77, 0.038, 2.3, delay, true, 1.011)
        impact(out, frequency * 4.21, 0.017, 0.63, delay, true, 0.996)
      }
      return
    }
    if (kind === 'impellers') {
      // Two facing ranks, tuned in fifths, tilt toward the listener in turn.
      for (const [i, f] of [110, 164.81, 220, 277.18, 329.63, 440, 493.88, 554.37, 659.26, 880].entries()) {
        const out = pan(i % 2 ? 0.59 : -0.59, mix)
        impact(out, f, 0.073, 5.2, i * 0.28, true, 0.996)
        impact(out, f * 1.007, 0.043, 4.7, i * 0.28 + 0.06, true)
        impact(out, f * 3, 0.029, 0.91, i * 0.28, true, 1.08)
      }
      return
    }
    if (kind === 'migration') {
      for (let i = 0; i < 23; i++) {
        const out = pan(0.84 * Math.sin(i * 1.71), mix)
        const f = [146.83, 220, 246.94, 329.63, 440, 493.88, 587.33][i % 7]
        impact(out, f, 0.056, 4.76, i * 0.37, true, 1.49)
        impact(out, f * 3, 0.017, 1.22, i * 0.37 + 0.12, true, 1.016)
      }
      impact(mix, 143, 0.51, 9)
      return
    }
    if (kind === 'unseal' || kind === 'latch') {
      const open = kind === 'unseal'
      impact(mix, open ? 1800 : 660, 0.31, 0.7)
      impact(mix, 124, 0.074, 0.38, 0.014, true, open ? 2.41 : 0.56)
      impact(mix, 235, 0.31, 0.25, open ? 0.45 : 0.72)
      return
    }
    if (kind === 'windOrgan' || kind === 'shutters') {
      const raising = kind === 'shutters'
      for (let i = 0; i < 12; i++) {
        const out = pan((i % 2 ? 1 : -1) * (0.2 + 0.052 * i), mix)
        const lag = raising ? Math.floor(i / 2) * 0.27 : i * 0.18
        impact(out, raising ? 213 : 131, 0.32, 1.59, lag)
        impact(out, [73.42, 110, 146.83, 185, 220, 293.66][i % 6], 0.068, 5.5, lag, true, 1.007)
        if (raising) impact(out, 89, 0.122, 0.41, lag + 3.72, true, 0.52)
      }
      impact(mix, 42, 0.115, 7, 0.13, true, 2)
      return
    }
    if (kind === 'keys' || kind === 'archive' || kind === 'supper' || kind === 'relay') {
      const glass = kind === 'keys',
        bell = kind === 'supper'
      const pitches = glass
        ? [
            293.66, 440, 493.88, 587.33, 440, 329.63, 293.66, 220, 246.94, 329.63, 440, 493.88, 659.25,
            587.33, 880, 987.76,
          ]
        : bell
          ? [293.66, 440, 493.88, 880, 987.76]
          : kind === 'relay'
            ? [660, 330, 882, 1320]
            : tune
      for (const [i, h] of pitches.entries()) {
        if (!h) continue
        const p = pan((i % 2 ? 1 : -1) * (glass ? 0.62 : 0.23), mix)
        const lag = i * (glass ? 0.171 : bell ? 0.51 : kind === 'relay' ? 0.103 : 0.58)
        impact(p, h, 0.081, glass ? 2.45 : 4.8, lag, true, kind === 'relay' ? 1.39 : 0.998)
        impact(p, h * 2.016, 0.026, 1.31, lag, true)
        if (glass) impact(p, 235, 0.31, 0.31, lag + 1.07)
      }
      return
    }
    // The swifts answer the little radio across the valley, an octave
    // above its broadcast. The sky carp returns it in half time.
    if (kind === 'swifts' || (kind === 'carp' && song)) {
      const bird = kind === 'swifts'
      const phrase = song ? tune : [523, 392, 587]
      for (const [i, f] of phrase.entries()) {
        if (!f) continue
        const t = bird ? 1.27 + i * 0.212 : 1.07 + i * 0.586
        const hz = bird ? f * 2 : f * 0.5
        const channel = pan(0.53 * Math.cos(i * 0.95), mix)
        impact(channel, hz, bird ? 0.048 : 0.079, bird ? 0.68 : 3.18, t, true, bird ? 1.052 : 1.01)
        impact(channel, hz * 2.002, 0.026, bird ? 0.29 : 1.88, t + 0.032, true, 0.99)
      }
    }
    if (kind === 'swifts') {
      for (let i = 0; i < 24; i++) {
        const p = pan(Math.cos(i * 2.4) * 0.73, mix)
        const delay = i * 0.213 + r(0, 0.12),
          tone = r(1350, 2900)
        impact(p, tone, 0.021, 0.16, delay, true, 1.41)
        impact(p, tone * 1.14, 0.018, 0.18, delay + 0.09, true, 0.71)
      }
    } else if (kind === 'rainfall') {
      for (let i = 0; i < 14; i++) {
        impact(pan(r(-0.93, 0.93), mix), r(1200, 6000), 0.107, 2.17, i * 0.17)
        impact(mix, 440 * [1, 1.5, 2, 3][i % 4], 0.022, 0.36, i * 0.26, true, 1.04)
      }
      impact(mix, 260, 0.48, 5, 0.49)
    } else if (kind === 'carp' || kind === 'pool') {
      for (const [j, f] of [73.4, 110, 146.83, 220.25, 293.66, 441].entries()) {
        impact(mix, f, 0.077 / (1 + j * 0.37), 9, j * 0.104, true, kind === 'carp' ? 1.49 : 0.667)
        impact(mix, f * 3, 0.024, 5, 2 + j * 0.16, true, 0.86)
      }
      impact(mix, 485, 0.36, 3.9, 0.55)
    } else if (kind === 'bridge' || kind === 'engine') {
      for (let i = 0; i < 11; i++) {
        impact(mix, 154 + i * 12, 0.39, 0.82, i * 0.21)
        impact(mix, 94 + i * 2, 0.074, 0.78, i * 0.21, true, 0.48)
        impact(mix, 740 + i * 23, 0.022, 0.39, i * 0.21 + 0.062, true)
      }
      impact(mix, 37, 0.091, 6, 0.06, true, 3)
      impact(mix, 394, 0.53, 3.24, 2.45)
    } else if (['sky', 'windbell', 'wish'].includes(kind)) {
      const notes = [0, 7, 12, 16, 19, 21, 24, 28, 26, 19, 7, 14, 16, 21, 24, 31]
      for (let i = 0; i < notes.length; i++) {
        const p = pan(Math.sin(i * 0.92) * 0.71, mix)
        const base = kind === 'sky' ? 73.416 : 146.83
        impact(p, base * 2 ** (notes[i] / 12), 0.066, 4.36, i * (kind === 'sky' ? 0.27 : 0.138), true, 0.999)
      }
      if (kind === 'sky') impact(mix, 109, 0.55, 8, 0.01)
    } else if (kind === 'tram') {
      for (const [i, f] of [523, 392, 587].entries()) impact(mix, f, 0.068, 1.93, i * 0.212, true)
      impact(mix, 211, 0.39, 3, 0.51)
      impact(mix, 64, 0.069, 5, 0.61, true, 3.74)
    } else if (kind === 'bot') {
      for (const [i, f] of [587, 880, 784, 1175].entries())
        impact(mix, f, 0.046, 0.24, i * 0.129, true, i % 2 ? 0.91 : 1.25)
    } else if (kind === 'radio') {
      for (const [j, h] of tune.entries()) {
        if (h) impact(mix, h, 0.072, 1.02, j * 0.293, true, 0.997)
        impact(mix, 2500, 0.092, 0.36, j * 0.293)
      }
    } else if (kind === 'book') {
      impact(mix, 1800, 0.16, 0.51)
      impact(mix, 820, 0.19, 0.31, 0.234)
    } else if (kind === 'tea' || kind === 'stove') {
      for (let i = 0; i < 18; i++) impact(mix, r(1100, 3800), 0.12, r(0.12, 0.32), r(0.09, 0.81))
      impact(mix, kind === 'tea' ? 1740 : 1234, 0.041, 0.73, 0.88, true)
    } else if (kind === 'can') {
      for (let i = 0; i < 4; i++) {
        impact(mix, 420, 0.52, 0.31, i * 0.124)
        impact(mix, 1100 + i * 70, 0.042, 0.38, i * 0.124, true, 0.9)
      }
    } else if (kind === 'cat') {
      impact(mix, 621, 0.064, 0.44, 0, true, 1.86)
      impact(mix, 1035, 0.046, 0.41, 0.17, true, 0.67)
    } else if (kind === 'shrine') {
      for (const [j, h] of [146.83, 292, 436, 642, 797, 1029, 1453].entries())
        impact(mix, h, 0.216 / (1 + j), 9 - j * 0.55, 0, true)
      for (let i = 0; i < 14; i++)
        impact(mix, 293.66 * [1, 1.5, 2, 2.5, 3, 4][i % 6], 0.053, 2.71, 0.89 + i * 0.31, true)
    } else {
      const tones = kind === 'lift' ? [660, 495] : [440, 660, 880]
      for (const [i, f] of tones.entries()) impact(mix, f, 0.065, 1.47, 0.15 * i, true)
    }
  }
  // Silt Radio uses the same pulse as the floor lamps. Open the low-pass
  // and bring up the rim clicks near the club or the pirate transmitter.
  let below = 0,
    beat = -1,
    leak = 0,
    creak = 0
  const tunnel = gain(0, mix),
    groove = gain(0, music),
    bells = gain(0, mix)
  const roomTone = filter('lowpass', 320, 0.72, groove)
  const blades = filter('bandpass', 108, 1.71, tunnel)
  atmosphere(blades)
  osc(0.62, gain(29, blades.frequency))
  const shaft = osc(41, gain(0.15, tunnel), 'triangle')
  osc(0.31, gain(1.83, shaft.frequency))
  atmosphere(filter('bandpass', 710, 0.96, gain(0.084, tunnel)))
  const song = [0, 7, 10, 14, 17, 15, 7, 3]
  let radiant = 0,
    lastBell = -1
  function roots(pos, world, clock, cabin, riding) {
    const now = ac.currentTime
    radiant = smoothstep(pos.y, 570, 836)
    // A slow music box in the air above the cloud layer.
    const pulse = Math.floor(clock * 1.875)
    if (radiant > 0.05 && pulse !== lastBell) {
      lastBell = pulse
      const melody = [12, null, 19, 23, null, 26, 19, null, 14, 7, null, 19, null, 23, 24, null]
      const note = melody[pulse % 16]
      const base = [146.832, 110, 123.47, 98][Math.floor(pulse / 16) % 4]
      if (note !== null) {
        const out = pan(0.71 * Math.cos(pulse * 1.1), music)
        const f = base * 2 ** (note / 12),
          amp = 0.038 * radiant * (cabin ? 0.52 : 1)
        impact(out, f, amp, 3.9, 0, true, 1.0005)
        impact(out, f * 2.005, amp * 0.38, 2.36, 0.014, true)
        if (pulse % 4 === 0) impact(out, base, amp, 5.21, 0.031, true)
      }
    }
    below = smoothstep(-pos.y, 97, 1540)
    const low = smoothstep(-pos.y, 2520, 3120)
    const dist = Math.min(Math.hypot(pos.x - 19, pos.z - 65), Math.hypot(pos.x, pos.z - 194))
    const broadcast = world?.radio ? low * (0.26 + 0.74 * (1 - smoothstep(dist, 5, 52))) : 0
    const gainThrough = cabin ? 0.39 : 1
    const pressure = world?.pump ? 0.18 : 0
    tunnel.gain.setTargetAtTime(
      gainThrough * (below * (0.16 + pressure + low * 0.062) + (riding ? 0.14 : 0)),
      now,
      0.41,
    )
    bells.gain.setTargetAtTime(gainThrough * below, now, 0.45)
    groove.gain.setTargetAtTime(gainThrough * (0.28 * below + 0.19 * low + 0.57 * broadcast), now, 0.31)
    roomTone.frequency.setTargetAtTime(329 + low * 237 + broadcast * 2290, now, 0.33)
    if (below < 0.01) return
    const tick = Math.floor(clock * 3)
    if (tick !== beat) {
      beat = tick
      const step = tick % 16
      const key = [36.708, 36.708, 30.868, 32.703][Math.floor(tick / 16) % 4]
      if ([0, 3, 6, 10, 12].includes(step)) {
        impact(roomTone, key * (step === 6 ? 1.5 : 1), 0.18, 1.36, 0, true, 0.96)
        impact(roomTone, 107, 0.14, 0.41, 0, true, 0.21)
      }
      if (step % 4 === 2) {
        impact(roomTone, 311, 0.37, 0.23)
        impact(roomTone, 1700, 0.24, 0.24, 0.014)
      }
      if (step % 2) {
        const out = pan(Math.sin(0.78 * step) * 0.64, roomTone)
        impact(out, 4 * key * 2 ** (song[(step - 1) / 2] / 12), 0.064, 1.52, 0, true, 1.007)
        impact(out, 5210, 0.12, 0.12)
      }
    }
    if (now > leak) {
      const p = pan(r(-0.88, 0.88), bells)
      impact(p, r(780, 1530), 0.022, 0.26, 0, true, 1.91)
      impact(p, 2830, 0.11, 0.14, 0.034)
      leak = now + r(0.34, 2.06)
    }
    if (now > creak) {
      const p = pan(r(-0.85, 0.85), bells)
      for (const f of [76, 117, 311]) impact(p, f, 0.032, 4.8, 0, true, 0.54)
      impact(p, 171, 0.29, 4.6)
      creak = now + r(7, 19)
    }
  }
  function street(pos, yaw, sounds, riding, focus = 0, room = {}, world = null, clock = ac.currentTime) {
    const cabin = craft?.drive && !craft.chase
    roots(pos, world, clock, cabin, riding)
    inside = Math.max(room.amount || 0, cabin ? 0.94 : 0)
    const hall = room.hall || 0
    for (const c of Object.values(channels)) {
      c.sum = 0
      c.side = 0
    }
    for (const { pos: p, kind, range } of sounds) {
      const d = p.distanceTo(pos)
      if (d >= range) continue
      const c = channels[kind],
        weight = (1 - smoothstep(d, 0.8, range)) ** 2
      c.sum += weight
      c.side += (weight * ((p.x - pos.x) * Math.cos(yaw) - (p.z - pos.z) * Math.sin(yaw))) / Math.max(d, 0.7)
    }
    channels.motor.sum += riding ? 1 : 0
    channels.wind.sum += pos.y > 9 ? 0.61 : 0.13
    channels.wind.sum *= 1 - 0.985 * inside
    channels.wind.sum *= 1 - 0.45 * radiant
    channels.rain.sum += cabin ? 0.91 * (1 - (room.amount || 0)) : inside * 0.061
    channels.rain.sum *= 1 - radiant
    const t = ac.currentTime
    tail.gain.setTargetAtTime(0.18 - 0.12 * inside + 0.74 * hall, t, 0.21)
    walls.gain.setTargetAtTime(0.19 * hall, t, 0.2)
    tone.gain.setTargetAtTime(0.014 * inside + 0.018 * hall, t, 0.33)
    pressure.gain.setTargetAtTime(0.064 * (room.drive || 0), t, 1.2)
    for (const c of Object.values(channels)) {
      c.bus.gain.setTargetAtTime((1 - 0.46 * focus) * c.power * Math.sqrt(Math.min(c.sum, 1.28)), t, 0.114)
      c.p.pan.setTargetAtTime(0.86 * clamp(c.side / (c.sum + 0.001), -1, 1), t, 0.14)
    }
    if (t > signal && below < 0.64) {
      const at = pan(r(-0.85, 0.85), mix)
      for (const [i, h] of [587, 440, 493, 329].entries()) impact(at, h, 0.018, 2.43, 0.263 * i, true)
      signal = t + r(21, 38)
    }
  }
  function blend(active) {
    music.gain.setTargetAtTime(active ? 1 : 0, ac.currentTime, 0.16)
    mix.gain.setTargetAtTime(active ? 1 : 0, ac.currentTime, 0.153)
  }
  return {
    step,
    event,
    street,
    blend,
    air,
    depth: () => below,
    airSpeed: () => craft?.speed || 0,
    shelter: () => Math.max(inside, 0.73 * radiant),
  }
}
