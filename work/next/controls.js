import rows from './walkmap.json'
import {W,H,index,worldX,worldZ,planks} from './walkground.js'
const {sin,cos,PI,hypot,abs,min,max,atan2}=Math
const stops=[[166.9,3.5,1.22],[67.7,-1.8,1.02],[-3.2,12.3,-.32],[-37.6,14.8,1.19],[-129.7,1.06,1.54],[-186,-.4,1.37]]
// The elder waits outside the same market shop as in the reunion shot.
const home={x:-209.58,z:-1.18}
export const reunion={id:'reunion',title:'与小白相会',section:5,walk:[-207.12,-1.18,.43,.148,5.95]}
const actions={e:'Wave',j:'Slash',k:'Spin',l:'Guard'}
const duration={Wave:2.4,Salute:2.2,Slash:1.6,Spin:2,Guard:2.4}
const facing=(a,b,dt)=>a+atan2(sin(b-a),cos(b-a))*(1-Math.exp(-dt*14))
const keys=['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','shift']
const clamp=(x,l,h)=>max(l,min(h,x))
const slopes=[0,1,-1,2,-2,3,-3].map(i=>[cos(i*PI/8),sin(i*PI/8)])
let ground
function decode(){
 ground=new Uint8Array(W*H)
 rows.forEach((row,j)=>{
  for(let k=0;k<row.length;k+=2)ground.fill(1+(row[k]&1),j*W+(row[k]>>1),j*W+row[k+1])
 })
 // Put the safety margin in the navigation grid itself so that click routing,
 // keyboard movement and joystick steering agree on where the elder stands.
 for(let i=-11;i<=11;i++)for(let j=-11;j<=11;j++){
  const k=index(home.x+i/10,home.z+j/10)
  if(hypot(worldX(k)-home.x,worldZ(k)-home.z)<1.06)ground[k]=0
 }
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
 let x,y,z,yaw,pitch,d,dir,phase,amount,run,last
 let sunPitch=0,pair=0,time=0,elderDir=PI/2,noticed=false,closeUp=false
 let move=null,reply=null,queued=null,sequence=0
 const distance=()=>hypot(home.x-x,home.z-z)
 const stage=(name,delay=0)=>({name,start:time+delay,id:++sequence})
 const ended=cue=>cue&&time-cue.start>=duration[cue.name]
 const sample=cue=>cue&&time>=cue.start?{name:cue.name,elapsed:time-cue.start,id:cue.id}:null
 function play(name){
  if(!active)return
  if(move){queued=name;return}
  path=[];move=stage(name)
  if(distance()<6){
   reply=stage(({Wave:'Salute',Slash:'Guard',Spin:'Slash',Guard:'Spin'})[name],.23)
  }
  redraw()
 }
 let joyX=0,joyY=0,stick=null,path=[],active=false
 function resetPad(){
  joyX=joyY=0;stick=null;knob.style.transform=''
 }
 function cancel(){
  held.clear();path=[];resetPad();amount=run=0;move=reply=queued=null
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
  pitch=point?.[3]??[.27,.25,.227,.235,.163,.205][i];d=point?.[4]??6.28
  const meeting=point===reunion.walk
  if(meeting&&innerWidth<innerHeight)yaw=.995
  dir=meeting?-PI/2:i===2&&!point?yaw+.49:yaw+PI
  phase=0;last=performance.now();time=0;active=true;closeUp=false
  pair=meeting?1:0;elderDir=PI/2;noticed=meeting
  if(meeting)reply=stage('Wave',.22)
  redraw()
 }
 function focus(){
  // When they meet, frame the two faces together. Widen tall screens only
  // enough to retain both silhouettes. Manual close zoom stays on Xiaoqing.
  const w=pair*.5
  const across=abs((home.x-x)*cos(yaw)-(home.z-z)*sin(yaw))
  const frame=(across+1.12)/(.565*innerWidth/innerHeight)
  const dist=closeUp?d:d+pair*clamp(frame-d,0,max(0,16-d))
  const chest=clamp((5.4-d)*.135,0,.425)
  return [x+(home.x-x)*w,y+1.07+chest,z+(home.z-z)*w,dist,yaw,pitch]
 }
 function moon(on){
  if(on){
   sunPitch=pitch
   pitch=min(pitch,.012)
  }else pitch=sunPitch
  redraw()
 }
 function rotate(dx,dy){
  yaw-=dx*.006;pitch=clamp(pitch+dy*.0045,-.095,1.28);redraw()
 }
 function zoom(q){
  d=clamp(d*q,1.85,18);closeUp=d<4.35
  if(closeUp)pair=0
  redraw()
 }
 function tap(cam,px,py){
  const eye=cam.position.clone(),ray=eye.clone().set(2*px/innerWidth-1,1-2*py/innerHeight,.45).unproject(cam).sub(eye).normalize()
  path=[]
  // A tap on the elder is a greeting, even when her feet are obstructed.
  if(distance()<6){
   const v=eye.clone().set(home.x,height(home.x,home.z)+1,home.z).sub(eye)
   const along=ray.dot(v)
   if(along>0){
    v.addScaledVector(ray,-along)
    if(hypot(v.x,v.z)<.4&&abs(v.y)<.86){play('Wave');return}
   }
  }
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
 function drive(now){
  const dt=clamp((now-last)*.001,0,.24)
  last=max(now,last);time+=dt
  if(ended(reply))reply=null
  if(ended(move)){
   move=null
   if(queued){play(queued);queued=null}
  }
  const has=(k,a)=>held.has(k)||held.has(a)
  let right=joyX+has('d','arrowright')-has('a','arrowleft')
  let forward=joyY+has('w','arrowup')-has('s','arrowdown')
  let dx=right*cos(yaw)-forward*sin(yaw),dz=-right*sin(yaw)-forward*cos(yaw)
  let v=hypot(dx,dz)
  if(v>.045)path=[]
  const sprint=held.has('shift')||hypot(joyX,joyY)>.91
  let speed=sprint?4.38:path.length?2.68:2.1
  let left=move?0:speed*dt*(path.length?1:min(1,v)),travel=0,face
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
    x+=ax;z+=az;travel+=step;left-=step;face=atan2(ax,az);moved=true
    break
   }
   if(!moved){path=[];break}
  }
  const radius=distance(),toElder=atan2(home.x-x,home.z-z)
  if(!noticed&&radius<4.2){
   noticed=true;reply=stage('Wave',.18);tell('小白在向你招手，按 E 回礼')
  }
  if(radius>6.2)noticed=false
  if(face===undefined&&radius<4.5)face=toElder
  let elderFace=radius<8?toElder+PI:PI/2
  if(radius<2.14&&(move&&move.name!=='Wave'||reply&&['Guard','Slash','Spin'].includes(reply.name))){
   // At arm's length turn both swords down the open lane instead of striking
   // through a partner's torso.
   face=elderFace=toElder+(sin(toElder)<0?PI/2:-PI/2)
  }
  if(face!==undefined)dir=facing(dir,face,dt)
  elderDir=facing(elderDir,elderFace,dt)
  const framing=closeUp?0:clamp((3.56-radius)/1.02,0,1)
  pair+=(framing-pair)*(1-Math.exp(-dt*5.5))
  if(abs(framing-pair)<.001)pair=framing
  run+=((sprint&&travel?1:0)-run)*(1-Math.exp(-dt*12))
  amount+=((travel?1:0)-amount)*(1-Math.exp(-dt*16))
  phase=(phase+travel*2*PI/(1.43+.63*run))%(2*PI)
  y=height(x,z)
  return !!(path.length||held.size>Number(held.has('shift'))||stick!==null||amount>.025||move||reply||pair!==framing)
 }
 function pose(){
  const slopeX=(height(x+.06,z)-height(x-.06,z))/.12
  const slopeZ=(height(x,z+.06)-height(x,z-.06))/.12
  return {x,y,z,dir,phase,amount,run,time,move:sample(move),
   slopeX:clamp(slopeX,-.68,.68),slopeZ:clamp(slopeZ,-.68,.68),
   elder:{...home,y:.037,dir:elderDir,move:sample(reply),distance:distance()}}
 }
 function key(k,down,repeat=false){
  if(!active)return false
  if(actions[k]){
   if(down&&!repeat)play(actions[k])
   return true
  }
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
 return {enter,leave,moon,rotate,zoom,tap,drive,pose,focus,key,cancel,get active(){return active},get goal(){const p=path.at(-1);return p?[p[0],height(...p),p[1]]:null}}
}
