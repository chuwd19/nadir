import * as T from 'three'
import { random } from './flight.js'
import { beacons } from './blocks.js'
import { atmosphere } from './shaders.js'

function sprites(scene, uniforms, points, vertexShader, fragmentShader) {
  const planes = new T.InstancedBufferGeometry()
  const shape = new T.PlaneGeometry()
  planes.index = shape.index
  planes.attributes = { ...shape.attributes }
  const items = new T.InstancedInterleavedBuffer(new Float32Array(points), 8)
  planes.setAttribute('anchor', new T.InterleavedBufferAttribute(items, 3, 0))
  planes.setAttribute('spectra', new T.InterleavedBufferAttribute(items, 3, 3))
  planes.setAttribute('params', new T.InterleavedBufferAttribute(items, 2, 6))
  planes.instanceCount = points.length / 8
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader:
      atmosphere +
      `
    attribute vec3 anchor,spectra;
    attribute vec2 params;
    varying vec2 coord;
    varying vec3 tint;
    ` +
      vertexShader,
    fragmentShader:
      `
    varying vec2 coord;
    varying vec3 tint;
    ` + fragmentShader,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
  })
  mat.forceSinglePass = true
  const clouds = new T.Mesh(planes, mat)
  clouds.frustumCulled = false
  scene.add(clouds)
}
export function weather(scene, uniforms) {
  sprites(
    scene,
    uniforms,
    beacons.flat(),
    `
    void main(){
      vec4 p=viewMatrix*vec4(anchor,1.);
      float d=length(p.xyz);
      float k=params.y<0.?1.:.16+.84*smoothstep(.75,.93,sin(3.5*time+params.y*12.));
      float factor=params.x>6.?1.:1.7;
      p.xy+=position.xy*vec2(factor,1.)*params.x*2.;
      p.z+=min(.16,params.x*.22);
      tint=spectra*k*transmission(d);
      coord=position.xy*2.;
      gl_Position=projectionMatrix*p;
    }`,
    `
    void main(){
      float fade=exp(-length(coord)*6.6)*.49+.12*exp(-length(coord*vec2(4.,37.)));
      gl_FragColor=vec4(tint*fade,1.);
    }`,
  )
  const r = random(1277),
    drips = []
  for (let i = 0; i < 13000; i++) {
    drips.push(r(0, 53), r(0, 53), r(0, 53), 0.47, 0.84, 1, r(0.61, 1.47), r())
  }
  sprites(
    scene,
    uniforms,
    drips,
    `
    uniform float rainfall;uniform vec3 shelters[${uniforms.shelters.value.length}];
    void main(){
      float summit=smoothstep(148.,242.,cameraPosition.y);
      float dust=step(.84-.8*summit-.69*smoothstep(65.,323.,-cameraPosition.y),params.y);
      vec3 vel=mix(vec3(.84,-12.4,-.63),vec3(.96,.27,-.91),dust)*params.x;
      vec3 point=mod(anchor+vel*time-cameraPosition+26.5,53.)-26.5;
      vec3 local=(cameraPosition+point-vec3(-4.,1.,3.))/.29;
      for(int i=0;i<${uniforms.shelters.value.length};i+=2){
        if(all(greaterThan(local,shelters[i]))&&all(lessThan(local,shelters[i+1]))) {
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }
      }
      float d=length(point);
      float weight=smoothstep(1.6,7.5,d)*(1.-smoothstep(17.,26.,d));
      vec3 side=normalize(cross(point,vel));
      point+=side*position.x*mix(.012,.039,dust)*params.x+vel*position.y*.025;
      vec4 p=viewMatrix*vec4(cameraPosition+point,1.);
      vec3 c=mix(spectra,vec3(1.,.45,.21),under);
      c=mix(c,vec3(.37,1.,.53),smoothstep(66.,528.,-cameraPosition.y)*dust);
      tint=mix(c,vec3(1.,.83,.46),summit)*rainfall*weight*mix(.163,.37,dust)*params.x*(1.-.91*summit);
      coord=position.xy*2.;
      gl_Position=projectionMatrix*p;
    }`,
    `
    void main(){
      float f=clamp(1.-dot(coord,coord),0.,1.);
      gl_FragColor=vec4(tint*f,1.);
    }`,
  )
}
