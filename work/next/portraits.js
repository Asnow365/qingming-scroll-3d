import * as T from 'three'
import {castGLB} from './cast.js'
import {traveller} from './traveller.js'
import {world} from './tests/portraits/sample.js'
const $=s=>document.querySelector(s)
function exhibit(){
const cast=[
 ['青衣剑客','玉冠束发，青衫藏剑。她换上男装，怀揣家书，沿汴河踏上归途。'],
 ['小青','翠叶双环，青锋在手。桥头人潮忽起，她先一步穿过市集，回身招呼小白。'],
 ['小白','云髻簪花，手执一柄收起的纸伞。春雨刚停，她沿汴河寻找那一抹新绿。'],
 ['阿娘','绾起发髻，簪一朵小花。听见街口传来的呼唤，她举起了手。'],
 ['持扇仕女','薄衫映春柳，团扇绘红梅。她在虹桥旁停下脚步。'],
 ['书生','幞头束发，长衣垂袖。桥边初晴，书生立在檐下读书。'],
 ['绛衫女','绛紫薄衫，裙裾随步微动。她正穿过熙攘的桥市。'],
 ['挑夫','布巾束额，扁担在肩。两筐货物沿着汴河送进城里。'],
 ['童子','人群里探出一只小手，向街对面招了招。'],
 ['守卫','长枪立在身侧。他守在城门下，看驼队缓缓入城。']
]
const el=$('canvas'),renderer=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true,preserveDrawingBuffer:true})
const s=new T.Scene(),camera=new T.OrthographicCamera(),actor=traveller(),city=[]
world((name,pos,col)=>city.push({pos,col,n:pos.length/3}))
if(city.length!==6)throw Error('unexpected portrait count')
const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
 attribute vec4 pigment;varying vec3 rgb,vert; varying float surface;
 void main(){
  rgb=pigment.rgb;surface=pigment.a*255.;vec4 w=modelMatrix*vec4(position,1.);
  vert=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
 }`,fragmentShader:`
 varying vec3 rgb,vert; varying float surface;
 void main(){
  vec3 n=normalize(cross(dFdx(vert),dFdy(vert)));
  vec3 dir=normalize(cameraPosition-vert);if(dot(dir,n)<0.)n=-n;
  float top=dot(n,normalize(vec3(-.58,.83,.62)));
  float light=.56*smoothstep(-.29,.59,top)+.42*max(0.,top);
  vec3 lit=mix(vec3(.704,.727,.786),vec3(1.143,1.091,1.047),light);
  vec3 c=rgb*lit+vec3(.025,.017,.013);
  float rim=pow(1.-abs(dot(n,dir)),4.);
  c+=vec3(.095,.083,.054)*rim*max(0.,dot(n,vec3(.52,.7,-.38)));
  if(surface>248.5){
   float facing=max(0.,dot(n,dir));
   vec3 H=normalize(dir+normalize(vec3(-.58,.83,.62)));
   float spec=max(0.,dot(H,n));
   if(surface>252.5){
    c=rgb*mix(vec3(.891,.799,.811),vec3(1.045,1.048,1.04),.52+.46*top)+.024*pow(spec,21.);
   }else if(surface>251.5){
    c=rgb*vec3(.997,.981,.976);
   }else if(surface>250.5){
    c=rgb*(.8+.25*light)+vec3(.145,.148,.215)*pow(spec,18.)+.16*vec3(.79,.86,1.)*rim;
   }else if(surface>249.5){
    c=rgb*(.68+.6*light)+vec3(.5,.43,.37)*pow(spec,14.)+.1*rim;
   }else{
    c=rgb*mix(vec3(.73,.75,.82),vec3(1.08,1.08,1.06),.46+.51*top)+.07*pow(spec,14.);
   }
  }
  c*=.8+.2*smoothstep(.003,.176,vert.y);
  gl_FragColor=vec4(c,1.);
 }`})
const geom=new T.BufferGeometry(),model=new T.Mesh(geom,mat)
model.frustumCulled=false;s.add(model)
const ellipse=new T.Mesh(new T.PlaneGeometry(1.72,.9),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
 varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec2 p;void main(){gl_FragColor=vec4(.27,.18,.1,.27*exp(-dot(p,p)*18.)+.15*exp(-dot(p,p)*84.));}`}))
ellipse.rotation.x=-Math.PI/2;ellipse.position.y=-.02;s.add(ellipse)
let active=0,action=0,auto=false,yaw=-.4,pitch=.103,target=1,zoom=1,t=0,stamp=0,request=0,px,py,drag=false
const limit=(x,l,h)=>Math.max(l,Math.min(h,x))
function ask(){if(!request)request=requestAnimationFrame(draw)}
function setView(){
 const b=zoom-1,ratio=el.clientWidth/el.clientHeight,child=active===8,guard=active===9
 const baseHeight=child?1.5:guard?2.74:active<3?2.035:2.14
 const top=child?1.045:active<3?1.575:1.555
 const fraction=active<3?Math.min(1,(1-1/zoom)*1.248):Math.min(1,b/1.8)
 const center=baseHeight*.462+(top-baseHeight*.462)*fraction
 const span=baseHeight/zoom*Math.max(1,(active===7?1.05:active<3&&zoom<1.3?.722:.61)/ratio)
 camera.left=-ratio*span/2;camera.right=-camera.left;camera.top=span*.5;camera.bottom=-camera.top
 camera.near=.1;camera.far=50
 camera.position.set(0,center+Math.sin(pitch)*10,Math.cos(pitch)*10);camera.lookAt(0,center,0);camera.updateProjectionMatrix()
}
function geometry(q){
 if(geom.attributes.position?.array!==q.pos){
  geom.dispose();geom.setAttribute('position',new T.BufferAttribute(q.pos,3).setUsage(T.DynamicDrawUsage))
  geom.setAttribute('pigment',new T.BufferAttribute(q.col,4,true).setUsage(T.DynamicDrawUsage))
 }
 for(const key of ['position','pigment']){
  const attr=geom.attributes[key];attr.clearUpdateRanges();attr.addUpdateRange(0,attr.itemSize*q.n);attr.needsUpdate=true
 }
 geom.setDrawRange(0,q.n)
}
function draw(now){
 request=0
 const dt=limit((now-stamp)/1000,0,.125);stamp=now
 const move=active<3&&(action===1||action===2),dynamic=active<4&&!document.hidden
 t+=dt
 if(active<4){
  let f=t%3.02
  geometry(actor.pose({x:0,y:0,z:0,dir:0,flat:true,time:t,phase:t*(action===2?10.3:7.665),run:action===2?1:0,amount:move?1:0,
    role:active<3?active:0,family:active===3?1:0,look:move?0:.096*Math.sin(t*1.25),wave:action===3?limit(Math.min(f,2-f)*3.6,0,1):0}))
 }else if(!geom.attributes.position||geom.attributes.position.array!==city[active-4].pos)geometry(city[active-4])
 if(auto&&!drag)yaw+=dt*.53
 zoom+=(target-zoom)*.204
 el.classList.toggle('bust',zoom>1.43)
 model.rotation.y=yaw;setView()
 renderer.render(s,camera)
 if(auto||Math.abs(zoom-target)>.001||(dynamic&&!matchMedia('(prefers-reduced-motion: reduce)').matches)||action>0)ask()
}
function reset(){
 target=1;auto=false;yaw=active===7?-1.014:active<3?.49:-.414;pitch=.103
 $('#turn').setAttribute('aria-pressed','false');$('#zoom').setAttribute('aria-pressed','false');ask()
}
function motion(i){
 action=i;t=0
 if(i>0&&target>1.08)closer(1)
 for(let [j,b] of [...$('aside').children].entries()){b.hidden=active===3&&(j===1||j===2);b.setAttribute('aria-pressed',String(i===j))}
 ask()
}
function choose(i){
 const matching=active<3&&i<3,previous=action,priorYaw=yaw,priorPitch=pitch,priorZoom=target
 active=i;reset();motion(matching?previous:0)
 if(matching){yaw=priorYaw;pitch=priorPitch;closer(priorZoom)}
 const clip=$('#clip')
 clip.hidden=active>=3
 if(active<3){
  clip.href=['Traveller.glb','Xiaoqing.glb','Xiaobai.glb'][i]
  clip.title='下载'+cast[i][0]+'的四段动画 GLB'
  clip.download=cast[i][0]+'.glb'
 }
 $('#enter').href='index.html#'+(['walk','walk-qing','walk-bai'][i]||'walk')
 document.body.dataset.actor=['hero','qing','bai'][i]||'city'
 $('h1').textContent=cast[i][0];$('article p').textContent=cast[i][1];$('#count').textContent=String(i+1).padStart(2,'0')+' / 10'
 ;[...$('nav').children].forEach((b,j)=>i===j?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))
 $('aside').hidden=i>=4;ask()
}
for(let [i,[name]] of cast.entries()){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(i);$('nav').appendChild(b)
}
for(let [i,name] of ['静立','行走','快跑','挥手'].entries()){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>motion(i);$('aside').appendChild(b)
}
function resize(){
 renderer.setPixelRatio(Math.min(2.3,devicePixelRatio*1.33))
 renderer.setSize(el.clientWidth,el.clientHeight,false);ask()
}
function closer(f){target=limit(f,1,active<3?6.7:2.8);$('#zoom').setAttribute('aria-pressed',String(target>1.01));ask()}
$('#turn').onclick=()=>{auto=!auto;$('#turn').setAttribute('aria-pressed',String(auto));ask()}
$('#reset').onclick=reset;$('#zoom').onclick=()=>closer(target>1.05?1:active<3?4.12:2.8)
// Export the last displayed frame, including the moving cloth and the sword.
$('#savepose').onclick=()=>{
 if(!geom.attributes.position)return
 const name=cast[active][0]
 const file=castGLB([{name,pos:geom.attributes.position.array,col:geom.attributes.pigment.array,n:geom.drawRange.count}])
 const a=document.createElement('a')
 a.href=URL.createObjectURL(file);a.download=name+'.glb'
 document.body.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const touch=new Map()
function gap(){const [l,r]=touch.values();return Math.max(1,Math.hypot(l.x-r.x,l.y-r.y))}
el.onpointerdown=e=>{
 drag=true;px=e.clientX;py=e.clientY
 touch.set(e.pointerId,{x:px,y:py})
 el.setPointerCapture(e.pointerId)
}
el.onpointermove=e=>{
 if(!drag||!touch.has(e.pointerId))return
 const d=touch.size===2?gap():1
 touch.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(touch.size===2){closer(target*gap()/d);return}
 yaw+=(e.clientX-px)*.012;pitch=limit(pitch+(e.clientY-py)*.004,-.27,.64);px=e.clientX;py=e.clientY;ask()}
el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
 touch.delete(e.pointerId);drag=touch.size>0
 if(drag){const p=touch.values().next().value;px=p.x;py=p.y}
}
el.onwheel=e=>{e.preventDefault();closer(target*Math.exp(-e.deltaY*.0017))}
document.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight')choose((active+1)%cast.length)
 if(e.key==='ArrowLeft')choose((active+cast.length-1)%cast.length)
 if(e.key==='Escape')reset()
 if(e.key==='+'||e.key==='=')closer(target*1.26)
 if(e.key==='-')closer(target/1.26)
})
addEventListener('resize',resize);document.addEventListener('visibilitychange',ask)
function detail(){
 const focus=['#face','#qing','#bai'].indexOf(location.hash)
 if(focus<0)return
 choose(focus);motion(0);zoom=4.12;closer(4.12);pitch=.038;yaw=focus===2?.42:-.4
}
resize();choose(0);detail()
addEventListener('hashchange',detail)
}
try{exhibit()}catch(e){console.error(e);$('#err').hidden=false}
