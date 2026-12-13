import assert from 'node:assert/strict'

export async function verifyJourney(page) {
  const results = await page.evaluate(async () => {
    const { tour, viewAt, landing, localEye, chapters, vistas } = await import('/src/journey.js')
    const { language, tr } = await import('/src/locale.js')
    const { nav, camera, map, district } = street
    const f = nav.air.field,
      cam = camera.clone(),
      hits = [],
      unsafe = []
    let frames = 0
    for (const shot of tour) {
      for (let i = 0; i < shot.time * 12; i++) {
        viewAt(cam, 16 / 9, shot.start + i / 12)
        const p = localEye(cam)
        f.prepare(p, null)
        if (f.test(p, false, 0, 0.29)) hits.push([shot.name, i / 12, p.toArray()])
        frames++
      }
    }
    for (const label of map.places) {
      const [x, y, z, a, , hover] = landing(nav, label)
      const p = label.p.clone().set(x, y + 0.04, z)
      f.prepare(p, null)
      if (
        f.test(p, false, a) ||
        (!hover && nav.stand(x, z, y) == null) ||
        (hover && label.name !== 'Flight shaft')
      )
        unsafe.push(label.name)
    }
    const labels = [
      ...map.places.flatMap((q) => [q.name, q.info]),
      ...district.actions.map((q) => q.text),
      ...tour.map((q) => q.name),
      ...chapters.map((q) => q.name),
      ...vistas.map((q) => q[0]),
    ].filter(Boolean)
    language('zh')
    const missing = labels.filter((label) => tr(label) === label)
    language(street.state.prefs.lang)
    return { frames, hits, unsafe, missing, places: map.places.length, labels: labels.length }
  })
  assert.deepEqual(results.missing, [])
  assert.deepEqual(results.hits, [])
  assert.deepEqual(results.unsafe, [])
  console.log(
    'Tour clearance, atlas starts and Chinese labels passed',
    results.frames,
    results.places,
    results.labels,
  )
}
