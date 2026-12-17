import {ornaments} from './legend.js'
// Local portrait sculpture. The face and the eyes use the same curved reference surface.
// Colour gradients are baked into vertices so the features survive a plain GLB import.
const {PI,cos,sin,sqrt,exp,pow,abs,min,max}=Math,T=PI*2
const sat=x=>max(0,min(1,x)),G=(x,y)=>exp(-x*x-y*y),blend=(a,b,t)=>a+(b-a)*t
export const glaze=(a,b,t)=>{
 t=sat(t)
 return [16,8,0].reduce((c,k)=>c|(Math.round(blend((a>>k)&255,(b>>k)&255,t))<<k),0)
}
const cream=0xffefd7,gold=0xd19b52,glint=0xffe8ac,jade=0x49bbae,ink=0x241a27
const smooth=x=>sat(x)**2*(3-2*sat(x))
const pt=(x,y,z,c,m=253)=>[x,y,z,c,m]
const mult=(a,t)=>a.map(x=>x*t),plus=(a,b,t=1)=>a.map((x,k)=>x+b[k]*t)
const difference=(a,b)=>plus(a,b,-1)
const unit=a=>mult(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export function spline(nodes,t){
 const f=sat(t)*(nodes.length-1),j=Math.min(nodes.length-2,Math.floor(f)),u=f-j
 const a=nodes[max(j-1,0)],b=nodes[j],c=nodes[j+1],d=nodes[min(j+2,nodes.length-1)]
 return b.map((v,i)=>v+.5*u*((c[i]-a[i])+u*((2*a[i]-5*v+4*c[i]-d[i])+u*(3*(v-c[i])+d[i]-a[i]))))
}
export function portrait(role=0){
 const bai=role===2,qing=role===1
 const xyz=[],rgb=[]
 function put(v){if(!Number.isFinite(v[0]+v[1]+v[2]))throw Error("bad face vertex "+v);xyz.push(v[0],v[1],v[2]);rgb.push(v[3]>>16,v[3]>>8&255,v[3]&255,v[4]||253)}
 function tri(a,b,c){put(a);put(b);put(c)}
 function patch(U,V,sample){
  let prev
  for(let j=0;j<=V;j++){
   const row=[]
   for(let k=0;k<=U;k++){
    const p=sample(k/U,j/V,k,j);row.push(p)
    if(j&&k){tri(prev[k-1],prev[k],p);tri(prev[k-1],p,row[k-1])}
   }
   prev=row
  }
 }
 function stone(p,a,b,c,col,N=10,M=6,mat=250){
  patch(N,M,(u,v)=>{
   let t=T*u,q=(v-.5)*PI*.997
   return pt(p[0]+a*sin(t)*cos(q),p[1]+b*sin(q),p[2]+c*cos(t)*cos(q),typeof col==='number'?col:col(u,v),mat)
  })
 }
 function vein(nodes,w,c,N=9,L=5,mat=250){
  const list=t=>spline(nodes,t)
  let axis=[0,0,1]
  patch(L,N,(u,v)=>{
   const p=list(v),D=unit(difference(list(v+.001),list(v-.001)))
   if(abs(D[2])>.999&&v===0)axis=[1,0,0]
   const U=unit(cross(axis,D)),V=cross(D,U)
   if(u===1)axis=V
   const r=typeof w==='number'?w:w(v)
   return [...plus(plus(p,U,cos(T*u)*r),V,sin(T*u)*r),typeof c==='number'?c:c(u,v),mat]
  })
 }
 // Mandible, cheeks, temples, brow and cranium. The front and back half-depths differ.
 const rings=[[-.133,.004,.008,.086],[-.13,.02,.025,.073],[-.119,.041,.053,.048],
  [-.104,.058,.074,.03],[-.084,.076,.092,.018],[-.057,.094,.11,.006],
  [-.032,.102,.12,-.001],[-.008,.106,.122,-.004],[.019,.107,.123,-.006],
  [.047,.108,.121,-.007],[.074,.106,.114,-.009],[.103,.095,.106,-.017],
  [.126,.072,.084,-.026],[.142,.041,.05,-.034],[.149,.006,.009,-.037]]
 if(role)for(const row of rings){
  const f=1-smooth((row[0]+.126)/.118)
  row[1]*=bai?1-.068*f:1+.047*f
  row[2]*=bai?1+.023*f:1-.01*f
 }
 function section(y){
  let j=0
  while(j<rings.length-2&&y>rings[j+1][0])j++
  return spline(rings,(j+sat((y-rings[j][0])/(rings[j+1][0]-rings[j][0])))/(rings.length-1))
 }
 function relief(x,y){
  let a=abs(x)
  const bridge=.0142*G(x/.014,(y+.013)/.053)
  const tip=.017*G(x/.0135,(y+.038)/.013)
  const alas=.008*G((a-.012)/.008,(y+.045)/.007)
  const lip=.0048*G(x/.028,(y+.075)/.016)
  return bridge+tip+alas+lip+.002*G(x/.021,(y+.115)/.018)
    -.006*G((a-.046)/.031,(y+.002)/.016)+.003*G((a-.041)/.043,(y-.023)/.013)
    +.005*G((a-.057)/.029,(y+.03)/.026)-.0017*G(x/.005,(y+.06)/.008)
 }
 function depth(x,y){
  const [,w,d,z]=section(y)
  return z+d*pow(max(0,1-(x/w)**2),.431)+relief(x,y)
 }
 function flush(x,y){
  let a=abs(x),c=glaze(0xffe3d4,0xf1b9a5,.48*smooth((a-.055)/.049)+.22*smooth((-y-.085)/.04))
  c=glaze(c,0xe67e78,.32*G((a-.062)/.037,(y+.028)/.021))
  c=glaze(c,0xf69287,.26*G(x/.021,(y+.043)/.012))
  c=glaze(c,0xbe7063,.27*G((a-.014)/.007,(y+.046)/.007))
  c=glaze(c,0xa95755,.33*G((a-.05)/.033,(y-.007)/.012))
  c=glaze(c,0xcc7774,.22*G((a-.047)/.03,(y+.013)/.009))
  c=glaze(c,0xfff7e2,.54*G(x/.005,(y+.017)/.035)+.4*G(x/.007,(y+.037)/.004))
  c=glaze(c,0xa14847,.17*G(x/.018,(y+.091)/.005))
  return c
 }
 // Concentrate vertices near the centre of the face for the nose and lips.
 patch(90,74,(u,v)=>{
  let y=-.133+.282*v
  if(v<.7)y=-.133+.177*v/.7
  else y=.044+(v-.7)*.105/.3
  const [,w,d,z]=section(y),s=2*u-1,t=PI*s*(.49+.51*s*s)
  let x=w*sin(t),co=cos(t)
  return pt(x,y,co>=0?depth(x,y):z+co*d,co>=0?flush(x,y):0xe6a18a)
 })
 function face(x,y,h,c,m=252){return pt(x,y,depth(x,y)+h,c,m)}
 const disc=(cx,cy,a,b,c,d,mat=252,N=14)=>{
  const at=t=>face(cx+a*cos(t),cy+b*sin(t),d,c,mat)
  for(let j=0;j<N;j++)tri(face(cx,cy,d,c,mat),at(j*T/N),at((j+1)*T/N))
 }
 for(const i of [-1,1]){
  const eyeX=t=>.017+.056*t
  const line=t=>-.0048+(qing?.0103:bai?.004:.006)*t
  const arch=t=>max(.0005,sin(PI*t))**.81
  const upper=t=>line(t)+(bai?.0096:qing?.0116:.01045)*arch(t)
  const lower=t=>line(t)-.00752*arch(t)
  const high=(t,v)=>.00145+.0032*arch(t)*sin(v*PI)
  patch(30,6,(t,v)=>face(eyeX(t)*i,blend(lower(t),upper(t),v),high(t,v),glaze(0xfff9ee,0x995e62,.43*v**4+.25*(2*t-1)**4)))
  // Clip the amber iris to the curved lids, with a fine dark limbus.
  const iris=.043,cy=qing?.0014:bai?-.001:-.0004,R=qing?.0106:bai?.0099:.0103
  patch(26,19,(a,b)=>{
   const x=iris+R*(2*a-1)*.9999,t=(x-.017)/.056
   const h=sqrt(max(0,R*R-(x-iris)**2))
   const y=blend(max(lower(t),cy-h),min(upper(t),cy+h),b)
   let r=Math.hypot(x-iris,y-cy)/R
   const v=sat((y-lower(t))/(upper(t)-lower(t)))
   let c=glaze(qing?0x39b799:bai?0x7a85a0:0xb77334,qing?0x122536:bai?0x1e1727:0x361d25,smooth((y+.011)/.015))
   c=glaze(c,0x1a121d,1-smooth((r-.51)/.13)+smooth((r-.83)/.12))
   c=glaze(c,qing?0xb8ffcd:bai?0xe6cbe1:0xffdb91,.46*G((x-iris-.003*i)/.005,(y+.0064)/.0017))
   return face(i*x,y,high(t,v)+.00057,c)
  })
  disc(i*iris-.0035,.0027,.0021,.0019,0xfffdf2,.0055)
  disc(i*iris+.0049,-.0036,.00115,.00105,0xffebcd,.0056)
  // Lash line, lip of the eyelid and waterline.
  patch(30,1,(u,v)=>{
   const t=u*1.136,p=min(t,1),h=sat((t-1)/.136)
   let y=upper(p)+.0046*h+(.0017+.00195*sin(PI*p))*(1-h)*(v-.33)
   return face(i*eyeX(t),y,.0034,glaze(0x311822,0x1c121c,p))
  })
  patch(24,1,(t,v)=>face(eyeX(t)*i,lower(t)-(.0006+.0015*t)*v,.00258,glaze(0xc7796b,0x50232c,t)))
  patch(22,1,(t,v)=>face(eyeX(t)*i,upper(t)+(.005+.0012*v)*arch(t),.001,glaze(0xf6b39f,0x995152,arch(t)*.83)))
  for(let k=0;k<4;k++){
   const t=.79+k*.05
   tri(face(eyeX(t)*i,upper(t),.0035,ink),face(eyeX(t+.05)*i,upper(t+.05),.0035,ink),
    face(i*(eyeX(t)+.003+k*.0009),upper(t)+.0029,.0035,ink))
  }
  // Swept, brush-tapered brows.
  patch(23,2,(u,v)=>{
   let x=.016+.069*u,y=qing?.021+.0098*sin(PI*u*.71)+.002*u:bai?.0255+.0073*sin(PI*u*.91)-.0027*u:.024+.0083*sin(PI*u*.82)-.002*u
   let w=(bai?.00254:qing?.00347:.00328)*sat(.27+u*4)*(1-u**2.6)
   return face(i*x,y+w*(v*2-1),.0015,glaze(0x382132,0xab6256,(1-u)**8*.65+v*.17))
  })
  patch(12,1,(u,v)=>face(i*(.004+.011*u),-.0475+.0013*sin(PI*u)-v*.00145*sin(PI*u),.00098,0xb46861))
  stone([.103*i,-.02,-.01],.016,.03,.016,0xf3b69e,12,8,253)
  stone([.114*i,-.018,-.004],.007,.02,.011,0xdb8c77,9,6,253)
  stone([.111*i,-.046,-.003],.006,.006,.006,glint)
  stone([.111*i,-.056,-.003],.004,.008,.004,jade)
 }
 const lips=t=>(qing?-.072:-.075)+(qing?.005:bai?.002:.0032)*abs(t)**2+.00041*cos(PI*t*2.3)
 for(const i of [-1,1]){
  patch(32,5,(u,v)=>{
   const t=2*u-1,p=1-t*t
   const y=lips(t)+i*v*p*(i>0?.0042+.00265*G((abs(t)-.32)/.23,0):.0061)
   let c=glaze(bai?0x872341:0x8d303f,i>0?(bai?0xc03c53:0xd3666b):(bai?0xe36271:0xe77575),sqrt(v))
   c=glaze(c,0xffc1ac,.65*G((t+.12)/.38,(v-.56)/.17)*(i<0))
   return face(t*.0215,y,.0012+p*(.0025+.0017*sin(PI*v)),c)
  })
 }
 patch(28,1,(u,v)=>face((u-.5)*.044,lips(2*u-1)+.001*(v-.5),.0041,0x922f3b))
 // Hair gathered from the nape into a high knot. Broader locks carry narrow highlights.
 const gleam=(u,v,j)=>{
  let a=sin(PI*u),r=.35+.074*sin(j*3.5+u*2.1)
  let c=glaze(j%2?0x141924:0x0e101c,j%2?0x2e2731:0x252736,.63*a+.23*v)
  return glaze(c,0x756075, (.098+.139*a)*G((v-r)/.068,0)+.035*(1+sin(21*u+j))+.047*G((v-r-.36)/.087,0))
 }
 const K=26
 function dome(a,t,f=0){
  const ab=abs(a),lo=.089-.191*smooth((ab-.14)/2.12)-.007*G((a-.27)/.17,0)
  const h=lo+(.165-lo)*sin(t*PI*.5)
  const w=(.122+.003*sin(PI*t))*sqrt(max(.108,1-((h-.019)/.161)**2))+f
  let q=a+.175*sin(a-.15)*sin(T*.5*t)
  return [sin(q)*w,h,-.026-.071*t*t+cos(q)*w*1.175]
 }
 for(let j=0;j<K;j++)patch(7,11,(u,v)=>{
  let a=(j+(u*1.14-.07))*T/K-PI
  return [...dome(a,v,.0018*sin(PI*u)),gleam(u,v,j),251]
 })
 // A snug undercap closes the silhouette at the back and behind the temples.
 stone([0,.035,-.047],.114,.13,.117,0x151722,28,16,251)
 function lock(nodes,j,m=13,n=7,thin=false){
  // An elliptical strand follows its own guide. Radius and pitch vary along the guide.
  nodes=nodes.map(a=>Array.from({length:7},(_,i)=>a[i]??0))
  const strand=(u,t,f=0)=>{
   let [x,y,z,w,d,tilt=0,twist=0]=spline(nodes,t)
   const q=u*T,L=(w+f)*cos(q),r=(d+f)*sin(q)
   return [x+L*cos(tilt)*cos(twist)+r*sin(twist),y+L*sin(tilt),z+r*cos(twist)-L*cos(tilt)*sin(twist)]
  }
  patch(n,m,(u,t)=>[...strand(u,t),gleam((u*2)%1,1-t,j),251])
  if(!thin)for(let a of [.15,.28,.401])patch(12,1,(u,v)=>{
   const t=.07+.86*u,ph=a+(v-.5)*.016*sin(PI*u)
   return [...strand(ph,t,.00031),glaze(0x302538,0x63586f,.56*sin(u*PI)),251]
  })
 }
 // Parted fringe, long cheek pieces, flyaways. Individual roots overlap the scalp.
 for(const i of [-1,1]){
  const root=bai?.006:i<0?.037:.031,side=i*.022
  const bang=[
   [root,.154,.014,.012,.015],[root+side,.14,.077,.025,.015,-i*.37],
   [i*.056,.096,.099,.036,.019,-i*.14],[i*.083,.055,.082,.029,.017,-i*.03,i*.38],
   [i*.1,.017,.062,.018,.015,0,i*.58],[i*.1,-.027,.058,.008,.008],
   [i*.093,-.077,.054,.0038,.005],[i*.104,-.115,.071,.00023,.0003]]
  lock(bang,i,22,10)
  const main=i<0?[
   [.045,.144,.04,.007,.007],[.041,.122,.091,.021,.019,.4],
   [.017,.097,.121,.029,.014,.89],[-.036,.071,.119,.026,.014,.96],
   [-.075,.034,.101,.016,.011,.74],[-.091,.007,.088,.004,.003],[-.092,-.034,.084,.0001,.0001]]
   :[[.021,.148,.03,.008,.011],[.041,.124,.087,.014,.014,-.25],[.049,.086,.117,.023,.013,-.63],
    [.081,.043,.098,.013,.01,-.44],[.096,.011,.084,.007,.005],[.089,-.031,.071,.0001,.00012]]
  if(bai)for(let k=0;k<main.length;k++)main[k][0]-=.028*(1-k/(main.length-1))**1.6
  lock(main,i+4,26,13)
  // Soft fringe at the part and a shorter, swept temple lock.
  if(i<0)lock([[.03,.134,.073,.01,.008],[.018,.121,.101,.017,.012,.42],[-.024,.105,.114,.022,.01,.87],[-.058,.087,.111,.021,.011,.87],[-.084,.067,.089,.011,.007,.61],[-.103,.026,.071,.00025,.00025]],3,20,10)
  else lock([[.027,.117,.087,.01,.009],[.035,.092,.112,.015,.012,-.54],[.051,.065,.117,.012,.008,-.68],[.072,.042,.097,.005,.005],[.085,.027,.091,.0002,.0002]],2,18,9)
  lock([[i*.088,.114,.05,.009,.008],[i*.115,.062,.037,.019,.018],[i*.118,.005,.027,.009,.011],[i*.112,-.064,.023,.006,.007],[i*.117,-.138,.057,.004,.004],[i*.092,-.215,.095,.0001,.0001]],i+5,20)
  lock([[i*.089,.102,.037,.005,.005],[i*.123,.028,.044,.0035,.003],[i*.124,-.045,.042,.0019,.002],[i*.107,-.121,.063,.0001,.0001]],i+2,14,5,true)
  lock([[i*.115,.024,-.05,.014,.012],[i*.109,-.041,-.068,.014,.011],[i*.069,-.1,-.083,.009,.008],[i*.059,-.168,-.082,.0002,.0002]],i+3,12)
  for(let j=0;j<2;j++){
   const p=main.map(([x,y,z,w,d,r=0],k)=>{
    const f=sin(PI*k/(main.length-1))
    return [x-i*.006*f*(j+.32),y-w*.57*f-.004*f*j,z+d+.002]
   })
   vein(p,t=>.00011+sin(PI*t)*(.00038+.00044*(j%2)),j===1?0x302532:0x211b28,18,4,251)
  }
 }
 // Short loose temple hairs break the hairline without crossing the pupil.
 for(const i of [-1,1]){
  const p=[[i*.042,.09,.112],[i*.079,.048,.101],[i*.083,.007,.084],[i*.088,-.042,.074],[i*.078,-.093,.08]]
  vein(p,t=>.00012+.00085*sin(PI*t),0x251e2c,24,4,251)
 }
 if(role)ornaments(bai,{patch,stone,vein,lock,face})
 else{
 // Bound knot, gold wire, kingfisher-green jade, and swept pin.
 stone([0,.171,-.092],.064,.059,.071,0x211d2e,20,11,251)
 for(let j=0;j<16;j++){
  let a=j*T/16
  vein([[.041*sin(a),.14,-.091+.053*cos(a)],[.062*sin(a),.18,-.089+.074*cos(a)],[.045*sin(a),.211,-.09+.054*cos(a)],[.014*sin(a),.227,-.094+.018*cos(a)]],
   t=>.0004+.0022*sin(t*PI),j%2?0x393346:0x171322,8,4,251)
 }
 const rim=(u,v,r)=>[r*sin(T*u),.136+.044*v-.013*cos(T*u),-.082+r*1.08*cos(T*u)]
 patch(40,6,(u,v)=>[...rim(u,v,.071-.011*sin(PI*v)),(v<.2||v>.8)?gold:0x166160,250])
 for(let j=0;j<7;j++){
  const A=(t,h=0)=>{
   let a=(j/7+t)*T
   return [.071*sin(a),.15-.014*cos(a)+h,-.082+.075*cos(a)]
  }
  vein([A(-.057),A(-.029,.016),A(0,.028+j%2*.014),A(.029,.016),A(.057)],.00225,glint,14)
  stone(A(0,.011),.006,.014,.007,j%2?glint:jade)
 }
 for(const i of [-1,1]){
  vein([[0,.137,-.074],[.087*i,.164,-.089],[.143*i,.2,-.123]],t=>.005*(1-t)+.0004,glint)
  vein([[.037*i,.144,-.029],[.062*i,.166,-.034],[.084*i,.194,-.058]],t=>.0045*(1-t)+.0005,gold)
  stone([.082*i,.163,-.089],.007,.012,.009,jade)
 }
 stone([0,.163,-.004],.014,.021,.012,gold)
 stone([0,.166,.006],.01,.017,.008,jade)
 for(const i of [-1,1]){
  let root=[i*.081,.163,-.088],end=[i*.145,.066,-.086]
  vein([root,[i*.144,.133,-.091],end],.0017,gold)
  for(let j=0;j<3;j++)stone([end[0],end[1]+j*.012,end[2]],.004,.005,.004,glint,7,4)
  stone([end[0],end[1]-.012,end[2]],.006,.015,.006,jade)
 }
 }
 // Eyelids slide over the eye surface. Keep the inner and outer corners fixed.
 const lids=[]
 for(let j=0;j<xyz.length;j+=3){
  const x=xyz[j],y=xyz[j+1],z=xyz[j+2]
  if(rgb[(j/3)*4+3]!==252||y<-.019||y>.018||abs(x)<.015)continue
  const t=sat((abs(x)-.017)/.056)
  const mid=-.0048+(qing?.0103:bai?.004:.006)*t,h=mid-.0067*sin(PI*t)
  const lash=y>mid && rgb[j/3*4]<67
  const q=lash?h+.0019*sin(PI*t):h
  lids.push(j,q-y,depth(x,q)+.0026+(lash?.0014:0)-z)
 }
 return {p:new Float32Array(xyz),c:new Uint8Array(rgb),lids:new Float32Array(lids)}
}
