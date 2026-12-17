// Run with esbuild and Node. Independently intersect every wet edge, then test
// both resolutions of the same field the WebGL renderer will sample.
import assert from 'node:assert/strict'
import {world,water} from '../model.js'
import {waterline} from '../parts/waterline.js'
const maps=[2048,4096].map(n=>waterline(water,n))
const stack=[],fleet=new Map(),tags=new Map(),contacts=[],oars=[]
const rigs=[]
let lastCrew=null
const hierarchy={
 boatRig(role,points){
  assert.equal(points.length,4)
  const [end,a,b,foot]=points
  const near=v=>{
   let d=Infinity
   for(let i=0;i<lastCrew.length;i+=3)d=Math.min(d,Math.hypot(v[0]-lastCrew[i],v[1]-lastCrew[i+1],v[2]-lastCrew[i+2]))
   return d
  }
  assert.ok(near(a)<.042&&near(b)<.042,'open grip on '+stack.at(-1))
  if(role==='oar'){
   assert.ok(foot[1]<water&&foot[1]>water-.21&&end[1]>a[1])
   for(const v of [a,b]){
    let t=(v[1]-end[1])/(foot[1]-end[1])
    assert.ok(t>0&&t<1)
    for(let i=0;i<3;i++)assert.ok(Math.abs(v[i]-end[i]-t*(foot[i]-end[i]))<1e-5)
   }
  }
  rigs.push({role,points})
 },
 waterShader:true,
 enter(tag,name){stack.push(name);if(name.startsWith('舟船 '))fleet.set(name,0)},
 leave(){stack.pop()}
}
const stats=world((tag,p,c,u,wet)=>{
 if(wet)return
 const label=stack.at(-1)||tag,boat=fleet.has(label)
 if(label.startsWith('人物 '))lastCrew=p
 for(const m of maps)m.cut(p,boat)
 for(let i=0;i<p.length;i+=9){
  const a=p[i+1],b=p[i+4],d=p[i+7]
  if(Math.min(a,b,d)>=water||Math.max(a,b,d)<water)continue
  let n=0,x=0,z=0
  for(let j=0;j<3;j++){
   const f=i+j*3,t=i+((j+1)%3)*3
   if((p[f+1]<water)===(p[t+1]<water))continue
   const r=(water-p[f+1])/(p[t+1]-p[f+1])
   x+=p[f]*(1-r)+p[t]*r;z+=p[f+2]*(1-r)+p[t+2]*r;n++
  }
  assert.equal(n,2)
  if(boat)fleet.set(label,fleet.get(label)+1)
  else tags.set(tag,(tags.get(tag)||0)+1)
  contacts.push([x/n,z/n,+boat])
 }
},hierarchy,oars)
assert.equal(stack.length,0)
assert.equal(fleet.size,stats.boats)
assert.equal(stats.boats,24)
assert.ok([...fleet.values()].every(n=>n>=24))
assert.equal(oars.length,4)
assert.equal(rigs.filter(v=>v.role==='oar').length,6)
assert.equal(rigs.filter(v=>v.role==='pull').length,3)
console.log('Six poles, three lines and eighteen grips checked')
assert.ok(tags.has('大地')&&tags.has('漕运与码头')&&tags.has('城垣与驼队'))
function sample(m,x,z,c){
 const a=(x-m.originX)*m.density-.5,b=(z-m.originZ)*m.density-.5
 const l=Math.floor(a),k=Math.floor(b)
 if(l<0||k<0||l+1>=m.w||k+1>=m.h)return null
 const y=(i,j)=>m.field[2*(i+m.w*j)+c]*m.reach/255
 const row=j=>y(l,j)*(1-a+l)+y(l+1,j)*(a-l)
 return row(k)*(1-b+k)+row(k+1)*(b-k)
}
for(const m of maps){
 let err=0,checked=[0,0]
 for(const [x,z,c] of contacts){
  let value=sample(m,x,z,c)
  if(value===null){assert.ok(c===0&&x< -131||c===0&&x>209);continue}
  checked[c]++
  err=Math.max(err,value)
 }
 assert.ok(err<.78/m.density+.005,'missing contact: '+err)
 assert.equal(checked[1],m.counts[1])
 assert.ok(checked[0]>7000&&checked[1]>2000)
 for(const {role,points} of rigs)if(role==='oar'){
  const [a,,,b]=points,t=(water-a[1])/(b[1]-a[1])
  assert.ok(sample(m,a[0]+t*(b[0]-a[0]),a[2]+t*(b[2]-a[2]),1)<.16)
 }
 for(const [x,z] of oars)assert.ok(sample(m,x,z,1)<.22)
 for(const [x,z] of [[0,0],[189.8,-17]]){
  assert.ok(sample(m,x,z,0)>1.1)
  assert.ok(sample(m,x,z,1)>1.1)
 }
 console.log(m.w+'x'+m.h,checked,'bank and ship cuts, maximum midline residual',err.toFixed(4),'m')
}
console.log(stats.boats,'vessels, all four oar contacts, clear water and counters passed',stats)
