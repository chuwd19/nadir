import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { V, random, TAU } from './flight.js'
import { lanes } from './machines.js'
import { ice, teal, fire, red, gold, white, scale } from './blocks.js'
import { atmosphere } from './shaders.js'

const r = random(1321),
  choose = (a) => a[Math.floor(r(0, a.length))]
const samples = 128

function trafficNetwork() {
  // Curves are sampled at equal arc intervals for even speed on tight turns.
  function route(nodes, color, spacing = 9, size = 1, velocity = 19) {
    lanes.push({ points: nodes.map((p) => V(...p)), color, spacing, size, velocity })
  }
  route(
    [
      [-31, 14, 129],
      [-23, 7, 32],
      [-26, 8, -27],
      [-14, 3, -92],
      [-20, 21, -176],
      [-39, 21, -286],
    ],
    red,
    9,
    0.99,
    24,
  )
  route(
    [
      [32, -17, -274],
      [19, -6, -182],
      [12, 13, -98],
      [16, 24, -62],
      [24, 27, 14],
      [26, 38, 96],
    ],
    ice,
    11,
    0.86,
    25,
  )
  route(
    [
      [-112, 22, -22],
      [-52, 25, -21],
      [-7, 21, -33],
      [55, 25, -16],
      [153, 66, 74],
    ],
    fire,
    10,
    0.8,
    20,
  )
  route(
    [
      [142, 41, -7],
      [63, 36, -12],
      [14, 38, -47],
      [-49, 49, -65],
      [-139, 89, -44],
    ],
    ice,
    12,
    0.8,
    28,
  )
  route(
    [
      [183, -38, -98],
      [56, -27, -38],
      [-10, -23, -5],
      [-101, -17, 6],
    ],
    white,
    7,
    1.2,
    28,
  )
  route(
    [
      [-110, 62, 34],
      [-19, 49, 31],
      [26, 43, 2],
      [51, 13, -75],
      [84, -46, -142],
    ],
    red,
    16,
    1.42,
    15,
  )
  route(
    [
      [-108, 27, 6],
      [-45, 23, 8],
      [-11, 15, 21],
      [24, 14, 38],
      [83, 33, 75],
    ],
    gold,
    28,
    1.5,
    14,
  )
  route(
    [
      [-94, 1, -186],
      [-31, 24, -191],
      [28, 22, -211],
      [105, 6, -220],
    ],
    ice,
    8,
  )
  for (let k = 0; k < 2; k++) {
    const cx = k ? 301 : 0,
      cz = k ? 110 : -200
    for (let i = 0; i < 3; i++) {
      const offset = r(0, TAU),
        radius = r(30, 49)
      const nodes = []
      for (let j = 0; j < 48; j++) {
        const a = offset + j * 0.23
        const y = k ? -160 + j * 10 : 106 - j * 10
        nodes.push([cx + radius * Math.cos(a), y, cz + radius * Math.sin(a)])
      }
      route(
        i % 2 ? nodes : nodes.reverse(),
        choose([ice, gold, white, red, teal]),
        r(7, 16),
        r(0.62, 1.03),
        r(19, 37),
      )
    }
  }
  for (let j = 0; j < 3; j++) {
    let h = r(-66, 64)
    const p = [
      [-102, -233 + h, -196],
      [27, -238 + h, -157],
      [87, -246 + h, -90],
      [173, -223 + h, -55],
      [255, -171 + h, -83],
      [322, -134 + h, -101],
      [432, -105 + h, -73],
    ]
    route(j % 2 ? p : p.reverse(), choose([gold, ice, red, white]), r(7, 15), 1, 26)
  }
  for (let i = 0; i < 2; i++) {
    const d = r(-22, 22)
    const p = [
      [388 + d, -154, -189],
      [386 + d, -90, 4],
      [354 + d, -49, 60],
      [311 + d, 12, 85],
      [260 + d, 96, 119],
      [178 + d, 132, 144],
      [46 + d, 144, 158],
      [-157, 98, 213],
    ]
    route(i % 2 ? p : p.reverse(), choose([ice, gold, red]), 10, 1, 23)
  }
  for (let j = 0; j < 9; j++) {
    const x = r(-115, 420),
      z = r(-301, 255),
      v = r(-270, 202)
    const p =
      j % 2
        ? [
            [x, v - 217, z],
            [x + r(-15, 15), v, z + 12],
            [x, v + 221, z],
          ]
        : [
            [x - 207, v, z],
            [x, v - 20, z + 23],
            [x + 173, v + 19, z],
          ]
    route(j % 3 ? p : p.reverse(), choose([fire, ice, white, gold]), r(9, 22), r(0.8, 1.2), r(14, 32))
  }
}

function cabin(train) {
  const parts = []
  function shell(x, y, z, w, h, l, tag, taper = 0) {
    const part = new T.BoxGeometry(w, h, l)
    const p = part.attributes.position
    for (let i = 0; i < p.count; i++) {
      if (p.getZ(i) > 0) p.setX(i, p.getX(i) * (1 - taper))
      if (p.getY(i) > 0) p.setZ(i, p.getZ(i) * (1 - taper))
    }
    part.translate(x, y, z)
    part.setAttribute('typeID', new T.BufferAttribute(new Float32Array(p.count).fill(tag), 1))
    parts.push(part)
  }
  if (train) {
    shell(0, 0, 0, 1.18, 0.98, 5.6, 0, 0.08)
    shell(0, 0.28, 0, 1.21, 0.38, 5.34, 1, 0.12)
    shell(0, 0.01, 0, 1.23, 0.076, 5.42, 3)
    shell(0, -0.52, 0, 0.81, 0.26, 5.4, 0)
    for (let j = -2; j <= 2; j++) shell(0, 0.25, j * 0.89, 1.25, 0.21, 0.72, 3)
    shell(0, -0.17, 2.82, 0.97, 0.14, 0.083, 2)
    shell(0, -0.17, -2.82, 0.94, 0.15, 0.083, 3)
  } else {
    shell(0, 0, 0, 0.89, 0.32, 2.26, 0, 0.2)
    shell(0, 0.19, -0.047, 0.74, 0.24, 1.62, 1, 0.32)
    shell(0, 0.33, -0.22, 0.61, 0.042, 0.89, 0, 0.11)
    shell(0, -0.18, 0, 0.62, 0.11, 1.82, 1)
    shell(0, -0.243, -0.31, 0.17, 0.03, 0.87, 4)
    shell(0, 0.039, -0.1, 0.96, 0.039, 1.42, 4, 0.08)
    for (const x of [-1, 1]) {
      shell(x * 0.41, -0.04, -0.14, 0.18, 0.24, 1.9, 0, 0.27)
      shell(x * 0.27, 0, 1.12, 0.2, 0.102, 0.1, 2)
      shell(x * 0.38, 0, -1.14, 0.22, 0.15, 0.12, 3)
    }
    shell(0, 0.105, -1.1, 0.57, 0.041, 0.07, 3)
  }
  return mergeGeometries(parts)
}

const routeShader = `
uniform sampler2D paths;
uniform float density;
attribute float rank;
uniform vec4 pilot;
uniform vec3 vector;
float warning;

attribute vec4 schedule;
attribute vec3 offset, paint;
varying vec3 vTint,wp;
vec3 track(float t) {
  float u=clamp(t,.0,1.)*127.;
  int row=int(schedule.x*float(textureSize(paths,0).y));
  vec3 a=texelFetch(paths,ivec2(int(u),row),0).xyz;
  vec3 b=texelFetch(paths,ivec2(min(int(u)+1,127),row),0).xyz;
  return mix(a,b,fract(u))+offset;
}
void basis(out vec3 p, out vec3 x, out vec3 y, out vec3 z, out float s) {
  float t=fract(schedule.y+time*schedule.z);
  p=track(t);
  z=normalize(track(t+.002)-track(t-.002));
  x=normalize(cross(vec3(0.,1.,.01),z));
  y=cross(z,x);
  warning=0.;
  if(pilot.w>.0){
    vec3 delta=p-pilot.xyz;
    float lead=clamp(dot(delta,vector)/max(.1,dot(vector,vector)),0.,.48);
    vec3 ahead=delta-vector*lead;
    float weight=1.-smoothstep(2.,11.,length(ahead));
    float side=dot(ahead,x)>=0.?1.:-1.;
    p+=(side*x*3.6+y*(schedule.y-.5)*4.)*weight*pilot.w;
    warning=weight*step(.25,sin(time*15.+schedule.y*5.));
  }
  s=smoothstep(max(0.,rank-.012),rank,density)*schedule.w*smoothstep(.0,.018,min(t,1.-t))*smoothstep(1.,5.,distance(cameraPosition,p));
}
`
const hullVertex =
  routeShader +
  `
attribute float typeID;
void main(){
  vec3 p,x,y,z; float s;
  basis(p,x,y,z,s);
  wp=p+s*(x*position.x+y*position.y+z*position.z);
  vec3 n=mat3(x,y,z)*normal;
  vec3 ray=normalize(wp-cameraPosition);
  float sheen=pow(1.-abs(clamp(dot(ray,n),-1.,1.)),3.);
  float glow=smoothstep(.2,1.,reflect(ray,n).y);
  vTint=vec3(.064,.106,.14)*(.58+max(n.y,0.));
  if(typeID==1.)vTint=vec3(.016,.04,.056);
  vTint+=vec3(.09,.18,.23)*(sheen+.61*glow)+.045*paint*max(0.,-position.z);
  if(typeID==4.)vTint=paint*.24;
  if(typeID==2.)vTint=vec3(2.3,2.92,3.6);
  if(typeID==3.)vTint=paint*1.07;
  if(typeID==3.||typeID==2.)vTint+=vec3(3.7,1.25,.06)*warning;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
const trailVertex =
  routeShader +
  `
varying vec2 tuv;
uniform float rail;
void main(){
  vec3 p,x,y,z; float s;
  basis(p,x,y,z,s);
  vec3 v=normalize(cameraPosition-p);
  float front=smoothstep(.48,.95,dot(v,z));
  float d=distance(p,cameraPosition);
  float w=position.y;
  #ifdef EXHAUST
    vec3 side=normalize(cross(v,z));
    float width=(.145+.00095*d)*s;
    wp=p+side*w*width*2.-z*s*(1.+rail*1.8+uv.x*(1.65+schedule.y*1.51));
    vTint=paint*.82;
  #else
    vec3 o=p+sign(front-.5)*z*s*(1.22+rail*1.7);
    vec3 plane=vec3(position.x*1.7,w,0.)*max(s,.4);
    wp=o+plane*mat3(viewMatrix)*(2.7+.009*d);
    vTint=mix(paint,vec3(1.45,2.72,3.55),front);
  #endif
  vTint*=.44*transmission(d)*min(1.,s*2.);
  tuv=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
const trailFragment = `
varying vec3 vTint;
varying vec2 tuv;
void main(){
  vec2 p=tuv*2.-1.;
  #ifdef EXHAUST
    float power=pow(max(0.,1.-abs(p.y)),2.)*pow(max(0.,1.-tuv.x),1.47);
  #else
    p.x*=1.55;
    float power=.82*exp(-length(p)*8.)+.44*exp(-length(p*vec2(3.4,29.)));
  #endif
  gl_FragColor=vec4(vTint*power,1.);
}`
export function traffic(scene, uniforms) {
  trafficNetwork()
  const d = new Float32Array(samples * lanes.length * 4)
  const rail = [],
    air = []
  const ranks = new Map([
    [air, []],
    [rail, []],
  ])
  lanes.forEach((line, i) => {
    const path = new T.CatmullRomCurve3(line.points)
    const length = path.getLength()
    path.getSpacedPoints(samples - 1).forEach((p, j) => p.toArray(d, (i * samples + j) * 4))
    // Leave a full span of open air between hulls, even through the bends.
    const gap = line.rail ? 68 : Math.max(54, line.spacing * 4.85)
    const count = Math.max(1, Math.floor(length / gap))
    for (let j = 0; j < count * 6; j++) {
      const fleet = line.rail ? rail : air
      const s = line.size || 1
      const shift = line.rail ? 0 : 0.47
      // Interleave six stable timetables. A density edit never moves an
      // existing craft or changes the spacing of the quietest service.
      const layer = Math.floor(j / count)
      const t = ((j % count) + ([3, 0, 2, 5, 1, 4][layer] + r(0.28, 0.72)) / 6) / count
      ranks.get(fleet).push((layer + (((j * 37 + i * 13) % 101) + 1) / 101) / 6)
      const vel = (line.rail ? 14 : line.velocity * 0.52) / length
      const id = (i + 0.5) / lanes.length
      fleet.push(
        id,
        t,
        vel,
        s * r(0.78, 1.19),
        r(-shift, shift),
        r(-shift, shift),
        r(-shift, shift),
        ...scale(line.color, r(0.72, 1.17)),
      )
    }
  })
  const table = new T.DataTexture(d, samples, lanes.length, T.RGBAFormat, T.FloatType)
  table.needsUpdate = true
  // Order the timetable once, so the default sparse sky submits only
  // the active prefix of each instanced mesh, including its light passes.
  for (const data of [air, rail]) {
    const order = ranks
      .get(data)
      .map((rank, i) => ({ rank, i }))
      .sort((a, b) => a.rank - b.rank)
    const sorted = order.flatMap(({ i }) => data.slice(i * 10, i * 10 + 10))
    data.splice(0, data.length, ...sorted)
    ranks.set(
      data,
      order.map(({ rank }) => rank),
    )
  }
  for (const data of [air, rail]) {
    const trains = data === rail
    const instanceData = new T.InstancedInterleavedBuffer(new Float32Array(data), 10)
    for (let i = 0; i < 3; i++) {
      const shape = i === 0 ? cabin(trains) : new T.PlaneGeometry()
      const geo = new T.InstancedBufferGeometry()
      geo.index = shape.index
      geo.attributes = { ...shape.attributes }
      for (const [name, n, start] of [
        ['schedule', 4, 0],
        ['offset', 3, 4],
        ['paint', 3, 7],
      ]) {
        geo.setAttribute(name, new T.InterleavedBufferAttribute(instanceData, n, start))
      }
      geo.setAttribute('rank', new T.InstancedBufferAttribute(new Float32Array(ranks.get(data)), 1))
      geo.instanceCount = data.length / 10
      const material = new T.ShaderMaterial({
        uniforms: { ...uniforms, paths: { value: table }, rail: { value: trains ? 1 : 0 } },
        vertexShader: atmosphere + (i === 0 ? hullVertex : trailVertex),
        fragmentShader:
          i === 0
            ? atmosphere +
              `
          varying vec3 wp,vTint;
          void main(){gl_FragColor=vec4(fogged(wp,vTint,1.),1.);}
        `
            : trailFragment,
        defines: i === 1 ? { EXHAUST: 1 } : {},
        transparent: i !== 0,
        depthWrite: i === 0,
        blending: i === 0 ? T.NoBlending : T.AdditiveBlending,
        side: i === 0 ? T.FrontSide : T.DoubleSide,
      })
      material.forceSinglePass = true
      const swarm = new T.Mesh(geo, material)
      const thresholds = ranks.get(data)
      swarm.onBeforeRender = () => {
        let l = 0,
          h = thresholds.length
        while (l < h) {
          const mid = (l + h) >> 1
          if (thresholds[mid] <= uniforms.density.value + 0.012) l = mid + 1
          else h = mid
        }
        geo.instanceCount = uniforms.density.value > 0 ? l : 0
      }
      swarm.frustumCulled = false
      scene.add(swarm)
    }
  }
  // Reuse the GPU timetable to hear approaching traffic from the correct
  // side. Probe only ten times per second and voice the closest crossing.
  let next = 0
  const delta = V(),
    v = V(),
    inv = 1 / (samples - 1)
  return function crossings(t, yaw, audio) {
    if (!audio?.pass || t < next) return
    next = t + 0.1
    const pilot = uniforms.pilot.value
    let side,
      rush,
      best = 10
    for (const a of [air, rail])
      for (let i = 0; i < a.length; i += 10) {
        if (ranks.get(a)[i / 10] > uniforms.density.value) break
        if (a[i + 3] < 0.36) continue
        const u = ((a[i + 1] + t * a[i + 2]) % 1) / inv
        if (u < 2 || u > samples - 3) continue
        const off = (Math.floor(a[i] * lanes.length) * samples + Math.floor(u)) * 4
        if (Math.abs(d[off] - pilot.x) > 22 || Math.abs(d[off + 2] - pilot.z) > 22) continue
        delta.fromArray(d, off)
        v.fromArray(d, off + 4).sub(delta)
        delta.addScaledVector(v, u % 1)
        delta.x += a[i + 4] - pilot.x
        delta.y += a[i + 5] - pilot.y
        delta.z += a[i + 6] - pilot.z
        if (delta.lengthSq() > 376) continue
        v.multiplyScalar(a[i + 2] / inv).sub(uniforms.vector.value)
        const eta = -delta.dot(v) / Math.max(1, v.lengthSq())
        if (eta < 0.08 || eta > 0.46) continue
        const distance = delta.addScaledVector(v, eta).length()
        if (distance >= best) continue
        best = distance
        side = v.x * Math.cos(yaw) - v.z * Math.sin(yaw) > 0 ? 1 : -1
        rush = Math.min(1.55, v.length() / 31)
      }
    if (side) {
      audio.pass(side, (1 - best * 0.071) * 1.36, rush)
      next = t + 0.53
    }
  }
}
