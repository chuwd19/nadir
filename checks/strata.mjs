import assert from 'node:assert/strict'
import { checkGeometry } from './obstructions.mjs'

export async function verifyStrata(page) {
  const { paths, errors } = await page.evaluate(async () => {
    const { state, district, nav } = street
    const { player } = state,
      { air } = nav,
      p = player.pos
    const paths = [],
      errors = []
    function check(ok, s) {
      if (!ok) errors.push(s + ' at ' + p.toArray())
    }
    const { liftRoute, walkRoute } = await import('/src/breadcrumbs.js')
    const rides = liftRoute(nav.lifts, p.clone().set(0, -3148, 75), p.clone().set(-3, 258, -43))
    check(
      rides[0]?.lift.freight && rides.at(-1)?.lift.express && rides.at(-1).b.y === 258,
      'Transfer across the seam',
    )
    function sample(y, x, z) {
      const h = nav.stand(x, z, y)
      if (h == null || Math.abs(h - y) > 0.46) errors.push('No path at ' + [x, y, z])
      paths.push([x, y, z])
    }
    function walk(y, ...route) {
      for (let i = 1; i < route.length; i++) {
        const [x, z] = route[i - 1],
          [X, Z] = route[i]
        for (let j = 0; j < 1; j += 0.61 / Math.hypot(x - X, z - Z))
          sample(y, x + (X - x) * j, z + (Z - z) * j)
      }
    }
    function tick(sec) {
      for (let i = 0; i < Math.ceil(sec * 20); i++) {
        player.update(0.05, null, (state.elapsed += 0.05))
        if (i % 6 === 0) district.update(state.elapsed, p.clone())
      }
    }
    function pose(...v) {
      player.pose(...v)
      tick(0.4)
    }
    function use(name, sec, dir = 1) {
      const q = player.find()
      check(
        (dir < 0 ? q?.lift?.names[q.other] : q?.text)?.includes(name),
        'Expected ' + name + ' found ' + q?.text,
      )
      if (q) player.act(dir)
      tick(sec)
    }
    player.clear()
    player.reset()
    walk(0, [0, 0], [0, 10.26], [8, 10.26], [8, 16])
    walk(0, [0, 83], [2.6, 84], [2.6, 96], [0, 103], [0, 112])
    walk(
      -3200,
      [8, 14],
      [8, 8],
      [-5, 8],
      [-5, 52],
      [-2, 64],
      [-2, 82],
      [0, 88],
      [0, 108],
      [-12, 108],
      [-12, 142],
    )
    walk(-3200, [0, 65], [18, 65])
    walk(-3200, [8, 14], [8, 3], [-16.21, 3], [-16.21, -5])
    walk(-3200, [8, 3], [13, 3], [13, -166], [-13, -166], [-13, 3])
    for (const z of [-39, -94]) walk(-3200, [-13, z], [13, z])
    for (let j = 0; j <= 78; j++) {
      sample(-3200 + (j * 12) / 78, -16.21, -5 - j * 0.5)
      sample(-3200 + (j * 12) / 78, 16.21, -124 + j * 0.5)
    }
    walk(-3188, [-16.21, -44.5], [-16.21, -46], [-6, -46], [-6, -52])
    walk(-3188, [-16.21, -46], [-16.21, -76], [16.21, -76], [16.21, -85])
    walk(-3200, [-2, 81], [-46, 81], [-46, 72])
    walk(-3200, [-46, 81], [-44, 81], [-44, 136], [-62, 136])
    walk(-3200, [0, 102], [42, 102], [42, 178], [0, 178], [0, 192])
    walk(-3148, [0, 111], [0, 65])
    walk(-3096, [0, 111], [0, 62])
    walk(-3096, [0, 102], [42, 102], [42, 124], [58, 124], [58, 117])
    walk(-1480, [0, 111], [0, 110], [-20, 110], [-20, 101])
    walk(-284, [0, 111], [0, 97], [13, 97], [13, 49])
    for (const f of nav.paths.filter((a) => a.span === 'Coil Stair' || a.span === 'Sun line'))
      sample(f.h, f.x, f.z)
    for (let y of [-3200, -3148, -3096]) walk(y, [42, 102], [42, 145], [27, 145])
    for (const [x, y, z] of [
      [8, 888, -94],
      [-64, 888, -58.75],
      [82, 888, -48],
      [8, 900, -122],
      [98, 888, -92],
    ]) {
      const search = walkRoute(nav, p.clone().set(8, 888, 6), p.clone().set(x, y, z), x === 98 ? 3.75 : 1.16)
      let entry
      do {
        entry = search.next()
      } while (!entry.done)
      check(entry.value.length > 0, 'Meridian beacon ' + x + ' ' + y + ' ' + z)
    }
    walk(888, [8, 15], [8, -20.7], [2, -20.7], [2, -22])
    for (const f of nav.paths.filter((f) => f.span && f.h >= 888)) sample(f.h, f.x, f.z)
    walk(888, [2, -81], [2, -89.75], [8, -89.75], [8, -90.3])
    walk(
      888,
      [-65, -29],
      [-65, -49],
      [-63.46, -58.75],
      [-65, -76],
      [-65, -92.5],
      [-7, -92.5],
      [-7, -110],
      [-17, -110],
      [-17, -115],
    )
    walk(900, [-17, -158], [-17, -162], [33, -162], [33, -158])
    walk(900, [8, -162], [8, -122.4])
    walk(888, [33, -115], [33, -93], [81, -93], [81, -71], [89, -71], [89, -43], [82, -43], [82, -46])
    walk(888, [98, -78], [98, -88])
    // Walk both street and workshop lines of the canal, including the
    // cut through the pier below the hoist and both landings of Night Shift.
    const { riverLots } = await import('/src/quays.js')
    for (const { side: s, level, z } of riverLots) {
      for (const n of [-9, 0, 9]) {
        walk(-3200 + level, [s * 16.98, z + n], [s * 20.1, z + n])
        // The visible threshold must admit the pack, including the raised shutter.
        const jet = p.clone().set(s * 15.7, -3200 + level + 0.29, z + n)
        air.field.prepare(jet, null)
        for (let i = 15.7; i < 19.6; i += 0.13) {
          jet.x = s * i
          if (air.field.test(jet, false, 0)) {
            errors.push('Obstructed jetpack entrance at ' + jet.toArray())
            break
          }
        }
      }
      walk(-3200 + level, [s * 19.67, z - 12], [s * 19.67, z + 12])
    }
    walk(-3200, [19.54, -15], [19.54, -71])
    walk(-3200, [-19.54, -48], [-19.54, -170])
    walk(-3200, [-19.54, -47.65], [-24.876, -47.65], [-24.876, -49])
    for (let j = 0; j < 2; j++)
      for (let i = 0; i <= 40; i++) {
        sample(-3200 + j * 6 + i * 0.15, -24.876, -49 - j * 11.5 - (i * 9.5) / 40)
      }
    walk(-3194, [-24.876, -58.5], [-24.876, -59.5], [-19.47, -59.5], [-19.47, -69])
    walk(-3188, [-24.876, -70], [-24.876, -71.54], [-19.5, -71.54], [-19.5, -68.5], [-14.61, -68.5])
    walk(888, [-12, -51.6], [-64, -51.6])
    walk(888, [28, -52], [64, -52], [68, -54.5], [82, -45.4])
    const climb = p.clone().set(-24.876, -3200, -47.1)
    for (let i = 0; i < 250; i++) nav.slide(climb, 0, -0.1)
    check(climb.y === -3188, 'Quay stairs ascent')
    for (let i = 0; i < 250; i++) nav.slide(climb, 0, 0.1)
    check(climb.y === -3200, 'Quay stairs descent')
    for (const target of [
      [-21.4, -3194, -59.5],
      [0, -3188, -76],
      [-19.53, -3200, -158.5],
    ]) {
      const route = walkRoute(nav, p.clone().set(-1.38, -3200, 3.42), p.clone().set(...target), 1.16)
      let leg
      do {
        leg = route.next()
      } while (!leg.done)
      check(leg.value.length > 0, 'Bellwater beacon ' + target)
    }
    pose(-32, 888, -52.68, 0)
    use('Sound the glass', 0.35)
    for (const [x, z, name] of [
      [22, -26.5, 'Run the dye'],
      [-21.02, -59.5, 'Spin the ferry'],
      [-21.94, -92.5, 'Pollinate'],
      [-21.91, -125.5, 'Bleed the brass'],
      [-21.8, -158.5, 'Play the lost'],
    ]) {
      pose(x - Math.sign(x) * 2.52, -3200, z, (-Math.sign(x) * Math.PI) / 2)
      use(name, 0.41)
    }
    pose(8, 0, 14.7, Math.PI)
    use('The Roots', 32)
    check(p.y === -3200, 'Express descent')
    use('Lantern Walk', 32)
    use('Sun Orchard', 6, -1)
    check(p.y === 258, 'Sun Orchard')
    use('Meridian', 10, -1)
    check(p.y === 888, 'Meridian arrival')
    use('Sun Orchard', 10)
    use('Lantern Walk', 6)
    pose(8, 888, -90.3, 0)
    use('Unfold', 5.2)
    check(district.uniforms.solstice.value.x > 0.99 && district.depth.sunMail, 'Sun mirrors')
    pose(8, 900, -122.3, Math.PI)
    use('Turn the sun', 4)
    check(district.uniforms.solstice.value.x < 0.01, 'High Table return')
    pose(82, 888, -46, 0)
    use('Call the sunbirds', 0.7)
    check(state.elapsed - district.depth.whistle < 1, 'Sunbirds')
    pose(-63.46, 888, -58.75, Math.PI / 2)
    use('Press a glass', 0.7)
    check(state.elapsed - district.depth.juice < 1, 'Press')
    pose(98, 888, -88, 0, -0.11)
    use('Lumen', 2.2)
    check(air.active === 'car' && air.name === 'Lumen', 'Pier takeoff')
    use('Dock at Corona Pier', 3.6)
    check(!air.active && nav.ports[13].car?.name === 'Lumen', 'Pier docking')
    player.reset()
    pose(0, 0, 110.61, Math.PI)
    use('The Weir', 7)
    use('Drift Station', 16, -1)
    use('Graft Market', 19, -1)
    use('Spore Garden', 5, -1)
    use('The Roots', 5, -1)
    check(p.y === -3200, 'All freight stops')
    pose(17, -3200, 65, -Math.PI / 2)
    use('Broadcast', 0.4)
    check(district.depth.radio, 'Radio')
    pose(-61, -3200, 136, Math.PI / 2)
    use('Reverse', 0.4)
    check(district.depth.pump, 'Fan')
    pose(0, -3148, 65, 0)
    use('Sing', 0.4)
    check(state.elapsed - district.depth.bloom < 1, 'Bloom')
    pose(1, -3096, 76, -Math.PI / 2, 0.01)
    use('Tune', 0.4)
    check(state.elapsed - district.depth.chord < 1, 'Impellers')
    pose(-3.15, -3200, 3.1, 0)
    check(!district.depth.sunMail && state.elapsed - district.depth.tide < 1.4, 'Bellwater reply')
    use('Ring the tide bell', 0.4)
    check(state.elapsed - district.depth.tide < 1, 'Canal lanterns')
    pose(14, -3200, -52.39, -Math.PI / 2, -0.07)
    use('ginger broth', 1.1)
    check(!player.find()?.text?.includes('ginger broth'), 'Supper tray extends')
    const send = (code, type = 'keydown') => window.dispatchEvent(new KeyboardEvent(type, { code }))
    pose(-6, -3188, -52, 0, -0.12)
    use('Shrike', 2.2)
    check(air.name === 'Shrike' && air.active === 'car', 'Nine Bells departure')
    use('Dock at Nine Bells', 3.6)
    check(!air.active && nav.ports[12].car?.name === 'Shrike', 'Nine Bells docking')
    check(nav.stand(p.x, p.z, p.y) === -3188, 'Nine Bells exit')
    player.reset()
    pose(-6, 0, 14.7, 2.55, -0.1)
    use('Kestrel', 2.2)
    pose(0, 6, 145, 0, 0)
    send('ShiftLeft')
    send('KeyX')
    tick(57)
    send('KeyX', 'keyup')
    send('ShiftLeft', 'keyup')
    tick(1)
    check(air.active === 'car' && p.y < -3190, 'Boosted shaft descent')
    pose(-46, -3197, 63, 0, 0)
    use('Cinder Quay', 3.4)
    check(nav.ports[9].car?.name === 'Kestrel', 'Quay docking')
    send('KeyJ')
    send('KeyJ', 'keyup')
    tick(1)
    pose(-12, -3198, 142, 0, 0)
    tick(27)
    check(air.active === 'pack' && p.y > 0, 'Thermal return')
    player.reset()
    return { paths, errors }
  })
  assert.deepEqual(errors.slice(0, 24), [])
  await checkGeometry(page, paths)
  console.log(paths.length, 'strata samples, lift stops, machinery, car descent, thermal return passed')
}
