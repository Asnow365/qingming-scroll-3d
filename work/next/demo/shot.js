import fs from 'fs'
import {world} from './cache/set.js'
import {traveller} from '../traveller.js'
import {planks} from '../walkground.js'
const dir='demo/cache/', write=(file,b)=>{const data=Buffer.isBuffer(b)?b:Buffer.from(b.buffer,b.byteOffset,b.byteLength);for(let k=0;k<data.length;)k+=fs.writeSync(file,data,k,data.length-k)}
function pack(file,p,c,uv,n,group){
 const b=Buffer.allocUnsafe(n/3*56),f=new Float32Array(b.buffer,b.byteOffset,b.length/4),u=new Int16Array(b.buffer,b.byteOffset,b.length/2)
 for(let j=0,k=0;j<n;j+=3,k+=14){
  for(let i=0;i<9;i++)f[k+i]=p[j*3+i]
  for(let i=0;i<4;i++)b[k*4+36+i]=c[j*4+i]
  for(let i=0;i<6;i++)u[k*2+20+i]=uv?uv[j*2+i]:0
  f[k+13]=group
 }
 write(file,b)
}
if(process.argv.includes('set')||process.argv.includes('set-only')){
 let f=fs.openSync(dir+'land.bin','w'),parts=[],actors=[],stats=world((tag,p,c,uv,wet)=>{
 let lead=parts.some(s=>s.name.includes('虹桥落桅'))
 pack(f,p,c,uv,p.length/3,lead?1:parts.at(-1)?.id||0)
 },{enter(t,name,a){let id=0
 if(name.startsWith('人物')){id=3+actors.length/4;actors.push(...a,name.includes('牵索')?1:0)}
 parts.push({name,id})},leave(){parts.pop()}})
 fs.closeSync(f);fs.writeFileSync(dir+'actors.bin',new Float32Array(actors));console.log(stats)
}
if(process.argv.includes('set-only'))process.exit(0)
// Send positions on demand instead of staging 2 GB of motion on disk.
const stream=process.argv.includes('stream')
if(stream)process.stdout._handle.setBlocking(true)
let shots=stream?1:fs.openSync(dir+'motion.bin','w'),hero=traveller()
const wanted=new Set((process.env.DEMO_FRAMES||'').split(',').filter(Boolean).map(Number))
let {cos,sin,min,max,PI}=Math
function ease(u){u=max(0,min(1,u));return u*u*(3-2*u)}
const tween=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
for(let f=0;f<864;f++){
 const time=f/24,people=[]
 const act=(x,z,dir,d,extra={})=>{let y=planks(x,z)||.043
  people.push({x,y,z,dir,time,phase:d*4.51,amount:1,...extra})
  return [x,y,z]
 }
 const K=(t,u)=>{let v=(time-t)/(u-t);return .6*v+.4*ease(v)}
 let cam,focus=0,aperture=.5
 if(time<5.5){
  let k=K(0,5.5),d=time*1.3
  act(195.25-d,2.7,-PI/2,d)
  cam=tween([190.4,1,2.6,45,-.23,.477],[189.2,1.3,2.6,32,-.08,.33],k)
 }else if(time<9){
  let d=time*1.3,[x,y,z]=act(195.25-d,2.7,-PI/2,d,{look:.15*sin(time*2)})
  cam=tween([x-.55,y+1.11,z,4.6,.93,.18],[x-.72,y+1.19,z,6.02,.351,.136],K(5.5,9))
  focus=cam[3]-.27;aperture=2.1
  if(time>=7){
   // Eye-level reverse angle while she crosses the creek.
   const p=people[0],h=y+1.51+.021*cos(p.phase*2)
   cam=tween([x-.165,h,z,1.65,-.767,.062],[x-.154,h+.033,z,1.39,-1.07,.016],K(7,9))
   focus=cam[3]-.052;aperture=4.5
  }
 }else if(time<11.25){
  cam=tween([52,1.46,11,26.1,.81,.237],[47,1.49,9,23.4,.92,.179],K(9,11.25))
 }else if(time<13.75){
  cam=tween([1.8,2.35,2.03,53,.67,.567],[2.95,2.31,2.12,42,.88,.426],K(11.25,15))
 }else if(time<15.25){
  let u=K(13.75,15.25),[x,y,z]=act(-.38,3.06,1.91,0,{amount:0,wave:ease((time-14.22)/.63),look:-.61+.74*ease(u*1.58)})
  cam=tween([x+.061,y+1.442,z,1.79,.87,.092],[x+.079,y+1.416,z,1.93,1.258,.071],u);focus=cam[3]-.12;aperture=3.5
 }else if(time<17.25){
  cam=tween([6.73,3,-2.3,25,1.59,.14],[6.63,2.31,-1.27,20,1.4,.115],K(15.25,17.25))
 }else if(time<18.75){
  let u=K(17.25,18.75)
  cam=tween([2.48,7.031,2.52,10.4,1.86,.31],[2.71,6.95,2.75,8.9,1.49,.18],u);aperture=1.5
 }else if(time<22){
  if(time<20.375)cam=tween([6.52,1.89,1.45,17.8,.783,.17],[5.51,1.74,2.01,16.8,.87,.107],K(18.75,20.375))
  else cam=tween([2,1.71,2.31,14,-1.09,.02],[-.63,1.92,1.94,14.46,-1.31,.022],K(20.375,22))
 }else if(time<25){
  let d=2.4*(time-22);act(-126-d,1.2,-PI/2,d,{run:.7})
  cam=tween([-139,6.72,.35,54,1.255,.189],[-139,5.59,1,36,1.403,.167],K(22,25))
 }else if(time<27.5){
  let d=2.4*(time-22),[x,y,z]=act(-126-d,1.2,-PI/2,d,{run:.7})
  cam=tween([x-1.28,1.39,z,8.3,1.32,.228],[x-1.29,1.41,z,6,1.58,.14],K(25,27.5));focus=cam[3]-1.2;aperture=1.75
 }else if(time<33.25){
  let u=time-27.5,r=Math.min(1,u/3.9),d=6.4*(1-(1-r)**1.39)
  let [x]=act(-202.3-d,-1.2,-PI/2,d,{amount:1-ease((u-3.2)/.7),look:.13*sin((u-4)*3)*ease(u-3),wave:ease((u-.52)/.48)*(1-ease((u-2.75)/.66))})
  act(-209.58,-1.18,PI/2,0,{size:.92,amount:0,family:1,look:.15*sin((u-4.5)*3)*ease(u-3),wave:ease(u/.63)*(1-ease((u-2.98)/.78))})
  if(u<2.65)cam=tween([-205.94,1.09,-1.18,9.87,.706,.199],[-207.81,1.14,-1.18,8.31,.39,.136],K(27.5,30.15))
  else cam=tween([-208.61,1.24,-1.17,4.64,-.47,.141],[-209.15,1.434,-1.17,2.25,-.89,.055],K(30.15,33.25))
  aperture=2.55
 }else{
  cam=tween([0,3,0,109,.37,.56],[-.5,3,.17,124,.43,.62],K(33.25,36))
 }
 if(wanted.size&&!wanted.has(f))people.length=0
 let ab=people.map(p=>{let {n,pos,col}=hero.pose(p)
  let b=Buffer.alloc(n/3*56),k=0
  const a=new Float32Array(b.buffer,b.byteOffset,b.length/4)
  for(let j=0;j<n;j+=3,k+=14){
   for(let i=0;i<9;i++)a[k+i]=pos[j*3+i]
   for(let i=0;i<3;i++)b[4*k+36+i]=Math.round((col[j*4+i]+col[j*4+4+i]+col[j*4+8+i])/3)
   b[k*4+39]=col[j*4+3];a[k+13]=2
  }
  return b
 })
 let header=new Float32Array([...cam,time,focus||cam[3],aperture,ab.reduce((n,b)=>n+b.length/56,0)])
 write(shots,header);for(let b of ab)write(shots,b)
}
if(!stream)fs.closeSync(shots)
