// All radiances in the city share a wide-range working space. The lens pass
// is responsible for halation, highlight compression and display output.
export const atmosphere = `
uniform float time;
uniform sampler2D metal;
uniform float under;
uniform float dawn;
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx)*.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float mistNoise(vec2 uv) {
  vec2 b=floor(uv),f=fract(uv);
  f=f*f*(3.-2.*f);
  return mix(mix(hash21(b),hash21(b+vec2(1,0)),f.x),
             mix(hash21(b+vec2(0,1)),hash21(b+1.),f.x),f.y);
}
vec3 haze(vec3 rd, float dist) {
  vec3 pole=normalize(vec3(.08,.29,-1.));
  float sun=pow(max(dot(rd,pole),0.),5.);
  float up=smoothstep(-.6,.9,rd.y);
  float low=pow(max(-rd.y,0.),3.);
  vec3 sky=mix(vec3(.018,.125,.194),vec3(.245,.59,.66),up);
  sky+=sun*vec3(.23,.36,.35)+low*vec3(.025,.37,.49);
  vec3 deep=mix(vec3(1.15,.30,.085),vec3(.32,.063,.075),up);
  deep+=vec3(.65,.5,.32)*low;
  sky=mix(sky,deep,under*.9);
  vec3 sunrise=mix(vec3(.145,.08,.21),vec3(.88,.48,.35),up);
  sunrise+=vec3(.26,.23,.18)*pow(max(dot(rd,normalize(vec3(-1.,.08,.27))),0.),5.);
  sky=mix(sky,sunrise,dawn);
  vec3 p=cameraPosition+rd*min(dist,220.);
  vec2 c=vec2(p.x*.012+p.z*.006,p.y*.032);
  float n=mistNoise(c+time*.042)*.52+mistNoise(c*2.8-vec2(time*.06,0.))*.28+mistNoise(c*7.)*.2;
  float below=smoothstep(54.,345.,-cameraPosition.y);
  float factory=smoothstep(822.,920.,-cameraPosition.y);
  float shaft=pow(max(0.,rd.y),18.);
  vec3 mist=mix(vec3(.126,.037,.184),vec3(.016,.226,.138),clamp(.27+.62*n+.31*rd.y,0.,1.));
  mist+=vec3(.28,.096,.008)*pow(max(0.,dot(rd,normalize(vec3(.67,.15,-.43)))),4.);
  mist*=.37+.53*factory;
  mist+=shaft*vec3(.39,.77,.65);
  sky=mix(sky,mist,below);
  // Daylight only reaches the basin after scattering off the underside
  // of the upper city. Cool skylight and green light from the canal meet.
  if(factory>0.){
    float window=pow(max(dot(rd,normalize(vec3(-.17,.72,-.53))),0.),7.);
    vec3 pearl=mix(vec3(.143,.221,.211),vec3(.34,.45,.459),smoothstep(-.34,.7,rd.y));
    pearl+=vec3(.151,.136,.074)*window+vec3(.102,.146,.156)*shaft;
    sky=mix(sky,pearl,factory);
  }
  sky+=smoothstep(57.,83.,cameraPosition.y)*vec3(.27,.19,.091)*up;
  float summit=smoothstep(159.,246.,cameraPosition.y);
  vec3 result=sky*(.65+.65*n);
  if(summit>0.){
    // Pearl horizon under a high, clear sky. Fast cirrus above, still
    // banks of cloud deep in the fissures among the towers.
    vec2 p0=rd.xz/max(.097,abs(rd.y)+.074)+cameraPosition.xz*.002;
    float cloud=.57*mistNoise(p0*2.9+time*.009)+.28*mistNoise(p0*7.71)+.15*mistNoise(p0*16.);
    float toSun=max(dot(rd,normalize(vec3(-.665,.64,.38))),0.);
    vec3 high=mix(vec3(.78,.792,.744),vec3(.029,.241,.484),smoothstep(-.03,.69,rd.y));
    high+=vec3(.19,.135,.057)*pow(toSun,4.);
    high+=vec3(.96,.79,.54)*pow(toSun,298.)+vec3(3.8)*smoothstep(.9982,.9987,toSun);
    high=mix(high,vec3(.84,.863,.83),smoothstep(.51,.84,cloud)*smoothstep(.01,.48,rd.y)*.74);
    high=mix(high,mix(vec3(.241,.448,.534),vec3(.923,.834,.691),smoothstep(.16,.78,cloud)),smoothstep(.0,.41,-rd.y));
    result=mix(result,high,summit);
  }
  return result;
}
float transmission(float d) {
  return exp2(-pow(max(0.,d*.00535),1.58)*1.12);
}
// Integrate a feathered cloud along the visible part of a ray. Clipping
// the segment against the surface prevents shafts leaking through walls.
float volume(vec3 rd, float d, vec3 center, vec3 radii){
  vec3 o=(cameraPosition-center)/radii;
  vec3 q=rd/radii;
  float l=length(q);
  vec3 dir=q/l;
  float a=-dot(dir,o);
  vec3 h=o+dir*a;
  float disc=max(0.,1.-dot(h,h));
  float b=sqrt(disc);
  float hi=min(d*l,a+b);
  float lo=max(0.,a-b);
  return max(0.,hi-lo)*disc*.5;
}
vec3 fogged(vec3 world, vec3 color, float luminous){
  vec3 diff=world-cameraPosition;
  float d=length(diff);
  vec3 rd=diff/max(d,.001);
  float underworld=smoothstep(160.,858.,-cameraPosition.y);
  float tr=transmission(d*mix(1.,2.35-1.53*pow(max(0.,rd.y),5.),underworld));
  vec3 vapour=vec3(.016,.162,.198)*volume(rd,d,vec3(7.,-29.,-55.),vec3(46.,34.,107.));
  vapour+=vec3(.26,.032,.006)*volume(rd,d,vec3(-34.,17.,-88.),vec3(39.,50.,53.));
  vapour+=vec3(.025,.12,.15)*volume(rd,d,vec3(30.,56.,-28.),vec3(27.,119.,53.));
  vapour+=vec3(.013,.094,.102)*volume(rd,d,vec3(-48.,-13.,-171.),vec3(31.,148.,61.));
  vapour+=vec3(.35,.052,.013)*volume(rd,d,vec3(9.,-256.,-192.),vec3(64.,113.,67.));
  vapour+=vec3(.053,.29,.32)*volume(rd,d,vec3(201.,-189.,-72.),vec3(32.,40.,110.));
  vapour+=vec3(.29,.076,.022)*volume(rd,d,vec3(389.,-76.,-42.),vec3(73.,65.,64.));
  if(underworld>0.){
     vapour+=vec3(.03,.34,.138)*volume(rd,d,vec3(-4.,-926.,26.),vec3(31.,5.2,59.));
     vapour+=vec3(.31,.059,.17)*volume(rd,d,vec3(9.,-919.,54.),vec3(26.,9.,11.));
     vapour+=vec3(.42,.133,.021)*volume(rd,d,vec3(-13.,-903.,22.),vec3(16.,9.,23.));
  }
  float basin=smoothstep(840.,905.,-cameraPosition.y);
  if(basin>.001){
    float well=smoothstep(.16,1.,rd.y);
    float layer=exp2(-d*(.037-.027*well));
    tr=mix(tr,layer,basin);
    vapour*=1.-.81*basin;
    vec3 glint=vec3(.057,.245,.155)*volume(rd,d,vec3(-4.,-927.6,-21.),vec3(5.,1.37,38.));
    glint+=vec3(.22,.149,.075)*volume(rd,d,vec3(-8.,-922.,-9.),vec3(4.1,3.,12.));
    glint+=vec3(.076,.15,.17)*volume(rd,d,vec3(-1.,-918.,-33.),vec3(8.,5.,13.));
    // Skew the ray into the sun's frame so skylight cuts diagonally
    // through each bay. Each integration stops at the nearest surface.
    vec3 ray=vec3(rd.x+.38*rd.y,rd.y,rd.z-.12*rd.y);
    vec3 beam=vec3(-.4,-919.,-4.)+vec3(-.38,0.,.12)*(cameraPosition.y+919.);
    float shafts=volume(ray,d,beam,vec3(2.,17.,3.4));
    shafts+=volume(ray,d,beam+vec3(-3.,0.,-15.),vec3(1.12,23.,2.1));
    shafts+=volume(ray,d,beam+vec3(.6,2.,-27.),vec3(3.,21.,3.2));
    shafts+=volume(ray,d,beam+vec3(1.,-1.,29.),vec3(2.44,18.,6.));
    vapour+=basin*(glint+vec3(.184,.166,.139)*shafts);
  }
  float high=smoothstep(159.,246.,cameraPosition.y);
  if(high>.0){
    float skyline=exp2(-d*(.017-.006*max(.0,rd.y)));
    // Fog collects against the pylons, but clears at the height of the quays.
    float bank=(1.-smoothstep(210.,247.,world.y))*smoothstep(218.,254.,cameraPosition.y);
    tr=mix(tr,skyline*(1.-bank*.97),high);
    vapour*=1.-high;
    vapour+=high*vec3(.165,.143,.107)*volume(rd,d,vec3(-7.,261.,-10.),vec3(5.,22.,12.));
    vapour+=high*vec3(.26,.21,.125)*volume(rd,d,vec3(11.,262.,-23.),vec3(10.,9.,7.));
  }
  return color*mix(tr,tr*(1.54-.54*tr),luminous)+haze(rd,d)*(1.-tr)+vapour;
}
`

export const buildingVertex = `
attribute vec3 origin, axisX, axisY, axisZ;
attribute vec4 detail;
attribute vec2 motion;
uniform float time;
varying vec3 wp, norm, tint;
varying vec2 st, local, full;
flat varying float kind; varying float seed;
void main() {
  kind=detail.w;
  tint=detail.rgb;
  seed=motion.x;
  vec3 center=origin;
  if(kind==11.) center+=axisZ*(.57+.54*sin(time*motion.y+seed*31.));
  if(kind==12.) center.y+=sin(time*motion.y+seed*6.28)*56.;
  vec3 p=center+axisX*position.x+axisY*position.y+axisZ*position.z;
  wp=(modelMatrix*vec4(p,1.)).xyz;
  norm=mat3(modelMatrix)*(normalize(axisX)*normal.x+normalize(axisY)*normal.y+normalize(axisZ)*normal.z);
  vec3 dims=vec3(length(axisX),length(axisY),length(axisZ));
  full=abs(normal.z)>.5 ? dims.xy : (abs(normal.y)>.5 ? dims.xz : dims.zy);
  st=uv*full;
  local=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`

export const buildingFragment =
  atmosphere +
  `
uniform sampler2D windowsTex, signs;
varying vec3 wp,norm,tint;
varying vec2 st,local,full;
flat varying float kind; varying float seed;
uniform vec4 lamps[12];
uniform vec4 pilot;
uniform vec3 vector;
vec3 lightColor(float k) {
  return k<0. ? vec3(.08,.74,1.) : vec3(1.,.125,.038);
}
void main(){
  vec3 n=normalize(norm);
  vec3 view=normalize(cameraPosition-wp);
  float face=abs(n.y);
  vec3 base=tint;
  float lit=0.;
  if(kind>=7.5 && kind<10.5 || kind==12. && tint.b>1.){
    float k=1.;
    if (kind==9.) k=.13+.87*smoothstep(.75,.93,sin(3.5*time+seed*12.));
    if (kind==10.) k=.44+1.2*pow(.5+.5*sin(time*2.+wp.y*.14+wp.x*.067+wp.z*.107),6.);
    base*=k;
    lit=1.;
  }else if(kind>19.5){
    float id=floor(kind+.1)-20.;
    vec2 coord=(vec2(mod(id,8.),floor(id*.125))+.985*local+.0075)/vec2(8.,2.);
    float sign=texture2D(signs,coord).r;
    float scan=fract(local.y*.5+time*.21+seed);
    base=tint*(.024+sign*(.85+.13*sin(st.y*29.)+.28*step(.94,scan)));
    lit=1.;
  }else{
    vec2 uv=st/32.+vec2(seed,seed*.43);
    vec2 plate=texture2D(metal,uv).rg;
    float detail=plate.r;
    vec2 edge=min(st,full-st);
    float seam=1.-smoothstep(.0,.09,min(edge.x,edge.y));
    float graze=pow(clamp(1.-dot(n,view),0.,1.),3.);
    vec3 dir=normalize(vec3(-.44,.83,-.35));
    float diffuse=.22+.88*max(dot(n,dir),0.)+.23*max(n.z,0.);
    vec3 ambient=mix(vec3(.09,.184,.251),vec3(.27,.14,.16),under);
    ambient=mix(ambient,vec3(.28,.23,.32),dawn);
    vec3 hue=ambient*diffuse;
    // Light reflected by the orbital machines and nearby advertising walls.
    vec3 g=wp-vec3(0.,8.,-102.);
    vec3 delta=vec3(g.xy*(1.-35./max(.1,length(g.xy))),g.z);
    float ring=550./(120.+dot(delta,delta));
    hue+=vec3(1.,.135,.035)*ring*(.14+.42*max(0.,dot(n,-normalize(delta))));
    float coil=170./(160.+pow(abs(length(wp.xz-vec2(0.,-200.))-55.),2.)+pow(abs(wp.y+145.)*.34,2.));
    hue+=vec3(.07,.5,.63)*coil;
    vec3 R=reflect(-view,n);
    for (int i=0;i<12;i++){
      vec3 v=lamps[i].xyz-wp;
      float f=max(.0,1.-dot(v,v)*.00057);
      if(f>0.){
        vec3 l=normalize(v);
        float spec=pow(max(dot(l,R),.0),12.);
        hue+=lightColor(lamps[i].w)*abs(lamps[i].w)*f*f*(.06+.34*max(dot(n,l),0.)+.52*spec);
      }
    }
    vec2 skyUV=vec2(R.x+.45*R.z,R.y*.26)+wp.xz*.002+plate.g*.004;
    vec3 refl=texture2D(windowsTex,skyUV).rgb;
    float wet=graze*.46+max(0.,n.y)*.36+.04;
    base=(hue*(.28+detail*1.25+seam*.47)+wet*(refl*.68+.38*ambient))*tint;
    base+=ambient*(seam*.24+graze*.11+max(0.,plate.g-.82)*.12);
    if(kind>.5 && kind<5.5 && face<.75){
      float s=kind<1.5?1.:kind<2.5?.73:kind<3.5?1.35:.9;
      vec2 coord=st/(vec2(68.,63.)*s)+seed;
      vec3 windows=texture2D(windowsTex,coord).rgb;
      float mask=kind==4.?step(.57,fract(st.x/5.7)):1.;
      if(kind==5.)mask=step(.53,fract(st.y/7.3));
      float glow=.54+.83*fract(29.*seed);
      glow*=1.+.28*sin(time*1.26+floor(st.y*1.1)*34.+seed*90.);
      base+=windows*mask*glow;
      lit=clamp(dot(windows,vec3(1.5)),.0,1.);
    }else if(kind==6.){
      base*=.46+.55*smoothstep(.23,.32,fract(st.y*2.7));
    }
  }
  gl_FragColor=vec4(fogged(wp,base,lit),1.);
}
`
