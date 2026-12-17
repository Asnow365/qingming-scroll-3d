// Wet intersections in world space. R measures distance to rocks, shore and
// pilework. G measures distance to boats, including their immersed blades.
// Use a single, linearly filtered RG8 sample regardless of the fleet size.
// The scene is static; no ray casts, extra render passes or readbacks per frame.
export function waterline(level,maxSize=4096) {
 const density=maxSize>=3072?9:6
 const w=1024*density/3,h=w/2,originX=-132,originZ=-h/(2*density),reach=1.6
 const field=new Uint8Array(2*w*h).fill(255)
 const radius=reach*density,limit=radius*radius
 let counts=[0,0]
 function stamp(x,z,x1,z1,channel){
  let ax=(x-originX)*density-.5,az=(z-originZ)*density-.5
  let bx=(x1-originX)*density-.5,bz=(z1-originZ)*density-.5
  const l=Math.max(0,Math.ceil(Math.min(ax,bx)-radius)),r=Math.min(w-1,Math.floor(Math.max(ax,bx)+radius))
  const b=Math.max(0,Math.ceil(Math.min(az,bz)-radius)),t=Math.min(h-1,Math.floor(Math.max(az,bz)+radius))
  if(l>r||b>t)return
  const vx=bx-ax,vz=bz-az,inv=1/Math.max(1e-12,vx*vx+vz*vz)
  counts[channel]++
  for(let j=b;j<=t;j++){
   let q=(j*w+l)*2+channel
   for(let i=l;i<=r;i++,q+=2){
    const u=Math.max(0,Math.min(1,((i-ax)*vx+(j-az)*vz)*inv))
    const dx=i-ax-u*vx,dz=j-az-u*vz,d2=dx*dx+dz*dz
    if(d2<limit){
     const k=Math.round((255/radius)*Math.sqrt(d2))
     if(k<field[q])field[q]=k
    }
   }
  }
 }
 function cut(p,boat){
  const channel=boat?1:0
  for(let i=0;i<p.length;i+=9){
   const a=p[i+1]<level,b=p[i+4]<level,c=p[i+7]<level
   if(a===b&&b===c)continue
   // Intersect the two edges incident on the isolated vertex.
   const v=a===b?i+6:b===c?i:i+3
   const f=v===i?i+3:i,g=v===i+6?i+3:i+6
   const s=(level-p[v+1])/(p[f+1]-p[v+1]),t=(level-p[v+1])/(p[g+1]-p[v+1])
   stamp(p[v]+s*(p[f]-p[v]),p[v+2]+s*(p[f+2]-p[v+2]),
         p[v]+t*(p[g]-p[v]),p[v+2]+t*(p[g+2]-p[v+2]),channel)
  }
 }
 return {cut,field,w,h,originX,originZ,density,counts,reach}
}
