import {traveller} from './traveller.js'
import * as T from 'three'
import {world,water} from './model.js'
import {waterline} from './parts/waterline.js'
export function studio(canvas){
const V=T.Vector3,R=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance',alpha:false})
const S=new T.Scene(),moving=new T.Scene(),pers=new T.PerspectiveCamera(33,1,.6,660),ortho=new T.OrthographicCamera(),mirrorP=new T.PerspectiveCamera(),mirrorO=new T.OrthographicCamera(),sun=new T.OrthographicCamera(-96,96,96,-96,5,410)
let camera=pers,mirror=mirrorP
const target=(w,h,d=true)=>{let rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter});if(d)rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);return rt}
let shadowSize=Math.min(window.scrollPrint?8192:4096,R.capabilities.maxTextureSize)
let shadow=target(shadowSize,shadowSize),frame=target(1,1),lake=target(1,1,false),wet,cache,zoom,frameW,frameH
const u={lightM:{value:new T.Matrix4()},sunD:{value:new V(-.79,1.21,.52).normalize()},depth:{value:shadow.depthTexture},px:{value:1/shadow.width},eye:{value:new V()},dist:{value:69},pano:{value:0},clock:{value:0},reflecting:{value:0},reflection:{value:lake.texture},size:{value:new T.Vector2()},fog:{value:new T.Color().setRGB(.965,.926,.842)}}
u.walker={value:new T.Vector4(0,0,0,0)}
u.goal={value:new T.Vector4(0,0,0,0)}
const vert=`
attribute vec4 pigment;
attribute vec2 coord;
varying vec4 col;varying vec3 wp;varying vec2 uvv;
void main(){col=pigment;wp=position;uvv=coord*(1./128.);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
`
const common=`
uniform sampler2D depth;
uniform mat4 lightM;
uniform float px,dist,clock,reflecting,pano;
uniform vec3 sunD,eye,fog;
uniform vec4 walker,goal;
varying vec4 col;
varying vec3 wp;
varying vec2 uvv;
float hsh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hsh(i),hsh(i+vec2(1,0)),u.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),u.x),u.y);}
float sunLight(vec3 n){
 vec3 c=(lightM*vec4(wp+n*.045,1.)).xyz*.5+.5;
 float fade=smoothstep(.44,.5,max(abs(c.x-.5),abs(c.y-.5)));
 float d=c.z-(dist>165.?.00046:.000135)*(px*4096.);
 float v=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)v+=step(d,texture2D(depth,c.xy+vec2(float(i),float(j))*px*1.34).x);
 return mix(v/9.,1.,fade);
}
vec3 finish(vec3 c){
 if(pano>.5){
 float haze=smoothstep(22.,85.,-wp.z)*.47;
 float edge=max(smoothstep(65.,82.,abs(wp.z)),smoothstep(237.,248.,abs(wp.x)));
 return mix(c,fog,max(.048+haze,edge));
 }
 float L=length(wp-cameraPosition);
 float f=smoothstep(.5,1.95,L/dist);
 float haze=smoothstep(dist*.76,dist+max(69.,dist*.84),L);
 if(walker.w>.5){
  haze=smoothstep(max(11.,dist*1.1),48.+dist*.5,L);
  f=smoothstep(dist,dist+25.,L);
 }
 c=mix(c,fog,min(.98,.027+.15*f+.81*haze));
 float edge=max(smoothstep(56.,84.,abs(wp.z)),smoothstep(237.,248.,abs(wp.x)));
 return mix(c,fog,edge);
}
`
const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:vert,fragmentShader:common+`
void main(){
 if(reflecting>.5&&wp.y< -1.32)discard;
 vec3 albedo=col.rgb;
 float id=col.a*255.;
 bool pedestrian=id>15.5;
 bool broad=id>127.5;
 float waist=(id-(broad?144.:16.))*.125-(broad?1.18:1.90);
 if(pedestrian)id=0.;
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 if(dot(n,cameraPosition-wp)<0.)n=-n;
 float diffuse=dot(n,sunD);
 float sky=.5+.5*n.y;
 float shadow=sunLight(n);
 float lit=smoothstep(-.08,.12,diffuse)*shadow;
 float nv=noise(wp.xz*1.7+wp.y*2.);
 float fine=noise(wp.xz*13.+wp.y*15.);
 float al=.955+.044*nv+.039*fine;
 if(id<.2&&albedo.r>albedo.b*1.41&&albedo.r>.19&&albedo.r<.817){
   vec2 dir=abs(n.y)>.6?wp.xz:vec2(wp.x+wp.z,wp.y);
   float woodgrain=noise(dir*vec2(1.6,52.)+nv*1.07)-.5;
   al+=woodgrain*(1.-smoothstep(.015,.091,fwidth(dir.y)))*.135;
 }
 if(id>.5&&id<1.5){
  float m=noise(wp.xz*.23)*.074+nv*.048+noise(wp.xz*5.)*.042;
  al=.902+m;
  albedo=mix(albedo,vec3(.47,.51,.247),smoothstep(.44,.92,noise(wp.xz*.18))*.38);
 }else if(id>2.5&&id<3.5){
  vec2 q=uvv*vec2(4.6,3.1);
  vec2 f=fract(q);float gate=1.-smoothstep(.34,1.04,fwidth(q.x));
  al+=gate*(.23*(1.-smoothstep(.0,.15,abs(f.x-.21)))-.24*(1.-smoothstep(.0,.21,abs(f.x-.03)))+.084*cos(f.x*6.28)-.18*step(.89,f.y)+.078*(hsh(floor(q))-.5));
 }else if(id>3.5){
  al*=.957+.105*nv;
  lit=max(.18,lit);
 }
 vec3 shade=vec3(.613,.661,.742)+vec3(.17,.168,.14)*sky;
 vec3 bright=vec3(.21,.16,.09)+vec3(.261,.215,.147)*max(0.,diffuse);
 vec3 rgb=albedo*al*(shade+bright*lit);
 rgb+=vec3(.041,.026,.013)*(1.-sky);
 rgb*=.86+.14*smoothstep(-.08,.74,abs(wp.y));
 #ifdef ACTOR
 float m=col.a*255.;
 if(m>248.5){
   vec3 D=normalize(cameraPosition-wp);
   float spec=pow(max(0.,dot(n,normalize(D+sunD))),19.);
   float edge=pow(1.-abs(dot(n,D)),3.);
   float skyfill=.5+.5*shadow;
   if(m>252.5)rgb=albedo*mix(vec3(.83,.71,.76),vec3(1.08,1.05,1.),.49+.4*diffuse*skyfill)+.02*spec;
   else if(m>251.5)rgb=albedo;
   else if(m>250.5)rgb=albedo*(.84+.21*sky)+vec3(.115,.118,.15)*spec+.084*edge;
   else if(m>249.5)rgb=albedo*(.73+.49*lit)+vec3(.45,.39,.29)*spec;
   else rgb=albedo*(.882+.161*diffuse)+.056*spec+.023*edge;
   rgb*=.87+.13*shadow;
 }
 #endif
 #ifndef ACTOR
 if(walker.w>.5 && reflecting<.5){
  // Cut a soft viewing cone through nearby leaves, awnings and walls.
  vec3 delta=wp-eye,viewDir=normalize(cameraPosition-eye);
  float q=dot(delta,viewDir);
  if(pedestrian){
   // Apply the near-camera cut to whole people, not individual triangles.
   vec3 other=vec3(uvv.x,waist,uvv.y)-eye;
   float between=dot(other,viewDir);
   if(between>.44&&length(other-between*viewDir)<(broad?1.6:.82)*(1.-between/dist))discard;
  }else if(q>.76&&wp.y>walker.y+.045){
   float radius=length(delta-q*viewDir)/max(.018,1.-q/dist);
   // Close walls and roofs can otherwise leave a small circular window
   // around the player. Widen the cut as the surface approaches the lens.
   float nearCut=smoothstep(.24,.72,q/dist);
   float clearView=1.34+dist*.64*nearCut;
   if(radius<clearView+(hsh(gl_FragCoord.xy)-.5)*.24)discard;
  }
  vec3 foot=wp-walker.xyz;
  if(abs(foot.y)<.34&&n.y>.38){
   float r=length(foot.xz);
   rgb*=.67+.33*smoothstep(.0,.49,r);
   rgb*=.86+.14*smoothstep(.0,.79,length(foot.xz-vec2(.4,-.22)));
  }
  if(goal.w>.5&&abs(wp.y-goal.y)<.42&&n.y>.36){
   float r=length(wp.xz-goal.xz);
   float band=1.-smoothstep(.025,.057,abs(r-.31));
   float dotMask=1.-smoothstep(.061,.091,r);
   rgb=mix(rgb,vec3(.7,.19,.075),max(band,dotMask));
   rgb=mix(rgb,vec3(1.,.91,.71),1.-smoothstep(.009,.025,abs(r-.371)));
  }
 }
 #endif
 gl_FragColor=vec4(finish(rgb),1.);
}
`})
const waterMat=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:vert,fragmentShader:common+`
uniform sampler2D reflection;
uniform vec2 size;
// World-space depth cues at the waterline. x = banks and piles, y = hulls.
// Only low, broken reflections travel outward; moored craft have no speed wake.
uniform sampler2D waterlineMap;
uniform vec4 waterlineUV;
uniform float waterlineRange;
vec2 waterDistances(vec2 p){
 vec2 uv=(p-waterlineUV.xy)*waterlineUV.zw;
 float border=max(abs(uv.x-.5),abs(uv.y-.5));
 return waterlineRange*mix(texture2D(waterlineMap,uv).rg,vec2(1.),smoothstep(.491,.499,border));
}


// 以像素足迹滤去远景细浪，避免长卷缩小时高光在相邻像素间跳动。
float riverRibbon(float slope,float fw){
 float u=abs(fract(slope*.159154943+.5)-.5)*6.2831853;
 float a=max(.21,fw*.5);
 return (1.-smoothstep(max(.0,.55-a),.55+a,u))*.64/max(.64,.55+.37*a);
}
// The oar intersections are emitted by the boat rig in world coordinates.
uniform vec4 dippers[4];
vec2 scullCrests(vec2 p,float t,float footprint,float wind){
 vec2 wake=vec2(0.);
 if(abs(p.x-3.)>14.||abs(p.y+1.)>16.)return wake;
 for(int i=0;i<4;i++){
  vec4 source=dippers[i];
  vec2 d=p-source.xy;
  if(dot(d,d)>7.3)continue;
  float u=dot(d,source.zw),v=dot(d,vec2(source.w,-source.z));
  float r=length(vec2((u-.11)*.831,v));
  float jitter=wind*.07*smoothstep(.21,.7,r);
  float k=fract((r+jitter)*1.46-t*.57+.163*float(i));
  float antialias=min(.17,footprint*1.91);
  float line=1.-smoothstep(.019,.084+antialias,abs(k-.5));
  float hint=(1.-smoothstep(.08,.42,abs(k-.5)))*.41;
  float fade=(1.-smoothstep(.26,1.84,r))*(1.-smoothstep(.077,.19,footprint));
  float strength=fade*(.73+.27*cos(u*2.+v*5.+wind+float(i)));
  float foam=(1.-smoothstep(.023,.24,length(vec2(1.18*u,v))))*(.44+.15*cos(t*5.+v*57.));
  wake+=vec2(line*strength*.54+foam,(hint+sin(k*6.2831853)*.33)*strength+.65*foam);
 }
 return wake;
}

void main(){
 vec2 p=wp.xz;
 vec3 v=normalize(cameraPosition-mix(wp,eye,pano));
 vec2 glancing=normalize(v.xz+vec2(0.0001));
 float aft=dot(glancing,-normalize(sunD.xz));
 float glintAngle=.61+.48*smoothstep(-.5,.93,aft);
 float span=max(length(dFdx(p)),length(dFdy(p)));
 float closeView=1.-smoothstep(.038,.17,span);
 float midView=1.-smoothstep(.102,.33,span);
 // 两列不同速度与方向的波，在大尺度流动上叠加较细的风纹。
 float t=clock;
 vec2 q=vec2(dot(p,vec2(-.082,.996)),dot(p,vec2(.996,.082)));
 vec2 q2=vec2(dot(p,vec2(.826,-.564)),dot(p,vec2(.564,.826)));
 float swell=noise(q*vec2(.155,.31)-vec2(.035,.073)*t)-.5;
 float roll=noise(q*vec2(.61,1.32)+swell*.36-vec2(.08,.35)*t)-.5;
 float criss=noise(q2*vec2(.82,2.4)-vec2(.11,-.28)*t)-.5;
 float wave=noise(q*vec2(1.42,4.6)+roll*.57-vec2(.26,.67)*t)-.5;
 float fleck=(noise(q*vec2(2.93,8.8)+criss*.47-vec2(.42,.79)*t)-.5)*midView;
 float breaker=noise(q*vec2(4.56,3.11)+roll*.55+vec2(-.13,.47)*t)-.5;
 float details=(noise(q2*vec2(6.06,10.25)-vec2(.37,.78)*t)-.5)*closeView;
 float a=21.3*q.y+roll*6.32+criss*4.7+wave*2.4+breaker*1.96+sin(q.x*3.54+t*.6)*1.42-3.1*t;
 float b=27.2*dot(p,vec2(.707,-.707))-wave*3.72+roll*4.67+criss*3.6+sin(q.x*4.5-.43*t)*1.35+4.36*t;
 float fa=fwidth(a),fb=fwidth(b);
 float s1=1.-smoothstep(1.9,5.8,fa),s2=1.-smoothstep(1.33,5.12,fb);
 float broken=breaker*midView;
 float ripple=cos(a)*s1*(.69+fleck)+cos(b)*s2*(.54+broken);
 vec2 jitter=vec2(.47*criss+.28*wave+.24*roll,.62*wave+.38*roll+.19*ripple+.26*fleck*s2+.19*details*s2);
 vec2 distances=waterDistances(p);
 // The dark foot of the reflected hull is interrupted by a thin line of light.
 // Short capillary ripples attenuate as they leave the sheltered edge.
 float wet=min(distances.x,distances.y);
 float hull=1.-smoothstep(.0,.34,distances.y-distances.x+.17);
 float around=1.-smoothstep(.11,1.44,wet);
 float grounding=(1.-smoothstep(.03,.6,wet))*mix(.58,1.,hull);
 float lap=wet+.089*wave+.062*criss+.048*roll;
 float phase=lap*17.8-2.68*t+2.1*swell+.55*sin(q.x*2.2-.6*t);
 float width=clamp(span*18.,.24,5.);
 float lines=riverRibbon(phase,width)*(1.-smoothstep(1.2,4.,width));
 float cover=around*mix(.47,1.,hull);
 float gaps=smoothstep(-.23,.34,.53*breaker+.43*roll+.7*fleck+.69*wave+.33*details);
 float fold=cos(phase-.99)*cover*(1.-smoothstep(.046,.17,span));
 jitter=mix(jitter,.68*jitter+vec2(.09,.18)*fold,around);
 vec2 wake=scullCrests(p,t,span,.46*criss+.31*wave+.26*roll);
 jitter+=vec2(.212,.617)*wake.y;
 vec2 uv=gl_FragCoord.xy/size;uv.x=1.-uv.x;
 float vz=max(.0,1.-v.y);
 vec2 uvv=uv+jitter*vec2(.022*size.y/size.x,.037)*(.72+.39*vz);
 vec3 ref=texture2D(reflection,clamp(uvv,.001,.999)).rgb;
 // 阴影抑制直射闪光，沿水面附近的遮挡物保留很窄的漫反射带。
 // 深度来自原正交光照相机，远近裁面差为 410 − 5 米。
 float vis=sunLight(vec3(2.*jitter.x,1.,3.*jitter.y));
 vec3 sc=(lightM*vec4(wp,1.)).xyz*.5+.5;
 float h=(sc.z-texture2D(depth,sc.xy).x)*405.;
 float edge=smoothstep(.03,.13,h)*(1.-smoothstep(.23,1.24,h))*(1.-vis);
 float fresnel=.256+.47*vz*vz*vz;
 vec3 waterColor=mix(vec3(.194,.33,.315),vec3(.298,.519,.469),vis);
 waterColor+=vec3(.10,.085,.037)*swell+vec3(.038,.051,.041)*(roll+wave*.63+criss*.45);
 vec3 color=mix(waterColor,ref,fresnel+.038*roll+.018*ripple);
 color+=vec3(.018,.023,.022)*ripple*(.4+.6*vis);
 // 向光的浪脊交替接收日照，反向遮罩将亮带打散为短促的碎光。
 float pools=.51*swell+.73*roll+.32*criss+.53*wave+fleck*s2*.43;
 float band=1.-smoothstep(.40,1.44,abs(dot(v.xz+sunD.xz,vec2(.53,.84))));
 float gateA=.62*details+.81*broken+.52*fleck;
 float gateB=-.85*details+.52*wave-.78*broken;
 float bloom=smoothstep(.166,.495,gateA)*smoothstep(-.14,.39,pools);
 float bright=smoothstep(.2,.46,gateA+.25*wave)*s2;

 float mask=mix(.31,smoothstep(-.02,.39,gateA),s2);
 float mask2=smoothstep(.12,.59,gateB);
 float streak=riverRibbon(a-.82,fa)*s1;
 float spark=riverRibbon(b+.37,fb)*s2;
 float sunBreak=smoothstep(-.02,.29,pools);
 float gleam=glintAngle*vis*sunBreak*(mask*1.09*streak+mask2*1.08*spark+.047);
 gleam+=vis*glintAngle*bloom*(.23+bright*.69)*s2;
 float glint=glintAngle*vis*smoothstep(.29,.62,pools)*(.15+.23*streak+.17*spark);
 color=mix(color,vec3(1.041,1.,.864),clamp((.68+.32*band)*(gleam+glint),0.,1.));
 color+=vec3(.062,.053,.03)*sunBreak*vis;
 color=mix(color,vec3(.914,.89,.698),edge*(.03+.22*spark+.17*streak+.28*bright));
 // Warm shallows over ochre gravel. Keep the general river glints offshore.
 float shoal=(1.-smoothstep(.16,1.57,distances.x))*(1.-hull);
 color=mix(color,vec3(.51,.52,.295)+.09*criss,shoal*(.085+.17*vis));
 color*=1.-vec3(.29,.209,.155)*grounding;
 color+=vec3(.063,.081,.064)*fold*(.56+.45*vis);
 float rim=1.-smoothstep(.033,.115+.29*min(.16,span),abs(lap-.116));
 float lace=cover*lines*(.068+.74*gaps)*(.52+.48*vis);
 lace+=rim*mix(.18,.58,hull)*(.27+.73*gaps)*midView;
 color=mix(color,vec3(.982,.936,.766),min(.84,lace));
 color+=vec3(.072,.102,.094)*wake.y;
 color=mix(color,vec3(.928,.897,.726),wake.x*(.54+.33*vis));
 gl_FragColor=vec4(finish(color),1.);
}
`})
// The walker shares pigments and light with the city, but has a dynamic
// vertex buffer. It is never baked into the immutable scene shadow pass.
let person,actor
function player(pose,goal){
 if(!pose){
  if(actor?.visible){actor.visible=false;u.walker.value.w=0;u.goal.value.w=0;oldRef=''}
  return
 }
 if(!person){
  person=traveller()
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(person.pos,3).setUsage(T.DynamicDrawUsage))
  geometry.setAttribute('pigment',new T.BufferAttribute(person.col,4,true).setUsage(T.DynamicDrawUsage))
  geometry.setAttribute('coord',new T.BufferAttribute(new Int16Array(person.pos.length/3*2),2))
  const coat=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,defines:{ACTOR:1},vertexShader:vert,fragmentShader:material.fragmentShader})
  actor=new T.Mesh(geometry,coat)
  actor.name='青衣旅人';actor.renderOrder=2;actor.frustumCulled=false;moving.add(actor)
 }
 const {n}=person.pose(pose)
 actor.visible=true;actor.geometry.setDrawRange(0,n)
 for(let attr of ['position','pigment']){
  const a=actor.geometry.getAttribute(attr)
  a.clearUpdateRanges();a.addUpdateRange(0,a.itemSize*n);a.needsUpdate=true
 }
 u.walker.value.set(pose.x,pose.y,pose.z,1)
 if(goal)u.goal.value.set(...goal,1)
 else u.goal.value.w=0
 oldRef=''
}
const waterEvents=[]
const contact=waterline(water,R.capabilities.maxTextureSize)
// Keep the same spatial batches. Untextured figures carry their common
// anchor in unused UV slots so the camera never slices a passerby in half.
function streets(consume,waterEvents){
 const stack=[],vessel=[]
 const hierarchy={
  waterShader:true,
  enter(tag,name,anchor){vessel.push(name.startsWith("舟船 "));stack.push(/^(人物|牲畜|车舆)/.test(name)?[...anchor,/撑伞|牲畜|车舆/.test(name)]:null)},
  leave(){stack.pop();vessel.pop()}
 }
 const P=new Float32Array(1200000),C=new Uint8Array(1600000),U=new Int16Array(800000)
 let tag=null,wet,count=0
 function flush(){
  if(count)consume(tag,P.slice(0,3*count),C.slice(0,4*count),U.slice(0,2*count),wet)
  count=0
 }
 const totals=world((name,pos,col,uv,isWater)=>{
  if(!isWater)contact.cut(pos,vessel.at(-1))
  const n=pos.length/3
  if(tag!==name||isWater!==wet||n+count>400000)flush()
  tag=name;wet=isWater
  const center=stack.at(-1)
  if(center){
   const cx=Math.round(center[0]*128),cz=Math.round(center[2]*128),h=(center[3]?144:16)+Math.round((center[1]+3)*8)
   for(let i=0;i<n;i++){uv[2*i]=cx;uv[2*i+1]=cz;col[4*i+3]=h}
  }
  P.set(pos,count*3);C.set(col,count*4);U.set(uv,count*2);count+=n
 },hierarchy,waterEvents)
 flush()
 return totals
}
let stats=streets((name,pos,colors,uv,isWater)=>{
 function make(pos,colors,uv){
 const B=new T.BufferGeometry()
 B.setAttribute("position",new T.BufferAttribute(pos,3))
 B.setAttribute('pigment',new T.BufferAttribute(colors,4,true))
 B.setAttribute('coord',new T.BufferAttribute(uv,2))
 B.computeBoundingBox()
 const mesh=new T.Mesh(B,isWater?waterMat:material)
 mesh.name=name;if(isWater){wet=mesh;moving.add(mesh)}else S.add(mesh)
 }
 if(isWater||name==='大地'||pos.length<90000){make(pos,colors,uv);return}
 const buckets=new Map()
 for(let i=0;i<pos.length;i+=9){
  const id=Math.floor(pos[i]/23)+Math.floor(pos[i+2]/23)*36
  if(!buckets.has(id))buckets.set(id,[])
  buckets.get(id).push(i/3)
 }
 for(let list of buckets.values()){
 let N=list.length,p=new Float32Array(N*9),c=new Uint8Array(N*12),a=new Int16Array(N*6)
 for(let j=0;j<N;j++){
  let k=list[j]
  for(let i=0;i<9;i++)p[9*j+i]=pos[3*k+i]
  for(let i=0;i<12;i++)c[12*j+i]=colors[4*k+i]
  for(let i=0;i<6;i++)a[6*j+i]=uv[2*k+i]
 }
 make(p,c,a)
 }
},waterEvents)
// Build once, before the first draw. No dependence on camera, crop or frame rate.
const contactMap=new T.DataTexture(contact.field,contact.w,contact.h,T.RGFormat,T.UnsignedByteType)
contactMap.minFilter=contactMap.magFilter=T.LinearFilter
contactMap.needsUpdate=true
u.waterlineMap={value:contactMap}
u.waterlineUV={value:new T.Vector4(contact.originX,contact.originZ,contact.density/contact.w,contact.density/contact.h)}
u.waterlineRange={value:contact.reach}
if(waterEvents.length!==4)throw Error('虹桥桨位异常')
u.dippers={value:waterEvents.map(q=>new T.Vector4(...q))}
console.log(JSON.stringify(stats))
const depthMat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
R.setClearColor(u.fog.value)
const pp=new T.Scene(),pc=new T.OrthographicCamera(-1,1,1,-1,0,2)
const post=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tex:{value:frame.texture},zbuf:{value:frame.depthTexture},pano:u.pano,size:u.size,near:{value:.6},far:{value:660}},vertexShader:`varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
uniform sampler2D tex,zbuf;uniform vec2 size;uniform float near,far,pano;varying vec2 U;
float Z(vec2 uv){if(pano>.5)return texture2D(zbuf,uv).r*(far-near)+near;return (near*far)/(far-(far-near)*texture2D(zbuf,uv).r);}
float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec3 c=texture2D(tex,U).rgb;
 vec2 px=1./size;
 float z=Z(U),ao=0.,edge=0.;
 float seed=rand(gl_FragCoord.xy);
 float r=min(27.,size.y*1.17/z);
 float t=seed*6.28;
 vec2 D=vec2(cos(t),sin(t));
 for(int i=0;i<12;i++){
  float L=1.+r*(float(i)+.5)/12.;
  float dz=z-Z(U+px*D*L);
  ao+=smoothstep(.04,1.,dz*size.y/(z*L*1.3))*(1.-smoothstep(.25,1.31,dz));
  D=mat2(-.737,.675,-.675,-.737)*D;
 }
 for(int i=0;i<4;i++){
  vec2 e=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);
  float d=Z(U+px*e*1.1)-z;
  edge+=smoothstep(.0018,.010,d/z);
 }
 float h=1.-smoothstep(.63,.92,c.r);
 c*=1.-h*(.029*ao+.064*min(edge,2.4));
 c=(c-.48)*1.056+.48;
 c=mix(c,vec3(.963,.887,.726),.034);
 c+=(seed-.5)*.023;
 gl_FragColor=vec4(c,1.);
}`})
pp.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
function size(w,h){
 if(frameW===w&&frameH===h)return
 frameW=w;frameH=h
 frame.setSize(w,h);lake.setSize(Math.round(w*.52),Math.round(h*.52));R.setSize(w,h,false)
 u.size.value.set(w,h);oldRef=""
}
let oldRef=''
function draw([x,y,z,d,a,b],t,scroll=0,tile=null){
 camera=scroll?ortho:pers;mirror=scroll?mirrorO:mirrorP
 u.pano.value=scroll?1:0
 if(scroll){camera.left=-scroll/2;camera.right=scroll/2;camera.top=scroll*frameH/frameW*.5;camera.bottom=-camera.top
 if(tile){
  let [u,v]=tile
  camera.left+=u;camera.right+=u;camera.top+=v;camera.bottom+=v
 }}
 u.clock.value=t
 const center=new V(x,y,z),eye=new V(d*Math.sin(a)*Math.cos(b),d*Math.sin(b),d*Math.cos(a)).add(center)
 u.eye.value.copy(center);u.dist.value=d
 camera.aspect=frameW/frameH;camera.near=Math.max(.15,d*.008);camera.far=d+395
 post.uniforms.near.value=camera.near;post.uniforms.far.value=camera.far
 camera.position.copy(eye);camera.lookAt(center);camera.updateProjectionMatrix()
 const key=scroll+","+x+','+y+','+z+','+a+','+b+','+d+','+frameW+','+frameH+','+(tile||'')
 const show=()=>{for(let m of S.children){let bb=m.geometry.boundingBox
 m.visible=actor?.visible ? bb.distanceToPoint(eye)<48+d*.5 :
 scroll||bb.distanceToPoint(center)<Math.max(62,d*.86)&&bb.distanceToPoint(eye)<d+84}}
 if(!cache||cache.distanceTo(center)>33||(d>165)!==zoom){
 cache=center.clone();zoom=d>165
 let span=zoom?286:99
 sun.left=sun.bottom=-span;sun.right=sun.top=span;sun.updateProjectionMatrix()
 sun.position.copy(center).addScaledVector(u.sunD.value,204);sun.lookAt(center);sun.updateMatrixWorld()
 u.lightM.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
 S.children.forEach(m=>m.visible=m!==wet)
 R.setRenderTarget(shadow);S.overrideMaterial=depthMat;R.render(S,sun);S.overrideMaterial=null
 }
 if(key!==oldRef){
 show()
 oldRef=key
 mirror.copy(camera);if(tile){mirror.left=-camera.right;mirror.right=-camera.left;mirror.updateProjectionMatrix()}mirror.position.y=2*water-eye.y;mirror.up.set(0,-1,0)
 mirror.lookAt(new V(x,2*water-y,z))
 u.reflecting.value=1;u.reflection.value=null
 R.setRenderTarget(lake);R.render(S,mirror)
 u.reflecting.value=0;u.reflection.value=lake.texture
 R.setRenderTarget(frame);R.render(S,camera)
 }
 // Reuse the dry scene between frames. Water is depth tested against the terrain and hulls.
 R.setRenderTarget(frame);R.autoClear=false;R.render(moving,camera);R.autoClear=true
 R.setRenderTarget(null);R.render(pp,pc)
}
return {size,draw,player,get camera(){return camera},stats}
}

