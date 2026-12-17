// Sample the released GLB, including its two skins and the animated camera, on the CPU.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {AnimationMixer,Vector3,LoopOnce,Line3} from 'three'
globalThis.self=globalThis
globalThis.createImageBitmap=async blob=>{assert(blob.size>100);return {width:1,height:1}}
const bytes=readFileSync(process.argv[2]||'TwinBlades.glb')
const {scene,animations,cameras}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
assert.equal(animations.length,1)
assert.equal(cameras.length,1)
const mixer=new AnimationMixer(scene)
const clip=mixer.clipAction(animations[0]).setLoop(LoopOnce,1)
clip.clampWhenFinished=true
clip.play()
const [green,white]=['Xiaoqing','Xiaobai'].map(name=>{
 const root=scene.getObjectByName(name+'_Root'),blade=scene.getObjectByName(name+'_Blade')
 assert.ok(root.isBone&&blade.isBone)
 let n=0;root.traverse(o=>n+=o.isBone?1:0)
 assert.equal(n,106)
 assert.equal(blade.parent.name,name+'_Hand_R')
 return blade
})
const blade=o=>new Line3(o.localToWorld(new Vector3(0,0,.102)),o.localToWorld(new Vector3(0,0,1.016)))
function separation(a,b){
 const d=new Vector3().subVectors(a.start,b.start),u=a.delta(new Vector3()),v=b.delta(new Vector3())
 const h=u.dot(u),k=v.dot(v),j=u.dot(v),s=u.dot(d),t=v.dot(d)
 const mu=(j*t-k*s)/(h*k-j*j),nu=(h*t-j*s)/(h*k-j*j)
 const p=new Vector3(),q=new Vector3()
 if(mu>=0&&mu<=1&&nu>=0&&nu<=1)return a.at(mu,p).distanceTo(b.at(nu,q))
 return Math.min(...[a.start,a.end].map(x=>x.distanceTo(b.closestPointToPoint(x,true,q))),
                 ...[b.start,b.end].map(x=>x.distanceTo(a.closestPointToPoint(x,true,p))))
}
for(let f=492;f<=680;f++){
 mixer.setTime((f-492)/24)
 scene.updateMatrixWorld(true)
 const a=blade(green),b=blade(white)
 assert.ok(a.start.distanceTo(b.start)>.1)
 for(const sword of [a,b])assert.ok(Math.abs(sword.distance()-.914)<1e-5)
 assert.ok(cameras[0].matrixWorld.elements.every(Number.isFinite))
 if([512,543,595].includes(f)){
  const d=separation(a,b)
  console.log('Frame',f,'edge separation',(1000*d).toFixed(3),'mm')
  if(f===543)assert.ok(d>.08)
  else assert.ok(d<.003)
 }
}
console.log('189 synchronized poses passed, two 106-joint skins and one camera')
