import fieldViews from '../details.json'
import {controls} from '../controls.js'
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
for(let i=0;i<100;i++){
 w.enter(i%6)
 for(let n=0;n<10;n++){
 let k=['w','a','s','d'][Math.random()*4|0]
 w.key(k,true);w.rotate(Math.random()*800-400,0)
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
