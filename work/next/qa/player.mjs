// From work/next run node qa/player.mjs [traveller|qing|bai].
// Exercise the actual GLB on the CPU, without a browser or a network request.
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {AnimationMixer,DoubleSide,Vector3} from 'three'
import {buildSync} from 'esbuild'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const role=['traveller','qing','bai'].indexOf(process.argv[2]||'traveller')
assert.ok(role>=0)
const raw=readFileSync(['Traveller.glb','Xiaoqing.glb','Xiaobai.glb'][role])
assert.ok(raw.length<90*1024**2)
assert.equal(raw.readUInt32LE(8),raw.length)
if(role){
 // Node lacks an image decoder. Verify that textures are embedded JPEG/PNG
 // streams and leave pixel decoding to the browser smoke test.
 globalThis.self=globalThis
 globalThis.createImageBitmap=async blob=>{
  const bytes=new Uint8Array(await blob.arrayBuffer())
  const jpg=bytes[0]===255&&bytes[1]===216
  const png=bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71
  assert.ok(bytes.length>128&&(jpg||png),'missing embedded texture')
  return {width:1,height:1}
 }
}
const {scene,animations,parser}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
if(role)verifyRig()
else await verifyTraveller()

async function verifyTraveller(){
const mesh=scene.children[0],geom=mesh.geometry
const {position,color}=geom.attributes,indices=geom.index.array,targets=geom.morphAttributes.position
assert.ok(geom.morphTargetsRelative&&mesh.material.flatShading&&mesh.material.side===DoubleSide)
assert.equal(position.count,color.count)
assert.equal(position.itemSize,3)
assert.equal(color.itemSize,3)
assert.equal(targets.length,68)
assert.equal(animations.length,4)
assert.equal(indices.length%3,0)
const reached=new Set(indices)
assert.equal(reached.size,position.count)
for(const i of reached)assert.ok(i>=0&&i<position.count)
for(let i=0;i<indices.length;i+=3){
 const a=indices[i],b=indices[i+1],c=indices[i+2]
 assert.ok(a!==b&&a!==c&&b!==c)
}
const {outputFiles}=buildSync({entryPoints:['traveller.js'],bundle:true,write:false,platform:'node',format:'esm'})
const {traveller}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const body=traveller()
const {sourceTriangles,omitted}=parser.json.extras
const skip=new Set(omitted),same=new Uint8Array(omitted.length).fill(7)
const corners=new Uint32Array(indices.length)
let written=0,worst=0
for(let t=0;t<sourceTriangles;t++)if(!skip.has(t))for(let k=0;k<3;k++)corners[written++]=t*3+k
assert.equal(written,indices.length)
const srgb=Array.from({length:256},(_,i)=>Math.fround(i<=10?i/3294.6:((i/255+.055)/1.055)**2.4))
function verify(params,target){
 const src=body.pose({x:0,y:0,z:0,dir:0,flat:true,role,...params})
 assert.equal(src.n,sourceTriangles*3)
 const p=src.pos
 // A triangle may be dropped only if one pair stays coincident for every key.
 for(let j=0;j<omitted.length;j++){
  const t=omitted[j]*9
  for(let a=0;a<3;a++){
   const u=t+3*a,v=t+3*((a+1)%3)
   if(p[u]!==p[v]||p[u+1]!==p[v+1]||p[u+2]!==p[v+2])same[j]&=~(1<<a)
  }
 }
 const base=position.array,rgb=color.array,delta=target?.array
 if(target)assert.equal(target.count,position.count)
 for(let k=0;k<indices.length;k++){
  const corner=corners[k],ix=3*indices[k]
  for(let c=0;c<3;c++){
   const actual=base[ix+c]+(delta?delta[ix+c]:0)
   worst=Math.max(worst,Math.abs(actual-p[3*corner+c]))
   if(rgb[ix+c]!==srgb[src.col[corner*4+c]])throw Error('Pigment changed at source corner '+corner)
  }
 }
 assert.ok(worst<2e-7,'GLB differs from procedural mesh by '+worst+' metres')
}
verify({})
const expected=[
 ['行走 Walk',16,.82,(r,t)=>({time:t,phase:Math.PI*2*r,amount:1})],
 ['快跑 Run',16,.61,(r,t)=>({time:t,phase:Math.PI*2*r,amount:1,run:1})],
 ['挥手 Greet',24,1.84,(r,t)=>({time:t,wave:Math.min(1,Math.min(t,1.84-t)*3.6),look:.14*Math.sin(r*Math.PI)})],
 ['呼吸 Idle',12,Math.PI*2/2.6,(r,t)=>({time:t,look:.084*Math.sin(r*Math.PI*2)})]
]
let offset=0
for(let a=0;a<expected.length;a++){
 const [name,count,duration,params]=expected[a],clip=animations[a]
 assert.equal(clip.name,name)
 assert.ok(Math.abs(clip.duration-duration)<1e-6)
 const mixer=new AnimationMixer(scene)
 mixer.clipAction(clip).play()
 for(let j=0;j<count;j++){
  verify(params(j/count,j/count*duration),targets[offset+j])
  for(const d of [0,.5]){
   mixer.setTime((j+d)/count*clip.duration)
   const weights=mesh.morphTargetInfluences
   for(let q=0;q<weights.length;q++){
    const goal=q===offset+j?1-d:q===offset+(j+1)%count?d:0
    assert.ok(Math.abs(weights[q]-goal)<1e-5,'Unexpected weight in '+name)
   }
  }
 }
 mixer.stopAllAction()
 offset+=count
 console.log(name,duration.toFixed(3),'s',count,'keys')
}
assert.ok(same.every(Boolean))
console.log(indices.length/3,'faces',position.count,'vertices',targets.length,'shapes, max error',worst,'metres. All vertex pigments matched.')
}

function verifyRig(){
 const expected={Idle:4,Walk:1,Run:.64,Wave:2.4,Salute:2.2,Slash:1.6,Spin:2,Guard:2.4}
 const {images,buffers}=parser.json
 assert.ok(images.length&&images.every(x=>x.bufferView!=null&&!x.uri),'external texture')
 assert.ok(buffers.every(x=>!x.uri),'external mesh')
 const meshes=[],bones=new Set(),influences=new Set()
 scene.traverse(o=>{
  if(o.isBone)bones.add(o.name)
  if(o.isSkinnedMesh)meshes.push(o)
 })
 assert.ok(meshes.length&&meshes.some(m=>m.material.map),'textured costume is missing')
 let faces=0
 for(const mesh of meshes){
  const {geometry:g,skeleton:s}=mesh
  const {position:p,skinIndex:j,skinWeight:w}=g.attributes
  assert.ok(p.count&&j.count===p.count&&w.count===p.count&&w.itemSize===j.itemSize)
  assert.ok(p.array.every(Number.isFinite))
  assert.equal(s.bones.length,s.boneInverses.length)
  assert.ok(s.boneInverses.every(m=>m.elements.every(Number.isFinite)))
  const indices=g.index.array
  assert.equal(indices.length%3,0)
  assert.ok(indices.every(i=>i<p.count))
  faces+=indices.length/3
  for(const i of new Set(indices)){
   let sum=0
   for(let k=0;k<j.itemSize;k++){
    const bone=s.bones[j.getComponent(i,k)],weight=w.getComponent(i,k)
    if(!bone?.isBone||!(weight>=0&&weight<=1.00001))throw Error('Bad skin index or weight on vertex '+i)
    if(weight>.0001)influences.add(bone.name)
    sum+=weight
   }
   if(Math.abs(sum-1)>.0001)throw Error('Skin weights do not sum to one on vertex '+i)
  }
 }
 const check=name=>assert.ok(bones.has(name)&&influences.has(name),'missing weighted joint '+name)
 for(const name of ['Hips','Spine','Chest','Head','Neck','Jaw','Blade','Cord'])check(name)
 assert.equal(scene.getObjectByName('Blade').parent.name,'Hand_R')
 for(const side of ['L','R']){
  for(const name of ['Hand','Forearm','Twist','Foot','Toe','Brow','Lid','LowerLid','Smile'])check(name+'_'+side)
  for(const finger of ['Thumb','Index','Middle','Ring','Pinky']){
   let parent='Hand_'+side
   for(let i=1;i<=3;i++){
    const name=finger+i+'_'+side
    check(name)
    assert.equal(scene.getObjectByName(name).parent.name,parent)
    parent=name
   }
  }
 }
 const v=new Vector3(),animated=new Set()
 for(const [name,seconds] of Object.entries(expected)){
  const clip=animations.find(c=>c.name===name)
  assert.ok(clip&&clip.validate()&&Math.abs(clip.duration-seconds)<1e-4,'invalid animation '+name)
  for(const track of clip.tracks){
   const joint=track.name.split('.')[0]
   assert.ok(bones.has(joint)&&track.values.every(Number.isFinite),'unknown or invalid track '+track.name)
   const n=track.getValueSize()
   if(track.values.some((x,i)=>Math.abs(x-track.values[i%n])>.00001))animated.add(joint)
  }
  const mixer=new AnimationMixer(scene)
  mixer.clipAction(clip).play()
  const measure=(joint,z=0)=>new Vector3(0,0,z).applyMatrix4(scene.getObjectByName(joint).matrixWorld)
  let heightMin=Infinity,heightMax=-Infinity,stance=0;let leftMin=Infinity,leftMax=-Infinity,footMin=Infinity,footMax=-Infinity,prev=null,sweep=0
  for(let i=0;i<48;i++){
   mixer.setTime(clip.duration*i/48)
   scene.updateMatrixWorld(true)
   const tip=measure('Blade',1.016),grip=measure('Blade')
   assert.ok(Math.abs(tip.distanceTo(grip)-1.016)<.001,'sword stretched')
   assert.ok(measure('Hand_R').distanceTo(grip)<.13,'sword detached from hand')
   if(prev)sweep+=tip.distanceTo(prev)
   prev=tip
   const hand=measure('Hand_L').y,foot=measure('Foot_L').y
   const hips=measure('Hips').y
   heightMin=Math.min(heightMin,hips);heightMax=Math.max(heightMax,hips)
   stance=Math.max(stance,measure('Foot_L').distanceTo(measure('Foot_R')))
   leftMin=Math.min(leftMin,hand);leftMax=Math.max(leftMax,hand)
   footMin=Math.min(footMin,foot);footMax=Math.max(footMax,foot)
   for(const mesh of meshes){
    const {index,attributes}=mesh.geometry
    const k=index.getX(Math.floor(i*index.count/48))
    mesh.applyBoneTransform(k,v.fromBufferAttribute(attributes.position,k))
    assert.ok(Number.isFinite(v.length())&&v.length()<4,'invalid deformed vertex in '+name)
   }
  }
  mixer.stopAllAction()
  if(['Guard','Slash','Spin'].includes(name)){
    assert.ok(heightMax-heightMin>.16,'missing weight transfer')
    assert.ok(stance>.68,'closed stance')
    console.log(name,'hip range',(heightMax-heightMin).toFixed(3),'m, longest stance',stance.toFixed(3),'m')
  }
  if(name==='Wave')assert.ok(leftMax-leftMin>.25,'no visible left-hand wave')
  if(name==='Walk'||name==='Run')assert.ok(footMax-footMin>.02,'no foot lift')
  if(name==='Spin'||name==='Slash')assert.ok(sweep>1.1,'no visible sword motion')
  console.log(name,clip.duration.toFixed(2)+'s','tip travel',sweep.toFixed(2)+'m')
 }
 for(const key of ['Hips','Head','Jaw','Lid_L','Lid_R','Smile_L','Smile_R','Index1_L','Thumb1_L']){
  assert.ok(animated.has(key),'static track '+key)
 }
 console.log(scene.children[0].name,meshes.length,'skinned meshes,',faces,'faces,',bones.size,'joints,',influences.size,'weighted joints')
}
