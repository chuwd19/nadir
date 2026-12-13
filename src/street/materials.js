import * as T from 'three'
import { porcelain } from '../sunlight.js'
import { atmosphere } from '../shaders.js'

export function streetMaterial(uniforms, shadow = false) {
  const m = new T.ShaderMaterial({
    uniforms,
    transparent: shadow,
    depthWrite: !shadow,
    side: T.DoubleSide,
    vertexShader: `
 attribute vec4 surface;
 uniform vec3 origin,walker;
 uniform float unit,streetTime;
 varying vec3 wPos,norm,p,ink;
 varying vec2 vUv;
 flat varying float mode;
 void main(){
   ink=surface.rgb;mode=surface.w;vUv=uv;
   mat4 model=modelMatrix*instanceMatrix;
   vec3 v=position;
   if(mode==6. || (mode>=90. && mode<110.) || mode==115.){
     float a=streetTime*2.5+model[3].x+model[3].z+v.x*3.;
     v.z+=(1.-uv.y)*(.126*sin(a-v.y*3.)+.063*cos(2.*a));
     v.y+=.025*(1.-uv.y)*cos(a);
   }
   wPos=(model*vec4(v,1.)).xyz;
   p=(wPos-origin)/unit;
   if(mode==83.){
     float depth=1.-uv.y;
     float ripple=.079*sin(uv.x*69.+streetTime*4.)+.035*sin(uv.x*178.+streetTime*6.);
     p.x-=sign(model[3].x-origin.x)*(2.27*sqrt(depth)+depth*ripple);
     p.z+=ripple*depth;
     wPos=origin+unit*p;
   }
   mat3 b=mat3(model);
   norm=normalize(b*(normal/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]))));
   gl_Position=projectionMatrix*viewMatrix*vec4(wPos,1.);
 }`,
    fragmentShader:
      atmosphere +
      `
 uniform vec4 lampsP[16],wakeFront;
 uniform vec3 lampsC[16],walker;
 uniform sampler2D labels,mirrorTex,houseSigns;
 uniform vec4 organ,depthLife;
 uniform mat4 mirrorVP,waterVP;
 uniform sampler2D waterTex;
 uniform float waterMix;
 uniform float mirrorY,reflection,streetTime,tideBell;
 varying vec3 wPos,norm,p,ink;
 varying vec2 vUv;
 flat varying float mode;
 ${porcelain}
 float band(float x,float w){return 1.-smoothstep(w,w+.004,abs(x));}
 float drops(vec2 uv){
   vec2 id=floor(uv);
   float seed=hash21(id);
   vec2 o=fract(uv)-.5+(vec2(seed,hash21(id+15.))-.5)*.39;
   float t=fract(streetTime*1.65+seed*35.);
   float d=length(o)-t*.34;
   return sin(d*104.)*exp(-abs(d)*30.)*(1.-t);
 }
 void main(){
   vec3 n=normalize(norm)*(gl_FrontFacing?1.:-1.);
   vec3 v=normalize(cameraPosition-wPos);
   vec3 col=ink;
   float lum=0.;
   float seed=hash21(floor(p.xz));
   if(mode==5.){
     float alpha=pow(max(.0,1.-length(vUv*2.-1.)),1.4);
     gl_FragColor=vec4(.004,.006,.011,.91*alpha);return;
   }
   if(mode==9.||mode==10.||mode==11.){
     vec2 u=vUv-.5;
     float f=pow(1.-clamp(abs(dot(n,v)),0.,1.),3.);
     float rim=smoothstep(.475,.5,max(abs(u.x),abs(u.y)));
     float glare=pow(max(.0,dot(reflect(-v,n),normalize(vec3(.4,.82,.75)))),14.);
     if(mode==10.){
       // A gauze of lit dust below the skylights and pendant lamps.
       float w=abs(u.x)*mix(1.,2.1,vUv.y);
       float fade=(1.-smoothstep(.02,.5,w))*sin(vUv.y*3.14159);
       float m=mistNoise(vec2(u.x*21.,u.y*5.-time*.18));
       gl_FragColor=vec4(ink,fade*(.026+.115*m)*smoothstep(.25,1.2,distance(cameraPosition,wPos)));
       return;
     }
     float streak=0.;
     if(mode==9.){
       vec2 pane=vec2(p.x+p.z,p.y);
       vec2 q=pane*vec2(33.,.83);
       float phase=hash21(vec2(floor(q.x),13.));
       q.y+=time*(.21+.44*phase)+phase*32.;
       vec2 drop=(fract(q)-.5);
       float wet=(1.-smoothstep(.02,.16,abs(drop.x)))*exp(-abs(drop.y)*13.);
       streak=wet*step(.46,phase)*(1.-smoothstep(1.,6.,distance(cameraPosition,wPos)));
     }
     float a=.078+.27*f+.15*rim+.2*glare+.29*streak;
     if(mode==11.)a+=.06+.08*step(.95,fract(p.x*1.5));
     gl_FragColor=vec4(ink*(.67+glare+streak+rim*.46),a);
     return;
   }
   if(mode>=110.){
     col=enamel(v,n);
     lum=mode==118.?1.:0.;
   }else if(mode<0.){
     float id=-mode-1.;
     vec2 t=(vec2(mod(id,4.),float(textureSize(houseSigns,0).y/128-1)-floor(id/4.))+.007+.986*vUv)/vec2(4.,float(textureSize(houseSigns,0).y/128));
     vec4 art=texture2D(houseSigns,t);
     if(art.a<.4)discard;
     col=art.rgb*ink*(.92+.06*sin(p.y*270.));
     lum=1.;
   }else if(mode==80. || mode==81. || mode==85. || mode==86. || mode==87.){
     // Riveted load-bearing plates and the corrugated zinc nailed over them.
     vec2 at=abs(n.y)>.66?p.xz:vec2(abs(n.z)>.69?p.x:p.z,p.y);
     float zinc=mode==81.?1.:0.;
     vec2 map=texture2D(metal,at*vec2(.153,.088)).rg;
     float rust=mistNoise(at*vec2(3.,.58))*.58+.42*mistNoise(at*1.41)+map.r*.45;
     vec2 tile=fract(at/vec2(2.27,3.7));
     vec2 rivet=min(tile,1.-tile)*vec2(2.27,3.7);
     float joint=min(rivet.x,rivet.y);
     float rib=cos(at.x*34.2)*(1.-smoothstep(.015,.16,fwidth(at.x)));
     float scale=.65+.47*map.r+map.g*.3+.17*zinc*rib;
     scale*=.65+.35*smoothstep(.013,.085,joint);
     scale+=.37*(1.-smoothstep(.026,.044,length(vec2(rivet.x-.094,fract(at.y*2.2)*.45-.22))));
     vec3 coat=mix(ink,vec3(.48,.186,.081),smoothstep(.78,1.12,rust));
     // Hand-set glazed brick, salvaged porcelain and polished metal scored by rain.
     if(mode>=85.){
       vec2 g=at*(mode==85.?vec2(1.94,4.12):vec2(3.9));
       g.x+=mode==85.?.5*mod(floor(g.y),2.):0.;
       vec2 e=abs(fract(g)-.5);
       float glaze=hash21(floor(g));
       float edge=smoothstep(.436,.49,max(e.x,e.y));
       float distant=smoothstep(.22,.78,max(fwidth(g.x),fwidth(g.y)));
       float dirt=mistNoise(at*vec2(.44,.18))+.16*map.r;
       coat=ink*(.74+.31*glaze+.19*dirt);
       scale=1.-edge*(1.-distant)*.54;
       if(mode==86.)coat+=vec3(.21,.34,.32)*smoothstep(.94,.97,glaze);
       if(mode==87.){
         vec3 ref=reflect(-v,n);
         scale=.86+.2*map.g;
         coat=ink+vec3(.65,.77,.86)*(.3+.55*abs(ref.y))+vec3(.61,.33,.09)*pow(max(ref.z,0.),8.);
         coat*=.96+.081*sin(at.y*145.+map.g*6.);
       }
     }
     vec3 key=normalize(vec3(-.53,.8,-.23));
     float light=max(0.,dot(n,key));
     float top=smoothstep(-3205.,-3167.,p.y);
     vec3 tint=vec3(.205,.225,.235)*(.61+.39*top)+vec3(.49,.43,.31)*light;
     tint+=vec3(.019,.15,.115)*(1.-smoothstep(-3204.,-3196.,p.y));
     col=coat*scale*tint;
     col+=vec3(.23,.21,.18)*pow(1.-clamp(dot(v,n),0.,1.),4.)*(.2+map.g);
     if(distance(p,walker)<34.) {
       for(int j=0;j<16;j++){
         vec3 off=lampsP[j].xyz-p;
         float dd=dot(off,off);
         float f=max(.0,1.-dd*lampsP[j].w);
         col+=coat*lampsC[j]*f*f*(.19+.66*max(0.,dot(n,off*inversesqrt(dd+.001))))/(1.+.48*dd);
       }
     }
   }else if(mode==82.){
     vec2 q=vUv;
     vec2 edge=min(q,1.-q);
     float a=hash21(floor(p.xz*.33)+floor(p.y*.31));
     float bars=step(.922,fract(q.x*(2.03+floor(a*3.))+.04))+.79*step(.94,fract(q.y*2.+.058));
     float blinds=step(.76,fract(q.y*15.))*step(.96-a*.64,q.y);
     float person=abs(q.x-.49-.24*sin(time*.34+p.z*.12));
     float shadow=max(step(person,.075)*step(q.y,.37),1.-smoothstep(.05,.069,length(vec2(person,q.y*.73-.312))));
     float reply=exp(-abs((time-tideBell)*9.+p.z*.6-(p.y+3200.))*.27);
     col=(ink+reply*vec3(1.,.45,.09))*(.52+.43*q.y+.18*sin(q.x*4.))*max(.06,1.-bars)*(.93-.6*blinds);
     col*=1.-.82*shadow*step(.48,a);
     col*=.46+.54*smoothstep(.01,.084,min(edge.x,edge.y));
     lum=.91;
   }else if(mode==83.){
     float f=mistNoise(vec2(vUv.x*51.,p.y*2.36+time*14.));
     float a=mistNoise(vec2(vUv.x*119.,p.y*1.27+time*7.8));
     col=mix(ink,ink.brg,depthLife.x)*(.13+.42*f+.21*a);
     col+=vec3(.91,.93,.82)*(smoothstep(.69,.96,f*.48+a*.52)+.33*(1.-vUv.y));
     lum=.45;
   }else if(mode==84.){
     float crest=exp(-abs(time-tideBell+p.z*.068)*1.4);
     col=ink*(.36+crest*2.3);
     lum=1.;
   }else if(mode==15.){
     vec2 uv=p.xz;
     float wave=mistNoise(uv*.43+time*.29)+.35*mistNoise(uv*vec2(1.54,4.7)-time*.8);
     float streak=pow(.5+.5*cos(uv.x*.76+wave*2.),6.);
     float foam=pow(max(0.,1.-abs(wave-.71)*6.),3.);
     float chop=mistNoise(uv*vec2(.6,3.7)+vec2(.0,-time*.98)+wave);
     float flake=mistNoise(uv*vec2(1.,9.1)-time*1.12);
     float crease=chop*.64+flake*.36-.5;
     float wake=exp(-abs(time-tideBell+p.z*.068)*1.65);
     vec3 light=mix(vec3(.128,.435,.237),vec3(.94,.39,.102),depthLife.x);
     col=mix(vec3(.048,.204,.122),vec3(.27,.079,.13),depthLife.x)*(.46+wave*.51+chop*.24);
     col+=light*(foam*.24+streak*wave*.39+crease*.41+wake*(1.2+flake));
     float reflectSky=pow(max(0.,1.-abs(v.y)),3.);
     col+=vec3(.34,.49,.51)*reflectSky*(.2+chop+crease*1.5);
     col+=vec3(.69,.43,.16)*pow(max(0.,cos(uv.x*.82+wave*.5)),15.)*smoothstep(.5,.86,chop);
     float pool=length(vec2(abs(uv.x)-7.65,mod(uv.y+4.,32.)-16.)+crease*.66);
     col*=.68;
     if(waterMix>.5 && p.z < 18.){
       vec4 projected=waterVP*vec4(wPos,1.);
       vec2 screen=projected.xy/projected.w*.5+.5;
       vec2 ripples=vec2(.012*(flake-.5)+.015*crease,.069*crease+.027*(chop-.5));
       vec3 bounced=min(vec3(1.35),texture2D(waterTex,clamp(screen+ripples,.003,.997)).rgb);
       float q=(1.-smoothstep(0.,18.,p.z))*(.28+.64*reflectSky);
       col=col*(1.-q*.61)+q*bounced*vec3(.74,.96,.84);
     }
     if(p.z<0.)col+=vec3(.348,.569,.347)*((1.-smoothstep(.49,2.57,pool))*(.63+flake)+.28*exp(-pool*.5)*cos(pool*10.-time*5.));
     // The canal remembers the court. Each bay briefly grows an
     // anamorphic gold corolla when a parcel of sunlight arrives.
     float receipt=solstice.z+p.z*.059;
     float day=smoothstep(.0,2.,receipt)*(1.-smoothstep(21.,32.,receipt));
     vec2 v0=vec2(p.x,mod(p.z+26.,28.)-14.)+vec2(.21*crease,.36*chop);
     float radial=length(v0);
     float petal=cos(12.*atan(v0.y,v0.x)-receipt*.51);
     float engraving=exp(-abs(radial-4.1-1.91*petal)*5.5)+exp(-abs(radial-6.82)*5.)+exp(-radial*1.27);
     col+=day*vec3(1.64,.754,.141)*(.81+crease)*engraving;
     col+=day*vec3(.22,.39,.42)*max(.0,1.-radial*.14);
     lum=.82;
   }else if(mode==16.){
     vec2 grid=vec2(abs(n.x)>.7?p.z:p.x,p.y)/vec2(1.73,2.85);
     float id=hash21(floor(grid));
     vec2 f=abs(fract(grid)-.5);
     float lit=step(.59,id)*step(f.x,.33)*step(f.y,.21);
     float band=step(.91,fract(grid.x*4.));
     col=ink*vec3(.23,.19,.14)*(.39+id*.66+band*.27);
     col+=mix(vec3(.05,.78,.53),vec3(1.14,.32,.067),step(.73,id))*lit*(.46+.28*sin(time*.72+id*169.)+.18*band);
     lum=lit;
     if(p.y > -80. && p.y<220.){
       vec2 panels=fract(grid);
       float w=1.-smoothstep(.31,.33,f.x);
       float louvre=.51+.49*step(.08,abs(fract(grid.x*3.)-.5));
       float concrete=texture2D(metal,grid*.06).r;
       vec3 ceramic=ink*vec3(.27,.31,.35)*(.68+concrete*.43);
       vec3 inner=mix(vec3(.07,.45,.53),vec3(.88,.473,.181),step(.71,id));
       float ledge=step(.93,panels.y);
       col=ceramic*(.51+.55*id+.73*ledge+.13*band);
       col+=inner*w*lit*louvre*(.47+.088*sin(time*.51+id*19.));
       col+=vec3(.042,.078,.129)*smoothstep(.08,.46,abs(n.y));
     }
     if(p.y < -2990.){
       float hood=step(.4,f.y)*step(f.x,.41);
       float panel=texture2D(metal,grid*.17).r;
       float mullion=.31+.69*step(.045,abs(fract(grid.x*4.)-.5));
       vec3 body=ink*(.17+.16*panel)*(.81+id*.27)*(.67+.33*abs(n.x));
       body*=1.-.62*hood-.19*band;
       vec3 lamp=mix(vec3(.223,.39,.383),vec3(.79,.445,.18),step(.76,id));
       float on=lit*mullion*(.21+.16*sin(time*.28+id*76.));
       col=body+lamp*on;
       lum=on;
     }
   }else if(mode==17.){
     float beam=fract(p.y*.013+time*.29);
     col=mix(col,col.brg,depthLife.x)*(.12+2.1*smoothstep(.65,1.,beam));
     lum=1.;
   }else if(mode==18.){
     col*=.13+depthLife.y*(.69+.55*cos(time*9.42+p.z*3.5));
     lum=1.;
   }else if(mode==19.){
     float v=length(p.xz-vec2(0.,63.));
     float e=exp(-abs(v-3.*depthLife.z)*.72);
     col=mix(col,vec3(1.9,.57,1.22),min(1.,e*2.))*(.079+.19*pow(1.-abs(n.y),3.)+.67*e);
     lum=1.;
   }else if(mode==12.){
     // The capillaries are continuous across the facade and the interior organ.
     float d=p.y+dot(p.xz,vec2(.27,.15));
     float h=fract(d*.056-streetTime*.32);
     float line=smoothstep(.78,1.,h);
     float surge=exp(-.085*abs(d+12.-(streetTime-organ.y)*27.));
     col=mix(ink,vec3(2.7,.57,.15),organ.x*.84);
     col*=.18+line*(.79+organ.x)+2.3*surge+.12*sin(d*10.+time);
     lum=1.;
   }else if(mode==14.){
     // Recessed residential bays with parallax blinds and silhouettes.
     vec2 uv=vUv;
     float s=hash21(floor(vec2(p.x+p.z,p.y)*.001)+floor(vec2(vUv.x*6.,p.y*.25)));
     vec2 q=vec2(fract(uv.x*6.),uv.y);
     float frame=smoothstep(.0,.045,min(q.x,1.-q.x))*smoothstep(.03,.11,min(q.y,1.-q.y));
     float blinds=step(.78,q.y)*step(.62,fract(q.y*22.));
     float head=length((q-vec2(.48+.24*sin(time*.23+s*52.),.49))*vec2(1.,.65));
     float body=abs(q.x-.48-.24*sin(time*.23+s*52.));
     float person=max(1.-smoothstep(.04,.07,head),(1.-smoothstep(.09,.14,body))*step(q.y,.4));
     float warm=step(.27,s);
     float reply=exp(-abs(organ.z*9.-p.y-4.));
     col=ink*frame*(.07+.72*warm+.95*reply)*(.33+.73*q.y)*(1.-.84*blinds)*(1.-person*.86*step(.72,s));
     lum=.9;
   }else if(mode==1.||mode==3.||mode==4.||mode==7.){
     lum=1.;
     if(mode==3.)col*=.82+.18*sin(time*4.+p.y)+.1*cos(streetTime*84.);
     if(mode==4.)col*=.09+.91*(1.-smoothstep(.6,3.,distance(p,walker)));
     if(mode==7.)col*=(.63+.24*dot(n,v)+.15*sin(p.y*170.));
   }else if(mode>=20.){
     float id=mode>=90.?mode-80.:mode-20.;
     vec2 uv=vUv;
     if(!gl_FrontFacing)uv.x=1.-uv.x;
     vec2 t=(vec2(mod(id,8.),7.-floor(id/8.))+.005+.99*uv)/8.;
     vec4 art=texture2D(labels,t);
     if(art.a<.41)discard;
     col=art.rgb*ink;
     lum=1.;
     if(mode<90.){
       float glitch=step(.97,hash21(vec2(floor(time*6.),id)));
       col*=.96+.043*sin(p.y*210.)-.27*glitch+.2*step(.96,fract(uv.y+time*.28));
     }else col*=.79+.14*sin(uv.x*12.+time*2.);
   }else{
     vec2 coords=abs(n.y)>.62?p.xz:vec2(abs(n.z)>.62?p.x:p.z,p.y);
     vec2 metalRG=texture2D(metal,coords*.14).rg;
     float graze=pow(clamp(1.-dot(n,v),0.,1.),3.);
     float wet=0.;
     float joints=0.,grate=0.;
     float micro=metalRG.g;
     if(mode==13.){
       float board=floor(coords.y*3.5);
       vec2 seam=abs(fract(vec2(coords.x*.49+board*.43,coords.y*3.5))-.5);
       float grain=texture2D(metal,coords*vec2(.1,2.1)).r;
       col*=.82+.46*grain+.18*hash21(vec2(board,2.));
       col*=1.-.57*smoothstep(.478,.5,max(seam.x,seam.y));
     }
     if(mode==2.&&n.y>.75){
       vec2 u=p.xz;
       vec2 seam=abs(fract(u/vec2(1.2,.8)+.5)-.5);
       joints=max(band(seam.x,.006),band(seam.y,.007));
       float bolts=band(length((seam-.055)*vec2(1.2,.8)),.014);
       float scuff=mistNoise(u*6.)*.6+mistNoise(u*22.)*.4;
       float grooves=abs(fract(u.x*.208333)-.5);
       float trench=1.-smoothstep(.028,.034,grooves);
       grate=trench*(.4+.5*step(.42,fract(u.y*13.5))*step(.19,fract(u.x*23.)));
       col*=.53+metalRG.r*.6+.31*scuff-.34*grate;
       col+=vec3(.12)*bolts;
       wet=(.32+.68*smoothstep(.34,.64,mistNoise(u*1.3)+scuff*.17))*(1.-grate);
       float ripple=drops(u*1.7)+drops(u*1.9+17.);
       n=normalize(n+vec3(scuff-.5,0.,micro-.5)*.071+vec3(ripple,0.,ripple*.6)*.094);
       if(reflection>.5 && abs(p.y-mirrorY)<.29){
         vec4 projected=mirrorVP*vec4(wPos,1.);
         vec2 at=projected.xy/projected.w*.5+.5;
         at+=n.xz*vec2(.23,.62)+(metalRG.r-.4)*vec2(.007,.014);
         vec3 fog=texture2D(mirrorTex,clamp(at,.002,.998)).rgb;
         col*=.75;
         wet*=.85+.15*scuff;
         col+=min(fog,vec3(1.36))*wet*(.33+graze)*.86;
       }
     }
     vec3 R=reflect(-v,n);
     vec3 sky=vec3(.104,.19,.26)*(.55+.57*max(n.y,0.)+.31*abs(n.x));
     sky=mix(sky,vec3(.152,.272,.135)*(.41+.46*abs(n.y))+.046*vec3(1.,.09,.67),smoothstep(220.,1280.,-p.y));
     sky=mix(sky,vec3(.187,.224,.234)*(.58+.47*max(0.,n.y)+.18*abs(n.x)),smoothstep(2890.,3090.,-p.y));
     sky+=vec3(.34,.26,.19)*smoothstep(139.,268.,p.y);
     vec3 lights=sky;
     vec3 highlights=vec3(0.);
     for(int i=0;i<16;i++){
       vec3 d=lampsP[i].xyz-p;
       float dd=dot(d,d);
       float f=max(.0,1.-dd*lampsP[i].w);
       if(f>.0){
         vec3 l=d*inversesqrt(dd+.0001);
         vec3 power=lampsC[i]*f*f/(1.+.38*dd);
         lights+=power*(.088+.72*max(.0,dot(n,l)));
         highlights+=power*pow(max(.0,dot(l,R)),26.);
       }
     }
     if(mode==2.&&n.y>.75){
       col=col*min(lights,vec3(.37))+.33*highlights+max(col-ink*.73,vec3(0.))*.71;
       col*=1.-.76*joints;
       col+=vec3(.08,.14,.17)*wet;
     }else{
       float rough=mode==8.?1.:.66+.7*metalRG.r+.16*micro;
       col=col*lights*rough+highlights*(mode==8.?.078:.48);
       col+=graze*(sky*.51+.046*lights);
     }
   }
   if(organ.w>.001&&p.x>4.15&&p.x<18.4&&p.y>-10.&&p.y<11.1&&p.z<-.8&&p.z>-9.61){
     // The arcade projector washes the ceiling and both inhabited facades.
     vec2 q=p.xz+p.y*vec2(.6,-.33);
     float a=sin(q.x*1.54+sin(q.y*2.1+time*.71)+time*.35);
     float b=sin(q.y*2.18+cos(q.x*1.82-time*.59));
     float pool=.067/(.062+abs(a+b));
     vec3 light=vec3(.042,.69,1.45)*pool;
     vec3 ocean=vec3(.37*col.b+.13*col.r,.55*col.g+.39*col.r,.85*col.r+.49*col.b);
     col=mix(col,ocean+light*(.33+.43*abs(n.y)),organ.w);
   }
   float dt=streetTime-wakeFront.w;
   if(dt>=0.&&dt<5.){
     float delta=distance(wakeFront.xyz,p)-dt*12.;
     float pulse=exp(-abs(delta)*1.95)*(1.-smoothstep(1.6,5.,dt));
     col+=vec3(.16,.85,.98)*pulse*(lum*.83+(mode==2.?.52:.07));
   }
   if(p.y < -3000. && lum>.1 && mode!=15.){
     float old=1.-smoothstep(-3100.,-2820.,p.y);
     col*=mix(1.,.79,old);
     col=mix(col,vec3(dot(col,vec3(.29,.59,.12))),.091*old);
   }
   gl_FragColor=vec4(fogged(wPos,col,lum),1.);
 }`,
  })
  m.forceSinglePass = true
  return m
}

// Project the city from a mirrored eye, obliquely clipped at the active deck.
export function mirrorPass(u, resolution = 0.48) {
  const camera = new T.PerspectiveCamera()
  const plane = new T.Plane(),
    clip = new T.Vector4(),
    q = new T.Vector4()
  let target
  return (renderer, scene, eye, y, active, floors) => {
    u.reflection.value = 0
    if (!active) return
    const w = Math.round(renderer.domElement.width * resolution),
      h = Math.round(renderer.domElement.height * resolution)
    if (!target)
      target = new T.WebGLRenderTarget(w, h, {
        type: renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
      })
    target.setSize(w, h)
    const height = u.origin.value.y + y * u.unit.value
    camera.position.copy(eye.position)
    camera.position.y = height * 2 - camera.position.y
    const flip = new T.Vector3(1, -1, 1)
    camera.up.set(0, 1, 0).applyQuaternion(eye.quaternion).multiply(flip)
    camera.lookAt(eye.getWorldDirection(new T.Vector3()).multiply(flip).add(camera.position))
    camera.updateMatrixWorld()
    camera.projectionMatrix.copy(eye.projectionMatrix)
    plane.set(new T.Vector3(0, 1, 0), -height - 0.002).applyMatrix4(camera.matrixWorldInverse)
    clip.set(...plane.normal.toArray(), plane.constant)
    const a = camera.projectionMatrix.elements
    q.set(Math.sign(clip.x) / a[0], Math.sign(clip.y) / a[5], -1, (1 + a[10]) / a[14])
    clip.multiplyScalar(2 / clip.dot(q))
    a[2] = clip.x
    a[6] = clip.y
    a[10] = clip.z + 1
    a[14] = clip.w
    u.mirrorVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    u.mirrorTex.value = null
    const hidden = floors.filter((f) => f.visible)
    hidden.forEach((f) => (f.visible = false))
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    hidden.forEach((f) => (f.visible = true))
    u.mirrorTex.value = target.texture
    u.mirrorY.value = y
    u.reflection.value = 1
  }
}
