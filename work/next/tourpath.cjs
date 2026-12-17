// Sample the actual desktop projections, including the renderer's longitudinal scaling.
const source=require('fs').readFileSync('app.js','utf8')
const from=source.indexOf('const pathKeys=['),to=source.indexOf('let resume=null',from)
if(from<=0||to<0)throw Error("app.js tour data")
const {pathKeys,duration,riverCam}=new Function('aspect','clamp',source.slice(from,to)+';return {pathKeys,duration,riverCam}')( ()=>16/9,(v,a,b)=>Math.min(b,Math.max(v,a)) )
const {cos,sin}=Math,fps=24
function sample(t){
 const [x,y,z,d,a,b]=riverCam(t)
 return [x+d*sin(a)*cos(b),-z-d*cos(a),y+d*sin(b),x,-z,y,d]
}
function step(t){
 const v=sample(t),l=sample(t-.0005),r=sample(t+.0005)
 return {f:t*fps,values:v,slopes:r.map((n,k)=>(n-l[k])/(fps*.001))}
}
function estimate(a,b,u){
 const m=u*u*(3-2*u)
 return a.values.map((v,k)=>v+(b.values[k]-v)*m+(b.f-a.f)*u*(1-u)*((1-u)*a.slopes[k]-u*b.slopes[k]))
}
// Preserve every original target, and fit additional Bezier points at curved sections only.
const keys=[step(0)]
function segment(a,b){
 let max=0
 for(const frac of [.125,.25,.375,.5,.625,.75,.875]){
  const v=sample((a.f+(b.f-a.f)*frac)/fps),y=estimate(a,b,frac)
  max=Math.max(max,...v.map((n,i)=>Math.abs(n-y[i])))
 }
 if(max>.004&&b.f-a.f>3){
  const mid=step(Math.round((a.f+b.f)*.5)/fps)
  segment(a,mid);segment(mid,b)
 }else keys.push(b)
}
pathKeys.slice(1).forEach(([t])=>segment(keys.at(-1),step(t)))
console.log(JSON.stringify({fps,duration,keys,samples:Array.from({length:duration*fps},(_,i)=>sample(i/fps))}))
