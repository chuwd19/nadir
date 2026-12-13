import assert from 'node:assert/strict'

export async function verifyFlight(page) {
  const result = await page.evaluate(() => {
    const { state, nav, district, draw } = street
    const { player } = state,
      { air, ports } = nav
    const failures = [],
      events = []
    const check = (v, msg) => {
      if (!v) failures.push(msg + ' at ' + player.pos.toArray().map((n) => n.toFixed(2)))
    }
    const audio = { event: (s) => events.push(s) }
    const send = (code, type = 'keydown') => window.dispatchEvent(new KeyboardEvent(type, { code }))
    const press = (code) => {
      send(code)
      send(code, 'keyup')
    }
    const tick = (sec) => {
      for (let i = 0; i < Math.ceil(60 * sec); i++) {
        player.update(1 / 60, audio, (state.elapsed += 1 / 60))
        if (i % 5 === 0) district.update(state.elapsed, player.pos.clone().add({ x: 0, y: 1.63, z: 0 }))
      }
    }
    const pose = (...v) => {
      player.pose(...v)
      tick(0.35)
    }
    const hold = (code, sec) => {
      send(code)
      tick(sec)
      send(code, 'keyup')
    }
    function path(y, ...nodes) {
      for (let i = 1; i < nodes.length; i++) {
        const [x, z] = nodes[i - 1],
          [a, b] = nodes[i]
        for (let t = 0; t <= 1; t += 0.1 / Math.hypot(a - x, b - z)) {
          if (nav.stand(x + (a - x) * t, z + (b - z) * t, y) !== y) {
            failures.push('Disconnected pedestrian route at ' + [x, y, z, a, b, t])
            break
          }
        }
      }
    }
    player.clear()
    player.reset()
    path(0, [0.31, 0.48], [0.31, 9.5], [-9, 9.5], [-9, 15.9])
    path(0, [76, 64], [56, 64])
    path(32, [76, 64], [59, 64])
    path(144, [-104, -56], [-104, -49])
    path(144, [82, -93], [71.05, -93])
    tick(0.39)
    press('KeyG')
    draw()
    check(document.getElementById('bearing').textContent.includes('Kestrel'), 'locator')
    for (const b of ports) {
      const p = b.p.clone()
      p.y += 2.77
      air.field.prepare(p, b.car)
      check(!air.field.test(p, true, b.a), b.name + ' launch clearance')
    }
    pose(-6, 0, 14.7, 2.55, -0.1)
    check(player.find()?.text === 'Pilot Kestrel', 'board prompt')
    press('KeyE')
    tick(2)
    draw()
    check(air.active === 'car' && air.name === 'Kestrel' && !ports[0].car, 'ignition')
    check(air.field.test(player.pos, true, Math.PI) === null, 'launch clearance')
    press('KeyV')
    tick(0.5)
    check(air.chase, 'chase toggle')
    hold('KeyW', 0.98)
    check(player.pos.z > 32 && air.velocity.z > 18, 'forward thrust')
    tick(1)
    draw()
    check(air.velocity.length() < 0.38, 'hover brake')
    check(events.includes('ring'), 'ring trigger')
    press('KeyC')
    draw()
    check(!state.walk && air.active === 'car', 'film cutaway')
    press('KeyC')
    tick(0.05)
    check(state.walk && air.active === 'car', 'resume flight')
    pose(56, 3.3, 81, 0, 0)
    tick(0.64)
    check(ports[1].open > 0.96, 'shutters')
    hold('KeyW', 0.87)
    tick(1)
    check(Math.abs(player.pos.z - 64) < 3, 'fly into garage')
    check(player.find()?.service?.includes('turbines'), 'wash prompt')
    press('KeyQ')
    tick(0.42)
    check(ports[1].pulse > state.elapsed - 1 && air.active === 'car', 'service')
    press('KeyP')
    tick(3.4)
    draw()
    check(!air.active && ports[1].car?.root.visible, 'park')
    check(nav.stand(player.pos.x, player.pos.z, 0) === 0, 'exit walkable')
    check(JSON.parse(localStorage.getItem('nadir.air.v1'))?.[0][0] === 1, 'saved berth')
    check(player.find()?.text === 'Pilot Kestrel', 'reboard prompt')
    press('KeyE')
    tick(2)
    check(air.name === 'Kestrel' && air.active === 'car', 'reboard')
    for (const i of [3, 6]) {
      const b = ports[i]
      pose(b.p.x, b.p.y + 2.45, b.p.z, 0, 0)
      press('KeyQ')
      tick(1.6)
      check(air.phase === undefined && player.pos.distanceTo(b.p) < 2.5, 'service does not displace craft')
      press('KeyP')
      tick(3.3)
      check(!air.active && b.car?.name === 'Kestrel', 'service dock ' + b.name)
      press('KeyE')
      tick(2)
    }
    pose(56, 34.7, 64, Math.PI, 0)
    const paint = air.car?.color
    press('KeyQ')
    tick(0.4)
    check(air.car && paint !== air.car.color, 'lacquer')
    press('KeyX')
    hold('KeyX', 0.7)
    tick(3)
    check(!air.active && ports[2].car?.name === 'Kestrel', 'auto-capture')
    press('KeyE')
    tick(2)
    press('Home')
    tick(0.5)
    check(ports[2].car?.name === 'Kestrel', 'recover to last berth')
    press('KeyJ')
    tick(1.32)
    check(air.active === 'pack' && player.pos.y > 1.7, 'pack launch')
    press('KeyV')
    tick(0.62)
    draw()
    press('KeyJ')
    tick(1)
    check(!air.active && player.pos.y === 0, 'pack touchdown')
    pose(-15, 0, 45, 0, 0)
    press('KeyJ')
    tick(1.8)
    check(player.pos.y > 51, 'updraft')
    tick(2.4)
    check(player.pos.y > 86 && player.pos.y < 108, 'updraft peak')
    hold('Space', 0.8)
    check(player.pos.y > 94, 'climb')
    pose(56, 3, 64, Math.PI / 2, 0)
    send('ShiftLeft')
    hold('KeyW', 0.73)
    send('ShiftLeft', 'keyup')
    check(player.pos.x > 46 && player.pos.x < 51, 'boosted collision with hangar spine')
    press('Home')
    tick(0.4)
    check(
      ['jet', 'settle', 'clamp', 'magnet', 'ignition', 'blaze', 'buffer'].every((e) => events.includes(e)),
      'sound events',
    )
    return { failures, events }
  })
  console.log('Personal flight', result.events)
  assert.deepEqual(result.failures, [])
}
