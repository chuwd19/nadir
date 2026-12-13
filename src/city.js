import { V, TAU, random, clearOfFlight } from './flight.js'
import { Blocks, ink, iron, alloy, pearl, ice, teal, white, gold, red, fire, scale } from './blocks.js'

const r = random(316),
  choice = (arr) => arr[Math.floor(r(0, arr.length))]
const walls = [iron, iron, ink, alloy, alloy, pearl]
const neon = [ice, red, teal, gold, red, white, teal]
const rects = []
const gap = (x, z) => Math.hypot(x, z + 200)
function empty(x, z, w, d) {
  return !rects.some((a) => Math.abs(x - a.x) < (w + a.w) / 2 + 3 && Math.abs(z - a.z) < (d + a.d) / 2 + 3)
}

export function city(scene, mat) {
  const b = new Blocks()
  function spire(x, y, z, sign, w) {
    const h = r(0.5, 1.6) * w
    b.box(x, y + sign * h * 0.17, z, 1.15, h * 0.35, 1.15, iron, 6)
    b.box(x, y + sign * h * 0.47, z, 0.28, h * 0.96, 0.28, alloy)
    b.box(x, y + sign * h * 0.86, z, 0.09, h * 0.62, 0.09, pearl)
    for (let j = 0; j < 4; j++) b.box(x, y + sign * (0.2 + 0.13 * j) * h, z, 0.52, 0.28, 0.52, ink)
    b.light(x, y + sign * h * 1.17, z, red, 1.45, true)
    b.light(x, y + sign * h * 0.5, z, red, 1)
  }

  function tower(x, z, w, d, start, top, quality = 1, signID = -1, side = 0) {
    rects.push({ x, z, w, d })
    const sign = Math.sign(top - start),
      height = Math.abs(top - start)
    const y = (start + top) / 2
    const hue = choice(walls),
      neonHue = choice(neon),
      type = choice([1, 2, 4, 5])
    const px = r(-0.06, 0.06) * w,
      pz = r(-0.06, 0.06) * d
    b.box(x, y, z, w * 0.83, height, d * 0.84, hue, type)
    let offset = 0
    while (offset < height - 2) {
      const h = Math.min(height - offset, r(28, 88))
      const cy = start + (offset + h * 0.5) * sign
      const fw = w * r(0.86, 1.04),
        fd = d * r(0.87, 1.02)
      b.box(x + px, cy, z + pz, fw, h - 0.38, fd, choice(walls), choice([type, type, 1, 2, 3, 5]))
      b.box(x + px, cy - sign * (h * 0.5 - 1.3), z + pz, fw + 1.04, 2.46, fd + 1.04, ink, 6)
      if (r() > 0.41)
        b.box(
          x + px,
          cy - sign * (h * 0.5 - 1),
          z + pz,
          fw + 1.14,
          r(0.09, 0.24),
          fd + 1.14,
          scale(neonHue, 0.56),
          10,
        )
      if (quality > 0) {
        for (let corner = 0; corner < 4; corner++) {
          const sx = corner % 2 ? 1 : -1,
            sz = corner < 2 ? 1 : -1
          const ex = x + px + sx * fw * 0.48,
            ez = z + pz + sz * fd * 0.48
          b.box(ex, cy, ez, fw * 0.088, h, fd * 0.095, choice([ink, iron]), 6)
          if (r() > 0.68)
            b.box(ex + sx * fw * 0.044, cy, ez + sz * fd * 0.047, 0.16, h * r(0.17, 0.87), 0.18, neonHue, 10)
          if (r() > 0.71)
            b.light(ex + sx * fw * 0.05, cy - h * 0.5 + 1.2, ez + sz * fd * 0.053, red, 1.34, r() > 0.5)
        }
        // Deep inset mechanical storeys separating cantilevered habitable blocks.
        if (h > 18 && r() > 0.22) {
          const by = cy + h * 0.21
          b.box(x + px, by, z + pz, fw + 1.7, 3.2, fd + 1.7, iron, 6)
          for (const n of [-1, 1]) b.box(x + px, by + n * 1.68, z + pz, fw + 2.5, 0.23, fd + 2.5, alloy)
          if (r() > 0.51) b.box(x + px, by + 0.84, z + pz, fw + 1.8, 0.21, fd + 1.8, white, 8)
        }
        for (let j = 0; j < (quality === 1 ? 3 : 9); j++) {
          const angle = (j % 4) * Math.PI * 0.5,
            si = Math.round(Math.sin(angle)),
            co = Math.round(Math.cos(angle))
          const breadth = si ? fd : fw,
            depth = si ? fw : fd
          const u = r(-0.38, 0.38) * breadth
          const ax = x + px + co * u + si * depth * 0.49,
            az = z + pz - si * u + co * depth * 0.49
          const aw = r(0.09, 0.37) * breadth,
            ah = r(0.16, 0.95) * h,
            ad = r(0.85, 3)
          const ay = cy + r(-0.5, 0.5) * (h - ah)
          const moving = quality === 2 && r() > 0.84
          b.box(
            ax,
            ay,
            az,
            aw,
            ah,
            ad,
            choice(walls),
            moving ? 11 : choice([0, 1, 2, 6]),
            angle,
            r(),
            r(0.16, 0.54),
          )
          if (!moving && r() > 0.47) {
            b.box(ax + si * ad * 0.51, ay, az + co * ad * 0.51, aw * 0.8, 0.24, 0.2, choice(neon), 8, angle)
          }
        }
      }
      offset += h
    }
    // Large service trunks and inset lifts on the four elevations.
    if (quality > 0) {
      for (let j = 0; j < 4; j++) {
        const a = j * TAU * 0.25,
          co = Math.round(Math.cos(a)),
          si = Math.round(Math.sin(a))
        const broad = si ? d : w,
          depth = si ? w : d
        const t = r(-0.34, 0.34) * broad
        const loc = (u, v, q, sx, sy, sz, c, k = 0, seed = r(), speed = 0) =>
          b.box(
            x + co * (t + u) + si * (depth * 0.51 + q),
            v,
            z - si * (t + u) + co * (depth * 0.51 + q),
            sx,
            sy,
            sz,
            c,
            k,
            a,
            seed,
            speed,
          )
        const width = r(0.12, 0.24) * broad
        loc(0, y, 0, width, height + r(1, 8), 3, iron, 6)
        for (let m = -1; m <= 1; m += 2) {
          loc(m * width * 0.48, y, 1.2, 0.52, height + 3, 0.96, alloy)
          loc(m * width * 0.39, y, 1.59, 0.18, height, 0.16, ink)
        }
        if (j % 2 === 1 && quality > 1) {
          loc(0, y, 1.51, 0.09, height, 0.12, scale(neonHue, 0.56), 10)
          for (let q = -1; q <= 1; q++) {
            const s = r(),
              v = r(0.07, 0.22),
              yy = y + q * height * 0.27
            loc(0, yy, 2.05, width * 0.68, 6, 1.2, ink, 12, s, v)
            loc(0, yy, 2.68, width * 0.5, 0.78, 0.14, ice, 12, s, v)
          }
        }
        if (quality === 2) {
          for (let m = 0; m < 10; m++) {
            const off = r(-0.45, 0.45) * broad
            loc(
              off,
              y + r(-0.19, 0.19) * height,
              r(0.64, 1.9),
              r(0.12, 0.41),
              height * r(0.25, 0.62),
              r(0.25, 0.86),
              choice([ink, iron, alloy, alloy]),
            )
          }
          for (let m = 0; m < 7; m++) {
            const cy = y + r(-0.46, 0.46) * height
            for (let l = 0; l < 3; l++)
              loc(0, cy + l * 0.45, 1.62, width * 0.48, 0.11, 0.09, choice([white, teal, red]), 8)
          }
        }
      }
    }
    const n = quality > 0 ? 3 : 2
    let sy = top
    for (let i = 0; i < n; i++) {
      const sz = (1 - i / n) * 0.74,
        h = r(0.17, 0.77) * w
      b.box(x + px, sy + sign * h * 0.5, z + pz, w * sz, h, d * sz, choice(walls), choice([0, 2, 6]))
      b.box(
        x + px,
        sy,
        z + pz,
        w * sz + 0.45,
        0.45,
        d * sz + 0.45,
        choice([ink, iron, neonHue]),
        r() > 0.6 ? 8 : 0,
      )
      sy += sign * h
    }
    spire(x + px, sy, z + pz, sign, w)
    if (quality > 0) {
      for (let i = 0; i < 9; i++) {
        const tx = x + r(-0.42, 0.42) * w,
          tz = z + r(-0.42, 0.42) * d
        const h = r(0.13, 1) * w
        b.box(
          tx,
          top + sign * h * 0.5,
          tz,
          w * r(0.05, 0.24),
          h,
          d * r(0.05, 0.18),
          choice(walls),
          choice([6, 2, 0]),
        )
        if (i < 2) spire(tx, top + sign * h, tz, sign, w * 0.62)
      }
    }
    if (signID >= 0) {
      const a = side * TAU * 0.25,
        f = Math.sin(a),
        g = Math.cos(a)
      const hh = r(18, 38)
      const py = y + r(-0.36, 0.36) * height
      b.sign(
        x + f * ((f ? w : d) * 0.5 + 3.4),
        py,
        z + g * ((Math.abs(g) > 0.5 ? d : w) * 0.5 + 3.4),
        hh * 0.24,
        hh,
        a,
        signID,
        choice([fire, ice, white, red]),
      )
    }
  }

  // The canyon leading to the aperture. A mix of floor and ceiling roots
  // leaves a changing cutline down the middle of the view.
  tower(-54, 30, 31, 28, -410, 158, 2)
  tower(55, 14, 28, 37, 395, -119, 2)
  tower(-40, 72, 23, 23, 345, -79, 2)
  tower(37, 66, 20, 20, -280, 170, 2)
  tower(-69, -24, 36, 32, 400, -184, 2)
  tower(82, -32, 43, 39, -360, 128, 2)
  tower(-46, -58, 15, 19, -350, -8, 2)
  tower(49, -54, 20, 22, 330, 57, 2)
  tower(-74, -100, 32, 39, -330, 258, 2)
  tower(79, -112, 39, 38, 370, -102, 2)
  tower(-51, -133, 17, 25, 405, 50, 2)
  tower(87, -145, 21, 22, -396, 7, 2)
  tower(-94, -164, 28, 31, 340, -230, 2)
  tower(94, -171, 20, 14, -410, 235, 2)
  tower(-77, -228, 23, 42, -400, 22, 2)
  tower(103, -246, 44, 43, 335, -58, 2)
  tower(25, -292, 22, 23, 380, 60, 1)
  tower(-27, -299, 31, 35, -400, -3, 1)
  tower(8, -344, 15, 19, -345, 72, 1)
  tower(-17, -138, 14, 12, 360, 98, 1)
  tower(18, -85, 13, 10, -420, -74, 2)
  tower(-17, -31, 16, 15, -417, -92, 1)
  // Landmark signage is hand-set to frame the view through adjacent arches.
  b.sign(-32.8, 30, 34.7, 5.8, 25, 0.67, 3, red, 0.86)
  b.sign(35.6, 19, 15.4, 6.4, 27, -0.79, 0, ice, 0.88)
  b.sign(56.8, 43, -16, 9.6, 40, -0.6, 4, red)
  b.sign(-48, 15, -15, 6.8, 30, 0.86, 1, ice)
  b.sign(-53, 51, -80, 9.6, 43, 0.27, 6, red)
  b.sign(55, -6, -97, 8.6, 38, -0.27, 7, gold, 0.53)
  b.sign(-34, -24, 20, 5.5, 27, Math.PI * 0.5, 2, ice)
  b.sign(37, 74, 20, 7.1, 28, -Math.PI * 0.5, 11, gold)
  b.sign(-63, -71, -163, 9, 44, 1.78, 12, ice)
  b.sign(68, -143, -230, 14, 60, -1.27, 2, fire)
  b.sign(-63, -191, -212, 15, 56, 1.55, 14, red)
  // The second city hangs sideways over a sea of exhaust.
  for (let i = 0; i < 7; i++) {
    const x = 104 + i * 38
    const shift = Math.sin((i + 1) * 0.67)
    const y = -251 + i * 19
    const z = -86 + 35 * shift
    tower(x, z + 61, choice([28, 35]), 32, i % 2 ? 334 : -403, i % 2 ? y - 56 : 176, 2, i + 1, 2)
    if (i > 0) tower(x, z - 62, 28, 35, i % 2 ? -413 : 343, i % 2 ? y + 62 : y - 90, 2, 15 - i, 0)
    for (const s of [-1, 1]) {
      const by = y + s * r(32, 58)
      b.box(x, by, z, 23, 16, 121, alloy, 3)
      for (let j = 0; j < 8; j++) {
        const len = r(47, 97)
        const p = V(x + (j % 2 ? 7 : -7), by + r(-11, 11), z + 60 - len * 0.5)
        b.box(p.x, p.y, p.z, r(6, 11), r(3, 8), len, choice(walls), choice([1, 2, 6]))
        b.box(p.x, p.y, p.z - len * 0.5, 6, 0.41, 0.3, s < 0 ? red : ice, 8)
      }
    }
  }
  for (const [x, z, w, d, bot, top] of [
    [438, -18, 39, 72, -421, 215],
    [322, -26, 26, 36, 390, -255],
    [407, 89, 37, 41, 415, -277],
    [340, 166, 27, 23, -425, 268],
    [242, 49, 29, 35, 435, -236],
    [213, 218, 45, 33, -429, 240],
    [163, 100, 42, 37, 409, -61],
    [92, 251, 37, 49, 412, -132],
    [60, 111, 32, 21, -436, 156],
    [-64, 189, 43, 31, 416, -94],
    [-24, 247, 18, 23, -432, 204],
    [-69, 111, 43, 52, -437, 205],
  ])
    tower(x, z, w, d, bot, top, 2, r(0, 16) | 0, choice([0, 1, 2, 3]))
  // Fill the far field with several hundred distinct compound silhouettes.
  for (let k = 0; k < 2800; k++) {
    const x = r(-450, 801),
      z = r(-594, 576),
      w = r(12, 50),
      d = r(15, 52)
    const margin = 19 + Math.min(20, Math.abs(x - 180) * 0.067)
    if (!empty(x, z, w, d) || !clearOfFlight(x, z, w * 0.5 + margin, d * 0.5 + margin)) continue
    if (
      gap(x, z) < 109 ||
      (z > -170 && z < 106 && Math.abs(x) < 78) ||
      Math.hypot(x - 301, z - 110) < 88 ||
      (x > 60 && x < 370 && Math.abs(z + 76) < 70)
    )
      continue
    const inverted = r() < 0.42
    const quality = !clearOfFlight(x, z, 134, 134) ? 1 : 0
    const end = r(-182, 268) * (inverted ? -1 : 1)
    tower(
      x,
      z,
      w,
      d,
      inverted ? 433 : -438,
      end,
      quality,
      quality > 0 && r() > 0.52 ? r(0, 16) | 0 : -1,
      choice([0, 1, 2, 3]),
    )
    if (r() > 0.52) {
      const root = inverted ? -451 : 450
      const tip = end + (inverted ? -1 : 1) * r(113, 210)
      if (Math.abs(root - tip) > 85) tower(x, z, d * 0.86, w * 0.89, root, tip, 0)
    }
  }
  // Dark interlocking layers close the zenith and nadir.
  for (let j = 0; j < 1540; j++) {
    const x = r(-425, 737),
      y = j % 2 ? r(344, 514) : r(-568, -415),
      z = r(-516, 480)
    // Keep the load-bearing ribs on either side of the two freight bores.
    // Move complete silhouettes so the seeded skyline beyond stays unchanged.
    const pier = (w, h, d, c, type) => {
      const through = y < 0 && z + d / 2 > -7 && z - d / 2 < 61 && Math.abs(x + 3) < w / 2 + 16
      b.box(through ? -3 + Math.sign(x + 3) * (w / 2 + 17) : x, y, z, w, h, d, c, type)
    }
    pier(r(8, 34), r(25, 159), r(9, 34), choice(walls), choice([0, 1, 2, 4]))
    if (j % 6 === 0) pier(r(80, 215), r(4, 18), r(15, 38), choice(walls), 1)
  }
  // The lantern district is suspended between two counterweighted spines.
  // Leave open air under the footbridges and along the ferry's approach.
  for (const [x, z, w, d, top, light] of [
    [8.38, -0.22, 4.43, 14.21, 9.17, teal],
    [-15.33, 1.49, 4.4, 9.47, 13.8, fire],
  ]) {
    const s = Math.sign(x)
    b.box(x, top - 21, z, w, 42, d, iron, 2)
    b.box(x - s * 1.21, top - 12, z, w * 0.62, 24, d + 0.26, iron, 1)
    for (let j = 0; j < 8; j++) {
      const y = top - j * 5.4
      b.box(x, y, z, w + 0.46, 0.48, d + 0.58, ink, 6)
      b.box(x, y + 0.25, z, w + 0.48, 0.047, d + 0.63, j % 3 ? scale(light, 0.52) : scale(light, 0.3), 8)
      for (const sign of [1, -1]) {
        b.box(x + sign * 1.47, y - 2.6, z + d * 0.5 + 0.35, 0.21, 5.25, 0.39, alloy)
        b.box(x + sign * 1.47, y - 2.6, z + d * 0.5 + 0.56, 0.057, 2.9, 0.04, light, 10)
      }
    }
    for (let i = 0; i < 3; i++) {
      b.box(x, top - 42 - i * 3, z, w - i, 4, d - i * 4, iron, 1)
      b.light(x, top - 44 - i * 3, z + (d - i * 4) * 0.5, red, 0.62)
      b.box(x, top + 0.5, z + i * 2.3 - 2, 3.4, 1.08, 1.74, iron, 6)
    }
    b.box(x, top + 0.313, z, w + 0.48, 0.077, d + 0.63, iron, 6)
    b.sign(x, top - 6.13, z + d * 0.5 + 0.64, 2.57, 8.1, 0, s > 0 ? 5 : 7, light, 0.88)
    spire(x, top, z + 2.11, 1, 3)
    for (const a of [-1, 1]) {
      const start = V(x, top - 3, z + a * d * 0.4)
      const end = V(x + s * 26, top + 7, z + a * 18)
      b.cable(start, end, 5.5, 0.091)
      b.cable(start.clone().add(V(0, -0.9, 0)), end, 8, 0.053)
      b.beam(V(x, top - 18, z + a * 2), V(x + 26 * s, top - 35, z + a * 7), 0.91, 1.3, ink, 6)
    }
  }
  b.build(scene, mat)
}
