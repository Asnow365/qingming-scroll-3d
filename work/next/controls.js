import rows from './walkmap.json'
import {W,H,index,worldX,worldZ,planks} from './walkground.js'
const {sin,cos,PI,hypot,abs,min,max,atan2}=Math
const stops=[[166.9,3.5,1.22],[67.7,-1.8,1.02],[-3.2,12.3,-.32],[-37.6,14.8,1.19],[-129.7,1.06,1.54],[-186,-.4,1.37]]
const keys=['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','shift']
const clamp=(x,l,h)=>max(l,min(h,x))
const slopes=[0,1,-1,2,-2,3,-3].map(i=>[cos(i*PI/8),sin(i*PI/8)])
let ground
function decode(){
 ground=new Uint8Array(W*H)
 rows.forEach((row,j)=>{
  for(let k=0;k<row.length;k+=2)ground.fill(1+(row[k]&1),j*W+(row[k]>>1),j*W+row[k+1])
 })
}
const height=(x,z)=>planks(x,z)||(ground[index(x,z)]===2?.037:.01)
const pass=(x,z)=>abs(x)<239&&abs(z)<61&&ground[index(x,z)]!==0
function near(x,z,r=10){
 if(pass(x,z))return index(x,z)
 let dist=r*r,choice
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
  const d=i*i+j*j
  if(d<=dist&&pass(x+i*.1,z+j*.1)){choice=index(x+i*.1,z+j*.1);dist=d}
 }
 return choice
}
// Search only the district around the tap. A smooth line between bends keeps
// the travel direction steady even where the plank grid lies at an angle.
function route(x,z,goal){
 const start=index(x,z)
 if(start===goal)return []
 const N=701,mid=350*N+350,M=N*N
 if(!goal||hypot(worldX(goal)-x,worldZ(goal)-z)>34.3)return []
 const prev=new Int32Array(M),queue=new Int32Array(M)
 const dirs=[-1,1,-N,N],deltas=[-1,1,-W,W]
 queue[0]=mid;prev[mid]=-1
 let at=0,tail=1,match=0
 while(at<tail){
  let i=queue[at++],a=i%N,b=Math.floor(i/N),g=start+(b-350)*W+(a-350)
  if(g===goal){match=i;break}
  if(!a||a>=N-1||!b||b>=N-1)continue
  for(let k=0;k<4;k++){
   let j=i+dirs[k]
   if(prev[j]||!ground[g+deltas[k]])continue
   prev[j]=i;queue[tail++]=j
  }
 }
 if(!match)return []
 const line=[]
 for(let i=match;i!==-1;i=prev[i]){
  const g=start+(Math.floor(i/N)-350)*W+(i%N-350)
  line.push([worldX(g),worldZ(g)])
 }
 const clear=(a,b)=>{
  let dx=a-x,dz=b-z,steps=Math.ceil(hypot(dx,dz)*30)
  for(let k=1;k<steps;k++)if(!pass(x+dx*k/steps,z+dz*k/steps))return false
  return true
 }
 const path=[]
 for(let i=line.length-1;i>=0;){
  let j=max(0,i-120)
  while(j<i&&!clear(...line[j]))j++
  ;[x,z]=line[j];path.push([x,z]);i=j-1
 }
 return path
}

export function controls(redraw,tell){
 const pad=document.getElementById('pad'),knob=pad.querySelector('i'),held=new Set()
 let x,y,z,yaw,pitch,d,dir,phase,amount,run,last,signal
 let joyX=0,joyY=0,stick=null,path=[],active=false
 function resetPad(){
  joyX=joyY=0;stick=null;knob.style.transform=''
 }
 function cancel(){
  held.clear();path=[];resetPad();amount=run=0
 }
 function leave(){cancel();active=false}
 function enter(i,point=null){
  if(!ground)decode()
  cancel()
  ;[x,z,yaw]=point||stops[i]
  if(!pass(x,z)){
   const g=near(x,z,35)
   if(!g)throw Error('行走入口被遮挡')
   x=worldX(g);z=worldZ(g)
  }
  y=height(x,z)
  pitch=point?.[3]??[.34,.31,.415,.275,.163,.255][i];d=point?.[4]??(i===2?8.9:9.2)
  dir=yaw+PI;phase=0;last=performance.now();signal=-Infinity;active=true
  redraw()
 }
 function focus(){
  return [x,y+1.24,z,d,yaw,pitch]
 }
 function rotate(dx,dy){
  yaw-=dx*.006;pitch=clamp(pitch+dy*.0045,.06,1.28);redraw()
 }
 function zoom(q){d=clamp(d*q,5.2,18);redraw()}
 function tap(cam,px,py){
  const eye=cam.position.clone(),ray=eye.clone().set(2*px/innerWidth-1,1-2*py/innerHeight,.45).unproject(cam).sub(eye).normalize()
  path=[]
  for(let t=.2;t<d+33;t+=.046){
   const a=eye.x+t*ray.x,b=eye.z+t*ray.z
   if(eye.y+t*ray.y>height(a,b))continue
   const hit=near(a,b,10)
   if(hit)path=route(x,z,hit)
   if(!path.length&&hypot(a-x,b-z)>.23)tell('这里不好走，请点选路面或桥面')
   last=performance.now();redraw()
   return
  }
  tell('请点选近处的路面')
 }
 function drive(time){
  let dt=clamp((time-last)*.001,0,.4)
  last=max(time,last)
  const has=(k,a)=>held.has(k)||held.has(a)
  let right=joyX+has('d','arrowright')-has('a','arrowleft')
  let forward=joyY+has('w','arrowup')-has('s','arrowdown')
  let dx=right*cos(yaw)-forward*sin(yaw),dz=-right*sin(yaw)-forward*cos(yaw)
  let v=hypot(dx,dz)
  if(v>.045)path=[]
  const sprint=held.has('shift')||hypot(joyX,joyY)>.91
  let speed=sprint?4.38:path.length?2.68:2.1
  let left=speed*dt*(path.length?1:min(1,v)),travel=0,face
  while(left>.00001){
   let step=min(left,.038)
   if(path.length){
    dx=path[0][0]-x;dz=path[0][1]-z;v=hypot(dx,dz)
    if(v<.00001){path.shift();if(!path.length)break;continue}
    step=min(step,v)
   }
   let moved=false
   for(let [c,s] of slopes){
    let ax=(c*dx-s*dz)*step/v,az=(s*dx+c*dz)*step/v
    if(!pass(x+ax,z+az))continue
    x+=ax;z+=az;travel+=step;left-=step;face=atan2(dx,dz);moved=true
    break
   }
   if(!moved){path=[];break}
  }
  if(face!==undefined)dir+=atan2(sin(face-dir),cos(face-dir))*(1-Math.exp(-dt*17))
  run+=((sprint&&travel?1:0)-run)*(1-Math.exp(-dt*12))
  amount+=((travel?1:0)-amount)*(1-Math.exp(-dt*16))
  phase=(phase+travel*2*PI/(1.39+.48*run))%(2*PI)
  y=height(x,z)
  return path.length>0||held.size>Number(held.has('shift'))||stick!==null||amount>.025||time<signal+1850
 }
 function pose(time){
  const since=(time-signal)*.001
  return {x,y,z,dir,phase,amount,run,time:time*.001,wave:clamp(min(since,1.84-since)*3.6,0,1)}
 }
 function key(k,down){
  if(!active)return false
  if(k==='e'&&down){signal=performance.now();redraw();return true}
  if(!keys.includes(k))return false
  if(down!==held.has(k)){
   drive(performance.now())
   if(down){held.add(k);if(k!=='shift')path=[]}
   else held.delete(k)
   redraw()
  }
  return true
 }
 const steer=e=>{
  if(stick!==e.pointerId)return
  drive(performance.now())
  const r=pad.getBoundingClientRect(),ox=e.clientX-r.left-r.width*.5,oy=e.clientY-r.top-r.height*.5
  const reach=r.width*.32,k=max(reach,hypot(ox,oy))
  joyX=ox/k;joyY=-oy/k
  if(hypot(joyX,joyY)<.09)joyX=joyY=0
  knob.style.transform='translate('+joyX*reach+'px,'+-joyY*reach+'px)'
  redraw()
 }
 pad.onpointerdown=e=>{
  if(!active||stick!==null)return
  pad.setPointerCapture(e.pointerId);path=[];stick=e.pointerId;steer(e)
 }
 pad.onpointermove=steer
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
  if(e.pointerId===stick){drive(performance.now());resetPad();redraw()}
 }
 pad.oncontextmenu=e=>e.preventDefault()
 return {enter,leave,rotate,zoom,tap,drive,pose,focus,key,cancel,get active(){return active},get goal(){const p=path.at(-1);return p?[p[0],height(...p),p[1]]:null}}
}
