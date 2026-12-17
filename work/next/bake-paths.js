import {world} from './model.js'
import {W,H,cx,cz,scale,index,worldX,worldZ,planks,C,S} from './walkground.js'
import fs from 'node:fs'
const N=W*H,ground=new Uint8Array(N),road=new Uint8Array(N),block=new Uint8Array(N)
// Scan-convert projected triangles, including vertical walls and thin posts.
function stamp(x0,y0,x1,y1,x2,y2,out,hard){
 if(y0>y1){let t=y1;y1=y0;y0=t;t=x1;x1=x0;x0=t}
 if(y1>y2){let t=y2;y2=y1;y1=t;t=x2;x2=x1;x1=t}
 if(y0>y1){let t=y1;y1=y0;y0=t;t=x1;x1=x0;x0=t}
 x0=x0*scale+cx;x1=x1*scale+cx;x2=x2*scale+cx
 y0=y0*scale+cz;y1=y1*scale+cz;y2=y2*scale+cz
 const top=Math.max(0,hard?Math.round(y0):Math.ceil(y0-1e-5)),end=Math.min(H-1,hard?Math.round(y2):Math.floor(y2+1e-5))
 for(let y=top;y<=end;y++){
  const v=Math.max(y0,Math.min(y2,y)),r=(v-y0)/(y2-y0||1)
  let l=x0+(x2-x0)*r,h=v<y1?x0+(x1-x0)*(v-y0)/(y1-y0||1):x1+(x2-x1)*(v-y1)/(y2-y1||1)
  if(h<l){let k=h;h=l;l=k}
  if(hard&&Math.abs(y-y1)<=.5){l=Math.min(l,x1);h=Math.max(h,x1)}
  let a=Math.max(0,hard?Math.round(l):Math.ceil(l-1e-4)),b=Math.min(W-1,hard?Math.round(h):Math.floor(h+1e-4))
  if(b>=a)out.fill(1,y*W+a,y*W+b+1)
 }
}
const stack=[],humans=[]
const hierarchy={enter(tag,name,center){stack.push(name);if(name.startsWith('人物')&&!stack.some(t=>t.startsWith('舟船')))humans.push(center)},leave(){stack.pop()}}
world((name,pos,colors,uv,wet)=>{
 if(wet||name.startsWith('柳岸')||stack.some(t=>/^(人物|舟船|小桥)/.test(t)))return
 const land=name==='大地'
 for(let i=0;i<pos.length;i+=9){
  let x=pos[i],y=pos[i+1],z=pos[i+2],a=pos[i+3],b=pos[i+4],c=pos[i+5],u=pos[i+6],v=pos[i+7],w=pos[i+8]
  const lo=Math.min(y,b,v),hi=Math.max(y,b,v)
  if(land){
   if(hi===0&&lo===0)stamp(x,z,a,c,u,w,ground,false)
   if(lo>=.005&&hi<.04)stamp(x,z,a,c,u,w,road,false)
   continue
  }
  if(Math.abs(x+119)<6.6&&Math.abs(z)<4.8&&hi<.4)continue
  if(name==='木拱虹桥'&&stack.length===1&&Math.abs(S*x+C*z)>9.35)continue
  if(hi<.205||lo>8.1||lo>1.83&&Math.abs(x)>13&&Math.abs(x-189)>8)continue
  let d=y-planks(x,z),e=b-planks(a,c),f=v-planks(u,w)
  if(Math.max(d,e,f)<.215||Math.min(d,e,f)>1.754)continue
  if(hi-lo>1&&Math.max(Math.abs(x-a),Math.abs(x-u),Math.abs(z-c),Math.abs(z-w))>.5){
   // Clip sloping eaves and tree limbs to the traveller's height.
   let p=[[x,d,z],[a,e,c],[u,f,w]]
   for(const [h,sign] of [[.215,1],[1.754,-1]]){
    const q=[]
    for(let k=0;k<p.length;k++){
     const A=p[k],B=p[(k+1)%p.length],m=(A[1]-h)*sign>=0,n=(B[1]-h)*sign>=0
     if(m)q.push(A)
     if(m!==n){let r=(h-A[1])/(B[1]-A[1]);q.push([A[0]+(B[0]-A[0])*r,h,A[2]+(B[2]-A[2])*r])}
    }
    p=q
   }
   for(let j=2;j<p.length;j++)stamp(p[0][0],p[0][2],p[j-1][0],p[j-1][2],p[j][0],p[j][2],block,true)
  }else stamp(x,z,a,c,u,w,block,true)
 }
},hierarchy)
for(let [x,y,z] of humans){
 if(y>planks(x,z)+.38||y<-.12||Math.abs(x)>238||Math.abs(z)>60)continue
 const r=Math.abs(x)<11&&Math.abs(z)<20?.104:.19
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if((a/scale)**2+(b/scale)**2<=r*r)block[index(x,z)+a+W*b]=1
}
const space=new Uint8Array(N)
for(let i=0;i<N;i++){
 let x=worldX(i),z=worldZ(i),u=C*x-S*z,v=S*x+C*z,h=planks(x,z)
 if((!ground[i]&&!h)||block[i]||Math.abs(x)>238.5||Math.abs(z)>60.4)continue
 if(Math.abs(x)<11&&Math.abs(v)<18.95&&Math.abs(u)>4.09&&Math.abs(u)<4.57)continue
 if(Math.abs(x+119)<5.9&&Math.abs(z)>4.1)continue
 if(Math.abs(x-189)<4.52&&Math.abs(z-2.721)>1.48&&Math.abs(z-2.721)<1.87)continue
 space[i]=1
}
const closed=new Uint8Array(N)
const offsets=[]
for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(a*a+b*b<=5)offsets.push(a+W*b)
for(let i=0;i<N;i++)if(space[i]){
 let ok=true
 for(let j of offsets)if(!space[i+j]&&!(worldX(i)>0&&worldX(i)<5&&worldZ(i)<-4&&worldZ(i)>-10&&Math.abs(j)%W!==0&&Math.abs(j)>W)){ok=false;break}
 if(ok)closed[i]=road[i]?2:1
}
// Only retain the connected district so no start or destination can be sealed in.
const Q=new Int32Array(N),vis=new Uint8Array(N)
let start=index(-188,0)
if(!closed[start])start=closed.findIndex((v,i)=>v&&Math.abs(worldX(i)+188)<1&&Math.abs(worldZ(i))<2)
Q[0]=start;vis[start]=1;let count=1
for(let k=0;k<count;k++){
 let i=Q[k]
 for(let j of [i-1,i+1,i-W,i+W])if(closed[j]&&!vis[j]){vis[j]=1;Q[count++]=j}
}
if(count<2800000)throw Error('Walking routes no longer connected')
for(let j=0;j<N;j++)if(!vis[j])closed[j]=0
const rows=[]
for(let z=0;z<H;z++){
 const spans=[]
 for(let x=0;x<W;x++)if(closed[z*W+x]){
  let last=x,v=closed[z*W+x]
  while(x+1<W&&closed[z*W+x+1]===v)x++
  spans.push(last*2+v-1,x+1)
 }
 rows.push(spans)
}
fs.writeFileSync('walkmap.json',JSON.stringify(rows))
fs.writeFileSync('tests/walk/free.raw',closed)
console.log('Walking grid',W,H,fs.statSync('walkmap.json').size)
