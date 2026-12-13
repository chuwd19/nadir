import * as T from 'three'
import { V, TAU, random, smoothstep } from '../flight.js'
import { atmosphere } from '../shaders.js'
import { blue, mint, amber, cream, steel, brass, black, flame, rot, transform } from './kit.js'

// Curved strips share the same travelling wave, including the fins, the
// whiskers, and individual threads trailing behind the forked tail.
function carpGeometry(stride = 1) {
  const positions = [],
    uv = [],
    parts = [],
    indices = []
  function sheet(part, w, h, fn) {
    if (stride > 1) {
      w = Math.max(3, Math.ceil(w / stride))
      if (h > 1) h = Math.max(3, Math.ceil(h / stride))
    }
    const start = parts.length
    for (let j = 0; j <= h; j++)
      for (let i = 0; i <= w; i++) {
        const u = i / w,
          v = j / h
        positions.push(...fn(u, v))
        uv.push(u, v)
        parts.push(part)
        const q = start + j * (w + 1) + i
        if (i < w && j < h) indices.push(q, q + 1, q + w + 1, q + 1, q + w + 2, q + w + 1)
      }
  }
  const sin = Math.sin,
    cos = Math.cos
  const profile = (u) => 0.16 + 3.95 * sin(Math.PI * u) ** 0.57 * (1.31 - u)
  sheet(0, 96, 64, (u, v) => [
    11 - u * 21,
    0.42 - u + sin(v * TAU) * profile(u),
    cos(v * TAU) * profile(u) * 0.79,
  ])
  for (const side of [-1, 1]) {
    sheet(1, 38, 21, (u, v) => [
      -9.3 - u * (6 + 7 * v + 1.2 * sin(Math.PI * u)),
      -0.52 + side * (u ** 0.85 * (0.4 + 6 * v + 1.8 * sin(v * 3.1)) + 0.44 * v),
      0.9 * u * side * cos(4 * v),
    ])
    sheet(2, 30, 20, (u, v) => [
      5.5 - v * 3.7 - u * (2 + 7 * v),
      -1 - u * (2.9 + v) - 0.6 * sin(u * 3),
      side * (2 + u * (4.7 - 2 * v)),
    ])
    sheet(2, 19, 14, (u, v) => [
      -1.3 - 2 * v - u * (1.4 + 4 * v),
      -1.4 - 2 * u,
      side * (1.14 + u * (2.7 - v)),
    ])
    for (const [i, x] of [8.71, 8.75, 8.82, 8.85].entries()) {
      const size = [0.68, 0.51, 0.32, 0.115][i]
      sheet(3 + i, 20, 13, (u, v) => [
        x + size * cos(u * TAU) * sin(Math.PI * v) + (i === 3 ? 0.12 : 0),
        0.58 + size * cos(Math.PI * v) + (i === 3 ? 0.14 : 0),
        side * (2.02 + i * 0.17 + 0.4 * size * sin(u * TAU) * sin(Math.PI * v)),
      ])
    }
    for (let i = 0; i < 3; i++)
      sheet(7, 46, 1, (u, v) => [
        10.85 + sin(u * 4.2) * 2.66 - u * u * (6 + i * 1.2),
        -0.072 - u * (1 + i * 0.5) + 0.96 * sin(u * 6) + 0.14 * v * (1 - u),
        side * (0.21 + u * (5 + i * 0.41)),
      ])
    for (let j = 0; j < 5; j++)
      sheet(7, 38, 1, (u, v) => [
        -10 - u * (16 + 1.45 * j),
        -0.5 + side * (j * 1.24 * sin(u * 2.25) + 0.6 * sin(u * 9 + j)) + 0.084 * v * (1 - u),
        0.2 * j + sin(5 * u + j) * 0.69,
      ])
  }
  sheet(2, 20, 40, (u, v) => {
    const p = 0.23 + v * 0.59
    return [
      11 - p * 21 - 4.8 * u,
      profile(p) + 0.1 + u * (0.53 + sin(Math.PI * v) * 2.45 + 0.41 * sin(12 * v)),
      0.44 * u * sin(6 * v),
    ]
  })
  const g = new T.BufferGeometry()
  g.setIndex(indices)
  for (const [key, data, size] of [
    ['position', positions, 3],
    ['uv', uv, 2],
    ['part', parts, 1],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(data, size))
  return g
}

function koi(k, nav, memory) {
  const { sin, cos } = Math
  const material = new T.ShaderMaterial({
    uniforms: k.uniforms,
    side: T.DoubleSide,
    vertexShader: `
     attribute float part;uniform float time;
     varying vec2 v;varying vec3 world,local;flat varying float kind;
     void main(){
       v=uv;kind=part;vec3 p=position;local=p;
       float f=max(0.,(11.-p.x)/23.);
       p.z+=2.68*f*f*sin(time*1.8+p.x*.207)+.36*sin(p.x*.15-time*.76);
       p.y+=.66*f*cos(p.x*.26+time*1.3);
       if(part==2.)p.y+=.84*uv.x*sin(time*2.+p.x*.6);
       if(part==7.)p.y+=.34*uv.x*cos(time*1.74+p.x*.69);
       #ifdef USE_INSTANCING
       p.z+=3.*f*f*sin(5.*time+p.x*.28+float(gl_InstanceID));
       p=(instanceMatrix*vec4(p,1.)).xyz;
       #endif
       world=(modelMatrix*vec4(p,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
    fragmentShader:
      atmosphere +
      `
     varying vec2 v;varying vec3 world,local;flat varying float kind;uniform float tide;
     void main(){
       vec3 n=normalize(cross(dFdx(world),dFdy(world)));
       float rim=pow(1.-abs(dot(n,normalize(cameraPosition-world))),2.);
       vec3 gold=vec3(2.35,.76,.122),aqua=vec3(.035,1.56,2.32);
       vec3 pearl=mix(vec3(.52,.91,1.09),vec3(1.17,.45,.54),tide);
       vec3 ink=vec3(.015,.048,.089);
       vec3 c;
       if(kind==0.){
         vec2 uv=v*vec2(28.,30.);
         uv.x+=.5*mod(floor(uv.y),2.);
         vec2 f=fract(uv)-.5;
         float mark=mistNoise(local.xy*.33+local.z*.13)+.23*mistNoise(local.xy*.91);
         float patches=smoothstep(.69,.745,mark);
         vec3 skin=mix(ink,pearl,smoothstep(.26,.51,mark));
         skin=mix(skin,vec3(1.23,.106,.014),patches);
         float L=.24+.44*(.5+.5*n.y)+.3*hash21(floor(uv))+.15*sin(f.x*4.);
         c=skin*L+gold*(1.-smoothstep(.035,.115,abs(f.x+.95*f.y*f.y-.23)))*.21*smoothstep(.15,.27,v.x);
         c+=aqua*(.76*rim+.35*smoothstep(.93,.97,sin(local.x*.82+time*1.42)));
         c+=gold*(1.-smoothstep(.003,.008,abs(v.x-.226+.024*sin(v.y*6.28))));
       }else if(kind<=2.){
          float ray=pow(.5+.5*cos(v.y*119.+sin(v.x*4.)*3.),8.);
          c=mix(vec3(.064,.11,.25),mix(aqua,gold,v.x),.16+.4*ray+.44*v.x*v.x);
          c+=gold*(.58*step(.976,v.x)+.5*step(.967,v.y));
       }else if(kind==3.)c=ink;else if(kind==4.)c=gold;else if(kind==5.)c=vec3(.001);
       else c=mix(gold,aqua,v.x);
       #ifdef USE_INSTANCING
       c=c*1.45+mix(aqua,gold,rim)*.54;
       #endif
       gl_FragColor=vec4(fogged(world,c*(kind==0.?.58:kind>=3.?.73:.42),1.),1.);
     }`,
  })
  shoal(k, nav, material, memory)
  const fish = new T.Mesh(carpGeometry(), material)
  k.root.add(fish)
  const lamp = k.lamp(3, 4, -92, amber, 1.6, 14)
  k.pads.push((t) => {
    const dt = t - memory.koi
    const feed = smoothstep(dt, 0, 4) * (1 - smoothstep(dt, 9, 17))
    const u = 0.127 * t
    fish.position.set(
      6 + 12 * sin(u) - feed * (12 * sin(u) + 9),
      10 + 2 * sin(2 * u) - feed * (5 + 2 * sin(2 * u)),
      -125 + 3.4 * cos(u) + feed * (25 - 3.4 * cos(u)),
    )
    fish.rotation.set(
      0.13 * sin(t),
      -0.32 * cos(u) * (1 - feed) - feed * 0.53,
      -0.12 * sin(u) - feed * 0.13,
      'YXZ',
    )
    lamp.power = 0.7 + feed * 3.1
  })
}

// The young carp swim a few metres ahead along Whalebone Way. They
// know the same bend and handrail positions as someone walking across.
function shoal(k, nav, material, memory) {
  const walk = nav.spans.find((s) => s.name === 'Whalebone Way')
  const path = new T.CatmullRomCurve3([
    V(-0.45, 1.62, -20),
    ...walk.pts.map((p) => V(p.x, 1.78, p.z)),
    V(-1, 2.64, -72),
    V(4, 4.45, -82),
    V(3, 6, -93),
    V(6, 7, -102),
  ])
  const samples = path.getSpacedPoints(400),
    length = path.getLength()
  const count = 14,
    school = new T.InstancedMesh(carpGeometry(5), material, count)
  school.boundingSphere = new T.Sphere(V(0, 4, -61), 49)
  k.root.add(school)
  const start = samples[0],
    point = V(),
    m = new T.Matrix4(),
    scale = V()
  const glow = k.lamp(0, 0, 0, mint, 1.17, 4.4)
  let sent = -200,
    last = 0,
    lead = 0,
    home = false
  k.actions.push({
    pos: V(start.x, 0, start.z),
    aim: start,
    range: 5.4,
    size: 1.13,
    sound: 'wish',
    text: 'Release the sky carp',
    active: () => lead === 0,
    use(t) {
      sent = t
      lead = 0.001
      return 'They swim to Tide Exchange. They’ll wait for you.'
    },
  })
  k.pads.push((t, p) => {
    const dt = Math.max(0, Math.min(0.125, t - last))
    last = t
    const age = t - sent
    if (lead > 0) {
      let next = 0
      if (Math.abs(p.x) < 9 && Math.abs(p.y - 1.63) < 3) {
        next = Math.max(0, -p.z - 19)
        if (next > 42) home = true
      }
      const goal = home || age > 45 ? length + 9 : Math.max(lead, next + 8.5)
      lead += Math.min(6.3 * dt, (goal - lead) * (1 - Math.exp(-dt * 1.78)))
      if (lead > length + 7) {
        if (home) memory.koi = t
        lead = 0
        home = false
        sent = -200
      }
    }
    for (let i = 0; i < count; i++) {
      const phase = i * 2.4
      const d = Math.max(0, lead - i * 0.48)
      const at = Math.min(398, Math.floor((d / length) * 400))
      const a = samples[at],
        b = samples[at + 1]
      point.lerpVectors(a, b, Math.min(1, (d / length) * 400 - at))
      const move = smoothstep(d, 0, 3.7)
      const u = phase + t * (1 + i * 0.017),
        radius = 0.68 + 0.18 * Math.sin(phase)
      const wide = 1 + smoothstep(d, 43, 57) * 2.67
      point.x += radius * Math.cos(u) * wide
      point.y += Math.sin(phase + t * 1.33) * 0.38 * wide + 0.5 * move
      point.z += radius * Math.sin(u) * (1 - move)
      const yaw = -u - Math.PI / 2,
        forward = Math.atan2(a.z - b.z, b.x - a.x)
      const turn = Math.atan2(
        Math.sin(yaw) * (1 - move) + Math.sin(forward) * move,
        Math.cos(yaw) * (1 - move) + Math.cos(forward) * move,
      )
      const size =
        (0.016 + 0.006 * Math.sin(phase)) *
        (1 - smoothstep(d, length - 7, length)) *
        smoothstep(point.distanceTo(p), 0.24, 0.84)
      m.makeRotationFromQuaternion(rot(0, turn, 0.19 * Math.cos(t * 1.33 + phase)))
      school.setMatrixAt(i, m.scale(scale.setScalar(size)).setPosition(point))
      if (i === 6) glow.pos.copy(point)
    }
    school.instanceMatrix.needsUpdate = true
  })
}

// A continuous field of drifting paper lights. No per-lantern uploads.
function drift(k, x, y, z, h, r, count, color, kind, memory) {
  const geo = new T.CylinderGeometry(0.12, 0.14, 0.36, 8)
  const seed = random(1924)
  const mat = new T.ShaderMaterial({
    uniforms: { ...k.uniforms, altitude: { value: h }, dye: { value: V(...color) }, surge: { value: 0 } },
    vertexShader: `
   uniform float time,altitude,surge;varying float heat;varying vec3 world;varying vec2 v;
   void main(){
    vec3 a=instanceMatrix[3].xyz;
    float t=fract(a.y+time*.039+surge*.43);
    float s=smoothstep(.0,.15,t)*(1.-smoothstep(.75,1.,t));
    vec3 p=position*(.54+fract(a.z*.7))*s;
    p.y+=t*altitude;
    float angle=surge*1.24+.15*sin(time*.28+a.y*15.);
    p.xz+=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*a.xz*(1.-.6*surge);
    world=(modelMatrix*vec4(p,1.)).xyz;
    heat=.48+.61*sin(a.y*56.+time*.9)*.32+surge*.38;
    v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
    fragmentShader:
      atmosphere +
      `
  uniform vec3 dye;varying float heat;varying vec3 world;varying vec2 v;
  void main(){float h=smoothstep(.02,.11,v.y)*(1.-smoothstep(.9,.98,v.y));gl_FragColor=vec4(fogged(world,dye*heat*(.12+h*(.83+.12*sin(v.y*72.))),1.),1.);}`,
  })
  const cloud = new T.InstancedMesh(geo, mat, count)
  cloud.position.set(x, y, z)
  for (let i = 0; i < count; i++) {
    const a = seed(0, TAU),
      d = seed(0.21, 1) * r
    cloud.setMatrixAt(i, transform(Math.cos(a) * d, seed(), Math.sin(a) * d))
  }
  cloud.boundingSphere = new T.Sphere(V(0, h * 0.5, 0), Math.hypot(r, h / 2) + 2)
  k.root.add(cloud)
  k.pads.push((t) => {
    const age = t - (memory[kind] ?? -40)
    mat.uniforms.surge.value = smoothstep(age, 0, 4) * (1 - smoothstep(age, 8, 18))
  })
}

export function terminal(k, nav, x, y, z, color, text, sound, use, angle = 0) {
  k.at(x, y, z, angle, () => {
    k.cyl(0, 0.12, 0, 0.88, 0.23, black)
    k.cyl(0, 0.56, 0, 0.46, 0.96, steel)
    k.cyl(0, 0.97, 0, 0.72, 0.135, brass)
    for (let j = 0; j < 4; j++) k.cyl(0, 0.32 + j * 0.16, 0, 0.48, 0.026, color, 4)
    k.ball(0, 1.41, 0, 0.29, 0.29, 0.29, color, 3)
    const ring = new T.Matrix4()
    k.part('ring', 0, 1.41, 0, 0.68, 0.68, 0.68, color, 1, 0, ring)
    k.part('ring', 0, 1.41, 0, 0.82, 0.82, 0.82, brass, 0, rot(0.71), ring)
    k.pads.push((t) => {
      ring
        .makeTranslation(x, y + 1.41 + 0.08 * Math.sin(t * 2), z)
        .multiply(new T.Matrix4().makeRotationY(t * 1.31))
        .multiply(new T.Matrix4().makeTranslation(-x, -y - 1.41, -z))
    })
  })
  nav.block(x - 0.355, x + 0.355, z - 0.355, z + 0.355, y)
  k.lamp(x, y + 1.61, z, color, 1.38, 5)
  k.sound(x, y + 1, z, 'coil', 4)
  const action = { text, sound, pos: V(x, y, z), range: 4.5, aim: V(x, y + 1.41, z), size: 0.65, use }
  k.actions.push(action)
  return action
}

export function tides(k, nav) {
  const memory = {
    koi: -30,
    bell: -30,
    rain: -30,
    pool: -30,
    sky: -30,
    iris: -30,
    song: 0,
    steam: -30,
    beacon: -30,
  }
  k.uniforms.tide = { value: 0 }
  k.memory = memory
  k.signal = (key, t) => {
    if (key === 'radio') {
      memory.song++
      memory.koi = t
    }
    if (key === 'bell') {
      memory.bell = t
      memory.rain = t
      memory.koi = t
    }
    if (key === 'tea') {
      memory.pool = t
    }
  }
  koi(k, nav, memory)
  drift(k, -2, 1, -103, 23, 15, 163, amber, 'koi', memory)
  drift(k, 0, 0.45, 92, 39, 14, 322, [1.83, 0.26, 0.53], 'rain', memory)
  drift(k, -75, -32, -168, 34, 14, 197, blue, 'pool', memory)
  drift(k, -79, 144, -208, 52, 40, 378, cream, 'sky', memory)
  drift(k, 96, 33, -77, 13, 16, 320, mint, 'garden', memory)
  drift(k, -97, 0, -72, 28, 13, 136, flame, 'bell', memory)
  const call = terminal(k, nav, 4, 0, -92, amber, 'Call the sky carp', 'carp', (t) => {
    memory.koi = t
    return memory.song
      ? 'The carp hums the tune from Radio Row.'
      : 'A brass scale warms under your hand. Above you, a fin turns.'
  })
  const above = V(4, 9, -111)
  k.actions.push({ ...call, range: 12, aim: above, size: 7.5 })
  k.pads.push((t) => {
    const f = t - memory.koi
    k.uniforms.tide.value = smoothstep(f, 0, 3) * (1 - smoothstep(f, 10, 17))
  })
  return memory
}
