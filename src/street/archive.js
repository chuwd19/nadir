import * as T from 'three'
import { V, TAU, smoothstep } from '../flight.js'
import { black, slate, steel, brass, blue, bone, mint, violet, mul, rot } from './kit.js'
import { person } from './people.js'
import { H, dusk, jadeGlass, pink } from './house.js'

// Through the freight tower. The shafts of water are light, and the creatures
// are the last recordings of an ocean that once hung above this district.
export function archive(k, nav, ops, house) {
  const { solid, wall, pane, floor, sign, gate, rail, switchAt } = ops
  for (const x of [113, 119]) {
    for (const [a, b] of [
      [-91, -81.82],
      [-78.18, -71.82],
      [-68.18, -57],
    ]) {
      wall(x, 0, (a + b) / 2, 0.43, 4.09, b - a, black)
      for (const s of [-1, 1])
        for (let j = 0; j < 5; j++)
          k.box(
            x + s * 0.24,
            0.54 + 0.68 * j,
            (a + b) / 2,
            0.071,
            0.22,
            b - a - 0.36,
            j === 3 ? mul(violet, 0.37) : slate,
            j === 3 ? 1 : 0,
          )
    }
  }
  for (const z of [-57, -91]) wall(116, 0, z, 6, 4, 0.29, steel)
  for (const z of [-80, -70]) {
    gate(113, 0, z, true, 3.64, 3.15, violet)
    sign(112.68, 3.83, z, 4.84, 17, -H)
    sign(119.34, 3.36, z, 3.65, 19, H)
    for (let j = 0; j < 8; j++) {
      const x = 113.49 + j * 0.73
      for (const s of [-1, 1]) {
        k.box(x, 1.59, z + 1.94 * s, 0.13, 3.42, 0.15, brass)
        k.box(x, 1.51, z + 1.84 * s, 0.053, 2.89, 0.039, mint, 12)
        k.bar(V(x, 2.39, z + 1.91 * s), V(x, 3.45, z + 1.04 * s), 0.19, slate)
      }
      k.box(x, 3.49, z, 0.13, 0.16, 2.17, steel)
      k.box(x, 0.009, z, 0.031, 0.019, 3.42, blue, 4)
    }
    for (const s of [-1, 1]) solid(116, 0, z + s * 1.93, 5.77, 0.13)
    k.lamp(116.8, 2.36, z, violet, 2.17, 6)
    k.part('plane', 118.78, 1.74, z, 3.74, 3.5, 1, blue, 10, H)
    k.steam.push(V(118.71, 0.04, z - 1.59))
  }
  floor(119, 125, -88, -62, 0, dusk)
  floor(139, 144, -88, -62, 4, slate)
  for (const x of [125, 139]) {
    const y = x === 125 ? 0 : 4
    for (const [a, b] of [
      [-88, -85],
      [-82, -68],
      [-65, -62],
    ])
      rail(x, a, x, b, y, violet)
    k.box(x, y - 1.38, -75, 0.73, 2.11, 26, steel)
    k.box(x, y - 0.49, -75, 0.8, 0.21, 26, blue, 12)
  }
  for (const z of [-88, -62]) {
    solid(122, 0, z, 6, 0.68)
    solid(141.5, 4, z, 5, 0.68)
    pane(131.53, 0, z, 25, 44, 0, [0.32, 0.22, 0.76])
    for (let i = 0; i <= 8; i++) {
      const x = 119.21 + i * 3.065
      k.box(x, 0, z, 0.38, 44, 0.55, black)
      k.box(x, 0, z + (z === -88 ? 0.33 : -0.33), 0.096, 42, 0.094, violet, 12)
    }
  }
  // The two ramps meet a common gallery. Grade and oblique mesh derive
  // from the same endpoints so the collision contour tracks the glass.
  for (const z of [-83.5, -66.5]) {
    sign(125.7, 3.31, z, 3.39, 18, -H)
    nav.paths.push({ x1: 125, x2: 139, z1: z - 1.5, z2: z + 1.5, grade: (x) => ((x - 125) * 4) / 14 })
    const angle = Math.atan2(4, 14),
      len = Math.hypot(14, 4),
      tilt = rot(0, 0, angle)
    k.box(132, 1.88, z, len, 0.22, 3, black, 0, tilt)
    for (const s of [-1, 1]) {
      for (const [h, d, c, m] of [
        [1, 0.074, brass, 0],
        [0.95, 0.045, blue, 1],
        [0.44, 0.063, steel, 0],
        [-0.24, 0.16, violet, 12],
      ])
        k.bar(V(125, h, z + s * 1.48), V(139, 4 + h, z + s * 1.48), d, c, m)
    }
    for (let i = 0; i <= 28; i++) {
      const x = 125 + i * 0.5,
        y = i / 7
      k.box(x, y + 0.003, z, 0.036, 0.014, 2.91, i % 4 ? steel : blue, i % 4 ? 0 : 1, tilt)
      if (i % 2 === 0) for (const s of [-1, 1]) k.box(x, y + 0.38, z + s * 1.48, 0.046, 1.24, 0.047, brass)
    }
    k.lamp(132, 4, z, violet, 2.23, 8.3)
    for (const x of [122, 141]) {
      const y = x === 122 ? 0 : 4
      k.lamp(x, y + 1.24, z, blue, 1.79, 5.8)
    }
    k.sound(142, 5, z, 'rain', 7.5)
  }
  solid(143.91, 4, -75, 0.12, 26)
  pane(143.94, 0, -75, 26, 44, H)
  for (let i = 0; i <= 8; i++) {
    k.box(143.97, 0, -88 + 3.25 * i, 0.16, 44, 0.16, brass)
    k.box(119, 12.84, -88 + 3.25 * i, 0.32, 19.2, 0.22, black)
  }
  for (let i = 0; i < 11; i++) {
    const h = -21 + i * 4.13
    k.box(144, h, -75, 0.24, 0.099, 26, steel)
  }
  pane(119.29, 12.98, -75, 26, 18, H)
  k.part('plane', 131.5, 21.96, -75, 25, 26, 1, jadeGlass, 9, rot(H))
  for (let j = 0; j < 4; j++) {
    const x = 122 + j * 6.61
    k.box(x, 22, -75, 0.32, 0.31, 26, steel)
    k.box(x, 21.77, -75, 0.04, 0.037, 26, blue, 12)
  }
  for (const x of [122, 141.83]) {
    const y = x === 122 ? 0 : 4
    for (const z of [-85.85, -64.15]) {
      k.box(x, y + 0.26, z, 3.27, 0.52, 1.02, dusk)
      solid(x, y, z, 3.32, 1.08)
      person(k, { p: V(x + 0.39, y - 0.13, z), a: z < -75 ? 0 : Math.PI, role: 'sit', c: slate })
      k.box(x, y + 0.14, z, 3.28, 0.052, 1.049, pink, 1)
    }
  }
  person(k, { p: V(141.67, 4, -68), end: V(141.67, 4, -82), c: bone, col: violet })
  k.sound(140.1, 5.25, -75, 'voices', 8.61)
  k.sound(124, 1, -75, 'drone', 9)
  k.lamp(140.14, 5, -75, mint, 1.87, 7.4)
  k.lamp(124, 1.5, -75, violet, 2.84, 8.1)
  const release = (t) => {
    if (k.memory.iris > t - 4) return
    house.migration = t
    k.memory.iris = k.memory.pool = k.memory.garden = t
    return 'The rays climb through the roof. Look for them above the orchard.'
  }
  const ready = () =>
    k.uniforms.streetTime.value - k.memory.iris > 4 &&
    k.uniforms.streetTime.value - (house.migration ?? -100) > 26
  switchAt(124.41, 0, -75, -H, violet, 'Release the migration', 'migration', release, ready)
  switchAt(139.58, 4, -75, H, mint, 'Release the migration', 'migration', release, ready)
  sign(124.71, 2.52, -75, 2.43, 20, -H)
  // Celestial rings pick up the current one after another.
  const circles = []
  for (let i = 0; i < 17; i++) {
    const h = -20 + i * 2.51,
      diam = 12 + 5.71 * Math.cos(0.67 * i)
    const m = new T.Matrix4()
    circles.push({ h, m })
    const width = h < 7 && h > -2 ? 10.54 : diam
    k.part('ring', 0, 0, 0, width, width, 3.29, steel, 0, rot(H), m)
    k.part('ring', 0, 0.081, 0, width, width, 0.77, i % 3 ? violet : mint, 1, rot(H), m)
    for (let j = 0; j < 14; j++) {
      const a = (j * TAU) / 14
      k.box(0.464 * width * Math.sin(a), 0.16, 0.464 * width * Math.cos(a), 0.18, 0.28, 0.19, brass, 0, a, m)
    }
  }
  const light = k.lamp(131.5, 4, -75, blue, 5.7, 14)
  const ocean = { value: 0 },
    phase = { value: 100 }
  k.pads.push((t) => {
    const dt = t - (house.migration ?? -100)
    const f = smoothstep(dt, 0, 3.3) * (1 - smoothstep(dt, 20, 25))
    light.power = 5.7 + 12 * f
    phase.value = dt
    ocean.value = f
    for (const [i, { h, m }] of circles.entries()) {
      const u = 0.038 + 0.264 * f
      m.makeRotationFromQuaternion(
        rot(u * Math.cos(t * 0.61 + i * 0.54), t * 0.096, u * Math.sin(t * 0.61 + i * 0.54)),
      )
      m.setPosition(131.74, h + 0.28 * Math.cos(t * 0.52 + i * 0.15), -75)
    }
  })
  // A slowly rotating striped eclipse, luminous on the night side.
  const globe = new T.Mesh(
    new T.SphereGeometry(2.75, 48, 32),
    new T.ShaderMaterial({
      uniforms: { ...k.uniforms, ocean },
      vertexShader: `
     varying vec3 n,w;
     void main(){
       n=normal;w=(modelMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
     }`,
      fragmentShader: `
     varying vec3 n,w;
     uniform float ocean,streetTime;
     void main(){
       vec3 N=normalize(n);
       float f=pow(1.-max(0.,dot(N,normalize(cameraPosition-w))),2.);
       float t=streetTime*.38;
       float u=N.y+.026*sin(9.*N.z+t)*sin(6.*N.x+t*.77);
       float band=.5+.5*sin(u*110.+cos(u*27.+t)*6.);
       vec3 c=mix(vec3(.36,.076,.83),vec3(2.9,.36,.053),ocean);
       float wave=smoothstep(.69,.98,cos(u*6.+t));
       gl_FragColor=vec4(c*(.06+(.16+.84*band)*(.11+.57*wave)+f*1.6)+vec3(.06,.53,.8)*f,1.);
     }`,
    }),
  )
  globe.position.set(132, 3.47, -75)
  k.root.add(globe)
  rays(k, phase, false)
  rays(k, phase, true)
}

function rays(k, phase, cinema) {
  const sheet = new T.PlaneGeometry(1, 1, 24, 22)
  const geo = new T.InstancedBufferGeometry()
  geo.attributes = { ...sheet.attributes }
  geo.index = sheet.index
  geo.instanceCount = cinema ? 18 : 59
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { ...k.uniforms, phase },
    defines: cinema ? { CINEMA: 1 } : {},
    vertexShader: `
   uniform float phase,streetTime;
   uniform vec4 organ;
   varying vec2 v;varying float alpha,s;
   void main(){
     v=uv;
     float i=float(gl_InstanceID);s=fract(i*.61803);
     float t=streetTime*(.43+s*.33)+i*2.4;
     float dt=phase-s*5.;
     alpha=1.-smoothstep(14.,18.,dt)+smoothstep(19.,21.,dt);
     if(dt>=18.)dt=dt-10000.;
     float rise=smoothstep(.0,11.,dt);
     float spread=smoothstep(6.,14.,dt);
     float radius=4.36+.79*sin(i*2.3+t*.44)+spread*13.;
     float h=2.02+sin(i*13.8)*6.8+sin(t*.91);
     vec3 centre=vec3(132.+radius*sin(t),h+rise*40.+spread*7.*s,-75.+radius*cos(t));
     centre.x-=spread*24.;
     float q=v.y*2.-1.,u=v.x*2.-1.;
     float w=pow(max(.001,1.-abs(q)),1.75);
     float beat=sin(streetTime*3.69+i+q*2.41+abs(u)*2.4);
     float side=u*(.036+w*1.04);
     float dx=q*.66+abs(u)*w*.28;
     float size=(.44+.64*s)*(1.+spread*2.);
     #ifdef CINEMA
       alpha=organ.w*.76;
       size=.19+.37*s;
       centre=vec3(11.35+5.32*sin(t),2.49+.32*cos(t+i),-6.37+1.41*cos(t));
     #endif
     vec3 wing=vec3(dx*cos(t)+side*sin(t),abs(side)*beat*.53+.051*(1.-abs(u)),side*cos(t)-dx*sin(t));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(centre+size*wing,1.);
   }`,
    fragmentShader: `
   varying vec2 v;varying float alpha,s;
   void main(){
     float rib=step(.84,fract(v.x*8.));
     float edge=step(.44,abs(v.x-.5));
     float spine=exp(-abs(v.x-.5)*13.);
     gl_FragColor=vec4(mix(vec3(.21,1.37,1.87),vec3(1.93,.29,1.47),s),alpha*(.18+rib*.28+edge*.58+spine*.7));
   }`,
  })
  mat.forceSinglePass = true
  const swarm = new T.Mesh(geo, mat)
  geo.boundingSphere = cinema ? new T.Sphere(V(11, 2.5, -6), 7) : new T.Sphere(V(121, 19, -75), 61)
  if (cinema) k.pads.push(() => (swarm.visible = k.uniforms.organ.value.w > 0.001))
  k.root.add(swarm)
}
