// Compare the same scene coordinates in the two overscanned renderings at each join.
// Run inside work/next after print.py, before or after stitch.cjs.
const sharp=require('sharp')
const path=require('node:path')
const matchGrain=require('../paper.cjs')
const dir=process.argv[2]||'tiles'
sharp.cache(false);sharp.concurrency(1)
const read=(i,q)=>sharp(path.join(dir,String(i).padStart(2,'0')+'.jpg')).extract(q).removeAlpha().raw().toBuffer()
async function seam(a,b,q,r){
 const x=await read(a,q),y=await read(b,r)
 if(x.length!==y.length)throw Error('Mismatched tiles')
 let total=0,high=0,raw=0,bias=0,rawHigh=0
 for(let i=0;i<x.length;i++){
  const d=x[i]-y[i]
  raw+=Math.abs(d);bias+=d
  if(Math.abs(d)>=12)rawHigh++
 }
 // Validate the exact pixel buffers used in stitch.cjs, before compositing.
 matchGrain(x,a,q.left,q.top,q.width)
 matchGrain(y,b,r.left,r.top,r.width)
 for(let i=0;i<x.length;i++){
  const d=Math.abs(x[i]-y[i]);total+=d
  if(d>=12)high++
 }
 let mae=total/x.length,outliers=high/x.length
 console.log(a+'↔'+b,'original', (raw/x.length).toFixed(4),'bias', (bias/x.length).toFixed(5),'output',mae.toFixed(4),outliers.toFixed(5))
 if(rawHigh/x.length>.024||Math.abs(bias/x.length)>.25)throw Error('Inspect raw overlap')
 return {mae,outliers}
}
async function check(){
 const tests=[]
 for(let i=0;i<20;i++)if(i%10<9) {
  const q={left:3278,top:150,width:144,height:3392}
  tests.push(await seam(i,i+1,q,{...q,left:78}))
 }
 for(let i=0;i<10;i++){
  const q={left:150,top:3470,width:3200,height:144}
  tests.push(await seam(i,i+10,q,{...q,top:78}))
 }
 const peak=n=>Math.max(...tests.map(t=>t[n]))
 console.log('Seams:',tests.length,'max mean absolute error',peak('mae'),'max share >= 12',peak('outliers'))
 if(peak('mae')>1.68||peak('outliers')>.024)throw Error('Inspect shared region before release')
}
check().catch(e=>{console.error(e);process.exitCode=1})
