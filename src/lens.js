import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { atmosphere } from './shaders.js'

const vertexShader = `
varying vec2 vUv;
void main(){
  vUv=uv;
  gl_Position=vec4(position.xy,1.,1.);
}
`
export function sky(scene, camera, uniforms) {
  const bg = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      vertexShader,
      depthWrite: false,
      depthTest: false,
      fragmentShader:
        atmosphere +
        `
    uniform mat4 inverseLens;
    uniform mat4 direction;
    varying vec2 vUv;
    void main(){
      vec3 ray=normalize(mat3(direction)*(inverseLens*vec4(vUv*2.-1.,1.,1.)).xyz);
      gl_FragColor=vec4(fogged(cameraPosition+ray*850.,vec3(0.),0.),1.);
    }`,
      uniforms: {
        ...uniforms,
        inverseLens: { value: camera.projectionMatrixInverse },
        direction: { value: camera.matrixWorld },
      },
    }),
  )
  bg.frustumCulled = false
  bg.renderOrder = -1000
  scene.add(bg)
}

const blur = `
varying vec2 vUv;
uniform sampler2D source;
uniform vec2 px;
uniform float filterLight;
vec3 tap(vec2 off){
  vec3 x=texture2D(source,vUv+px*off).rgb;
  // A single invalid fragment from a foreshortened ribbon must not
  // propagate through every level of the bloom pyramid.
  if(any(greaterThanEqual(floatBitsToUint(abs(x)),uvec3(0x7f800000u))))return vec3(0.);
  float m=max(x.r,max(x.g,x.b));
  return x*mix(1.,smoothstep(.53,1.32,m),filterLight);
}
void main(){
  vec3 sum=tap(vec2(0.))*.2;
  sum+=.13*(tap(vec2(1.,1.))+tap(vec2(-1.,-1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,1.)));
  sum+=.07*(tap(vec2(2.,0.))+tap(vec2(-2.,0.))+tap(vec2(0.,2.))+tap(vec2(0.,-2.)));
  gl_FragColor=vec4(sum,1.);
}`

const finish = `
varying vec2 vUv;
uniform float time;
uniform vec2 px;
uniform sampler2D source,b1,b2,b3,b4,b5,b6;
uniform float summit,glare;
float noise(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
vec3 tonemap(vec3 x) {
  x=max(vec3(0.),x-.013);
  x=pow(x,vec3(1.084))*1.19;
  vec3 highlights=vec3(.73)+.27*(1.-exp(-max(vec3(0.),x-.73)*3.7));
  return min(x,highlights);
}
void main(){
  vec2 c=vUv*2.-1.;
  float r=dot(c,c);
  vec2 uv=vUv;
  vec2 shift=c*px*r*.48;
  vec3 col=texture2D(source,uv).rgb;
  col.r=texture2D(source,uv+shift).r;
  col.b=texture2D(source,uv-shift).b;
  if(any(greaterThanEqual(floatBitsToUint(abs(col)),uvec3(0x7f800000u))))col=vec3(0.);
  vec3 bloom=texture2D(b1,uv).rgb*.28+texture2D(b2,uv).rgb*.36+
    texture2D(b3,uv).rgb*.49+texture2D(b4,uv).rgb*.62+texture2D(b5,uv).rgb*.79+
    texture2D(b6,uv).rgb*.66;
  for(int i=-4;i<=4;i++){
    bloom+=texture2D(b2,uv+vec2(float(i)*px.x*9.,0.)).rgb*.024;
  }
  col+=bloom*glare*mix(.81,.194,summit);
  col+=max(vec3(0.),col.gbr-1.25)*.061+max(vec3(0.),col.brg-1.25)*.04;
  col*=1.-mix(.206,.124,summit)*r;
  col=tonemap(col);
  if(summit>.001){
    vec3 day=pow(col,vec3(.84));
    day=mix(vec3(dot(day,vec3(.24,.67,.09))),day,1.095);
    col=mix(col,day,summit);
  }
  col+=vec3(.005,.011,.022);
  col+=(noise(gl_FragCoord.xy+fract(time*31.)*104.)-.5)*.034;
  gl_FragColor=vec4(col,1.);
}`
export function lens(renderer, scene, camera, uniforms) {
  const hdr =
    renderer.extensions.has('EXT_color_buffer_float') ||
    renderer.extensions.has('EXT_color_buffer_half_float')
  const target = (depth) =>
    new T.WebGLRenderTarget(2, 2, { type: hdr ? T.HalfFloatType : T.UnsignedByteType, depthBuffer: depth })
  const source = target(true)
  const pyramid = Array.from({ length: 6 }, () => target(false))
  const pass = new FullScreenQuad(
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: blur,
      depthTest: false,
      depthWrite: false,
      uniforms: { px: { value: new T.Vector2() }, source: { value: null }, filterLight: { value: 0 } },
    }),
  )
  const images = {
    summit: { value: 0 },
    glare: uniforms.glare,
    source: { value: source.texture },
    time: uniforms.time,
    px: { value: new T.Vector2() },
  }
  pyramid.forEach((b, i) => (images['b' + (i + 1)] = { value: b.texture }))
  const final = new FullScreenQuad(
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: finish,
      uniforms: images,
      depthTest: false,
      depthWrite: false,
    }),
  )
  function resize(w, h, quality) {
    renderer.setSize(w, h, false)
    source.samples = quality ? 4 : 0
    source.setSize(w, h)
    pyramid.forEach((level, i) =>
      level.setSize(Math.max(1, Math.round(w / 2 ** (i + 1))), Math.max(1, Math.round(h / 2 ** (i + 1)))),
    )
    images.px.value.set(1 / w, 1 / h)
  }
  function render(output = null) {
    images.summit.value = T.MathUtils.smoothstep(camera.position.y, 165, 247)
    renderer.setRenderTarget(source)
    renderer.render(scene, camera)
    let prev = source
    const u = pass.material.uniforms
    for (const level of pyramid) {
      u.filterLight.value = prev === source ? 1 : 0
      u.px.value.set(1 / prev.width, 1 / prev.height)
      u.source.value = prev.texture
      renderer.setRenderTarget(level)
      pass.render(renderer)
      prev = level
    }
    renderer.setRenderTarget(output)
    final.render(renderer)
  }
  // Copy the already graded frame only on a change of shot.
  function hold(canvas) {
    const src = renderer.domElement
    canvas.width = src.width
    canvas.height = src.height
    renderer.setRenderTarget(null)
    final.render(renderer)
    canvas.getContext('2d').drawImage(src, 0, 0)
  }
  return { render, resize, hold }
}
