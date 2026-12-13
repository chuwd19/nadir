import * as T from 'three'
import { V } from './flight.js'
import { unit, hub } from './street/kit.js'

// A single atlas for afternoon shadows. The stone, trees, canopies and
// balustrades are static. Animated sun mirrors and passing vehicles never
// leave a permanent imprint in the courtyard.
export function sunlight(renderer, k) {
  const u = k.uniforms
  const lightCamera = new T.OrthographicCamera(-41, 41, 39, -39, 1, 168)
  const at = V(4, 895, -54).multiplyScalar(unit).add(hub)
  lightCamera.position.copy(at).addScaledVector(V(-0.665, 0.64, 0.38).normalize(), 82)
  lightCamera.lookAt(at)
  lightCamera.updateMatrixWorld()
  const res = Math.min(3072, renderer.capabilities.maxTextureSize)
  const rt = new T.WebGLRenderTarget(res, res, {
    depthTexture: new T.DepthTexture(res, res),
    generateMipmaps: false,
  })
  u.sunMatrix = {
    value: new T.Matrix4().multiplyMatrices(lightCamera.projectionMatrix, lightCamera.matrixWorldInverse),
  }
  u.sunDepth = { value: null }
  u.sunTexel = { value: 1 / res }
  const shadow = new T.MeshDepthMaterial({ side: T.DoubleSide })
  shadow.colorWrite = false
  function bake() {
    const scene = new T.Scene()
    scene.position.copy(hub)
    scene.scale.setScalar(unit)
    for (const m of [...k.shells, ...k.details]) {
      const { center, radius } = m.boundingSphere
      if (
        center.y + radius < 863 ||
        center.y - radius > 1030 ||
        center.distanceTo(V(0, 888, -47)) - radius > 158
      )
        continue
      if (m.material.transparent || m.geometry.type === 'PlaneGeometry') continue
      const mesh = new T.InstancedMesh(m.geometry, shadow, 0)
      mesh.instanceMatrix = m.instanceMatrix
      mesh.instanceColor = null
      mesh.morphTexture = null
      mesh.count = m.count
      mesh.frustumCulled = false
      scene.add(mesh)
    }
    renderer.setRenderTarget(rt)
    renderer.render(scene, lightCamera)
    renderer.setRenderTarget(null)
    u.sunDepth.value = rt.depthTexture
  }
  bake()
  renderer.domElement.addEventListener('webglcontextrestored', bake)
}

// Fresnel sky on enamel, softly tarnished metal, veined travertine,
// fluted glass and a shallow patterned reflecting basin.
export const porcelain = `
uniform sampler2D sunDepth;
uniform float sunTexel;
uniform mat4 sunMatrix;
uniform vec4 solstice;
const vec3 solar=vec3(-.665,.64,.38);
float penumbra(vec3 n){
  vec3 p0=(sunMatrix*vec4(wPos+n*.022,1.)).xyz*.5+.5;
  float rim=max(abs(p0.x-.5),abs(p0.y-.5));
  if(rim>.5 || abs(p0.z-.5)>.5)return 1.;
  float shade=0.;
  float bias=(.00018+.00041*(1.-abs(dot(n,solar))));
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float z=textureLod(sunDepth,p0.xy+vec2(float(i),float(j))*sunTexel*1.23,0.).x;
    shade+=smoothstep(-.00019,.00015,z+bias-p0.z);
  }
  return mix(shade/9.,1.,smoothstep(.445,.5,rim));
}
float stroke(float x,float w){
  float a=max(.0001,fwidth(x)*.61);
  return 1.-smoothstep(w-a,w+a,abs(x));
}
vec3 enamel(vec3 v,vec3 n){
  vec3 p1=p-vec3(8.,888.,-98.);
  vec2 uv=abs(n.y)>.66?p1.xz:vec2(abs(n.z)>.69?p.x:p.z,p1.y);
  vec3 base=ink;
  vec3 ref=reflect(-v,n);
  float sunlit=max(0.,dot(solar,n));
  float rim=pow(1.-clamp(dot(n,v),.0,1.),3.);
  float shadow=penumbra(n);
  float flash=exp(-abs(length(p1.xz)-solstice.y*20.)*.37);
  vec3 env=mix(vec3(.65,.47,.272),vec3(.135,.42,.58),smoothstep(-.13,.48,ref.y));
  float scatter=mistNoise(uv*.5+vec2(7.,14.));
  float fibre=texture2D(metal,uv*.07).g;
  float rough=.036;
  float brass=mode==111.?1.:0.;
  vec3 glazing=base;
  if(mode==113.){
    vec2 g=vec2((abs(n.z)>.57?p.x:p.z)*.58,p1.y*.276);
    vec2 c=fract(g);
    float id=hash21(floor(g));
    float strip=step(.76,id)*step(.17,c.y)*step(c.y,.64);
    float frame=step(.939,c.x)+step(.911,c.y);
    float blind=.5+.5*smoothstep(.4,.64,fract(g.y*15.));
    float inside=step(.18,c.y)*step(c.y,.76)*(.15+.73*id);
    vec3 glass=base*(.16+.53*inside+.39*sunlit);
    glass+=mix(vec3(.04,.26,.29),vec3(.96,.51,.166),step(.837,id))*strip*blind;
    glass+=env*(.21+.41*rim)*(.37+.63*smoothstep(-.24,.42,ref.y));
    glass*=1.-.39*min(1.,frame);
    glazing=glass*(.69+.31*shadow)+vec3(.99,.78,.47)*pow(max(dot(ref,solar),0.),52.)*.66;
  }
  if(mode==118.)glazing=base*(.8+.21*solstice.x+1.34*flash);
  if(mode==114.){
    float a=mistNoise(uv*vec2(2.6,1.52)+time*.48);
    float b=mistNoise(uv*vec2(4.6,1.13)-time*.55+a);
    n=normalize(n+vec3(a-.5,0.,b-.5)*.27);
    float caustic=abs(cos(uv.x*.86+5.*a)+sin(uv.y*1.23+5.*b));
    base*=.77+.28*b+.33*exp(-caustic*10.);
  }
  if(mode==112.){
    // The inlay is in world metres so adjacent blocks share a single
    // uninterrupted sunburst. The second one marks the lift landing.
    vec2 tile=abs(fract(uv*.68)-.5);
    float joint=stroke(min(tile.x,tile.y),.0041);
    vec2 d=p.z<-48.?uv:p.xz-vec2(8.,-3.5);
    if(p.y<500.)d=p.xz-vec2(-3.,-43.);
    float r=length(d);
    float angle=atan(d.y,d.x);
    float flower=cos(angle*12.);
    float petals=stroke(r-(4.+1.67*flower),.032)+stroke(r-4.6+.9*flower,.024);
    float circles=stroke(r-6.1,.061)+stroke(r-6.31,.024)+stroke(r-1.27,.044);
    float path=stroke(abs(d.x)-2.31,.03)+stroke(abs(d.x)-2.51,.022);
    brass=clamp(petals+circles+path*step(6.6,r),0.,1.);
    base*=1.-.18*joint;
    if(p.y<500.)base*=vec3(.281,.36,.399);
    base*=.94+.087*mistNoise(uv*1.27);
    rough=.174;
  }
  if(mode==115.){
    // Woven, gilt-edged silks. The cutout in the solar medallion is
    // repeated on the hems and in the borders of the market shades.
    vec2 fabric=abs(vUv-.5);
    float selvedge=stroke(max(fabric.x,fabric.y)-.454,.007);
    float brocade=cos(20.*vUv.x)*cos(50.*vUv.y);
    base*=.972+.069*brocade+.19*sin(vUv.x*25.+time*2.);
    float tassel=stroke(abs(vUv.y-.058)-.023*sin(vUv.x*32.),.007);
    brass=clamp(selvedge+tassel,0.,1.);
  }
  if(mode==116.){
    base*=.78+.22*scatter+.17*dot(n,solar);
    base+=ink*.38*max(0.,-dot(n,solar));
  }
  if(mode==110.||mode==112.){
    float seam=sin(uv.x*1.8+uv.y*.42+scatter*8.+mistNoise(uv*vec2(3.,1.)));
    base*=.916+.099*scatter-.065*pow(abs(seam),17.);
    rough+=.09;
  }
  vec3 sky=vec3(.211,.292,.354)*(.87+.32*n.y);
  // The arcades live in penumbra. Amber under-awning light fades out
  // before it can reach the daylight between the two rows of stalls.
  float bazaar=1.-smoothstep(3.4,5.8,abs(abs(p.x+65.)-4.61));
  bazaar*=1.-smoothstep(26.,33.,abs(p.z+58.7));
  float fruit=exp(-length(p-vec3(-69.67,889.8,-57.91))*.74);
  float stalls=(.58+.42*cos((p.z+33.25)*.7392))*bazaar*exp(-abs(p.y-889.54)*.51);
  sky+=vec3(.71,.359,.121)*stalls+vec3(1.832,.589,.125)*fruit*(.41+exp(-abs(solstice.w-1.91)));
  // An extra bounce from the heliograph, even in the shadow of the west terrace.
  sky+=vec3(.38,.213,.081)*exp(-length(p-vec3(8.,906.,-100.))*.034)*(.39+solstice.x);
  vec3 direct=vec3(.84,.65,.408)*(1.+.074*solstice.x);
  vec3 c=base*(sky+direct*(.048+shadow*sunlit));
  if(mode==116.)c+=ink*(.044+.11*max(0.,dot(-v,solar)))*shadow;
  if(mode==117.)c+=env*rim*.26;
  if(brass>.0){
    float flake=.62+.34*fibre;
    vec3 metalCol=vec3(.92,.54,.175)*(.15+.21*shadow+.23*sunlit);
    metalCol*=.92+.19*sin(uv.y*3.6)+.2*flake;
    metalCol+=vec3(1.,.74,.331)*(.46*pow(abs(ref.y),2.)+.32*rim);
    metalCol+=vec3(1.,.82,.51)*pow(max(dot(solar,ref),0.),23.)*1.61;
    c=mix(c,metalCol,brass);
  }
  if((mode==112.||mode==114.)&&n.y>.63){
    vec3 reflected=env;
    if(reflection>.5 && abs(p.y-mirrorY)<.21){
      vec4 q=mirrorVP*vec4(wPos,1.);
      vec2 st=q.xy/q.w*.5+.5;
      st+=n.xz*vec2(.21,.54)+.002*(fibre-.5);
      reflected=min(vec3(1.19),texture2D(mirrorTex,clamp(st,.0,1.)).rgb);
    }
    c=mix(c,reflected,mode==114.?.27+.49*rim:.09+.19*rim);
    if(mode==114.)c+=vec3(.21,.53,.49)*flash;
  }
  if(mode==114.){
    // Expanding interference rings under the eight fountains.
    vec2 axis=vec2(abs(p.x-8.)-7.51,mod(p.z+5.64+1.985,3.97)-1.985);
    float splash=length(axis);
    c+=vec3(.21,.39,.482)*(.5+.5*sin(splash*24.-time*6.7))*exp(-abs(splash-1.58)*6.2)*step(-21.,p.z);
  }
  float glint=pow(max(dot(solar,reflect(-v,n)),0.),91.)*shadow;
  c+=rough*env*rim+glint*vec3(1.,.89,.63);
  c+=vec3(.36,.19,.066)*flash*(.46+.54*brass);
  return mode==113.||mode==118.?glazing:c;
}
`
