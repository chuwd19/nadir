import assert from 'node:assert/strict'
export async function checkGeometry(page, points) {
  const hits = await page.evaluate((samples) => {
    const district = street.district,
      obstructions = new Set()
    // Check the walker's torso and eyes against actual static structures.
    for (const m of district.root.children) {
      if (!m.isInstancedMesh || m.instanceMatrix.usage !== 35044 || m.geometry.type !== 'BoxGeometry')
        continue
      const a = m.instanceMatrix.array
      for (let j = 0; j < a.length; j += 16) {
        const x = a[j + 12],
          y = a[j + 13],
          z = a[j + 14]
        const w = 0.5 * (Math.abs(a[j]) + Math.abs(a[j + 4]) + Math.abs(a[j + 8]))
        const h = 0.5 * (Math.abs(a[j + 1]) + Math.abs(a[j + 5]) + Math.abs(a[j + 9]))
        const d = 0.5 * (Math.abs(a[j + 2]) + Math.abs(a[j + 6]) + Math.abs(a[j + 10]))
        if (w < 0.025 || h < 0.025 || d < 0.025) continue
        for (const p of samples) {
          if (
            Math.abs(x - p[0]) > w + 0.04 ||
            Math.abs(z - p[2]) > d + 0.04 ||
            y - h > p[1] + 1.7 ||
            y + h < p[1] + 0.48
          )
            continue
          const dx = x - p[0],
            dy = y - Math.min(Math.max(p[1] + 0.48, y), p[1] + 1.7),
            dz = z - p[2]
          let inside = true
          for (let l = j; l < j + 12; l += 4) {
            const v = a[l],
              u = a[l + 1],
              r = a[l + 2]
            if (Math.abs(dx * v + dy * u + dz * r) > 0.5 * (v * v + u * u + r * r)) {
              inside = false
              break
            }
          }
          if (inside) {
            obstructions.add([x, y, z, w, h, d, ...p].map((x) => x.toFixed(2)).join(' '))
            break
          }
        }
      }
    }

    return [...obstructions]
  }, points)
  assert.deepEqual(hits, [])
}
