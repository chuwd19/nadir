import * as T from 'three'
import { V, TAU, smoothstep, clamp } from '../flight.js'
import { atmosphere } from '../shaders.js'
import {
  black,
  slate,
  steel,
  bone,
  rust,
  brass,
  jade,
  wine,
  flame,
  blue,
  mint,
  amber,
  cream,
  violet,
  mul,
  rng as r,
  pick,
  rot,
  transform,
} from './kit.js'
import { plant, lantern } from './places.js'

function steam(k) {
  const geo = new T.PlaneGeometry(1, 1)
  const mat = new T.ShaderMaterial({
    uniforms: k.uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
   uniform float streetTime,unit,vapor;
   varying vec2 v;
   varying float seed,alpha;
   varying vec3 tint;
   void main(){
     seed=float(gl_InstanceID)*.618;
     vec3 p=instanceMatrix[3].xyz;
     float t=fract(streetTime*.465+seed);
     float s=.26+.88*t;
     p.x+=.26*t*sin(streetTime*1.32+seed*30.);
     float jet=p.z>35.?vapor:0.;
     p.y+=t*(1.7+3.1*jet);s*=1.+1.42*jet;
     p.z+=t*t*.47;
     vec4 at=modelViewMatrix*vec4(p,1.);
     alpha=.24*sin(t*3.14)*smoothstep(.09,.32,-at.z)*(1.-smoothstep(4.,13.,-at.z));
     tint=p.x>2.&&p.x<4.?vec3(.38,.69,.88):vec3(1.,.68,.41);
       if(instanceMatrix[3].y < -3100.){
         bool spray=instanceMatrix[3].y < -3202.;
         float u=fract(seed+streetTime*(spray?.24:.176));
         vec3 start=instanceMatrix[3].xyz;
         start.y+=u*(spray?2.64:4.12);
         start.x+=u*sin(seed*48.+1.5)*1.46;
         start.z+=(spray?2.67:1.1)*u+sin(seed*71.)*.63;
         at=modelViewMatrix*vec4(start,1.);
         alpha=(spray?.61:.32)*sin(u*3.14)*smoothstep(.28,1.7,-at.z)*(1.-smoothstep(19.,42.,-at.z));
         tint=spray?vec3(.31,.57,.467):vec3(.41,.46,.44);
         s=spray?2.96+u*3.81:.69+u*2.73;
       }
     at.xy+=position.xy*vec2(s,1.54*s)*unit;
     v=uv;
     gl_Position=projectionMatrix*at;
   }`,
    fragmentShader:
      atmosphere +
      `
   varying vec2 v;
   varying float seed,alpha;
   varying vec3 tint;
   void main(){
     vec2 f=v*3.2+vec2(seed*13.,-time*.44);
     float fog=mistNoise(f+.4*sin(f.yx*3.))+mistNoise(f*2.9)*.56;
     float a=alpha*smoothstep(.22,1.22,fog)*(1.-smoothstep(.14,.5,length(v-.5)));
     gl_FragColor=vec4(tint,a);
   }`,
  })
  k.uniforms.vapor = { value: 0 }
  k.pads.push((t) => {
    const d = t - k.memory.steam
    k.uniforms.vapor.value = d < 12 ? smoothstep(d, 0, 1) * (1 - smoothstep(d, 6, 12)) : 0
  })
  const cloud = new T.InstancedMesh(geo, mat, k.steam.length * 9)
  for (const [i, p] of k.steam.entries())
    for (let j = 0; j < 9; j++) cloud.setMatrixAt(i * 9 + j, transform(p.x, p.y, p.z))
  cloud.frustumCulled = false
  k.root.add(cloud)
}

// Little dispatchers patrol the walk and hover higher to let people pass.
export function courier(k, x, y, z, d, color) {
  const m = new T.Matrix4(),
    shade = new T.Matrix4()
  k.ball(0, 0, 0, 0.59, 0.43, 0.51, black, 0, 0, m)
  k.ball(0, 0.068, 0, 0.605, 0.35, 0.53, bone, 8, 0, m)
  k.box(0, -0.035, 0.214, 0.39, 0.146, 0.112, black, 0, 0, m)
  for (const s of [-1, 1]) {
    k.box(s * 0.082, -0.027, 0.275, 0.034, 0.075, 0.031, color, 1, 0, m)
    k.cyl(s * 0.319, -0.019, 0, 0.26, 0.137, steel, 0, 0, m)
    k.cyl(s * 0.319, -0.098, 0, 0.22, 0.032, color, 1, 0, m)
    k.cyl(s * 0.319, -0.13, 0, 0.132, 0.079, black, 0, 0, m)
  }
  k.cyl(0, 0.27, 0, 0.044, 0.17, brass, 0, 0, m)
  k.ball(0, 0.36, 0, 0.065, 0.065, 0.065, color, 3, 0, m)
  k.box(0, -0.28, 0, 0.285, 0.221, 0.24, rust, 0, 0, m)
  k.box(0, -0.28, 0, 0.05, 0.224, 0.245, brass, 0, 0, m)
  k.shadow(0, 0, 0, 1.24, 0.91, shade)
  const light = k.lamp(x, y, z, color, 0.53, 3.11)
  k.sound(x, y, z, 'drone', 5)
  const source = k.sounds.at(-1)
  const a = r(0, 6.28)
  let heading = 0,
    call = -100
  const anchor = V(),
    aim = V(),
    start = V(),
    dest = V()
  const message = [
    'The courier carries a single wet feather.',
    'The parcel is addressed to a street that no longer exists.',
    'A small projector plays the sound of waves.',
    'Someone has taped a paper sun over the serial number.',
  ]
  k.actions.push({
    pos: anchor,
    aim,
    size: 0.46,
    range: 6.8,
    sound: 'bot',
    text: 'Beckon the courier',
    active: () => k.uniforms.streetTime.value - call > 7,
    use(t, player) {
      call = t
      start.copy(aim)
      dest.copy(aim).sub(player)
      dest.y = 0
      dest.setLength(1.22).add(player)
      dest.y = y + 1.57
      return message[Math.abs(Math.floor(x + z)) % 4]
    },
  })
  k.pads.push((t, p) => {
    const phase = t * 0.172 + a,
      b = z + d * Math.sin(phase),
      c = x + 0.19 * Math.sin(phase * 3)
    const near = 1 - smoothstep(p.distanceTo(V(c, y + 1.47, b)), 0.49, 2.6)
    const h = y + 1.22 + 0.093 * Math.sin(t * 3 + a) + near * 1.19
    const dt = t - call
    aim.set(c, h, b)
    if (dt < 7) {
      const approach = smoothstep(dt, 0, 1.14),
        retreat = smoothstep(dt, 4, 7)
      const now = start.clone().lerp(dest, approach)
      now.y += 0.081 * Math.sin(7 * dt)
      aim.lerpVectors(now, aim, retreat)
    }
    anchor.set(aim.x, y, aim.z)
    const turn =
      (near > 0.11 || dt < 6 ? Math.atan2(p.x - aim.x, p.z - aim.z) : Math.cos(phase) > 0 ? 0 : Math.PI) -
      heading
    heading += clamp(Math.atan2(Math.sin(turn), Math.cos(turn)), -0.098, 0.098)
    m.makeRotationFromQuaternion(rot(-0.11 + 0.13 * near, heading, 0.12 * Math.cos(t * 2.3))).setPosition(
      aim.x,
      aim.y,
      aim.z,
    )
    shade.makeTranslation(aim.x, y, aim.z)
    light.pos.set(aim.x, aim.y - 0.24, aim.z)
    source.pos.copy(light.pos)
  })
}
export function cat(k, x, y, z, angle, col) {
  const body = transform(x, y, z, angle),
    head = new T.Matrix4(),
    tail = new T.Matrix4()
  k.ball(0, 0.21, 0, 0.34, 0.351, 0.48, steel, 8, 0, body)
  for (const s of [-1, 1]) {
    k.ball(0.131 * s, 0.131, -0.115, 0.166, 0.261, 0.259, black, 8, 0, body)
    k.cyl(0.086 * s, 0.142, 0.128, 0.08, 0.24, bone, 8, 0, body)
    k.ball(0.086 * s, 0.039, 0.166, 0.103, 0.082, 0.129, bone, 8, 0, body)
    k.part('cone', 0.113 * s, 0.14, 0, 0.13, 0.198, 0.094, steel, 0, rot(0, 0, -s * 0.23), head)
    k.part('cone', 0.113 * s, 0.137, 0.018, 0.072, 0.143, 0.084, col, 1, rot(0, 0, -s * 0.23), head)
    k.ball(0.071 * s, 0.002, 0.132, 0.052, 0.069, 0.019, col, 1, 0, head)
    for (let i = 0; i < 3; i++)
      k.bar(V(0.098 * s, -0.049, 0.124), V(0.231 * s, -0.034 - 0.022 * i, 0.147), 0.004, bone, 0, head)
  }
  k.cyl(0, 0.324, 0.14, 0.263, 0.038, col, 1, 0, body)
  k.ball(0, 0, 0, 0.363, 0.286, 0.282, black, 8, 0, head)
  k.ball(0, -0.05, 0.144, 0.027, 0.022, 0.021, cream, 1, 0, head)
  const chain = Array.from({ length: 10 }, (_, i) => {
    const m = new T.Matrix4()
    k.ball(0, 0, -0.035, 0.057, 0.057, 0.104, i > 7 ? col : i % 2 ? black : steel, i > 7 ? 1 : 0, 0, m)
    return m
  })
  let stroke = -10
  k.actions.push({
    pos: V(x, y, z),
    range: 2.62,
    aim: V(x, y + 0.4, z),
    size: 0.43,
    text: 'Pet the relay cat',
    sound: 'cat',
    use(t) {
      stroke = t
      return 'It purrs in three tones. A lift answers from below.'
    },
  })
  k.pads.push((t, eye) => {
    const near = 1 - smoothstep(eye.distanceTo(V(x, y + 0.4, z)), 1, 3)
    const a = Math.atan2(eye.x - x, eye.z - z) - angle
    const pet = 1 - smoothstep(t - stroke, 1, 2.5)
    head
      .copy(body)
      .multiply(
        transform(
          0,
          0.428 + pet * 0.046,
          0.128,
          near * clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.12, 1.12) + 0.25 * Math.sin(t),
        ),
      )
    head
      .multiply(tail.makeRotationX(-0.47 * near + 0.15 * Math.sin(t * 2)))
      .multiply(tail.makeRotationZ(pet * 0.43 + 0.11 * Math.sin(t * 2.8)))
    tail.copy(body).multiply(transform(0, 0.17, -0.22))
    for (const [i, m] of chain.entries()) {
      m.copy(tail).multiply(
        new T.Matrix4().makeRotationFromQuaternion(
          rot(0.24 * Math.cos(i * 0.42 + t * 1.25), 0.21 * Math.sin(t * 2.61 - i * 0.32)),
        ),
      )
      tail.copy(m).multiply(transform(0, 0, -0.067))
    }
  })
}

function shrine(k, nav) {
  const x = 14,
    z = -54,
    y = 12
  let last = -32
  const bell = new T.Matrix4()
  nav.block(x - 0.12, x + 0.12, z - 0.12, z + 0.12, y)
  for (const s of [-1, 1]) {
    const u = x + s * 2.47
    nav.block(u - 0.39, u + 0.39, z - 0.39, z + 0.39, y)
    k.cyl(u, y + 2.43, z, 0.38, 4.86, rust)
    for (const h of [0.25, 1.08, 3.89, 4.69]) k.cyl(u, y + h, z, 0.51, 0.19, brass)
    k.cyl(u, y + 0.43, z, 0.67, 0.86, black)
    k.cyl(u, y + 0.93, z, 0.52, 0.07, mint, 1)
    k.lamp(u, y + 2.4, z + 0.43, flame, 1.6, 7)
    k.wire(V(u, 16.63, z), V(u + s * 2, 15.28, -48), 0.66, 0.034)
    k.cyl(u + s * 2, 13.66, -48, 0.09, 3.32, brass)
    for (let i = 0; i < 7; i++) {
      const t = i / 6
      lantern(k, u + s * 2 * t, 16.25 - 1.35 * t - 2.64 * t * (1 - t), z + 6 * t, i % 3 ? flame : cream, 0.72)
    }
    for (let i = 0; i < 5; i++) {
      const px = x + s * (3.44 + i * 0.34),
        pz = -56 + i * 1.37
      plant(k, px, y, pz, r(1, 2.06))
      nav.block(px - 0.37, px + 0.37, pz - 0.37, pz + 0.37, y)
    }
    for (let j = 0; j < 12; j++) {
      const px = x + s * (1.28 + 0.149 * j)
      const h = r(0.39, 1.05)
      k.bar(V(px, 16.01, z), V(px, 16 - h, z), 0.012, brass)
      k.part('plane', px, 15.86 - h, z, 0.114, 0.34, 1, pick([jade, bone, rust]), 6)
    }
  }
  k.box(x, 16, z, 6.48, 0.2, 0.31, rust)
  k.box(x, 16.81, z, 7.04, 0.36, 0.55, wine)
  k.box(x, 17.03, z, 7.74, 0.123, 0.61, black)
  k.box(x, 17.108, z, 7.78, 0.046, 0.61, amber, 1)
  k.box(x, 16.48, z, 0.84, 1.42, 0.26, brass)
  k.card(x, 16.48, z + 0.139, 0.78, 1.26, 40)
  k.bar(V(0, 0, 0), V(0, -0.4, 0), 0.092, steel, 0, bell)
  k.part('taper', 0, -0.85, 0, 1.22, 1.11, 1.22, brass, 0, 0, bell)
  k.part('dome', 0, -0.343, 0, 0.93, 0.62, 0.93, brass, 0, 0, bell)
  for (let i = 0; i < 6; i++)
    k.cyl(0, -0.39 - 0.21 * i, 0, 0.99 + i * 0.071, 0.063, i === 5 ? amber : black, i === 5 ? 1 : 0, 0, bell)
  k.ball(0, -1.47, 0, 0.39, 0.39, 0.39, mint, 7, 0, bell)
  k.cyl(0, -1.96, 0, 0.056, 1.02, brass, 0, 0, bell)
  k.cyl(0, -2.56, 0, 0.139, 0.358, flame, 7, 0, bell)
  const aura = k.lamp(x, 14.5, z, mint, 1, 8)
  k.actions.push({
    pos: V(x, 12, z + 0.64),
    range: 3.25,
    aim: V(x, 13.88, z),
    size: 1.1,
    ritual: 'bell',
    text: 'Ring the wind bell',
    sound: 'shrine',
    use(t) {
      last = t
      return 'The paper rays remember the way up.'
    },
  })
  k.pads.push((t) => {
    const d = t - last
    bell
      .makeRotationZ(0.03 * Math.sin(t * 1.1) + Math.sin(4 * d) * 0.53 * Math.exp(-d * 0.64))
      .setPosition(x, 16, z)
    aura.power = 1 + Math.exp(-d * 0.37) * (2 + Math.cos(5 * d))
  })
  // Paired folding fins follow the tangent of a flock's rising spiral.
  for (let i = 0; i < 84; i++) {
    const body = new T.Matrix4(),
      fins = [new T.Matrix4(), new T.Matrix4()]
    const c = pick([mint, cream, amber, blue]),
      w = r(0.71, 1.46),
      phase = r(0, TAU),
      side = i % 2 ? -1 : 1
    k.ball(0, 0, 0, 0.124, 0.095, 0.51, c, 1, 0, body)
    k.bar(V(0, 0, -0.18), V(0, -0.051, -0.78), 0.018, c, 1, body)
    for (const [j, m] of fins.entries()) {
      const s = j ? 1 : -1
      k.part(
        'cone',
        s * 0.251,
        0,
        -0.074,
        0.431,
        0.54,
        0.039,
        mul(c, 0.62),
        1,
        rot(Math.PI / 2, 0, -s * 1.57),
        m,
      )
      k.bar(V(0, 0, 0.17), V(0.5 * s, 0, -0.082), 0.02, c, 1, m)
    }
    const m = new T.Matrix4()
    k.pads.push((t) => {
      const since = t - Math.max(last, k.memory.bell) - i * 0.053
      const rise = smoothstep(since, 0, 6.74) * (1 - smoothstep(since, 9, 18))
      const a = t * (0.31 + 0.025 * side) + phase + rise * side * 3.8
      const radius = 7 + 4 * Math.sin(phase * 3) + Math.sin(a * 0.47)
      const b = i < 58
      const px = (b ? x : 6) + radius * Math.sin(a)
      const pz = (b ? -68 : -35) + radius * Math.cos(a) + (b ? 9 * rise : 0)
      const py = (b ? 10.4 : 4.8) + 3.6 * Math.sin(a + phase) + (b ? rise * (23 + phase) : 0)
      body
        .makeRotationFromQuaternion(rot(-rise * 0.68, Math.PI / 2 + a, 0.34 * Math.cos(a)))
        .setPosition(px, py, pz)
        .scale(V(w, w, w))
      for (const [j, f] of fins.entries())
        f.copy(body).multiply(m.makeRotationZ((j ? 1 : -1) * (0.19 + 0.64 * Math.sin(5.1 * t + phase))))
    })
  }
}

export function life(k, nav) {
  steam(k)
  shrine(k, nav)
  for (const z of [-11.4, 2.16]) {
    k.box(3.03, 0.47, z, 0.75, 0.94, 0.89, slate)
    k.box(3.03, 0.911, z, 0.78, 0.059, 0.92, brass)
    nav.block(2.65, 3.41, z - 0.45, z + 0.45, 0)
    cat(k, 3, 0.944, z, -1.22, z < 0 ? amber : mint)
  }
  cat(k, -21.41, 0.8, -12, -1.2, blue)
  for (const args of [
    [1.94, 0, -12.36, 3.74, amber],
    [-22.44, 0, -4, 6.4, blue],
    [21.48, 0, -7, 6, cream],
    [14.71, 12, -32, 9, flame],
    [22, -14, -12, 9, violet],
  ])
    courier(k, ...args)
}
