// Run with node qa/player.mjs from work/next. No drawing, files, or network needed.
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {AnimationMixer,DoubleSide} from 'three'
import {buildSync} from 'esbuild'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const role=['traveller','qing','bai'].indexOf(process.argv[2]||'traveller')
assert.ok(role>=0)
const raw=readFileSync(['Traveller.glb','Xiaoqing.glb','Xiaobai.glb'][role])
assert.ok(raw.length<90*1024**2)
assert.equal(raw.readUInt32LE(8),raw.length)
const {scene,animations,parser}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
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
