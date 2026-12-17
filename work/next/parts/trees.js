// Spring trees. A local random stream keeps each silhouette attached to its site.
function tree(x,z,s=1,type='',y=0){
 stats.trees++
 const savedSeed=seed,savedKind=kind
 seed=(Math.imul(round(x*103),73856093)^Math.imul(round(z*127),19349663)^Math.imul(round(s*71),83492791))>>>0
 const far=type==='far',pollard=type==='pollard'||(type==='willow'&&r()<.29)||(type==='bare'&&r()<.18)
 const willow=type==='willow'&&!pollard,bare=type==='bare'&&!pollard,bloom=type==='pink'||type==='plum'
 const bark=pick([0x593f2d,0x594333,0x604936,0x483429,0x4f3d2c,0x6e5240])
 const bud=pick([0x9f9955,0xc6b265,0x919348,0xa59148,0xc1ba6a])
 const green=willow?pick([0x95a25a,0x929844,0xa0a750,0x869747]):pick([0x748046,0x839151,0x849449,0x78824a,0x58683d,0xa29d53,0x61774d])
 const peach=pick([0xdf9480,0xf2bfad,0xe5b79c,0xe9c9ae,0xffddc9,0xe89882,0xeab49a])
 const pitch=r(.88,1.08),spread=r(.83,1.1),turn=sign(),wind=r(.13,.48)
 const link=(A,a,l,h)=>[A[0]+cos(a)*l,A[1]+h,A[2]+sin(a)*l]
 const mixPt=(A,B,t)=>[A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1]),A[2]+t*(B[2]-A[2])]
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const unit=a=>{let q=1/(Math.hypot(...a)||1);return a.map(v=>v*q)}
 // Joined rings keep twisted boughs continuous at the elbows. Light and dark
 // longitudinal stripes line up from one ring to the next, like split bark.
 function limb(nodes,radii,sides,c=bark){
  let prev,u,prevW
  const tones=Array.from({length:sides},()=>r(.83,1.19))
  for(let j=0;j<nodes.length;j++){
   const A=nodes[max(0,j-1)],B=nodes[min(j+1,nodes.length-1)],P=nodes[j],radius=radii[j]
   const ax=unit([B[0]-A[0],B[1]-A[1],B[2]-A[2]])
   if(!u)u=abs(ax[0])<.91?[1,0,0]:[0,0,1]
   const v0=unit(cross(ax,u))
   u=unit(cross(v0,ax))
   const ring=[]
   for(let k=0;k<sides;k++){
    let a=T*k/sides+.066*j,l=radius*(sides<5?1:r(.88,1.14)),f=l*cos(a),g=l*sin(a)
    ring.push(P.map((q,i)=>q+f*u[i]+g*v0[i]))
   }
   if(prev)for(let k=0;k<sides;k++){
    let b=(k+1)%sides,cc=tint(c,tones[k]*(sides>=5?r(.91,1.08):1))
    if(prevW)tri(prev[k],prev[b],ring[k],cc)
    if(radius)tri(ring[k],prev[b],ring[b],cc)
   }
   prev=ring;prevW=radius
  }
 }
 // An individual shoot and its leaves share the same attachment points.
 function blade(P,a,len,w,up,col){
  const h=w*.5,H=len*.45
  tri(link(P,a, len,up),[P[0]-h*sin(a),P[1],P[2]+h*cos(a)],[P[0]+h*sin(a),P[1],P[2]-h*cos(a)],col)
 }
 function rosette(P,a,w,c,n=7){
  for(let k=0;k<n;k++){
   let v=a+T*k/n,l=r(.68,1.07)*w
   tri(P,link(P,v-.55,l*.74,r(.11,.46)*w),link(P,v+.5,l,r(-.08,.42)*w),tint(c,r(.86,1.14)))
  }
 }
 function bunch(P,a,h,w,c,n){
  kind=4
  const O=link(P,a,w*.38,h*.2)
  const count=Math.max(4,n)
  for(let k=0;k<count;k++){
   let q=a+(k*2.399963),rad=r(.54,1.17)*w
   let d=r(-.24,.84)*h
   let U=link(O,q-.58,rad*.68,d*.73+h*.15),V=link(O,q+.52,rad,d)
   let tc=tint(c,r(.73,1.25)*(1+.16*d/h))
   tri(P,U,V,tc)
   if(k%2===0)tri(U,link(O,q+.29,rad*1.3,d+h*r(-.15,.33)),V,tint(tc,1.08))
  }
  kind=0
 }
 function flower(P,a,R,c){
  const v=r(.04,.72)
  for(let i=0;i<5;i++){
   const b=a+T*i/5,l=R*r(.8,1.23)
   const point=q=>[P[0]+l*cos(q),P[1]+l*(.45+sin(q-a)*v),P[2]+l*sin(q)]
   tri(P,point(b-.62),point(b+.62),tint(c,r(.89,1.08)))
  }
  blade(P,a,.2*R,.35*R,.81*R,0xe0a449)
 }
 // Long bowed whips with alternating spring leaves, not vertical cylinders.
 function hanging(P,a){
  const bend=r(.53,1.26),len=r(.96,min(3.88,P[1]-.61)),co=cos(a),si=sin(a),f=r(.16,.39)
  function point(t){
   let h=bend*(1-Math.exp(-4.4*t)),d=t*(f+.08*sin(6*t))
   return [P[0]+co*h+wind*t,P[1]-len*t*t+.3*sin(p*t),P[2]+si*h+d]
  }
  let Q=P
  let c=tint(green,r(.9,1.24))
  for(let k=0;k<6;k++){
   const R=point((k+1)/6),a1=a+k*.51,w=.023-.0024*k
   const U=link(Q,a1-p/2,w,0),V=link(Q,a1+p/2,w,0)
   const U1=link(R,a1+.51-p/2,w-.0024,0),V1=link(R,a1+.51+p/2,w-.0024,0)
   quad(U,V,V1,U1,k<1?tint(bark,1.22):tint(c,.81))
   kind=4
   let N=k>2?3:2
   for(let m=0;m<N;m++){
    let z=(.18+.84*m)/N,D=mixPt(Q,R,z),u=a+((m+k)%2?1.43:-1.36)+r(-.38,.38)
    blade(D,u,r(.1,.22),r(.047,.113),r(-.36,-.084),tint(c,r(.76,1.18)))
   }
   kind=0
   Q=R
  }
 }
 function ground(O){
  for(let k=0;k<5;k++){
   const a=k*T/5+r(-.22,.22),start=mixPt(O,[0,0,0],.29)
   const K=link(start,a,r(.38,.57),0),D=link(K,a+r(-.48,.48),r(.32,.72),0)
   K[1]=r(.083,.17);D[1]=-.034
   limb([start,K,D],[.152,.089,0],4)
  }
  if(abs(x)>146&&x<0||r()<.26)return
  kind=4
  for(let k=0;k<6;k++){
   const a=r(0,T),P=link([0,.012,0],a,r(.29,.88),0),c=pick(grass)
   for(let i=0;i<6;i++)blade(P,a+i*2.4,r(.045,.28),.063,r(.087,.36),tint(c,r(.74,1.13)))
   if(k%2===0&&r()<.65){
    let q=link(P,a,.12,r(.24,.49))
    tri(P,link(P,a+1.4,.038,.005),q,0x73743b)
    flower(q,a,.066,pick([0xffdaa0,0xf1bf50,0xfada85]))
   }
  }
  kind=0
 }
 function distanceTree(){
  // Open gaps between the masses keep far groves airy in the panorama.
  const h=r(3.24,5.39),m=[r(-.52,.6),h*.48,.06],K=[r(-.59,.98),h,.23]
  limb([[0,-.14,0],m,K],[.32,.199,.075],5)
  let airy=r()<.23
  for(let j=0;j<5;j++){
   const a=j*2.4+r(-.35,.35),O=mixPt(m,K,j/4),Q=link(O,a,r(.77,1.4),r(.24,1.12))
   const P=link(Q,a+.25,r(.32,.88),r(.22,1.1))
   limb([O,Q,P],[.121,.067,.019],3)
   for(let k of [-1,1]){
    let u=a+.86*k,D=link(P,u,r(.62,1.01),r(.24,.91))
    beam(P,D,.048,bark,.015,3)
    bunch(D,u,airy?.65:1.07,airy?.81:1.23,airy?bud:green,airy?7:10)
   }
   if(!airy)bunch(P,a,.92,1.38,tint(green,.81),11)
  }
 }
 function fanShoot(O,a,len,h){
  const q=r(-.63,.62),A=link(O,a+q,len*.36,h*.175)
  const B=link(O,a+q*.42,len*.73,h*.5),D=link(O,a,len,h)
  limb([O,A,B,D],[.047,.027,.016,0],3,tint(bark,r(.85,1.16)))
  let b=a+sign()*r(.52,1.3),U=link(B,b,len*.37,h*.41)
  beam(B,U,.018,bark,0,3)
  kind=4
  let c=tint(bud,r(.84,1.11))
  for(let i=0;i<4;i++){
   blade(mixPt(B,D,(i+.25)/4),a+(i%2?1.2:-1.2),.122,.065,.18,c)
   if(i<3)blade(mixPt(B,U,(i+.61)/3),b+(i%2?1:-1),.094,.038,.17,tint(c,.83))
  }
  kind=0
 }
 function sprig(P,a,l,h){
  let B=link(P,a+turn*.33,l*.56,h*.74),D=link(P,a,l,h)
  limb([P,B,D],[.05,.031,.009],3)
  let e=sign(),U=link(B,a+e*.91,.39,h*.45+.13)
  beam(B,U,.026,bark,0,3)
  kind=4
  if(bare){
   for(let k=0;k<2;k++){
    const from=k?D:U,u=a+sign()*r(.36,1.04),L=r(.25,.62)
    const mid=link(from,u,L*.57,r(-.12,.13)),q=link(mid,u+e*.39,L*.45,r(-.21,.11))
    kind=0;limb([from,mid,q],[.018,.012,0],3);kind=4
    if(r()<.73)for(let j=0;j<3;j++)blade(mid,u+j*2.4,r(.04,.111),.064,r(-.024,.14),bud)
   }
  }else if(bloom){
   for(let A of [B,U,D]){
    const m=r(.61,1.16),cc=tint(peach,r(.87,1.12)),b=r(0,T)
    for(let j=0;j<3;j++){
     let u=b+j*2.3999,F=link(A,u,.12*m,r(-.085,.14))
     tri(A,link(F,u+p/2,.047,.022),F,tint(cc,.76))
     flower(F,u,r(.128,.196)*m,cc)
    }
    blade(A,b,.16,.13,.14,tint(green,1.14))
   }
  }else if(willow){
   kind=0
   hanging(U,a+e*.8)
   hanging(D,a)
   if(r()<.86)hanging(B,a-e*.88)
   bunch(B,a,.38,.41,tint(green,.88),8)
  }else{
   let w=r(.77,1.16)
   for(let A of [B,U,D]){
    let cc=tint(green,r(.88,1.22)),b=a+r(-.74,.71)
    bunch(A,b,.56,w*.78,cc,13)
    kind=4
    for(let i=0;i<9;i++)blade(A,i*2.4,w*r(.38,.93),.21,r(-.21,.65),tint(cc,r(.84,1.16)))
   }
  }
  kind=0
 }
 group(x,y,z,r(0,T),s,()=>{
  kind=0
  if(far){distanceTree();return}
  const sway=r(-.63,.84),h=(pollard?2.86:bloom?3.63:4.61)*pitch
  const p0=[0,-.18,0],p1=[sway*.22,.64,.062],p2=[sway*.63,h*.36,.15],p3=[sway+.23,h*.51,.074]
  const p4=[sway+.21,h*.68,-.09],p5=[sway-.06,h*.82,-.23],p6=[sway+r(-.61,.56),h,.06]
  const w=(pollard?.405:willow?.335:bloom?.224:.298)*r(.9,1.13)
  limb([p0,p1,p2,p3,p4,p5,p6],[1.42*w,1.09*w,.97*w,.89*w,.76*w,.68*w,pollard?w:0],8)
  ground(p1)
  for(let j=0;j<(pollard?9:4);j++){
   let a=j*2.4,P=pick([p1,p2,p3,p4,p5]),R=link(P,a,w*.77,0)
   const k=w*r(.24,.61)
   orb(...R,k,k*1.39,k,tint(bark,r(.8,1.15)),5,2,.26)
  }
  if(pollard){
   orb(...p6,w*1.37,w,w*1.41,bark,7,3,.26)
   for(let j=0;j<6;j++){
    let u=j*2.4+r(-.27,.29),O=j<2?p5:p6
    let A=link(O,u,r(.42,.77),r(-.27,.44)),B=link(A,u-.31,r(.23,.67),r(.27,.59))
    limb([O,A,B],[.207,.144,.085],5)
    orb(...B,.217,.212,.22,bark,5,2,.24)
    for(let k=0;k<7;k++){
     let a=u+(k-3)*.42
     const t=abs(k-3)/3
     fanShoot(B,a,r(.72,2.35)*spread,(r(2.23,3.69)-t*.83)*pitch)
    }
   }
  }else{
   const N=bloom?6:7
   for(let j=0;j<N;j++){
    const u=j*2.4+r(-.38,.39),f=j/(N-1),L=r(1.43,2.29)*spread*(1-.44*f)
    const H=r(.99,1.64)+.51*f,from=j<2?p3:j<4?p4:p5
    let A=link(from,u+r(-.49,.45),.42*L,H*r(.04,.51)),B=link(A,u+turn*.35,.34*L,H*.42),D=link(B,u-turn*.58,L*.36,H*.31)
    D[1]=max(D[1],from[1]+H)
    limb([from,A,B,D],[w*.58,w*.35,.072,.031],5)
    for(let k of [-1,0,1]){
     let start=k===1?A:k===0?D:B,a=u+(k===0?0:k*r(.59,1.21))
     const len=r(.67,1.29)*spread*(1.13-.3*f)
     sprig(start,a,len,r(.43,1.07)*(.83+f*.31))
    }
   }
  }
 })
 seed=savedSeed;kind=savedKind
}
