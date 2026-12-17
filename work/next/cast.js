// A small, synchronous glTF 2.0 writer for exactly the pose shown on screen.
// Keep faces unshared and omit NORMAL so the receiver uses flat normals.
// Float color avoids banding in dark hair and fine details around the eyes.
const linear=Float32Array.from({length:256},(_,i)=>i<11?i/3294.6:((i/255+.055)/1.055)**2.4)
export function castGLB(poses){
 const nodes=[],meshes=[],bufferViews=[],accessors=[],data=[]
 let size=0
 function coordinates(a,extra={}){
  const bufferView=bufferViews.push({buffer:0,byteOffset:size,byteLength:a.byteLength,target:34962})-1
  data.push(a);size+=a.byteLength
  return accessors.push({bufferView,componentType:5126,type:'VEC3',count:a.length/3,...extra})-1
 }
 const bounds=[]
 for(const {name,pos,col,n,angle=0} of poses){
  if(!n||n%3||n*3>pos.length||n*4>col.length)throw Error('Invalid triangle count')
  const p=pos.slice(0,n*3),c=new Float32Array(n*3)
  const min=[Infinity,Infinity,Infinity],max=min.map(v=>-v)
  const C=Math.cos(angle),S=Math.sin(angle)
  let left=Infinity,right=-Infinity
  for(let i=0;i<n;i++){
   const x=C*p[i*3]+S*p[i*3+2]
   left=Math.min(left,x);right=Math.max(right,x)
   for(let j=0;j<3;j++){
    const v=p[i*3+j]
    if(!Number.isFinite(v))throw Error('Invalid coordinate')
    min[j]=Math.min(min[j],v);max[j]=Math.max(max[j],v)
    c[i*3+j]=linear[col[i*4+j]]
   }
  }
  const POSITION=coordinates(p,{min,max}),COLOR_0=coordinates(c)
  const mesh=meshes.push({name,primitives:[{attributes:{POSITION,COLOR_0},material:0}]})-1
  const node={name,mesh}
  if(angle)node.rotation=[0,Math.sin(angle/2),0,Math.cos(angle/2)]
  nodes.push(node);bounds.push({left,right,y:min[1]})
 }
 // Keep each pivot at the feet. Space the silhouettes, including the long cargo pole.
 let end=0
 for(const [i,{left,right,y}] of bounds.entries()){
  nodes[i].translation=[end-left,-y,0]
  end+=right-left+.24
 }
 for(const node of nodes)node.translation[0]=nodes.length===1?0:node.translation[0]-(end-.24)/2
 const scene={name:nodes.length===1?nodes[0].name:'汴京人物',nodes:nodes.map((_,i)=>i)}
 const materials=[{name:'绢彩',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.86}}]
 const obj={asset:{version:'2.0',generator:'Guibian'},scene:0,scenes:[scene],nodes,meshes,materials,
  accessors,bufferViews,buffers:[{byteLength:size}]}
 const raw=new TextEncoder().encode(JSON.stringify(obj))
 const json=new Uint8Array((raw.length+3)&~3).fill(32);json.set(raw)
 return new Blob([new Uint32Array([0x46546c67,2,28+json.length+size,json.length,0x4e4f534a]),json,
  new Uint32Array([size,0x004e4942]),...data],{type:'model/gltf-binary'})
}
