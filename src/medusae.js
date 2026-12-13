import * as T from 'three'
import { random, TAU } from './flight.js'
import { atmosphere } from './shaders.js'

// A school of light sculptures. Each filament follows the bell contraction
// with a travelling phase delay, so the whole colony appears to swim.
const vertexShader =
  atmosphere +
  `
  uniform float phase;
  uniform float size;
  uniform float resolution;
  uniform vec3 colorA, colorB;
  varying vec3 light;
  void main(){
    float a=position.x, t=position.y;
    float k=position.z;
    float beat=time*1.53+phase;
    float pulse=cos(beat-1.2*t);
    float r,y;
    vec3 p;
    float intensity;
    if(k<1.){
      float alpha=t*1.87;
      r=sin(alpha)*(.87+.095*pulse);
      r*=1.+.024*cos(16.*a+1.8*t)+.05*cos(8.*a)*t;
      y=cos(alpha)*(.6-.09*pulse)+.23+.04*t*sin(a*16.+t*4.);
      r*=.97+.04*k;
      y-=.032*k;
      float rib=pow(.5+.5*cos(a*16.+1.8*t),18.);
      float lace=pow(.5+.5*sin(44.*t+a*8.-beat*1.3),9.);
      intensity=.18+.52*rib+.23*lace+.6*smoothstep(.91,1.,t);
      p=vec3(r*cos(a),y,r*sin(a));
    }else{
      float w=fract(k);
      float u=t*(1.24+2.78*w);
      float wind=beat-4.*u+a;
      float base=k>=2.?.79:.17+.14*w;
      r=(base+.065*cos(wind))*(1.+.13*pulse-.57*smoothstep(0.,2.,u));
      float theta=a+.33*sin(wind)+u*.36;
      p=vec3(r*cos(theta),.13-u,r*sin(theta));
      p.x+=u*(.24+.18*sin(u*1.42-beat*.6));
      p.z+=u*.13*cos(u*1.2-beat*.56);
      intensity=(.33+.32*pow(.5+.5*sin(28.*u-beat*2.7),6.))*(1.-smoothstep(.4,1.,t));
    }
    p.y+=sin(beat)*.068+sin(beat*.29)*.3;
    p.x+=.39*sin(beat*.28)+.19*p.y;
    vec4 world=modelMatrix*vec4(p,1.);
    vec4 mv=viewMatrix*world;
    float dist=distance(cameraPosition,world.xyz);
    float wave=.5+.5*sin(a*4.+time*.7-3.*t);
    vec3 color=mix(colorA,colorB,k<1.?t*.43+.35*wave:.42+.56*wave);
    light=color*intensity*mix(.21,.8,smoothstep(.045,.27,size/dist))*transmission(dist)*smoothstep(2.,11.,dist);
    gl_Position=projectionMatrix*mv;
    #ifdef DUST
      float pointSize=resolution*.0063*size/max(1.,-mv.z);
      light*=clamp(pointSize,.08,1.);
      gl_PointSize=clamp(pointSize,1.,6.);
    #endif
  }
`
const fragmentShader = `
varying vec3 light;
void main(){
  float s=1.;
  #ifdef DUST
    vec2 p=gl_PointCoord*2.-1.;
    s=1.-smoothstep(.2,1.,dot(p,p));
  #endif
  gl_FragColor=vec4(light*s,1.);
}`
export function medusae(scene, uniforms) {
  const r = random(46351)
  const make = (arr) => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(arr, 3))
    g.boundingSphere = new T.Sphere(new T.Vector3(0, -1.35, 0), 3.15)
    return g
  }
  const dust = [],
    fiber = []
  for (let j = 0; j < 24000; j++) dust.push(r(0, TAU), Math.sqrt(r()), r())
  for (let j = 0; j < 88; j++) {
    const a = (j * TAU) / 88
    const k = (j % 3 === 0 ? 2 : 1) + r()
    for (let i = 0; i < 92; i++) {
      fiber.push(a, i / 92, k, a, (i + 1) / 92, k)
      dust.push(a, r(), k)
    }
  }
  for (let j = 0; j < 16; j++) {
    for (let i = 0; i < 192; i++) {
      const t = j === 0 ? 1 : j / 16
      fiber.push((i * TAU) / 192, t, 0.62, ((i + 1) * TAU) / 192, t, 0.62)
    }
  }
  const points = make(dust),
    curves = make(fiber)
  function float(x, y, z, size, warm, phase) {
    const u = {
      ...uniforms,
      phase: { value: phase },
      size: { value: size },
      colorA: { value: warm ? [1.48, 0.38, 0.16] : [0.04, 1.21, 1.73] },
      colorB: { value: warm ? [1.6, 0.77, 0.36] : [0.53, 0.44, 1.59] },
    }
    for (let i = 0; i < 2; i++) {
      const mat = new T.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: u,
        defines: i === 0 ? { DUST: 1 } : {},
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
      const m = i === 0 ? new T.Points(points, mat) : new T.LineSegments(curves, mat)
      m.scale.setScalar(size)
      m.rotation.y = phase
      m.position.set(x, y, z)
      scene.add(m)
    }
  }
  float(53, 104, 168, 22, false, 1.1)
  float(72, 134, 146, 8, false, 5.2)
  float(20, 123, 211, 10, true, 0.63)
  float(-10, 89, 206, 7, false, 2.2)
  float(-17, 52, 212, 15, false, 4.5)
  float(11, 35, 143, 9, true, 0.2)
  float(294, 8, 149, 16, true, 3.3)
  float(275, -14, 116, 8, true, 3.75)
  float(378, -62, 70, 13, false, 2.86)
  float(347, -81, 47, 5, false, 3.2)
}
