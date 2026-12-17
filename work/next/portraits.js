import * as T from 'three'
import {castGLB} from './cast.js'
import {traveller} from './traveller.js'
import {world} from './tests/portraits/sample.js'
const $=s=>document.querySelector(s)
function exhibit(){
const cast=[
 ['青衣剑客','她束起长发，换上男装。清明将至，带一封家书，持剑归汴。'],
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
 attribute vec4 pigment;varying vec3 rgb,vert;
 void main(){
  rgb=pigment.rgb;vec4 w=modelMatrix*vec4(position,1.);
  vert=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
 }`,fragmentShader:`
 varying vec3 rgb,vert;
 void main(){
  vec3 n=normalize(cross(dFdx(vert),dFdy(vert)));
  vec3 dir=normalize(cameraPosition-vert);if(dot(dir,n)<0.)n=-n;
  float top=dot(n,normalize(vec3(-.58,.83,.62)));
  float light=.56*smoothstep(-.29,.59,top)+.42*max(0.,top);
  vec3 lit=mix(vec3(.704,.727,.786),vec3(1.143,1.091,1.047),light);
  vec3 c=rgb*lit+vec3(.025,.017,.013);
  float rim=pow(1.-abs(dot(n,dir)),4.);
  c+=vec3(.095,.083,.054)*rim*max(0.,dot(n,vec3(.52,.7,-.38)));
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
 const b=zoom-1,ratio=el.clientWidth/el.clientHeight,child=active===6,guard=active===7
 const baseHeight=child?1.5:guard?2.74:2.14
 const top=child?1.045:1.555,center=baseHeight*.462+(top-baseHeight*.462)*(b/1.8)
 const span=baseHeight/zoom*Math.max(1,(active===5?1.05:.61)/ratio)
 camera.left=-ratio*span/2;camera.right=-camera.left;camera.top=span*.5;camera.bottom=-camera.top
 camera.near=.1;camera.far=50
 camera.position.set(0,center+Math.sin(pitch)*10,Math.cos(pitch)*10);camera.lookAt(0,center,0);camera.updateProjectionMatrix()
}
function geometry(q){
 if(geom.attributes.position?.array!==q.pos){
  geom.dispose();geom.setAttribute('position',new T.BufferAttribute(q.pos,3).setUsage(T.DynamicDrawUsage))
  geom.setAttribute('pigment',new T.BufferAttribute(q.col,4,true).setUsage(T.DynamicDrawUsage))
 }
 geom.attributes.position.needsUpdate=true;geom.attributes.pigment.needsUpdate=true;geom.setDrawRange(0,q.n)
}
function draw(now){
 request=0
 const dt=limit((now-stamp)/1000,0,.125);stamp=now
 const move=active===0&&(action===1||action===2),dynamic=active<2&&!document.hidden
 t+=dt
 if(active<2){
  let f=t%3.02
  geometry(actor.pose({x:0,y:0,z:0,dir:0,time:t,phase:t*(action===2?10.3:7.665),run:action===2?1:0,amount:move?1:0,
    family:active===1?1:0,look:move?0:.065*Math.sin(t*1.25),wave:action===3?limit(Math.min(f,2-f)*3.6,0,1):0}))
 }else if(!geom.attributes.position||geom.attributes.position.array!==city[active-2].pos)geometry(city[active-2])
 if(auto&&!drag)yaw+=dt*.53
 zoom+=(target-zoom)*.204;model.rotation.y=yaw;setView()
 renderer.render(s,camera)
 if(auto||Math.abs(zoom-target)>.001||(dynamic&&!matchMedia('(prefers-reduced-motion: reduce)').matches)||action>0)ask()
}
function reset(){
 target=1;auto=false;yaw=active===5?-1.014:active===0?.57:-.414;pitch=.103
 $('#turn').setAttribute('aria-pressed','false');$('#zoom').setAttribute('aria-pressed','false');ask()
}
function motion(i){
 action=i;t=0
 for(let [j,b] of [...$('aside').children].entries()){b.hidden=active===1&&(j===1||j===2);b.setAttribute('aria-pressed',String(i===j))}
 ask()
}
function choose(i){
 active=i;reset();motion(0)
 $('h1').textContent=cast[i][0];$('article p').textContent=cast[i][1];$('#count').textContent='0'+(i+1)+' / 08'
 ;[...$('nav').children].forEach((b,j)=>i===j?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))
 $('aside').hidden=i>=2;ask()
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
function closer(f){target=limit(f,1,2.8);$('#zoom').setAttribute('aria-pressed',String(target>1.01));ask()}
$('#turn').onclick=()=>{auto=!auto;$('#turn').setAttribute('aria-pressed',String(auto));ask()}
$('#reset').onclick=reset;$('#zoom').onclick=()=>closer(target>1.05?1:2.8)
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
el.onpointerdown=e=>{drag=true;px=e.clientX;py=e.clientY;el.setPointerCapture(e.pointerId)}
el.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-px)*.012;pitch=limit(pitch+(e.clientY-py)*.004,-.17,.64);px=e.clientX;py=e.clientY;ask()}
el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>drag=false
el.onwheel=e=>{e.preventDefault();closer(target*Math.exp(-e.deltaY*.0017))}
document.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight')choose((active+1)%cast.length)
 if(e.key==='ArrowLeft')choose((active+cast.length-1)%cast.length)
 if(e.key==='Escape')reset()
})
addEventListener('resize',resize);document.addEventListener('visibilitychange',ask)
resize();choose(0)
}
try{exhibit()}catch(e){console.error(e);$('#err').hidden=false}
