import fieldViews from '../details.json'
import {controls,reunion} from '../controls.js'
import {sisters} from '../sisters/game.js'
import assert from 'node:assert/strict'
import {index,planks} from '../walkground.js'
import {Vector3,PerspectiveCamera} from 'three'
import {readFileSync} from 'node:fs'
const ground=readFileSync('tests/walk/free.raw')
let clock=0
global.performance={now:()=>clock}
const pad={querySelector:()=>({style:{}})}
global.document={getElementById:()=>pad}
global.innerWidth=1000;global.innerHeight=600
let told
const w=controls(()=>{},s=>{told=s})
const frame=(ms=50)=>{
 clock+=ms;const flag=w.drive(clock);const {x,y,z}=w.pose(clock)
 if(!ground[index(x,z)]||!Number.isFinite(x+y+z)||Math.abs((planks(x,z)||y)-y)>.04)throw Error('walk outside')
 return flag
}
function to(x,z){
 let [a,b,c,d,yaw,p]=w.focus()
 let cam=new PerspectiveCamera(33,5/3,.15,400)
 cam.position.set(a+d*Math.sin(yaw)*Math.cos(p),b+d*Math.sin(p),c+d*Math.cos(yaw)*Math.cos(p));cam.lookAt(a,b,c);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 let q=new Vector3(x,planks(x,z)||.037,z).project(cam)
 told=null;w.tap(cam,(q.x+1)*500,(1-q.y)*300)
 let goal=w.goal
 for(let i=0;i<800&&frame();i++)if(i===799)throw Error('stalled route')
 let xy=w.focus()
 console.log("click",x,z,goal?"target "+goal.join():"miss",xy[0].toFixed(2),xy[2].toFixed(2),told||"")
}
for(let i=0;i<=5;i++){
 w.enter(i)
 w.key('w',true)
 console.log(i,'spawn',w.focus().slice(0,3))
 for(let n=0;n<50;n++)frame()
 console.log('forward',w.focus().slice(0,3))
 w.key('w',false)
}
w.enter(2);to(-.1,.2);to(3,-9);to(6,-20)
w.enter(4);to(-146,0);to(-156,0)
// Repeat the same course for every rig revision.
let seed=18637
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
for(let i=0;i<100;i++){
 w.enter(i%6)
 for(let n=0;n<10;n++){
 let k=['w','a','s','d'][random()*4|0]
 w.key(k,true);w.rotate(random()*800-400,0)
 for(let q=0;q<8;q++)frame(190)
 w.key(k,false)
 }
}
console.log('passed')

// Each landmark must start on a clear patch with an unobstructed first step.
for(const {id,section,walk} of fieldViews){
 const [x,z,a,pitch,d]=walk
 for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
  if(!ground[index(x+u/10,z+v/10)])throw Error('blocked approach '+id)
 }
 w.enter(section,walk)
 const first=w.focus()
 if([first[0],first[2],first[4],first[5],first[3]].some((v,i)=>v!==walk[i]))throw Error('wrong start '+id)
 w.key('w',true)
 for(let i=0;i<20;i++)frame(40)
 w.key('w',false)
 const after=w.focus()
 if(Math.hypot(after[0]-x+1.68*Math.sin(a),after[2]-z+1.68*Math.cos(a))>.01)throw Error('obstruction '+id)
 w.rotate(80,55);w.zoom(1.1);w.enter(section,walk)
 if(!w.focus().every((v,i)=>v===first[i]))throw Error('reset '+id)
 w.leave()
 console.log(id,'walk and return passed')
}

// Run the same controllers, animation mixers and sword trails as the offline
// viewer. Only the DOM, GPU allocation and texture decoding are substituted.
async function verifySisters(){
 global.self=global
 global.createImageBitmap=async()=>({width:1,height:1})
 global.document.getElementById=id=>id==='pad'?pad:{
  textContent:readFileSync(id.replace(/Data$/,'.glb')).toString('base64')
 }
 const u={sunD:{value:new Vector3(-.79,1.21,.52).normalize()}}
 w.enter(reunion.section,reunion.walk)
 let actor
 await new Promise((resolve,reject)=>{
  let n=0
  actor=sisters(u,()=>({}),message=>{
   if(message)reject(Error(message))
   else if(++n===2)resolve()
  })
  actor.step(w.pose())
 })
 const q=actor.cast.getObjectByName('妹妹 · 小青'),b=actor.cast.getObjectByName('姐姐 · 小白')
 assert.ok(q.visible&&b.visible)
 function step(){
  frame(1000/30)
  const pose=w.pose()
  actor.step(pose)
  for(const role of [q,b])if(role.visible){
   role.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
  return pose
 }
 const pos=(actor,name)=>actor.getObjectByName(name).getWorldPosition(new Vector3())
 const greeting=pos(b,'Hand_L').y
 let high=greeting
 for(let i=0;i<90;i++){
  step()
  high=Math.max(high,pos(b,'Hand_L').y)
 }
 assert.ok(high-greeting>.25,'the elder did not greet Xiaoqing')
 const start=w.pose()
 for(const [key,move,reply] of [['e','Wave','Salute'],['j','Slash','Guard'],['k','Spin','Slash'],['l','Guard','Spin']]){
  assert.ok(w.key(key,true))
  w.key(key,false)
  let matched=false,tip=false,parry=false
  for(let i=0;i<90;i++){
   const p=step()
   if(p.move?.name===move&&p.elder.move?.name===reply)matched=true
   assert.ok(Math.hypot(p.x-start.x,p.z-start.z)<1e-5,'attack moved the root')
   for(const t of actor.effects.children)if(t.visible){
    assert.ok(t.geometry.drawRange.count>=6)
    const a=t.geometry.attributes.position
    const blade=new Vector3().fromBufferAttribute(a,1)
    const atTip=role=>blade.distanceTo(new Vector3(0,0,1.016).applyMatrix4(role.getObjectByName('Blade').matrixWorld))<.0001
    if(atTip(q))tip=true
    else if(atTip(b))parry=true
    else throw Error('ribbon detached from sword')
   }
  }
  assert.ok(matched,key+' did not dispatch '+move+'/'+reply)
  assert.equal(tip,key!=='e')
  assert.equal(parry,key!=='e')
  assert.ok(!w.pose().move&&!w.pose().elder.move)
  console.log(key,move,reply,'passed')
 }
 // Turn towards the elder and walk up to her. A narrow turn must never
 // penetrate her parked footprint, even at a longer frame interval.
 w.rotate((w.focus()[4]-Math.PI/2)/.006,0)
 w.key('w',true)
 for(let i=0;i<7;i++){frame(110);assert.ok(w.pose().elder.distance>=.99)}
 w.key('w',false)
 assert.ok(w.pose().elder.distance<1.25)
 w.enter(2);step()
 assert.ok(q.visible&&!b.visible)
 const daylight=w.focus()[5]
 w.moon(true);assert.ok(w.focus()[5]<daylight)
 w.moon(false);assert.equal(w.focus()[5],daylight)
 const before=w.pose()
 w.key('w',true)
 let min=Infinity,max=-Infinity
 for(let i=0;i<30;i++){
  const t=step(),height=pos(q,'Foot_L').y-t.y
  min=Math.min(min,height);max=Math.max(max,height)
 }
 const walk=w.pose()
 assert.ok(max-min>.02&&walk.amount>.94&&walk.run<.01)
 assert.ok(Math.hypot(walk.x-before.x,walk.z-before.z)>1.9)
 w.key('shift',true)
 for(let i=0;i<14;i++)step()
 assert.ok(w.pose().run>.9)
 w.cancel();step();assert.ok(!w.pose().amount&&!w.pose().run)
 actor.step(null)
 assert.ok(!q.visible&&!b.visible&&actor.effects.children.every(item=>!item.visible))
 console.log('reunion, joint animation, sword trails, moon toggle and run passed')
}
verifySisters().catch(e=>{console.error(e);process.exitCode=1})
