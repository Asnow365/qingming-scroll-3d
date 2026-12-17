import {controls} from '../controls.js'
import {W,index,worldX,worldZ,planks} from '../walkground.js'
import {Vector3,PerspectiveCamera} from 'three'
import {readFileSync} from 'node:fs'
const g=readFileSync('tests/walk/free.raw'),prev=new Int32Array(g.length),queue=new Int32Array(g.length)
const pad={querySelector:()=>({style:{}})}
let time=0,clicks=0,walked=0,told
global.performance={now:()=>time};global.document={getElementById:()=>pad}
global.innerWidth=1024;global.innerHeight=700
const w=controls(()=>{},msg=>{told=msg})
w.enter(0);w.zoom(3);w.rotate(0,320)
function tap(x,z){
 let [a,b,c,d,yaw,p]=w.focus(),cam=new PerspectiveCamera(33,1024/700,.15,400)
 cam.position.set(a+d*Math.sin(yaw)*Math.cos(p),b+d*Math.sin(p),c+d*Math.cos(yaw)*Math.cos(p));cam.lookAt(a,b,c);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 let q=new Vector3(x,planks(x,z)||(g[index(x,z)]===2?.037:.01),z).project(cam)
 if(Math.max(Math.abs(q.x),Math.abs(q.y))>1)throw Error("target offscreen")
 told=null;clicks++;w.tap(cam,(q.x+1)*512,(1-q.y)*350)
 let prev=w.pose(time)
 for(let i=0;i<2500;i++){
  let more=w.drive(time+=63),h=w.pose(time)
  if(!g[index(h.x,h.z)]||!Number.isFinite(h.x+h.y+h.z))throw Error('out of grid')
  let d=Math.hypot(h.x-prev.x,h.y-prev.y,h.z-prev.z)
  walked+=d
  if(d>.35)throw Error('height jump '+d)
  if(!more)break
  if(i===2499)throw Error('path stalled')
  prev=h
 }
 let end=w.focus()
 return Math.hypot(end[0]-x,end[2]-z)
}
const dirs=[1,-1,W,-W]
for(let [x,z] of [[196.4,2.7],[67.7,-1.8],[6,-20],[-3.2,12.3],[-37.6,14.8],[-115.4,0],[-129.7,1.06],[-186,-.4],[-224,0]]){
 let a=w.focus(),start=index(a[0],a[2]),target=index(x,z)
 if(!g[target]){
  for(let n=1;!g[target]&&n<18;n++)for(let dir of dirs)if(g[target+n*dir]){target+=n*dir;break}
 }
 if(!g[target])throw Error('bad target')
 prev.fill(0);queue[0]=start;prev[start]=-1
 let p=0,m=1
 while(p<m&&!prev[target]){
  let k=queue[p++]
  for(let dir of dirs){let j=k+dir;if(g[j]&&!prev[j]){queue[m++]=j;prev[j]=k}}
 }
 if(!prev[target])throw Error('unreachable')
 let route=[]
 for(let k=target;k!==-1;k=prev[k])route.push(k)
 for(let j=route.length-1;j>0;){
  j=Math.max(0,j-39)
  let i=route[j],err=tap(worldX(i),worldZ(i))
  if(err>.5)throw Error('deviation from '+[worldX(i),worldZ(i),err,told])
 }
 console.log('reached',x,z,'via',clicks,'taps',walked.toFixed(2),'m')
}
console.log('crossing passed')
