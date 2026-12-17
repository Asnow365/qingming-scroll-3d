import {world} from './model.js'
export function serialize(){
let offset=0,arr=[]
const accessors=[],nodes=[],meshes=[],bufferViews=[],scene={name:'清明上河图',nodes:[]}
const materials=['宋 · 汴京','汴水'].map((name,i)=>({name,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:i?.26:.85},doubleSided:true}))
const add=(t,count,componentType,type,ext={},target=34962)=>{
 const length=t.byteLength
 const bufferView=bufferViews.push({buffer:0,byteOffset:offset,byteLength:length,target})-1
 offset+=length
 arr.push(t)
 if(length%4){arr.push(new Uint8Array(4-length%4));offset+=4-length%4}
 return accessors.push({bufferView,count,componentType,type,...ext})-1
}
const areas=new Map(),stack=[]
function district(name){
 if(!areas.has(name)){
  const area={name,children:[]}
  scene.nodes.push(nodes.push(area)-1)
  areas.set(name,area)
 }
 return areas.get(name)
}
const zero=[0,0,0]
function base(tag){
 return stack.at(-1)||{node:district(tag),origin:zero}
}
const hierarchy={
 enter(tag,name,origin){
  let parent=base(tag),translation=origin.map((x,i)=>x-parent.origin[i])
  if(!translation.every(Number.isFinite))throw Error('Bad pivot '+name)
  // V8 builds can differ by one ULP on trigonometric inputs. Preserve more
  // precision than the float32 mesh and serialize stable local coordinates.
  const node={name,translation:translation.map(v=>Number(v.toFixed(9)))}
  ;(parent.node.children??=[]).push(nodes.push(node)-1)
  stack.push({node,origin})
 },
 leave(){stack.pop()}
}
let removed=0
const srgb=Array.from({length:256},(_,i)=>Math.round(255*(i<11?i/3294.6:((i/255+.055)/1.055)**2.4)))
const stats=world((name,pos,colors,uv,water)=>{
 const {node,origin}=base(name)
 const attach=stack.length&&node.mesh===undefined
 const label=attach?node.name:name+' · '+String(meshes.length+1)
 const N=pos.length/3,p=new Float32Array(pos.length),c=new Uint8Array(colors.length),ind=new Uint32Array(N)
 let dict=new Map(),v=0
 let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
 if(origin!==zero)for(let j=0;j<pos.length;j++)pos[j]-=origin[j%3]
 for(let i=0;i<N;i++){
  let j=i*3,g=i*4,R=colors[g],G=colors[g+1],B=colors[g+2]
  let k=(Math.imul(Math.round(pos[j]*4096),73856093)^Math.imul(Math.round(pos[j+1]*4096),19349663)^Math.imul(Math.round(pos[j+2]*4096),83492791)^((R<<16)|(G<<8)|B))
  let ii=dict.get(k)
  if(ii!==undefined&&p[3*ii]===pos[j]&&p[3*ii+1]===pos[j+1]&&p[3*ii+2]===pos[j+2]&&c[ii*4]===srgb[R]&&c[ii*4+1]===srgb[G]&&c[ii*4+2]===srgb[B]){
   ind[i]=ii;continue
  }
  dict.set(k,v);ind[i]=v
  for(let m=0;m<3;m++){
   let a=pos[j+m];min[m]=Math.min(min[m],a);max[m]=Math.max(max[m],a)
   p[v*3+m]=a;c[v*4+m]=srgb[colors[g+m]]
  }
  c[v*4+3]=255;v++
 }
 const POSITION=add(p.slice(0,v*3),v,5126,'VEC3',{min,max})
 const COLOR_0=add(c.slice(0,v*4),v,5121,'VEC4',{normalized:true})
 let valid=0
 for(let k=0;k<ind.length;k+=3){
  const a=ind[k],b=ind[k+1],c=ind[k+2]
  if(a===b||a===c||b===c){removed++;continue}
  ind[valid++]=a;ind[valid++]=b;ind[valid++]=c
 }
 const clean=ind.subarray(0,valid)
 const indices=add(v>65535?clean:new Uint16Array(clean),valid,v>65535?5125:5123,'SCALAR',{},34963)
 let mesh=meshes.push({name:label,primitives:[{attributes:{POSITION,COLOR_0},indices,material:water?1:0}]})-1
 if(attach)node.mesh=mesh
 else (node.children??=[]).push(nodes.push({name:label,mesh})-1)
},hierarchy)
stats.triangles-=removed
if(stack.length)throw Error("Unbalanced object tree")
const root={asset:{version:'2.0',generator:'汴京 · 清明上河图 | 三维长卷'},scene:0,scenes:[scene],nodes,meshes,accessors,bufferViews,buffers:[{byteLength:offset}],materials,extras:stats}
const raw=new TextEncoder().encode(JSON.stringify(root))
const js=new Uint8Array((raw.length+3)&~3).fill(32);js.set(raw)
const head=new Uint32Array([0x46546c67,2,28+js.byteLength+offset,js.byteLength,0x4e4f534a])
return new Blob([head,js,new Uint32Array([offset,0x004e4942]),...arr],{type:'model/gltf-binary'})
}

