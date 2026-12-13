import { tr } from '../locale.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { TAU, V, clamp } from '../flight.js'
import { rot, blue, mint, amber, steel, flame, cream, brass, bone } from '../street/kit.js'
import { atmosphere } from '../shaders.js'

const graphite = [0.057, 0.074, 0.11],
  trim = [0.24, 0.29, 0.36],
  white = [1.58, 2.26, 2.81],
  red = [3.23, 0.073, 0.022],
  H = Math.PI / 2
const axis = V(0, 1, 0)
export const liveries = [
  [1.78, 0.183, 0.036],
  [0.056, 0.91, 0.89],
  [0.94, 0.91, 0.78],
  [0.64, 0.16, 0.99],
  [1.23, 0.78, 0.083],
  [0.39, 1.37, 1.79],
]
// Every shell is a loft through cross sections. Extra material channels
// distinguish paint, hard trim, illuminated insets, glass and hazard strobes.
function builder() {
  const parts = []
  function add(geo, c, id = 0) {
    if (geo.index) geo = geo.toNonIndexed()
    geo.deleteAttribute('uv')
    const a = new Float32Array(geo.attributes.position.count * 4)
    for (let i = 0; i < a.length; i += 4) a.set([...c, id], i)
    geo.setAttribute('finish', new T.BufferAttribute(a, 4))
    parts.push(geo)
  }
  function shape(geo, x, y, z, w, h, d, c, id = 0, q) {
    geo.scale(w, h, d)
    if (q) geo.applyQuaternion(q)
    geo.translate(x, y, z)
    add(geo, c, id)
  }
  const box = (...args) => shape(new T.BoxGeometry(), ...args)
  const orb = (...args) => shape(new T.SphereGeometry(0.5, 18, 10), ...args)
  const disc = (x, y, z, w, h, c, id, q) =>
    shape(new T.CylinderGeometry(0.5, 0.5, 1, 22), x, y, z, w, h, w, c, id, q)
  const ring = (x, y, z, d, r, c, id, q) =>
    shape(new T.TorusGeometry(d / 2, r, 6, 34), x, y, z, 1, 1, 1, c, id, q)
  function beam(a, b, r, c, id = 0, d = r) {
    const delta = b.clone().sub(a),
      p = a.clone().lerp(b, 0.5)
    box(
      ...p.toArray(),
      r,
      delta.length(),
      d,
      c,
      id,
      new T.Quaternion().setFromUnitVectors(axis, delta.normalize()),
    )
  }
  function loft(cx, rows, c, id = 0) {
    const g = new T.BufferGeometry(),
      points = [],
      indices = []
    for (const [i, [z, w, y, h, dx = 0]] of rows.entries()) {
      for (let j = 0; j < 16; j++) {
        const a = (j * TAU) / 16
        const curve = (f) => Math.sign(f) * Math.pow(Math.abs(f), 0.61)
        points.push(cx + dx + w * curve(Math.cos(a)), y + h * curve(Math.sin(a)), z)
        if (i) {
          const n = 16 * (i - 1) + j,
            b = 16 * (i - 1) + ((j + 1) % 16)
          indices.push(n, b, n + 16, n + 16, b, b + 16)
        }
      }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    add(g, c, id)
  }
  return { box, orb, disc, ring, beam, loft, build: () => mergeGeometries(parts) }
}
function paint(k, geo, interior = false) {
  const mat = new T.ShaderMaterial({
    uniforms: {
      ...k.uniforms,
      livery: { value: V(...liveries[0]) },
      thrust: { value: 0 },
      parked: { value: 1 },
    },
    defines: interior ? { CAB: 1 } : {},
    side: T.DoubleSide,
    vertexShader: `
  attribute vec4 finish;
  varying vec4 paint;
  varying vec3 w,n,here;
  void main(){
    paint=finish;here=position;
    w=(modelMatrix*vec4(position,1.)).xyz;
    n=normalize(mat3(modelMatrix)*normal);
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
  }`,
    fragmentShader:
      atmosphere +
      `
  uniform vec3 livery,origin;
  uniform float unit,thrust,parked;
  uniform vec4 lampsP[16];
  uniform vec3 lampsC[16];
  varying vec4 paint;
  varying vec3 w,n,here;
  void main(){
    vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
    vec3 v=normalize(cameraPosition-w);
    vec3 r=reflect(-v,N);
    float g=pow(1.-clamp(dot(N,v),0.,1.),3.);
    vec3 col=paint.rgb;
    float mode=paint.a;
    float light=0.;
    if(mode>1.5&&mode<2.5||mode>3.5){
      if(mode>3.5&&mode<4.5)col*=.073+parked*pow(.5+.5*cos(time*5.),9.);
      if(mode>4.5&&mode<5.5)col*=.19+thrust*1.7;
      if(mode>5.5)col*=livery*1.3;
      light=1.;
    }else{
      if(mode>.5&&mode<1.5)col*=livery;
      float sky=clamp(.47+.51*N.y+.15*N.z,.1,1.);
      float pane=step(2.5,mode);
      vec3 lights=vec3(.31,.43,.55)*sky+vec3(.07,.076,.085);
      vec3 gloss=vec3(.019,.143,.22)*(.3+.7*r.y)*(.51+g);
      float stripes=smoothstep(.957,1.,sin(13.*r.x+r.z*7.+w.y));
      gloss+=vec3(.17,.62,.83)*stripes*(.11+g+.17*pane);
      gloss+=vec3(.97,.36,.16)*pow(max(0.,dot(r,normalize(vec3(.91,.31,-.21)))),66.);
      #ifndef CAB
      vec3 p=(w-origin)/unit;
      for(int i=0;i<16;i++){
        vec3 d=lampsP[i].xyz-p;
        float dd=dot(d,d);
        vec3 l=normalize(d);
        vec3 power=lampsC[i]*max(0.,1.-dd*lampsP[i].w)/(1.+.55*dd);
        lights+=power*(.11+.7*max(.0,dot(N,l)));
        gloss+=power*pow(max(.0,dot(l,r)),42.);
      }
      #else
      lights+=vec3(.042,.17,.22);
      gloss*=.37;
      #endif
      col=col*lights+gloss*(.28+.69*pane+.47*g)+vec3(.088,.13,.16)*g;
      if(pane>.5)col+=vec3(.06,.22,.28)*(.22+.78*g)*smoothstep(.2,.98,N.y);
    }
    #ifdef CAB
    gl_FragColor=vec4(col,1.);
    #else
    gl_FragColor=vec4(fogged(w,col,light),1.);
    #endif
  }`,
  })
  return new T.Mesh(geo, mat)
}

export function bodyGeometry() {
  const { box, beam, orb, loft, ring, disc, build } = builder()
  // Tapered nose, separate keel, split canopy and rear air brake.
  loft(
    0,
    [
      [-2.67, 0.01, 0.72, 0.02],
      [-2.57, 0.86, 0.76, 0.13],
      [-2.14, 1.08, 0.79, 0.27],
      [-0.72, 1.24, 0.78, 0.42],
      [0.86, 1.18, 0.81, 0.46],
      [2.26, 1.04, 0.84, 0.39],
      [2.49, 0.94, 0.86, 0.24],
      [2.52, 0.01, 0.86, 0.018],
    ],
    bone,
    1,
  )
  loft(
    0,
    [
      [-2.56, 0.03, 0.48, 0.01],
      [-2.47, 1.04, 0.47, 0.09],
      [-1.75, 1.16, 0.44, 0.146],
      [1.18, 1.29, 0.42, 0.155],
      [2.52, 1.13, 0.49, 0.17],
      [2.59, 0.02, 0.54, 0.02],
    ],
    graphite,
  )
  loft(
    0,
    [
      [-1.61, 0.64, 1.02, 0.028],
      [-1.04, 0.84, 1.28, 0.21],
      [-0.42, 0.88, 1.44, 0.337],
      [0.42, 0.87, 1.47, 0.376],
      [1.21, 0.83, 1.36, 0.26],
      [1.94, 0.66, 1.21, 0.045],
    ],
    graphite,
    3,
  )
  loft(
    0,
    [
      [-0.6, 0.15, 1.734, 0.04],
      [-0.29, 0.72, 1.78, 0.056],
      [0.56, 0.76, 1.81, 0.056],
      [1.13, 0.61, 1.69, 0.05],
      [1.62, 0.46, 1.47, 0.031],
    ],
    bone,
    1,
  )
  for (const s of [-1, 1]) {
    const x = s * 1.19
    loft(
      x,
      [
        [-2.48, 0.01, 0.74, 0.01, -s * 0.18],
        [-2.36, 0.218, 0.82, 0.28, -s * 0.13],
        [-1.75, 0.32, 0.86, 0.384],
        [-1.1, 0.33, 0.81, 0.32],
        [0.28, 0.15, 0.69, 0.18],
        [1.12, 0.29, 0.89, 0.42],
        [2.31, 0.32, 0.9, 0.415],
        [2.51, 0.285, 0.9, 0.355],
        [2.54, 0.01, 0.9, 0.01],
      ],
      bone,
      1,
    )
    beam(V(0.88 * s, 1.09, -1.49), V(0.761 * s, 1.784, -0.33), 0.073, steel)
    beam(V(0.773 * s, 1.81, 0.53), V(0.922 * s, 1.07, 1.74), 0.118, bone, 1)
    beam(V(0.966 * s, 1.11, -1.71), V(1.09 * s, 1.15, 1.62), 0.046, white, 6)
    beam(V(0.94 * s, 0.98, -2.51), V(0.86 * s, 1.16, -1.49), 0.057, trim)
    box(s * 1.26, 0.682, 0.14, 0.36, 0.26, 2.29, graphite)
    box(s * 1.454, 0.77, 0.12, 0.021, 0.046, 1.91, white, 6)
    box(s * 1.296, 1.082, -0.01, 0.157, 0.062, 0.47, steel)
    box(s * 1.387, 1.095, -0.09, 0.036, 0.027, 0.25, amber, 4)
    for (const z of [-1.56, 1.65]) {
      const u = s * 1.26
      disc(u, 0.282, z, 0.618, 0.247, graphite)
      disc(u, 0.147, z, 0.532, 0.053, blue, 5)
      ring(u, 0.225, z, 0.645, 0.035, steel, 0, rot(H))
      disc(u, 0.102, z, 0.397, 0.096, trim)
      disc(u, 1.222, z, 0.469, 0.16, graphite)
      ring(u, 1.31, z, 0.442, 0.026, brass, 0, rot(H))
      for (let i = 0; i < 5; i++) box(u + (i - 2) * 0.072, 1.319, z, 0.034, 0.023, 0.295, steel)
      box(s * 1.51, 0.904, z, 0.03, 0.075, 0.64, amber, 4)
    }
    const f = rot(H)
    disc(x, 0.9, 2.54, 0.742, 0.16, graphite, 0, f)
    for (const [d, z, c, i] of [
      [0.638, 2.631, steel, 0],
      [0.492, 2.64, blue, 5],
      [0.324, 2.657, blue, 2],
    ]) {
      ring(x, 0.9, z, d, 0.034, c, i)
    }
    orb(x, 0.89, 2.619, 0.294, 0.297, 0.09, white, 5)
    box(s * 0.602, 0.846, -2.528, 0.771, 0.228, 0.128, graphite, 0, rot(0, -s * 0.04))
    for (let j = 0; j < 5; j++)
      box(s * (0.348 + j * 0.129), 0.841, -2.61, 0.077, 0.129, 0.049, white, 2, rot(0, 0, -0.36 * s))
    box(s * 0.71, 0.548, -2.58, 0.726, 0.041, 0.064, mint, 2)
    box(s * 0.929, 1.46, 2, 0.091, 0.81, 0.29, graphite, 0, rot(0.54))
    box(s * 0.89, 1.722, 2.25, 0.34, 0.085, 0.68, bone, 1, rot(0.14))
    box(s * 1.021, 1.77, 2.58, 0.21, 0.047, 0.033, red, 2)
    for (let j = 0; j < 7; j++)
      box(s * 0.46, 1.519 - 0.037 * j, 1.44 + 0.13 * j, 0.804, 0.048, 0.084, graphite, 0, rot(0.32))
  }
  box(0, 0.893, 2.501, 1.79, 0.54, 0.172, graphite)
  box(0, 1.061, 2.602, 1.74, 0.069, 0.046, red, 2)
  box(0, 0.788, 2.61, 0.58, 0.182, 0.045, amber, 2)
  for (let i = 0; i < 7; i++) box(-0.237 + i * 0.077, 0.78, 2.638, 0.041, 0.117, 0.012, graphite)
  for (let j = 0; j < 11; j++) box((j - 5) * 0.123, 0.461, 2.49, 0.047, 0.29, 0.38, trim, 0, rot(-0.221))
  return build()
}
export function vehicle(k, geo, color) {
  const root = new T.Group(),
    hull = paint(k, geo)
  root.add(hull)
  // The cars share the monocoque. The outboard fittings use its paint
  // uniforms so the ceramic booth can refinish the whole assembly at once.
  if (color) {
    const { box, ring, disc, beam, build } = builder()
    for (const s of [-1, 1]) {
      if (color === 1) {
        beam(V(s * 1.21, 1.15, 0.71), V(s * 1.38, 1.74, 2.32), 0.126, bone, 1, 0.27)
        box(s * 1.31, 1.51, 1.83, 0.114, 0.079, 0.92, mint, 2, rot(0.31))
        for (let j = 0; j < 3; j++)
          box(s * 1.32, 1.21 + j * 0.093, 1.27 + j * 0.22, 0.28, 0.062, 0.28, graphite, 0, rot(-0.29))
      } else if (color === 2) {
        // Survey vehicle with twin optical drums
        disc(s * 1.13, 1.35, 1.36, 0.62, 0.63, graphite, 0, rot(H))
        ring(s * 1.13, 1.35, 1.68, 0.58, 0.031, amber, 2)
        disc(s * 1.13, 1.35, 1.71, 0.41, 0.08, blackMetal, 0, rot(H))
        box(s * 1.285, 1.22, -0.18, 0.146, 0.23, 1.39, bone, 1)
        box(s * 1.37, 1.24, -0.21, 0.019, 0.032, 1.16, amber, 4)
      } else if (color === 5) {
        // Twin sun vanes echo the court's gold armillary.
        for (let j = 0; j < 3; j++) {
          const r = 1.04 - j * 0.194
          ring(
            s * 1.051,
            1.46,
            1.34,
            r,
            0.048,
            j === 1 ? cream : brass,
            j === 1 ? 2 : 0,
            rot(H + 0.26, 0, -s * 0.23),
          )
        }
        beam(V(s * 0.72, 1.13, 0.82), V(s * 1.23, 1.77, 1.91), 0.12, brass)
        box(s * 1.32, 1.22, -0.11, 0.087, 0.142, 1.91, cream, 2)
      } else if (color === 4) {
        // Shrike carries pressure flasks and a protective cage above the rear ducts.
        disc(s * 0.96, 1.46, 1.33, 0.36, 1.67, graphite, 0, rot(H))
        for (let j = 0; j < 4; j++)
          ring(s * 0.96, 1.46, 0.63 + j * 0.44, 0.39, 0.044, j === 3 ? amber : trim, j === 3 ? 2 : 0)
        for (let j = 0; j < 5; j++)
          box(s * 1.27, 1.19, 0.08 + j * 0.23, 0.21, 0.08, 0.091, graphite, 0, rot(-0.24))
        beam(V(s * 1.22, 1.23, 0.41), V(s * 1.16, 1.81, 1.26), 0.073, trim)
        beam(V(s * 1.16, 1.81, 1.26), V(s * 1.19, 1.48, 2.14), 0.073, trim)
        box(s * 0.68, 1.78, 1.26, 0.45, 0.098, 0.17, amber, 2)
      } else {
        box(s * 1.07, 1.53, 1.83, 0.74, 0.16, 1.41, bone, 1, rot(-0.28, 0, 0.17 * s))
        beam(V(s * 0.77, 1.48, 1.14), V(s * 1.42, 1.37, 1.16), 0.049, white, 6)
        for (let j = 0; j < 3; j++) box(s * (0.96 + 0.17 * j), 1.77, 2.44, 0.056, 0.03, 0.12, red, 2)
      }
    }
    if (color === 1) box(0, 1.78, 2.33, 2.92, 0.071, 0.39, graphite, 0, rot(0.16))
    root.add(new T.Mesh(build(), hull.material))
  }
  k.root.add(root)
  const uniforms = hull.material.uniforms
  uniforms.livery.value.set(...liveries[color])
  return { root, hull, uniforms, color }
}
export function suit(k) {
  const { box, beam, orb, disc, ring, build } = builder()
  orb(0, 0.1, 0, 0.54, 0.73, 0.37, graphite)
  orb(0, 0.631, -0.111, 0.37, 0.394, 0.411, trim)
  orb(0, 0.64, -0.181, 0.384, 0.245, 0.391, graphite, 3)
  box(0, 0.634, 0.089, 0.19, 0.037, 0.028, amber, 2)
  box(0, 0.138, 0.201, 0.46, 0.621, 0.151, trim)
  box(0, 0.15, 0.287, 0.195, 0.312, 0.056, graphite)
  for (let i = 0; i < 4; i++) box(0, 0.056 * i + 0.056, 0.321, 0.152, 0.024, 0.012, mint, 2)
  for (const s of [-1, 1]) {
    const x = 0.258 * s
    orb(x, 0.32, -0.011, 0.23, 0.224, 0.26, steel)
    beam(V(x, 0.32, 0), V(s * 0.42, 0.066, 0.038), 0.155, trim)
    beam(V(s * 0.42, 0.066, 0.038), V(s * 0.44, -0.071, -0.24), 0.133, brass)
    orb(s * 0.44, -0.089, -0.254, 0.147, 0.17, 0.184, graphite)
    beam(V(0.13 * s, -0.17, 0), V(0.18 * s, -0.489, -0.083), 0.192, trim)
    beam(V(0.18 * s, -0.489, -0.083), V(0.24 * s, -0.83, 0.16), 0.16, blackMetal)
    box(s * 0.24, -0.85, 0.114, 0.19, 0.139, 0.316, graphite)
    disc(x, 0.129, 0.269, 0.224, 0.574, brass)
    for (let i = 0; i < 4; i++) disc(x, 0.24 - i * 0.121, 0.269, 0.247, 0.071, graphite)
    disc(x, -0.196, 0.269, 0.218, 0.092, blue, 5)
    ring(x, -0.243, 0.269, 0.224, 0.016, white, 2, rot(H))
  }
  const obj = paint(k, build())
  obj.visible = false
  k.root.add(obj)
  return obj
}
const blackMetal = [0.09, 0.102, 0.13]

// Physical sills and instrument hood are attached to the eye, inside the
// main HDR pass. The canopy has separate animated refraction glints.
export function cockpit(k) {
  const frame = new T.Group(),
    dash = new T.Group(),
    gloves = new T.Group()
  frame.add(dash, gloves)
  k.root.add(frame)
  frame.visible = false
  const f = builder(),
    w = builder()
  for (let s of [-1, 1]) {
    const p = [
      V(0.45 * s, -0.49, -0.68),
      V(0.95 * s, -0.385, -0.81),
      V(1.115 * s, 0.068, -0.893),
      V(0.915 * s, 0.518, -0.807),
      V(0.64 * s, 0.56, -0.79),
      V(0, 0.586, -0.79),
    ]
    for (let j = 1; j < p.length; j++) {
      f.beam(p[j - 1], p[j], j < 3 ? 0.105 : 0.078, graphite, 0, 0.099)
      const off = V(-0.003 * s, -0.003, 0.054)
      f.beam(p[j - 1].clone().add(off), p[j].clone().add(off), 0.009, trim, 0, 0.009)
    }
    f.beam(V(s * 0.554, -0.46, -0.79), V(s * 1.24, -0.154, -0.879), 0.103, trim, 0, 0.144)
    f.beam(V(s * 0.57, -0.422, -0.747), V(s * 1.157, -0.161, -0.804), 0.011, amber, 2)
    f.beam(V(0.775 * s, -0.445, -0.67), V(1.36 * s, -0.18, -0.83), 0.29, graphite, 0, 0.22)
    for (let i = 0; i < 6; i++) {
      f.box(
        s * (0.965 + i * 0.017),
        -0.27 + i * 0.065,
        -0.773,
        0.038,
        0.031,
        0.017,
        i < 4 ? blue : amber,
        2,
        rot(0, 0, -0.26 * s),
      )
      f.box(
        s * (0.633 + i * 0.042),
        -0.444 + i * 0.016,
        -0.712,
        0.024,
        0.024,
        0.045,
        i === 1 ? amber : trim,
        i === 1 ? 2 : 0,
        rot(0, 0, 0.38 * s),
      )
    }
    f.box(0.827 * s, 0.5, -0.75, 0.111, 0.093, 0.071, trim, 0, rot(0, 0, -0.21 * s))
    f.box(0.828 * s, 0.482, -0.708, 0.083, 0.011, 0.008, mint, 2)
    f.orb(0.536 * s, -0.54, -0.583, 0.242, 0.349, 0.26, graphite)
    f.beam(V(0.479 * s, -0.531, -0.53), V(0.487 * s, -0.359, -0.62), 0.073, blackMetal)
    f.box(0.478 * s, -0.365, -0.596, 0.094, 0.101, 0.062, trim, 0, rot(0.32))
    f.box(0.478 * s, -0.351, -0.553, 0.046, 0.012, 0.009, amber, 2)
    // The pack's control cuffs enter the lower corners at high thrust.
    w.orb(0.415 * s, -0.394, -0.42, 0.194, 0.34, 0.32, graphite)
    w.box(s * 0.409, -0.306, -0.486, 0.171, 0.111, 0.25, trim, 0, rot(0.21, 0.12 * s, 0.36 * s))
    w.box(s * 0.392, -0.255, -0.493, 0.126, 0.035, 0.18, graphite, 0, rot(0.21, 0.12 * s, 0.36 * s))
    for (let j = 0; j < 5; j++)
      w.box(
        (0.355 + j * 0.02) * s,
        -0.249 + j * 0.007,
        -0.451,
        0.011,
        0.019,
        0.086,
        j === 4 ? amber : mint,
        2,
        rot(0.21),
      )
    w.orb(0.397 * s, -0.317, -0.638, 0.163, 0.144, 0.204, blackMetal)
    for (let j = 0; j < 4; j++)
      w.orb((0.344 + j * 0.034) * s, -0.308 + j * 0.006, -0.697, 0.033, 0.109, 0.126, trim)
  }
  f.box(0, -0.563, -0.838, 1.285, 0.394, 0.176, graphite, 0, rot(-0.16))
  f.box(0, -0.371, -0.819, 1.248, 0.031, 0.19, trim, 0, rot(-0.23))
  f.box(0, -0.352, -0.742, 0.411, 0.007, 0.029, blue, 2)
  for (let i = 0; i < 21; i++) f.box((i - 10) * 0.036, -0.374, -0.703, 0.021, 0.015, 0.022, blackMetal)
  dash.add(paint(k, f.build(), true))
  gloves.add(paint(k, w.build(), true))
  const canvas = document.createElement('canvas')
  canvas.width = 1152
  canvas.height = 224
  const ctx = canvas.getContext('2d'),
    tex = new T.CanvasTexture(canvas)
  tex.generateMipmaps = false
  tex.minFilter = T.LinearFilter
  const panel = new T.Mesh(
    new T.PlaneGeometry(1.186, 0.231, 40, 1),
    new T.ShaderMaterial({
      uniforms: { screen: { value: tex } },
      vertexShader: `varying vec2 v;void main(){v=uv;vec3 p=position;p.z+=p.x*p.x*.195;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 v;uniform sampler2D screen;void main(){vec3 col=texture2D(screen,v).rgb;gl_FragColor=vec4(col*col*(1.48+.1*sin(v.y*360.)),1.);}`,
    }),
  )
  panel.position.set(0, -0.469, -0.719)
  panel.rotation.x = -0.18
  dash.add(panel)
  const speed = { value: 0 },
    rain = { value: 1 }
  const shield = new T.Mesh(
    new T.PlaneGeometry(3.57, 1.86, 28, 16),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...k.uniforms, speed, rain },
      vertexShader: `varying vec2 uvScreen;
    void main(){
      vec3 p=position;
      uvScreen=p.xy;
      p.z=(p.x*p.x+.8*p.y*p.y)*.15;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
      fragmentShader: `
   varying vec2 uvScreen;
   uniform float speed,time,rain;
   float hash(vec2 id){return fract(sin(dot(id,vec2(432.21,85.27)))*1531.72);}
   void main(){
     vec2 q=uvScreen;
     float warp=dot(q,q);
     vec2 uv=q*(1.-.14*warp);
     float drops=0.;
     for(int i=0;i<2;i++){
       vec2 cell=uv*vec2(74.+42.*float(i),9.+float(i)*7.);
       cell.x+=sin(uv.y*7.+uv.x*9.)*.37+speed*uv.x*uv.y*14.;
       float a=hash(vec2(floor(cell.x),float(i)));
       cell.y+=time*(.31+2.*a+speed*3.)+37.*a;
       vec2 f=fract(cell)-.5;
       float b=hash(floor(cell));
       f.x+=b*.44-.22;
       float pin=length(f*vec2(1.,5.));
       float tail=exp(-abs(f.x)*19.-abs(f.y)*6.);
       drops+=step(.6,b)*(.56*tail+.38*(1.-smoothstep(.04,.17,pin)));
     }
     drops*=rain;
     float reflection=pow(abs(uv.y)*1.41,4.)+.24*warp;
     float band=pow(max(0.,cos(uv.x*14.-.27)),17.)*exp(-abs(uv.y-.44+.12*warp)*60.);
     vec3 c=vec3(.084,.34,.49)+drops*vec3(.58,.82,.91)+vec3(.24,.49,.67)*band;
     gl_FragColor=vec4(c,.014+.051*reflection+.21*band+drops*(.105+.44*smoothstep(.07,.84,warp)));
   }`,
    }),
  )
  shield.position.z = -1.13
  shield.renderOrder = 7
  shield.frustumCulled = false
  dash.add(shield)
  const text = (str, x, y, n, c) => {
    ctx.fillStyle = c
    ctx.font = 'bold ' + n + 'px "Space Grotesk Variable", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(str, x, y)
  }
  function gauge(x, num, value, label, c) {
    const a = ctx
    for (let i = 0; i <= 32; i++) {
      const t = 3.47 + i * 0.08
      a.strokeStyle = i / 32 <= value ? c : '#224558'
      a.lineWidth = 6
      const r = i % 4 === 0 ? 75 : 82
      a.beginPath()
      a.moveTo(x + Math.cos(t) * r, 127 + Math.sin(t) * r)
      a.lineTo(x + Math.cos(t) * 96, 127 + Math.sin(t) * 96)
      a.stroke()
    }
    text(num, x, 121, 56, '#c6faff')
    text(tr(label), x, 151, 20, c)
  }
  let last = -1
  return {
    frame,
    dash,
    gloves,
    display(t, a) {
      speed.value = a.power
      rain.value = a.rain
      if (t - last < 0.055) return
      last = t
      ctx.fillStyle = '#04101a'
      ctx.fillRect(0, 0, 1152, 224)
      const cyan = '#68e8ff',
        honey = '#ffb15d'
      gauge(199, Math.round(a.speed * 3.6), a.speed / 80, 'KM / H', cyan)
      gauge(953, Math.round(a.height), clamp((a.height + 200) / 540, 0.04, 1), 'ALT   M', honey)
      text('N A D I R     /     ' + tr(a.name).toUpperCase(), 576, 50, 20, honey)
      text(tr(a.goal).toUpperCase(), 576, 98, 35, cyan)
      for (let j = 0; j < 32; j++) {
        ctx.fillStyle = j / 32 < 1 - a.heat ? (a.heat > 0.73 ? '#ff642f' : cyan) : '#213840'
        ctx.fillRect(406 + 10.7 * j, 122, 7, 12)
      }
      text(tr(a.status), 576, 163, 20, honey)
      for (const s of [-1, 1])
        for (let j = 0; j < 7; j++) {
          ctx.fillStyle = j <= a.power * 7 ? honey : '#215065'
          ctx.fillRect(576 + 502 * s, 140 - j * 14, 26, 7)
        }
      tex.needsUpdate = true
    },
  }
}

export function exhaust(k) {
  const trails = []
  const jets = []
  const lights = []
  const hot = { value: 0 }
  for (const s of [-1, 1]) {
    const lamp = k.lamp(0, -999, 0, blue, 0, 6.1)
    lights.push(lamp)
    const mat = new T.ShaderMaterial({
      uniforms: { ...k.uniforms, hot },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float time,hot;
        void main(){float r=pow(max(0.,1.-abs(v.x*2.-1.)),2.);
        vec3 c=mix(vec3(.18,1.1,2.),vec3(.98,.12,.55),clamp(v.y,0.,1.))+r*.51;
        gl_FragColor=vec4(c,r*hot*pow(max(0.,1.-v.y),1.71)*(.8+.21*sin(time*31.-v.y*41.)));}`,
    })
    mat.forceSinglePass = true
    const count = 24,
      pts = new Float32Array(count * 6)
    const geo = new T.PlaneGeometry(1, 1, 1, count - 1)
    geo.setAttribute('position', new T.BufferAttribute(pts, 3))
    for (let i = 0; i < count; i++)
      for (let j = 0; j < 2; j++) geo.attributes.uv.setXY(i * 2 + j, j, i / (count - 1))
    const strip = new T.Mesh(geo, mat)
    strip.frustumCulled = false
    k.root.add(strip)
    trails.push({ pts, strip, history: Array.from({ length: count }, () => V()) })
    const jet = new T.Mesh(
      new T.ConeGeometry(0.23, 1, 14, 7, 1),
      new T.ShaderMaterial({
        uniforms: { ...k.uniforms, hot },
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;uniform float hot,time;
        void main(){gl_FragColor=vec4(.21,.82,1.54,(1.-v.y)*hot*(.7+.27*sin(time*36.+v.y*17.)));}`,
      }),
    )
    jets.push(jet)
    k.root.add(jet)
  }
  const steam = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.ShaderMaterial({
      uniforms: { ...k.uniforms, hot },
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float unit,time;
     varying vec2 q;varying float haze;
     void main(){
       float seed=float(gl_InstanceID)*.618;
       float age=fract(time*1.8+seed);
       float a=seed*82.;
       vec3 p=vec3(cos(a)*age*2.5,.21+.66*age*age,sin(a)*age*2.5);
       vec4 eye=modelViewMatrix*vec4(p,1.);
       eye.xy+=position.xy*unit*(.77+age*1.9);q=uv;haze=sin(age*3.14);
       gl_Position=projectionMatrix*eye;
     }`,
      fragmentShader: `uniform float hot;varying vec2 q;varying float haze;
   void main(){gl_FragColor=vec4(.57,.91,1.,hot*haze*.13*(1.-smoothstep(.05,.5,length(q-.5))));}`,
    }),
    25,
  )
  steam.frustumCulled = false
  k.root.add(steam)
  return function update(active, car, p, q, eye, level, near, dt) {
    hot.value = active ? 0.52 + level : 0
    steam.visible = active && near != null
    if (steam.visible) steam.position.set(p.x, near, p.z)
    for (let j = 0; j < 2; j++) {
      const s = j * 2 - 1,
        jet = jets[j],
        l = lights[j]
      const { pts, strip, history } = trails[j]
      const old = jet.visible
      jet.visible = active
      strip.visible = !!active
      l.power = active ? 1.62 + 3.8 * level : 0
      if (!active) {
        l.pos.y = -999
        continue
      }
      const root = (car ? V(1.19 * s, 0.9, 2.66) : V(0.258 * s, -0.24, 0.269)).applyQuaternion(q).add(p)
      const axis = (car ? V(0, 0, 1) : V(0, -1, 0.23)).normalize().applyQuaternion(q)
      const len = (car ? 1.34 : 0.76) * (1 + 1.93 * level)
      jet.scale.set(car ? 1 : 0.56, len, car ? 1 : 0.56)
      jet.quaternion.setFromUnitVectors(V(0, 1, 0), axis)
      jet.position.copy(root).addScaledVector(axis, len * 0.5)
      l.pos.copy(root).addScaledVector(axis, 0.49)
      if (!old || history[0].distanceTo(root) > 11) history.forEach((v) => v.copy(root))
      for (let i = history.length - 1; i > 0; i--) history[i].lerp(history[i - 1], 1 - Math.exp(-dt * 98))
      history[0].copy(root)
      strip.visible = history[history.length - 1].distanceToSquared(root) > 0.012
      for (let i = 0; i < history.length; i++) {
        const mid = history[i].clone().addScaledVector(axis, Math.min(1, i * 0.15) * len)
        const side = eye
          .clone()
          .sub(mid)
          .cross(axis)
          .setLength((car ? 0.38 : 0.164) * (1 + level * 0.49))
        mid
          .clone()
          .sub(side)
          .toArray(pts, i * 6)
        mid.add(side).toArray(pts, i * 6 + 3)
      }
      strip.geometry.attributes.position.needsUpdate = true
    }
  }
}
