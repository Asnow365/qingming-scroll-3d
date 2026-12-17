// Woven matting and the bamboo ribs of a barrel-vaulted cover.
function canopy(x,y,z,w,d,c,hi=0,course=0){
 const n=12,h=.405*w,nb=course||max(2,round(d/.89))
 const curve=(i,j,f=1)=>[x+f*.5*w*cos(p*i/n),y+hi+h*f*sin(p*i/n),z+d*(j/nb-.5)]
 for(let i of [-1,1])if(hi)box(x+i*w*.5,y+hi/2,z,.056,hi,d,wood)
 for(let i=0;i<n;i++){
  for(let j=0;j<nb;j++){
   let tc=tint(c,1-.039*(i%2)-.033*(j%2))
   quad(curve(i,j),curve(i+1,j),curve(i+1,j+1),curve(i,j+1),tc)
  }
  for(let j=0;j<=nb;j++)beam(curve(i,j,1.008),curve(i+1,j,1.008),j>0&&j<nb?.029:.055,j>0&&j<nb?0x805831:stain,undefined,4)
 }
 for(let i of [0,6,12])beam(curve(i,0,1.008),curve(i,nb,1.008),.049,i===6?0xb2894a:wood)
}

const original=x=>.00385*x*abs(x)+.064*x+Math.sign(x)*max(abs(x)-100,0)**2*.036,center=x=>original(x)-.127*max(0,-x-94)**2,half=x=>14.25+.00103*x*x+.94*sin(x*.136),bank=(x,j=1)=>center(x)+j*half(x),dir=x=>Math.atan(.0077*abs(x)+.064)
const vz=(x,z=0)=>center(x)+z
const hongAngle=-.32
const arch=z=>.12+5.95*(1-(z/19)**2)
const ropeFlax=0xb98b55,boatReed=0xc3965a
function dockRope(a,b,sag=.11,w=.02,t=stain,N=7){
 let l=a
 for(let i=1;i<=N;i++){
  const h=i/N,q=a.map((v,k)=>v+(b[k]-v)*h)
  q[1]-=4*sag*h*(1-h)
  beam(l,q,w,t,w,3);l=q
 }
}
function dockCoil(x,y,z,s,loops=3,col=ropeFlax){
 let l=[x+.127*s,y,z]
 for(let i=1;i<=loops*12;i++){
  let radius=s*(.127+.0058*i),q=[x+radius*cos(i*p/6),y,z+radius*.81*sin(i*p/6)]
  beam(l,q,.037*s,col,undefined,3);l=q
 }
}
function wherryWake(x,z,rx,rz,orient,t){
 let last
 for(let i=0;i<9;i++){
  let a=.16+i*.346,b=orient*sin(a),k=.052*sin(i*p/8)
  let m=[x+rx*b,.029,z+rz*cos(a)],q=[m[0]+b*k,.029,m[2]+cos(a)*k]
  if(i)quad(last[0],last[1],q,m,t)
  last=[m,q]
 }
}
// Longitudinal stations follow the upswept sheer; local +Z points to the bow.
function boat(x,z,l,type=0,reverse=0,skew=0){
 const xBoat=x,zBoat=z
 const a=p/2-dir(x)+skew+(reverse?p:0),s=l/14
 const lead=type===2&&abs(x)<22,skiff=type===3
 let saveSeed=seed
 seed=(98443+round(x*13574)+round(z*362)+type*49311)>>>0
 stats.boats++
 group(x,water,z,a,s,()=>{
 const body=lead?0x90512d:pick([0x914e2b,0x85431f,0x7e4e35,0x885734,0x7a482d]),deck=pick([0xb38356,0xbf8d5b,0xbc8452])
 const face=skiff?.72:1
 const stations=[[-6.88,1.02,1.31],[-6.18,1.265,1.225],[-4.6,1.52,1.082],[-2.36,1.68,.99],[0,1.702,.96],[2.56,1.666,.993],[4.46,1.512,1.102],[5.66,1.272,1.225],[6.5,.976,1.387],[7,.807,1.46]]
 const hull=(u,h,j=1)=>{
  let [t,w,k]=u
  return [j*w*(.74+.26*h),face*(-.18+(k+.18)*h),t]
 }
 function station(z){
  let k=1
  while(k<stations.length-1&&z>stations[k][0])k++
  let A=stations[k-1],B=stations[k],m=(z-A[0])/(B[0]-A[0])
  return [z,A[1]+(B[1]-A[1])*m,A[2]+(B[2]-A[2])*m]
 }
 const floor=z=>station(z)[2]*face-.052
 function prop(x,z,yaw,mode,tc,extra={},y=floor(z)){
  const g=1/s
  group(x,y,z,yaw,g,()=>human(0,0,0,0,mode,tc,{size:1,...extra}))
 }
 // A scull crosses both hands before tapering out to the water.
 function scull(x,z,yaw,reach=3.18,tc=0x794d38,y=floor(z)){
  const u=sin(yaw),v=cos(yaw),g=1/s
  const pt=(q,h)=>[x+u*q,y+h,z+v*q]
  let A=pt(.03*g,1.32*g),B=pt(reach,-y-.16)
  const mid=q=>A.map((v,k)=>v*(1-q)+B[k]*q)
  const hand=(q,side)=>[side*.036,mid(q)[1]*s-y*s,(.03*g+(reach-.03*g)*q)*s]
  prop(x,z,yaw,'oar',tc,{hands:[hand(.36*g/reach,-1),hand(.748*g/reach,1)],stride:.28},y)
  beam(A,B,.043*g,0x754325,.047*g,5)
  beam(mid(.731),B,.081*g,tan,.123*g,4)
  let P=mid((y+1.32*g)/(y+1.32*g+.16))
  if(waterEvents&&(lead||type===5)){
    const hit=pToParent(xBoat,water,zBoat,a,s)(P)
    const k=a+yaw
    waterEvents.push([hit[0],hit[2],sin(k),cos(k)])
  }
  if(!hierarchy?.waterShader)wherryWake(P[0],P[2],.26,.43,1,0xc8c89b)
 }
 for(let f=1;f<stations.length;f++){
  let A=stations[f-1],B=stations[f]
  for(let j of [-1,1]){
   for(let k=0;k<5;k++){
    let u=k*.2,v=u+.2
    quad(hull(A,u,j),hull(A,v,j),hull(B,v,j),hull(B,u,j),tint(body,[.52,.78,.916,1.025,1.106][k]))
    if(k>0)beam(hull(A,u,j),hull(B,u,j),k===2?.044:.021,k===2?tint(body,.69):stain)
   }
   beam(hull(A,1,j),hull(B,1,j),.081,dark,undefined,6)
   let U=hull(A,1,j),V=hull(B,1,j)
   beam([U[0],U[1]+.062,U[2]],[V[0],V[1]+.062,V[2]],.045,tan)
   if(!skiff&&f>1&&f<stations.length-1){
    let m=station((A[0]+B[0])*.5)
    for(let k of [A,m])post(k[1]*j,k[2],k[0],.396,.04,wood,undefined,4)
    for(let y of [.19,.39])beam([U[0],U[1]+y,U[2]],[V[0],V[1]+y,V[2]],y===.39?.048:.026,y===.39?tan:stain)
   }
   for(let level of [.17,.55,.927]){
    let U=hull(A,level,j),V=hull(B,level,j)
    let n=lead?4:2
    for(let k=0;k<n;k++){
     let t=(k+.49)/n,i=U[0]+(V[0]-U[0])*t,h=U[1]+(V[1]-U[1])*t,m=U[2]+(V[2]-U[2])*t
     quad([i+j*.008,h+.018,m-.018],[i+j*.008,h+.018,m+.018],[i+j*.008,h-.018,m+.018],[i+j*.008,h-.018,m-.018],dark)
    }
   }
   // Keep painted highlights for static exports. WebGL supplies moving crests.
   if(!hierarchy?.waterShader)for(let q=0;q<2;q++){
    const start=hull(A,.154,j),end=hull(B,.154,j),d=.063+q*.132
    start[0]+=d*j;end[0]+=j*(d+.018*sin(f*1.224));start[1]=end[1]=.017
    let w=.014+(1+sin(f*4.9))*.019
    if(q===0||f%3===1)quad(start,end,[end[0]+j*w,.017,end[2]],[start[0]+j*w*.33,.017,start[2]],q?0xadc4ac:0xdce0b8)
   }
  }
  const k=lead?10:6
  for(let b=-k;b<k;b++){
   let d=b/k,u=(b+1)/k
   quad([d*A[1],floor(A[0]),A[0]],[u*A[1],floor(A[0]),A[0]],[u*B[1],floor(B[0]),B[0]],[d*B[1],floor(B[0]),B[0]],tint(deck,1-.086*((b+k)%2)-.022*(f%2)))
  }
  if(lead&&f<9)beam([-B[1],floor(B[0]),B[0]],[B[1],floor(B[0]),B[0]],.023,stain)
  quad(hull(A,0,-1),hull(B,0,-1),hull(B,0,1),hull(A,0,1),dark)
 }
 for(let u of [stations[0],stations.at(-1)]){
  for(let k=0;k<4;k++){
   quad(hull(u,k/4,-1),hull(u,k/4),hull(u,(k+1)/4),hull(u,(k+1)/4,-1),tint(body,.71+.095*k))
   beam(hull(u,(k+1)/4,-1),hull(u,(k+1)/4),.036,stain)
  }
  box(0,u[2]*face,u[0],u[1]*2+.21,.16,.18,dark)
  for(let i of [-1,1]){post(i*u[1],u[2]*face-.1,u[0],.32,.079,wood);post(i*u[1],u[2]*face+.15,u[0],.045,.089,reed)}
 }
 // Bladed stern sweep with tiller, pivot collar and lashings.
 rod(0,1.54*face,-6.16,0,-.22,-7.83,.112,wood,.14,6)
 rod(0,1.515*face,-6.19,-.75,1.68*face,-5.44,.079,stain,.047)
 quad([0,.72*face,-6.91],[0,.72*face,-7.52],[0,-.28,-8.27],[0,-.28,-7.47],0x6e462b)
 for(let i of [-1,1])for(let q of [-1,1]){
  let t=station(q*5.56),xx=i*t[1]
  post(xx,t[2]*face-.07,t[0],.43,.087,stain,undefined,5)
  post(xx,t[2]*face+.17,t[0],.122,.099,ropeFlax,undefined,5)
 }
 if(!skiff&&type!==5){
  // Low covered deck with woven drop shutters, longitudinal window bars and flexible edges.
  let z0=lead?-4.92:type===0?-4.56:-4.34,z1=lead?1.48:type===0?1.28:-.06
  let mid=(z0+z1)/2,span=z1-z0,w=lead?2.45:2.63
  let clothColor=pick([0xbf9253,0xd0aa6c,0x956836,0x957148,0xc2995d])
  let h=lead?1.95:type===0?1.28:1.88
  if(type===0&&x<0&&x>-27)h=1.41
  box(0,1.04,mid,w,.185,span,cedar)
  if(h>1.5){
   for(let i of [-1,1]){
    let xx=w*.5*i
    box(xx,h-.35,mid,.075,.73,span,0x493521)
    for(let f=0;f<=8;f++){
     let zt=z0+f*span/8
     if(f<8&&(f%3===2||lead&&f===1)){
      box(xx+i*.046,h-.35,zt+span/16,.063,.741,span/8,clothColor)
      for(let k=0;k<4;k++)box(xx+i*.078,h-.586+.16*k,zt+span/16,.019,.016,span/8,tint(clothColor,.71))
     }
     box(xx+i*.097,h-.375,zt,.063,.873,.061,tan)
    }
    for(let k=0;k<3;k++)box(xx+i*.112,k*.329+h-.68,mid,.058,.05,span,wood)
    box(0,h-.39,mid+i*span/2,w,.84,.056,dark)
    for(let j of [-1,1])box(j*w*.33,h-.39,mid+i*(span/2+.045),w*.31,.84,.054,clothColor)
   }
  }
  let t=lead?1.93:h
  // Lower, flatter mat roof on the crisis boat leaves clearance for the lowering spar.
  if(lead){
   let roofPt=(i,z)=>[(i/8-.5)*2.67,t+.526*sin(p*i/8),z]
   for(let i=0;i<8;i++){
    for(let k=0;k<9;k++){
     let u=z0+span*k/9,v=z0+span*(k+1)/9
     quad(roofPt(i,u),roofPt(i+1,u),roofPt(i+1,v),roofPt(i,v),tint(0xbd8f52,.94+.048*(k%2)+.038*(i%2)))
     beam(roofPt(i,u),roofPt(i+1,u),k%3?.022:.046,k%3?0x866136:stain)
    }
    beam(roofPt(i,z1),roofPt(i+1,z1),.055,stain)
    for(let j of [z0,z1])tri([0,t,j],roofPt(i,j),roofPt(i+1,j),0x765333)
   }
   for(let i of [0,8])beam(roofPt(i,z0),roofPt(i,z1),.078,wood)
  }else{
   canopy(0,h,mid,w+.19,span+.26,clothColor)
   if(type===0){
    if(s>.92)canopy(0,1.08,2.77,2.676,2.46,tint(clothColor,1.147))
    else for(let q of [-1,1])basket(q*.425,1.025,2.33,.824)
   }else if(type===4||type===1){
    for(let i of [-1,1])lantern(i*1.17,h+.09,z1+.19,.63)
   }
  }
  for(let i of [-1,1])for(let m of [z0+.38,z1-.53]){
   let b=station(m)
   dockRope([i*1.31,h,m],[b[1]*i,b[2]*face,m+.16],.044,.024,0x6f4b2a,3)
  }
 }

 if(type===1||type===4){
  let tc=pick([0xf3dcae,0xe1bf88,0xe2af6a,0xcfa969])
  post(0,1,1.53,10.4,.124,stain,.077,8)
  for(let i of [-1,1]){
   dockRope([0,10.71,1.53],[1.36*i,1.19,-4.87],.19,.026,stain)
   dockRope([0,10.44,1.53],[1.09*i,1.24,5.51],.097,.022,stain)
   post(.26*i,1,1.53,1.32,.083,wood)
   for(let h of [1.21,1.72,2.14])box(0,h,1.53,.79,.102,.31,0x8c6537)
  }
  for(let h of [8.966,9.41,10.51,10.84])post(0,h,1.53,.081,.114,ropeFlax)
  group(0,3,1.53,type===1?-.719:-.315,1,()=>{
   let full=type===1
   let pt=(f,k)=>[(f-.51)*(4.8-1.4*k),k*(full?7.24:.87)-.38*f,.143+(full?.84:.25)*sin(f*p)+k*.33]
   for(let k=0;k<8;k++){
    let c=tint(tc,.93+.051*(k%2))
    for(let i=0;i<6;i++){
     let A=pt(i/6,k/8),B=pt((i+1)/6,k/8)
     quad(A,B,pt((i+1)/6,(k+1)/8),pt(i/6,(k+1)/8),tint(c,1-.021*(i%2)))
     beam(A,B,.034,stain)
    }
    for(let f of [0,.29,.74,1])beam(pt(f,k/8),pt(f,(k+1)/8),.019,tint(tan,.72))
   }
   for(let i=0;i<6;i++)beam(pt(i/6,1),pt((i+1)/6,1),.055,wood)
   for(let f of [0,1]){
    dockRope(pt(f,1),[0,7.61,0],.06,.023,dark)
    dockRope(pt(f,0),[0,-1.82,.06],.081,.023,stain)
   }
   // Narrow, forked masthead pennant.
   tri([0,8.27,0],[0,7.752,0],[-1.037,7.77,.215],lac)
   tri([0,8.27,0],[-1.037,7.77,.215],[-.943,8.152,.239],0xa6341b)
   tri([-.943,8.152,.239],[-1.037,7.77,.215],[-2.263,7.74,-.029],0xc04722)
   tri([-.943,8.152,.239],[-1.037,7.77,.215],[-2.263,8.14,-.036],0xac391b)
  })
  for(let i of [-1,1])basket(i*.57,1.013,3.11,.868)
  dockCoil(-.865,1.046,3.88,1.05)
 }
 if(lead){
  // A mast still in its tabernacle, swung back to clear the arch. Shrouds lead
  // towards the stern; the loose forestay is being gathered on the foredeck.
  const heel=[.49,2.15,3.51],tip=[.63,6.27,-8.47]
  for(let i of [-1,1]){
   post(.49+i*.222,1,3.51,1.38,.119,0x704226,undefined,6)
   rod(.49+i*.222,1.062,2.27,.49+i*.222,2.09,3.45,.083,wood)
   rod(.49+i*.222,1.092,4.771,.49+i*.222,2.09,3.51,.085,wood)
  }
  rod(.073,2.15,3.51,.897,2.15,3.51,.094,dark,undefined,7)
  beam(heel,tip,.142,0xa36232,.074,8)
  let along=k=>heel.map((v,i)=>v+(tip[i]-v)*k)
  for(let t of [.082,.258,.544,.81,.916,.965])beam(along(t),along(t+.011),.152-.059*t,t>.92?lac:stain,undefined,8)
  for(let i of [-1,1]){
   if(i<0)dockRope([-1.454,1.317,5.198],along(.803),.47,.022,0x6e4624)
   else dockRope([1.675,1.278,2.661],along(.803),.195,.022,0x6e4624)
   dockRope([1.406*i,1.579,-5.29],along(.918),.164,.026,ropeFlax)
   if(i<0)dockRope([-1.417,1.62,5.56],along(.98),.19,.02,dark)
  }
  // Planked hatch, rope windlass and iron-rimmed windlass cheeks.
  for(let i=0;i<7;i++)box(-.585,1.279,2.06+i*.24,1.22,.099,.232,i%2?tan:0xad7542)
  for(let i of [-1,1]){
   box(-.585+.493*i,1.12,2.782,.118,.325,1.69,wood)
   post(.664*i,1.327,6.45,.599,.079,wood)
  }
  rod(-.916,1.759,6.455,.916,1.759,6.455,.106,wood,undefined,8)
  for(let i=-4;i<=4;i++)rod(.106*i-.049,1.759,6.455,.106*i+.049,1.759,6.455,.171,i%2?ropeFlax:tint(ropeFlax,1.12),undefined,9)
  for(let i of [-1,1])rod(.537*i-.041,1.759,6.455,.537*i+.041,1.759,6.455,.217,stain,undefined,9)
  dockCoil(-.71,1.37,2.856,1.27,4)
  // Bridge rope transformed from the actual railing to this vessel's frame.
  const anchorZ=1.76,anchorX=4.405
  let dx=cos(hongAngle)*anchorX+sin(hongAngle)*anchorZ-x,dz=cos(hongAngle)*anchorZ-sin(hongAngle)*anchorX-z
  const end=[(dx*cos(a)-dz*sin(a))/s,(arch(anchorZ)+.997-water)/s,(dx*sin(a)+dz*cos(a))/s]
  let grip=[-.112,1.984,6.225]
  dockRope(end,grip,.053,.025,0x624329,8)
  beam(grip,[0,1.87,6.45],.025,ropeFlax,undefined,5)
  // Two crew at the bow, another pole on the near side and men on the cabin.
  prop(-.131,5.875,-.18,'pull',0x977453,{hands:[[.02,.949,.465],[.076,.783,.414]]})
  prop(-.853,5.38,.287,'point',0xe6c58d)
  scull(1.052,4.986,1.438,3.521,0xb77e51)
  prop(-.56,4.29,.4,'look',0x6e6658)
  scull(1.056,2.073,1.263,3.29,0xd7bc90)
  // The forked bamboo bears against the underside of a transverse timber.
  const roofY=x=>1.93+.526*cos(p*x/2.67)
  function fend(sx,sz,tipZ,mode){
    const xx=3.663
    const A=brC*xx+brS*tipZ-x,B=brC*tipZ-brS*xx-z
    const end=[(A*cos(a)-B*sin(a))/s,(arch(tipZ)-.536-water)/s,(A*sin(a)+B*cos(a))/s]
    const sy=roofY(sx),yaw=Math.atan2(end[0]-sx,end[2]-sz)
    const root=[sx-.113*sin(yaw),sy+.622,sz-.113*cos(yaw)]
    const seek=t=>pMix(root,end,t)
    const len=Math.hypot(...end.map((q,k)=>q-root[k]))
    const grip=(L,side)=>[.029*side,(seek(L/len)[1]-sy)*s,-.113*s+L*s*Math.hypot(end[0]-root[0],end[2]-root[2])/len]
    prop(sx,sz,yaw,'oar',mode,{hands:[grip(.325,-1),grip(.637,1)],hat:'bun',lean:.169,stride:.193},sy+.025)
    beam(root,end,.038,0xb08a55,.028,7)
    for(let k=0;k<11;k++)beam(seek(k*.084),seek(k*.084+.012),.043,stain,undefined,5)
    let tip=seek(.957)
    for(let j of [-1,1])beam(tip,[end[0],end[1]-.035,end[2]+.096*j],.034,stain,.018,5)
  }
  fend(-.767,.118,-3.992,0xb3885a)
  prop(.909,-1.998,-.117,'kneel',0xcda579,{hat:'wrap'},roofY(.909)+.054)
  fend(-.49,-1.14,-6,0x826342)
  prop(-.964,-5.404,.273,'pull',0x886348)
  scull(.646,-5.63,2.61,3.14,0xcd9a64)
  prop(.28,-6.443,-1.776,'look',0x625448)
  // The low deckhouse is tied into the gunwale with four pairs of thin hemp ropes.
  for(let i of [-1,1]){
   for(let k=0;k<5;k++){
    let f=-4.568+1.409*k
    let x=station(f)[1]*i
    for(let t of [-1,1]){
     let v=t*.64+f
     dockRope([i*1.31,1.959,v],[x+.044*i,station(f)[2]+.086,f],.066,.022,0x6b472b)
    }
    for(let j of [0,.09])beam([x+(.067+j)*i,station(f)[2],f],[x+(.19+j)*i,.035,f+.162],.058,0x744833,.053,6)
   }
   for(let k of [-4.27,-3.485,-.907,-.135,.593]){
    for(let m of [-1,1])box(1.338*i,1.552,k+.169*m,.043,.71,.041,tan)
   }
  }
  for(let k=0;k<13;k++){
   let xx=-1.275+k*.213
   for(let j=-4;j<6;j++){
    let t=-2.38+j*.545
    beam([xx,roofY(xx)+.011,t],[xx,roofY(xx)+.011,t+.536],.012,0x905d37,.012,4)
   }
  }
  // A bundle of long sweeps stowed against the after rail.
  for(let k=0;k<5;k++){
   let a=[1.417-.052*k,1.495+.072*k,-3.521],b=[1.318-.052*k,2.244+.085*k,-6.989-.093*k]
   beam(a,b,.044,k%2?wood:tan)
   beam(b,[b[0]-.118,b[1]+.35,b[2]-1.203],.115,wood,.137,4)
  }
  // Spare spreaders, awning battens, mooring lines and slung fenders.
  for(let i of [-1,1]){
   for(let k=0;k<3;k++)rod(i*1.389,1.382+.083*k,-4.321,i*1.423,1.342+.083*k,2.036,.034,tint(cedar,1+k*.126))
   for(let t of [-3.98,-.87,2.347]){
    let h=station(t)[1]*i
    dockRope([h,.993,t-.19],[h+.176*i,.455,t],.061,.031,ropeFlax)
    dockRope([h,.993,t+.19],[h+.176*i,.455,t],.06,.031,ropeFlax)
    rod(h+.139*i,.258,t,h+.16*i,.723,t,.121,0x6a4426,.118,7)
    for(let k of [.317,.592])post(h+.15*i,k,t,.06,.129,tan)
   }
  }
 }else{
  if(type===2){
   rod(1.386,1.563,5.734,1.234,2.874,-6.24,.119,wood,.08,7)
   for(let i of [-1,1])scull(.88*i,2.643+.83*i,1.18*i,3.53,0x976442)
  }
  if(type===5){
   // A flat barge goes through behind the arch. Stacked timber and a low rail.
   for(let j of [-1,1]){
    for(let k=-5;k<=5;k++){
     let m=station(k)
     let t=station(k+1)
     post(j*m[1],m[2],k,.771,.06,stain,.051,5)
     if(k<5)for(let h of [.52,.729])rod(j*m[1],m[2]+h,k,j*t[1],t[2]+h,k+1,.045,tan)
    }
   }
   for(let k=-2;k<=2;k++)for(let b of [0,1,2])rod(-.376+k*.231,1.204+b*.207,-3.83,-.376+k*.231,1.182+b*.207,3.55,.118,0x9b6038,.118,7)
   for(let k of [-3.261,-2.957,2.743,3.021]){
    for(let j of [-1,1])post(-.376+j*.583,1.041,k,.689,.038,ropeFlax)
    rod(-.957,1.731,k,.207,1.731,k,.035,ropeFlax)
   }
   prop(.98,-2.37,.19,'look',0xa16b44,{lean:.271})
   prop(1.017,1.236,-.34,'point',0xdac192)
   prop(-.317,3.96,1.532,'bow',0x647984)
  }
  if(skiff){
   for(let i=-2;i<=2;i++)for(let j of [-1,1])basket(.662*j,floor(i*1.24),i*1.24,.976,tint(0xcc9a54,1+i*.053))
   rod(-1,.866,-3.546,1,.866,-3.546,.14,wood)
  }
  scull(type===5?-.118:-.537,type===5?-4.59:-5.424,-2.591,3.24,pick([0xe7c490,0x7d5b3b,0xad754a]))
  if(s>.61){
   const role=pick(['look','point','pull','oar']),color=pick([0x725036,0xb8875e,0xe7cda2])
   const u=role==='oar'&&s>.9?.375:-.057,v=4.932,heading=.264,g=1/s
   const shoal=xBoat===-19.96
   if(role==='pull'||role==='oar'){
    // Keep both grips in the worker's local frame. The deck has variable
    // freeboard, but the sailor and the span of the arms are human scale.
    const hands=role==='pull'?[[-.152,1.104,.413],[.134,1.025,.338]]:
                            [[-.128,1.41,.358],[.238,shoal?1.12:s>1.1?1.212:1.18,type===1?.54:.501]]
    prop(u,v,heading,role,color,{hands})
    const [A,B]=hands.map(pToParent(u,floor(v),v,heading,g))
    const convert=pToParent(xBoat,water,zBoat,a,s)
    if(role==='pull'){
     // Take a turn around the port bitt. Lead the slack to the starboard coil.
     const post=station(5.56),cx=-post[1],cy=post[2]*face+.24
     const turn=k=>[cx+.112*cos(k),cy-.009*k,5.56+.112*sin(k)]
     const heel=[.674,floor(5.46)+.047,5.46],scale=.884
     const coil=[heel[0]+scale*.127,heel[1],heel[2]],w=.029*g
     for(let k=0;k<21;k++)beam(turn(k*.42),turn((k+1)*.42),w,ropeFlax,w,5)
     dockRope(turn(0),A,.048,w,ropeFlax)
     beam(A,B,w,ropeFlax,w,6)
     dockRope(B,coil,.185,w,ropeFlax,9)
     dockCoil(...heel,scale,3)
     hierarchy?.boatRig?.(role,[turn(0),A,B,coil].map(convert))
    }else{
     // A tapered punting pole, bound at its foot and capped below the water.
     const along=t=>pMix(A,B,t)
     const end=(A[1]+(shoal?.068:.128)*g)/(A[1]-B[1])
     const pole0=along(-1.59),pole1=along(end)
     beam(pole0,pole1,.032*g,0xc49a59,.046*g,8)
     for(let k=-1.47;k<end-.29;k+=.86)beam(along(k),along(k+.041),.046*g,0x845429,.046*g,7)
     for(let k of [-.33,-.244,-.159])beam(along(end+k),along(end+k+.055),.052*g,stain,.052*g,7)
     hierarchy?.boatRig?.(role,[pole0,A,B,pole1].map(convert))
    }
   }else prop(u,v,heading,role,color)
  }
  dockCoil(.577,floor(-5.421)+.043,-5.421,.956,2)
 }
 })
 seed=saveSeed
}
function wharf(x,z,a,w,d,j){
 let saveSeed=seed;seed=(135791+Math.round(x*1891))>>>0
 group(x,-.35,z,a,1,()=>{
  let n=Math.ceil(w/.394),q=Math.ceil(w/2.48)
  for(let i=0;i<n;i++)box(w*((i+.5)/n-.5),0,0,w/n-.007,.184,d,tint(0xa57243,r(.89,1.16)))
  for(let l of [-1,1]){
   box(0,-.194,l*d*.417,w,.233,.264,stain)
   for(let m=0;m<=q;m++){
    let X=(w-.626)*(m/q-.5),Z=l*d*.415
    post(X,-1.355,Z,1.885,.146,dark,.132,8)
    post(X,.374,Z,.098,.145,ropeFlax,undefined,7)
    if(m<q)rod(X,-.859,Z,X+(w-.626)/q,-.169,Z,.111,wood)
   }
  }
  for(let i of [-1,1]){
   let X=i*w*.298,Z=j*d*.213
   for(let m of [-1,1])for(let k of [0,1]){
    let xx=X+.421*m,zz=Z-j*k*.839
    basket(xx,.09,zz,.962,tint(0xb9884b,r(.86,1.189)))
    post(xx,.57,zz,.043,.318,pick([0x947836,0x856734,0xcf9349]),.27,9)
   }
   if(i===-1)basket(X,.599,Z-.423*j,.88)
   if(i===1)for(let k=0;k<3;k++){
    box(X+i*1.375,.36+.49*k,Z,.723,.47,.688,k%2?0x936540:0xb38047)
    for(let q of [-1,1])box(X+i*1.375+.247*q,.36+.49*k,Z,.073,.507,.726,stain)
   }
  }
  dockCoil(-w*.422,.136,-j*d*.219,1.182,3)
  human(-.843,.102,.12,.11,'pole')
  human(.619,.103,-j*d*.283,j<0?.31:p-.18,'look')
  human(1.048,.103,j*d*.219,j>0?.4:p,'vendor')
 })
 seed=saveSeed
}

function bridge(){group(0,0,0,hongAngle,1,hongStructure)}
function hongStructure(){
 for(let j of [-1,1]){
 box(0,-.78,j*16.264,9.85,2.42,3.72,stone)
 for(let i=0;i<5;i++)box(0,-.98+.312*i,j*(14.3+.069*i),9.55,.32,.83,tint(0x9b8162,r(.88,1.21)))
 for(let l of [-1,1]){
 hongMarker(l*5.732,0,j*18.47,l)
  }}
 for(let i=-4;i<=4;i++){
 let x=i*1.033
 for(let k=0;k<8;k++){
 let a=-16.32+4.08*k,b=a+4.08,m=(a+b)/2
 let h=z=>arch(z)-1.36-.004*z*z
 rod(x,h(a),a,x,h(b),b,.31,0x794529,undefined,7)
 for(let u of [a,b])rod(x,h(u)+.05,u,x,arch(m)-.31,m,.166,cedar,undefined,6)
 rod(x,h(m)+.04,m,x,arch(b)-.23,b,.137,wood)
 rod(x,h(a),a,x,arch(a)-.268,a,.134,wood)
 if(i===0){rod(-4.68,h(a)+.17,a,4.68,h(a)+.17,a,.236,dark,undefined,7)
 rod(-4.77,arch(m)-.51,m,4.77,arch(m)-.51,m,.225,stain,undefined,6)}
 }}
 // Finely lashed woven ribs and staggered cross members.
 for(let j of [-1,1]){
   const rib=(t,z)=>[4.378*j,arch(z)-1.27+.014*t-.004*z*z,z]
   for(let u=-16;u<16;u+=2){
    let a=rib(0,u),b=rib(0,u+2)
    for(let h of [.04,.29]){
      rod(a[0],a[1]+h,a[2],b[0],b[1]+h,b[2],.142,h>.2?0xa15429:0x854427,undefined,7)
    }
    rod(4.3*j,arch(u)-.35,u,4.3*j,b[1],u+2,.094,wood,.106,6)
    rod(4.3*j,arch(u+2)-.35,u+2,4.3*j,a[1],u,.086,0xb86d3b,.106,6)
    rod(4.262*j,a[1]+.036,u,4.66*j,a[1]+.036,u,.135,dark,undefined,7)
    for(let q of [-1,1]){
      let x=4.42*j
      rod(x,a[1]-.17,u+q*.143,x,a[1]+.45,u+q*.143,.036,ropeFlax)
    }
    if(j>0)rod(-4.45,arch(u)-.49,u,4.45,arch(u)-.49,u,.14,0x63351f,undefined,6)
   }
 }
 for(let k=0;k<112;k++){
   let a=-19+38*k/112,b=a+38/112
   let pts=[-4.34,-1.39+k%4*.24,1.26+(k%3)*.32,4.34]
   for(let m=0;m<3;m++){
    let x=pts[m],v=pts[m+1]
    quad([x,arch(a),a],[v,arch(a),a],[v,arch(b),b],[x,arch(b),b],tint(0xb98350,r(.927,1.104)))
   }
   rod(-4.459,arch(a)-.233,a,4.459,arch(a)-.233,a,.193,stain,undefined,5)
   if(k%2===0)for(let j of [-1,1])post(4.016*j,arch(a),a,.026,.043,stain,.043,5)
 }
 for(let i of [-1,1])for(let k=0;k<32;k++){
   let a=38*(k/32-.5),b=a+38/32,x=4.33*i
   for(let [h,w,c] of [[-.51,.215,0x7a361e],[-.211,.226,0xb56131],[.079,.115,wood],[.48,.061,cedar],[.96,.077,0xb86a36]]){
    rod(x,arch(a)+h,a,x,arch(b)+h,b,w,c,undefined,6)}
   wovenRailing(x,a,b)
   post(x,arch(a),a,1.095,.091,0x943d20)
   for(let m of [.333,.667]){
    let z=a+m*(b-a)
    post(x,arch(z)+.074,z,.403,.036,wood,.036,4)
   }
   if(k%2===0){post(x,arch(a)+1.045,a,.115,.126,tan)
   orb(x,arch(a)+1.23,a,.106,.119,.111,gold)}
 }
 for(let [x,z,st] of [[-3.06,-11,23],[-3.04,-6.4,22],[3.08,-9.7,23],[-3.07,-1.93,20],[-3.02,3.38,20],[3.09,10.2,21],[-3.03,11.72,21],[-3.04,15.09,20],[3.06,14.8,22]]){
   stall(x,arch(z),z,-Math.sign(x)*p/2,.88,st)
 }
 for(let [z,side] of [[11.72,-1],[10.2,1],[-11,-1]])bridgeShade(z,side,1.553)
 for(let [z,side] of [[14.52,-1],[15.52,1],[2.77,-1],[-7.19,-1]]){
   const h=arch(z),x=side*3.671
   umbrella(x,h,z,1.26,side>0?0xcda165:z<0?0xb28f5d:0xdbb57d)
 }
  // Clear space for the struggling boatmen and the horse meeting the sedan.
 archJoinery()
 bridgeCrowd()
  crossArch(6.81,()=>animal(0,arch(6.81),6.81,p,false,.937,{rider:'scholar'}))
 let zh=-6.92
 group(0,arch(zh),zh,0,.965,()=>chair(0,0,0,{slope:t=>(arch(zh+t*.965)-arch(zh))/.965}))
 for(let i=0;i<17;i++){
  let z=-7.07+i*.914
  if(abs(z-1.76)<1.001)continue
  if(i===13){
   hongHelper(z)
  }else crossArch(z,()=>human(3.627+.059*cos(i*5),arch(z),z,p/2+r(-.114,.114),i%5===0?'point':'look',pick(robes),{lean:.233+.053*cos(i),turn:.247*sin(i*2.37),stride:.056,hands:i%5===0?[[-.147,1.05,.532],[.205,1.35,.654]]:[[-.177,1.079,.553],[.193,1.081,.571]]}))
 }
 let anchor=[4.405,arch(1.76)+.997,1.76]
 for(let [x,z] of [[3.46,1.81],[2.463,1.895],[1.333,1.902]]){
  const hands=human(x,arch(z),z,p/2,'pull',pick([0xa66b43,0x4d6571,0xe7c493]),{turn:0})
  dockRope(anchor,hands[0],.022,.032,0x835432,4)
  anchor=hands[0]
 }
 dockCoil(1.05,arch(1.82)+.043,1.82,.67,3)
}
