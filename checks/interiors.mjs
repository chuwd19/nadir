import { checkGeometry } from './obstructions.mjs'
import assert from 'node:assert/strict'
import { checkClearance } from './survey.mjs'

export async function verifyInteriors(page) {
  const result = await page.evaluate(() => {
    const { nav, state, district } = street
    const { player } = state,
      h = district.house
    const steps = [],
      failed = [],
      cues = []
    const check = (test, message) => {
      if (!test) failed.push(message)
    }
    const tick = (dt) => {
      player.update(dt, null, (state.elapsed += dt))
      district.update(state.elapsed, player.pos.clone().add({ x: 0, y: 1.63, z: 0 }))
    }
    function advance(seconds) {
      for (let i = 0; i < Math.ceil(seconds * 12); i++) tick(1 / 12)
    }
    function pose(x, y, z, a = 0, b = 0) {
      player.pose(x, y, z, a, b)
      tick(0.04)
    }
    function use(needle, dir = 1) {
      const q = player.find()
      cues.push(q?.text || '-')
      check(
        q?.text.includes(needle),
        'Expected ' + needle + ', found ' + q?.text + ' at ' + player.pos.toArray(),
      )
      if (q) player.act(dir)
      advance(0.31)
    }
    // Follow each route in 8 cm increments. Use the real eye for door sensors.
    function walk(y, ...points) {
      let level = y
      pose(points[0][0], level, points[0][1])
      advance(1)
      for (let j = 1; j < points.length; j++) {
        const [x, z] = points[j - 1],
          [X, Z] = points[j]
        const n = Math.ceil(Math.hypot(X - x, Z - z) / 0.08)
        for (let i = 0; i <= n; i++) {
          const a = x + ((X - x) * i) / n,
            b = z + ((Z - z) * i) / n
          const next = nav.stand(a, b, level)
          if (next === null) {
            failed.push('No floor at ' + [a, level, b])
            return
          }
          level = next
          if (i % 4 === 0) {
            pose(a, level, b)
            tick(0.09)
            steps.push(['interior', a, level, b])
          }
        }
      }
    }
    const half = Math.PI / 2
    walk(0, [0.31, 0.48], [0.31, -6.3], [9.15, -6.3], [9.15, -12.37], [10.2, -13.3])
    check(nav.stand(12, -13.3, 0) === null, 'Apartment should be locked')
    pose(9.1, 0, -11.26, -half)
    use('courier')
    check(h.key, 'Courier repair')
    walk(0, [10.12, -13.3], [14.1, -13.3], [13.21, -13.41])
    use('last shift')
    walk(0, [13.9, -13.3], [9.16, -13.3], [9.16, -6.4], [6.45, -6.4])
    use('supper')
    pose(15.21, 0, -6.41)
    use('Drowned Sky')
    advance(3.3)
    check(district.uniforms.organ.value.w > 0.99, 'Projection failed')
    use('End the screening')
    walk(0, [6.45, -6.4], [17.1, -6.4], [17.1, -7.6], [21, -7.6])
    check(nav.acoustics(player.pos).amount === 0, 'Street acoustics')
    walk(0, [0.31, -19.9], [-13, -19.9], [-13, -67.85])
    walk(0, [-13, -31.81], [-27, -31.81], [-27, -55.51])
    check(nav.acoustics(player.pos).hall > 0.99, 'Missing hall acoustics')
    pose(-27, 0, -55.9)
    use('Wind Organ')
    advance(8.8)
    check(player.pos.y === 40, 'Express lift to organ')
    walk(40, [-27, -58.8], [-27, -55], [-34, -55], [-34, -34], [-27, -34])
    use('Wake')
    advance(4.5)
    check(h.power && district.uniforms.organ.value.x > 0.99, 'Organ failed to energise')
    walk(40, [-27, -34], [-20, -34], [-20, -55], [-27, -55], [-27, -58.8])
    use('Cloud Garden')
    advance(11)
    check(player.pos.y === 116, 'Garden floor')
    check(nav.stand(-27, -48, 116) === null, 'Glass crossing prematurely passable')
    pose(-25.43, 116, -56.16, Math.PI)
    use('glass keys')
    advance(2.3)
    check(nav.stand(-27, -48, 116) === null, 'Glass crossing incomplete')
    advance(1.43)
    walk(116, [-27, -58.8], [-27, -26.83])
    pose(-27, 116, -26.96, Math.PI)
    use('sun shutters')
    check(h.blinds, 'Shutters not raised')
    advance(5.6)
    use('Lower')
    walk(116, [-27, -26.96], [-27, -58.8])
    use('Wind Organ')
    advance(11)
    use('Cloud Garden', -1)
    advance(9)
    check(player.pos.y === 0, 'Express return')
    pose(-27, 40, -55.2)
    use('Call lift')
    advance(9)
    check(nav.stand(-27, -58.81, 40) === 40, 'Remote call')
    walk(0, [107, -80], [122, -80], [122, -83.5], [141.5, -83.5], [141.5, -75])
    pose(141.5, 4, -75, half)
    use('migration')
    check(state.elapsed - h.migration < 1, 'No migration')
    walk(4, [141.5, -75], [141.5, -66.5], [122, -66.5], [122, -70], [108, -70])
    return { steps, failed, cues }
  })
  console.log(result.steps.length, 'indoor samples', result.cues)
  assert.deepEqual(result.failed, [])
  assert.deepEqual(checkClearance(result.steps), {})
  await checkGeometry(
    page,
    result.steps.map(([, x, y, z]) => [x, y, z]),
  )
}
