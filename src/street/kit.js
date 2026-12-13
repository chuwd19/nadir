import * as T from 'three'
import { V, TAU, random } from '../flight.js'
import { streetMaterial, mirrorPass } from './materials.js'
import { atlas } from './lettering.js'

export const hub = V(-4, 1, 3),
  unit = 0.29
export const black = [0.15, 0.17, 0.19],
  steel = [0.43, 0.5, 0.55],
  bone = [0.92, 0.91, 0.8],
  slate = [0.28, 0.34, 0.39],
  rust = [0.76, 0.21, 0.088],
  brass = [0.99, 0.59, 0.21],
  jade = [0.075, 0.51, 0.53],
  wine = [0.5, 0.06, 0.067],
  flame = [2.28, 0.34, 0.092],
  amber = [1.72, 0.79, 0.24],
  cream = [1.39, 1.07, 0.67],
  blue = [0.13, 1.25, 1.74],
  mint = [0.15, 1.53, 1.18],
  coral = [2.6, 0.105, 0.04],
  violet = [1.19, 0.46, 2.2]
export const mul = (a, k) => a.map((c) => c * k)
export const rng = random(81233),
  pick = (a) => a[Math.floor(rng(0, a.length))]
export const Y = V(0, 1, 0),
  Z = V(0, 0, 1)
export const rot = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
const ico = new T.SphereGeometry(0.5, 12, 9)
const shapes = {
  leaf: new T.IcosahedronGeometry(0.5),
  box: new T.BoxGeometry(),
  disk: new T.CylinderGeometry(0.5, 0.5, 1, 14),
  spill: new T.CylinderGeometry(0.49, 0.42, 1, 23, 16, true),
  line: new T.CylinderGeometry(0.5, 0.5, 1, 7),
  sphere: ico,
  plane: new T.PlaneGeometry(),
  taper: new T.CylinderGeometry(0.36, 0.5, 1, 12),
  cone: new T.CylinderGeometry(0.01, 0.5, 1, 14),
  dome: new T.SphereGeometry(0.5, 24, 9, 0, TAU, 0, Math.PI * 0.5),
  halo: new T.TorusGeometry(0.497, 0.003, 5, 120),
  spire: new T.CylinderGeometry(0.41, 0.5, 1, 36),
  round: new T.CylinderGeometry(0.5, 0.5, 1, 40),
  ring: new T.TorusGeometry(0.48, 0.02, 6, 36),
}
const identity = new T.Matrix4()
export function transform(x, y, z, angle = 0) {
  return new T.Matrix4().makeRotationY(angle).setPosition(x, y, z)
}

// Shapes share a material and are batched by primitive and animation group.
export class District {
  constructor(scene, uniforms) {
    this.root = new T.Group()
    this.root.position.copy(hub)
    this.root.scale.setScalar(unit)
    scene.add(this.root)
    this.batch = new Map()
    this.space = identity
    this.movers = []
    this.groups = new Map()
    this.lights = []
    this.sounds = []
    this.actions = []
    this.steam = []
    this.people = []
    this.pads = []
    this.uniforms = {
      ...uniforms,
      labels: { value: atlas() },
      origin: { value: hub },
      unit: { value: unit },
      mirrorTex: { value: null },
      mirrorVP: { value: new T.Matrix4() },
      waterVP: { value: new T.Matrix4() },
      waterTex: { value: null },
      waterMix: { value: 0 },
      mirrorY: { value: -99 },
      reflection: { value: 0 },
      lampsP: { value: Array.from({ length: 16 }, () => new T.Vector4()) },
      lampsC: { value: Array.from({ length: 16 }, () => V()) },
      walker: { value: V() },
      solstice: { value: new T.Vector4(0, -100, -100, -100) },
      streetTime: { value: 0 },
      wakeFront: { value: new T.Vector4(0, 0, 0, -1000) },
    }
    this.mat = streetMaterial(this.uniforms)
    this.reflect = mirrorPass(this.uniforms)
    // The canal and the pavement have separate clip planes. Both passes
    // sample the real city, including moving vessels and festival lights.
    this.reflectCanal = mirrorPass(
      {
        ...this.uniforms,
        mirrorTex: this.uniforms.waterTex,
        mirrorVP: this.uniforms.waterVP,
        mirrorY: { value: 0 },
        reflection: this.uniforms.waterMix,
      },
      0.255,
    )
  }
  at(x, y, z, a, fn) {
    const m = this.space
    this.space = m.clone().multiply(transform(x, y, z, a))
    fn()
    this.space = m
  }
  point(x, y, z) {
    return V(x, y, z).applyMatrix4(this.space)
  }
  sound(x, y, z, kind, range = 7) {
    this.sounds.push({ pos: this.point(x, y, z), kind, range })
  }
  lamp(x, y, z, color, power = 1, radius = 6) {
    const pos = this.point(x, y, z)
    const l = { pos, color: V(...color), power, radius }
    this.lights.push(l)
    return l
  }
  part(shape, x, y, z, w, h, d, c = steel, type = 0, q = 0, motion = null) {
    const mx = new T.Matrix4()
      .compose(V(x, y, z), typeof q === 'number' ? rot(0, q) : q, V(w, h, d))
      .premultiply(this.space)
    // Split the dense non-moving detail into neighbourhoods, so both the
    // main and the reflection camera can reject entire blocks of instances.
    const pos = mx.elements
    const cell = [12, 13, 14].map((i) => Math.floor((pos[i] + 26) / 52)).join(',')
    const floor = type === 2 || type === 112 || type === 114
    const detail = Math.max(w, h, d) < 1.45 && !floor
    const key =
      shape +
      (motion ? 'Dynamic' + (this.actor || '') : (detail ? 'Fine' : 'Shell') + cell) +
      (floor ? 'Floor' : type === 5 ? 'Shadow' : type >= 9 && type <= 11 ? 'Glass' : '')
    if (!this.batch.has(key))
      this.batch.set(key, {
        shape,
        items: [],
        moving: !!motion,
        actor: this.actor,
        floor,
        detail: detail && !motion,
      })
    this.batch.get(key).items.push({ mx, c, type, motion })
  }
  box(...args) {
    this.part('box', ...args)
  }
  cyl(x, y, z, d, h, c, k = 0, q = 0, m = null) {
    this.part('disk', x, y, z, d, h, d, c, k, q, m)
  }
  ball(...args) {
    this.part('sphere', ...args)
  }
  card(x, y, z, w, h, id, c = bone, a = 0, m = null) {
    this.part('plane', x, y, z, w, h, 1, c, 20 + id, a, m)
  }
  bar(p1, p2, d, c = steel, k = 0, m = null, w = 0) {
    const delta = p2.clone().sub(p1),
      p = p1.clone().lerp(p2, 0.5)
    const q = new T.Quaternion().setFromUnitVectors(Y, delta.clone().normalize())
    this.part(w ? 'box' : 'line', p.x, p.y, p.z, d, delta.length(), w || d, c, k, q, m)
  }
  wire(a, b, sag, d, c = black, k = 0, n = 18) {
    let p = a
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        v = a.clone().lerp(b, t)
      v.y -= sag * t * (1 - t) * 4
      this.bar(p, v, d, c, k)
      p = v
    }
  }
  shadow(x, y, z, w, d, m = null) {
    this.part('plane', x, y + 0.012, z, w, d, 1, black, 5, rot(-Math.PI / 2), m)
  }
  build() {
    const shade = streetMaterial(this.uniforms, true)
    this.floors = []
    this.shells = []
    this.details = []
    for (const { items, shape, moving, floor, actor, detail } of this.batch.values()) {
      const geo = shapes[shape].clone()
      const data = new Float32Array(items.length * 4)
      const type = items[0].type
      const mesh = new T.InstancedMesh(
        geo,
        type === 5 || (type >= 9 && type <= 11) ? shade : this.mat,
        items.length,
      )
      if (floor) this.floors.push(mesh)
      for (let i = 0; i < items.length; i++) {
        const { mx, c, type } = items[i]
        data.set([...c, type], i * 4)
        mesh.setMatrixAt(i, mx)
      }
      geo.setAttribute('surface', new T.InstancedBufferAttribute(data, 4))
      if (moving) {
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        this.movers.push({ items, mesh, area: this.groups.get(actor) })
      }
      mesh.frustumCulled = !moving
      if (!moving) {
        mesh.computeBoundingSphere()
        mesh.boundingSphere.radius += 0.45
        if (detail) this.details.push(mesh)
        else this.shells.push(mesh)
      }
      this.root.add(mesh)
    }
    this.batch.clear()
  }
  update(age, p) {
    this.uniforms.streetTime.value = age
    this.uniforms.walker.value.copy(p)
    for (const mesh of this.details) mesh.visible = mesh.boundingSphere.distanceToPoint(p) < 100
    for (const m of this.shells) m.visible = m.boundingSphere.distanceToPoint(p) < (p.y < -350 ? 870 : 1650)
    for (const f of this.pads) f(age, p)
    const m = new T.Matrix4()
    for (const { items, mesh, area } of this.movers) {
      if (area) {
        mesh.visible = area.distanceToPoint(p) < 105
        if (!mesh.visible) continue
      }
      for (let i = 0; i < items.length; i++) {
        const it = items[i]
        mesh.setMatrixAt(i, m.multiplyMatrices(it.motion, it.mx))
      }
      mesh.instanceMatrix.needsUpdate = true
    }
    for (const l of this.lights) l.distance = l.pos.distanceToSquared(p) / l.radius
    this.lights.sort((a, b) => a.distance - b.distance)
    this.lights.slice(0, 16).forEach((l, i) => {
      this.uniforms.lampsP.value[i].set(l.pos.x, l.pos.y, l.pos.z, 1 / l.radius ** 2)
      this.uniforms.lampsC.value[i].copy(l.color).multiplyScalar(l.power)
    })
  }
}
