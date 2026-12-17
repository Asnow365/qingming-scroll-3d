// Bake the exact procedural costume and four actions as portable glTF 2.0 morph animations.
// In-place locomotion uses the same +Z convention and linear metre scale as the viewer.
import {traveller} from './traveller.js'
import {writeFileSync} from 'node:fs'
const body=traveller(),parts=[]
const doc={asset:{version:'2.0',generator:'Qingming · Guibian'},scene:0,
 scenes:[{nodes:[0],name:'青衣剑客'}],nodes:[{name:'旅人',mesh:0}],
 meshes:[],accessors:[],bufferViews:[],animations:[],
 materials:[{name:'青衣 · 仗剑',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.86}}]}
let total=0
function add(a,width,vertex=false,needBounds=false){
 const count=a.length/width
 const v={buffer:0,byteOffset:total,byteLength:a.byteLength}
 if(vertex)v.target=34962
 parts.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength))
 total+=a.byteLength
 if(total%4)throw Error('unaligned attribute')
 const item={bufferView:doc.bufferViews.push(v)-1,componentType:a instanceof Uint8Array?5121:5126,count,type:['','SCALAR','VEC2','VEC3','VEC4'][width]}
 if(a instanceof Uint8Array)item.normalized=true
 if(needBounds){
  item.min=Array(width).fill(Infinity);item.max=Array(width).fill(-Infinity)
  for(let i=0;i<a.length;i++){
   if(!Number.isFinite(a[i]))throw Error('bad vertex')
   item.min[i%width]=Math.min(item.min[i%width],a[i]);item.max[i%width]=Math.max(item.max[i%width],a[i])
  }
 }
 return doc.accessors.push(item)-1
}
const pose=parameters=>body.pose({x:100,y:0,z:0,dir:0,...parameters})
const bind=pose({})
const n=bind.n,base=bind.pos.slice(0,n*3),color=bind.col.slice(0,n*4)
for(let i=0;i<n;i++){
 base[i*3]-=100
 for(let j=0;j<3;j++){
  const s=color[i*4+j]/255
  color[i*4+j]=Math.round(255*(s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4)))
 }
 color[i*4+3]=255
}
const primitive={material:0,attributes:{POSITION:add(base,3,true,true),COLOR_0:add(color,4,true)},targets:[]}
const names=[],clips=[]
function motion(name,frames,length,params){
 const offset=names.length
 for(let i=0;i<frames;i++){
  const sample=pose(params(i/frames,i/frames*length))
  if(sample.n!==n)throw Error('topology changed')
  const delta=sample.pos.slice(0,n*3)
  for(let j=0;j<delta.length;j++)delta[j]-=base[j]+(j%3?0:100)
  names.push(name+' '+String(i+1).padStart(2,'0'))
  primitive.targets.push({POSITION:add(delta,3,true,true)})
 }
 clips.push({name,frames,length,offset})
}
motion('行走 Walk',16,.82,(r,t)=>({time:t,phase:Math.PI*2*r,amount:1}))
motion('快跑 Run',16,.61,(r,t)=>({time:t,phase:Math.PI*2*r,amount:1,run:1}))
motion('挥手 Greet',24,1.84,(r,t)=>({time:t,wave:Math.min(1,Math.min(t,1.84-t)*3.6),look:.14*Math.sin(r*Math.PI)}))
motion('呼吸 Idle',12,Math.PI*2/2.6,(r,t)=>({time:t,look:.084*Math.sin(r*Math.PI*2)}))
doc.meshes.push({name:'青衣剑客',primitives:[primitive],weights:names.map(()=>0),extras:{targetNames:names}})
for(const {name,frames,length,offset} of clips){
 const time=new Float32Array(frames+1),weight=new Float32Array((frames+1)*names.length)
 for(let i=0;i<=frames;i++){time[i]=i*length/frames;weight[i*names.length+offset+i%frames]=1}
 doc.animations.push({name,samplers:[{input:add(time,1,false,true),output:add(weight,1),interpolation:'LINEAR'}],channels:[{sampler:0,target:{node:0,path:'weights'}}]})
}
doc.buffers=[{byteLength:total}]
const json=Buffer.from(JSON.stringify(doc)),padding=Buffer.alloc((4-json.length%4)%4,32),size=json.length+padding.length
function u32(...values){const b=Buffer.alloc(4*values.length);values.forEach((v,i)=>b.writeUInt32LE(v,i*4));return b}
const out=Buffer.concat([u32(0x46546c67,2,28+size+total,size,0x4e4f534a),json,padding,u32(total,0x004e4942),...parts])
writeFileSync('Traveller.glb',out)
console.log(n/3,'triangles',names.length,'shapes',out.length,'bytes')
