// Export the traveller's +Z-facing, metre-scale costume and four in-place actions.
// No glTF extensions or quantization. Flat normals are derived on each deformed
// triangle by the reader, as in the viewer. Bind-pose normals would freeze lighting.
import {traveller} from './traveller.js'
import {writeFileSync} from 'node:fs'

const role=['traveller','qing','bai'].indexOf(process.argv[2]||'traveller')
if(role<0)throw Error('Use traveller, qing or bai')
const label=['青衣剑客','小青','小白'][role],file=['Traveller','Xiaoqing-archive','Xiaobai-archive'][role]+'.glb'
const clips=[
 ['行走 Walk',16,.82,(r,t)=>({time:t,phase:Math.PI*2*r,amount:1})],
 ['快跑 Run',16,.61,(r,t)=>({time:t,phase:Math.PI*2*r,amount:1,run:1})],
 ['挥手 Greet',24,1.84,(r,t)=>({time:t,wave:Math.min(1,Math.min(t,1.84-t)*3.6),look:.14*Math.sin(r*Math.PI)})],
 ['呼吸 Idle',12,Math.PI*2/2.6,(r,t)=>({time:t,look:.084*Math.sin(r*Math.PI*2)})]
]
const body=traveller(),samples=[],names=[]
const pose=params=>body.pose({x:0,y:0,z:0,dir:0,flat:true,role,...params})
const bind=pose({}),n=bind.n,color=bind.col.slice(0,n*4)
if(!n||n%3||color.length!==n*4)throw Error('Invalid traveller mesh')
function sample(p){
 if(p.n!==n||p.pos.length<3*n||p.col.length<4*n)throw Error('Traveller pose changed vertex count')
 const points=p.pos.slice(0,n*3)
 if(!points.every(Number.isFinite))throw Error('Non-finite traveller position')
 // Alpha stores a shader tag in the viewer, not transparency.
 for(let j=0;j<n*4;j+=4){
  if(color[j]!==p.col[j]||color[j+1]!==p.col[j+1]||color[j+2]!==p.col[j+2])
   throw Error('Traveller pigment changed at corner '+j/4+' in pose '+samples.length)
 }
 samples.push(points)
}
sample(bind)
for(const [name,count,duration,params] of clips){
 for(let i=0;i<count;i++){
  sample(pose(params(i/count,i/count*duration)))
  names.push(name+' '+String(i+1).padStart(2,'0'))
 }
}

// Each corner has a trajectory, not just a bind-pose position. Group candidates
// by the latter and RGB, then check all coordinates at every key before welding.
// A collision in the hash can only lengthen a chain. It cannot merge vertices.
const base=samples[0],bits=new Uint32Array(base.buffer,base.byteOffset,base.length)
const source=new Uint32Array(n),links=new Int32Array(n)
const heads=new Int32Array(2**Math.ceil(Math.log2(n))).fill(-1)
const index=new Uint32Array(n),omitted=[]
let vertices=0,used=0
function samePath(i,j){
 const a=i*3,b=j*3
 for(let k=0;k<samples.length;k++){
  const p=samples[k]
  if(p[a]!==p[b]||p[a+1]!==p[b+1]||p[a+2]!==p[b+2])return false
 }
 return true
}
function rgb(i){const q=i*4;return (color[q]<<16)|(color[q+1]<<8)|color[q+2]}
function weld(i){
 const q=i*3,c=rgb(i)
 const h=(Math.imul(base[q]===0?0:bits[q],73856093)^
          Math.imul(base[q+1]===0?0:bits[q+1],19349663)^
          Math.imul(base[q+2]===0?0:bits[q+2],83492791)^Math.imul(c,2654435761))&(heads.length-1)
 for(let v=heads[h];v>=0;v=links[v])
  if(rgb(source[v])===c&&samePath(i,source[v]))return v
 const v=vertices++
 links[v]=heads[h];heads[h]=v;source[v]=i
 return v
}
for(let i=0;i<n;i+=3){
 // Preserve any face that opens up later in a blink, step, or sleeve fold.
 if(samePath(i,i+1)||samePath(i+1,i+2)||samePath(i+2,i)){omitted.push(i/3);continue}
 for(let j=i;j<i+3;j++)index[used++]=weld(j)
}
if(!vertices)throw Error('No non-degenerate traveller faces')
const Indices=vertices<=65535?Uint16Array:Uint32Array
const positions=new Float32Array(vertices*3),linear=new Float32Array(positions.length)
const transfer=Float32Array.from({length:256},(_,i)=>{
 const c=i/255
 return c<=.04045?c/12.92:((c+.055)/1.055)**2.4
})
for(let v=0;v<vertices;v++){
 const i=source[v]
 for(let j=0;j<3;j++){
  positions[v*3+j]=base[i*3+j]
  linear[v*3+j]=transfer[color[i*4+j]]
 }
}

const doc={asset:{version:'2.0',generator:'Qingming · Guibian'},scene:0,
 scenes:[{nodes:[0],name:label}],nodes:[{name:role?label:'旅人',mesh:0}],
 meshes:[],accessors:[],bufferViews:[],animations:[],
 materials:[{name:role?label:'青衣 · 仗剑',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.86}}],
 extras:{sourceTriangles:n/3,omitted}}
const parts=[]
let total=0
const component=a=>a instanceof Uint16Array?5123:a instanceof Uint32Array?5125:5126
function view(a,target){
 const v={buffer:0,byteOffset:total,byteLength:a.byteLength}
 if(target)v.target=target
 parts.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength))
 total+=a.byteLength
 const padding=(-total)&3
 if(padding){parts.push(Buffer.alloc(padding));total+=padding}
 return doc.bufferViews.push(v)-1
}
function add(a,width,target=0,bounds=false,morph=false){
 const count=a.length/width
 const item={componentType:component(a),count,type:width===3?'VEC3':'SCALAR'}
 if(bounds){
  item.min=Array(width).fill(Infinity);item.max=Array(width).fill(-Infinity)
  for(let i=0;i<a.length;i++){
   const j=i%width
   if(!Number.isFinite(a[i]))throw Error('Non-finite attribute')
   if(a[i]<item.min[j])item.min[j]=a[i]
   if(a[i]>item.max[j])item.max[j]=a[i]
  }
 }
 // Sparse data is core glTF 2.0. Only use it where it saves space. A fully
 // stationary key needs no bufferView and reads as zeros in every component.
 let dense=true
 if(morph){
  let moved=0
  for(let i=0;i<a.length;i+=3)if(a[i]||a[i+1]||a[i+2])moved++
  if(!moved)dense=false
  else if(moved*(12+Indices.BYTES_PER_ELEMENT)+256<a.byteLength){
   const ids=new Indices(moved),values=new Float32Array(moved*3)
   for(let i=0,k=0;i<a.length;i+=3)if(a[i]||a[i+1]||a[i+2]){
    ids[k]=i/3
    for(let j=0;j<3;j++)values[3*k+j]=a[i+j]
    k++
   }
   item.sparse={count:moved,indices:{bufferView:view(ids),componentType:component(ids)},values:{bufferView:view(values)}}
   dense=false
  }
 }
 if(dense)item.bufferView=view(a,target)
 return doc.accessors.push(item)-1
}
const primitive={material:0,attributes:{POSITION:add(positions,3,34962,true),COLOR_0:add(linear,3,34962)},
 indices:add(new Indices(index.subarray(0,used)),1,34963),targets:[]}
for(let k=1;k<samples.length;k++){
 const points=samples[k],delta=new Float32Array(vertices*3)
 for(let v=0;v<vertices;v++){
  const i=source[v]*3
  for(let j=0;j<3;j++)delta[v*3+j]=points[i+j]-positions[v*3+j]
 }
 primitive.targets.push({POSITION:add(delta,3,34962,true,true)})
 samples[k]=null
}
doc.meshes.push({name:label,primitives:[primitive],weights:names.map(()=>0),extras:{targetNames:names}})
let offset=0
for(const [name,count,duration] of clips){
 const time=new Float32Array(count+1),weight=new Float32Array((count+1)*names.length)
 for(let i=0;i<=count;i++){
  time[i]=i*duration/count
  weight[i*names.length+offset+i%count]=1
 }
 doc.animations.push({name,samplers:[{input:add(time,1,0,true),output:add(weight,1),interpolation:'LINEAR'}],channels:[{sampler:0,target:{node:0,path:'weights'}}]})
 offset+=count
}
doc.buffers=[{byteLength:total}]
const json=Buffer.from(JSON.stringify(doc)),padding=Buffer.alloc((-json.length)&3,32),size=json.length+padding.length
function u32(...values){const b=Buffer.alloc(4*values.length);values.forEach((v,i)=>b.writeUInt32LE(v,i*4));return b}
const length=28+size+total
console.log(n/3,'source triangles',used/3,'faces',vertices,'indexed vertices',names.length,'shapes',length,'bytes')
if(length>=90*1024**2)throw Error('Traveller exceeds 90 MiB. Check for disconnected triangle or colour seams before publishing.')
const out=Buffer.concat([u32(0x46546c67,2,length,size,0x4e4f534a),json,padding,u32(total,0x004e4942),...parts])
writeFileSync(file,out)
