// The low bridge and small mooring occupy the same continuous stream as the fields.
function brookEdge(z,i){
 let dz=z-2.8,bend=2.05*sin(dz*.118)+1.45*sin(dz*.246)
 return 189+bend*(1-.79*Math.exp(-((dz/3.94)**2)))+i*(2.46+1.06*sin(z*.14)*sin(z*.09)+2.33*Math.exp(-(((z-10)/3.85)**2)))
}
function farmArch(x,y,z){
 const oldSeed=seed;seed=4291568
 group(x,y,z,0,1,()=>{
  const crown=t=>.058+.792*(1-(t/5.47)**2)**2
  for(let k=0;k<38;k++){
   let X=10.94*(k/38-.5),B=X+10.94/38-.006,H=crown(X),K=crown(B),W=r(1.625,1.698),off=r(-.035,.035)
   let point=(i,j,l)=>[i?B:X,(i?K:H)-l*.123,off+W*j]
   let c=tint(pick([0xb38856,0xa88254,0xac8359,0x97724a]),r(.93,1.06))
   quad(point(0,1,0),point(1,1,0),point(1,-1,0),point(0,-1,0),c)
   quad(point(0,1,1),point(1,1,1),point(1,-1,1),point(0,-1,1),stain)
   for(let j of [-1,1]){
    quad(point(0,j,0),point(1,j,0),point(1,j,1),point(0,j,1),tint(c,.82))
    let d=j>0?1:0
    quad(point(d,-1,0),point(d,1,0),point(d,1,1),point(d,-1,1),tint(c,.76))
    if(k%2===0)post((X+B)/2,(K+H)/2-.011,j*1.286,.018,.027,dark)
   }
   if(k%3!==0){
    let a=r(.12,.64),b=a+r(.05,.29),d=r(-1.48,.32)
    rod(X+(B-X)*a,H+(K-H)*a+.004,d,X+(B-X)*b,H+(K-H)*b+.004,d+r(.54,1.08),.006,tint(c,.79))
   }
   for(let j of [-1.32,-.44,.44,1.32]){
    rod(X,H-.217,j,B+.011,K-.217,j,.142,stain,.142)
    if(abs(j)>1)rod(X,H+.04,j*1.144,B+.013,K+.04,j*1.144,.086,0x704c31,.086,6)
   }
  }
  for(let u of [-3.53,-2.27,-1.04,1.04,2.27,3.53]){
   const H=crown(u)-.37
   box(u,H,0,.213,.158,3.38,0x67452e)
   for(let j of [-1,1]){
    let a=j*1.329
    rod(u+r(-.057,.057),-1.91,a+j*.101,u,H-.031,a,.108,stain,.093,7)
    for(let k of [-1,1])rod(u,H-.593,a,u,H-.08,a+k*.41,.053,0x7d5837,.06,5)
    for(let k=0;k<3;k++)post(u,H-.15-k*.039,a,.028,.114,tan,.116,7)
   }
  }
  for(let k of [-1,1]){
   box(5.21*k,-.125,0,.86,.304,3.69,0x927453)
   for(let j=0;j<9;j++)box(5.19*k,-.031,j*.397-1.586,.93,.158,.385,tint(0xb19a74,r(.84,1.04)))
  }
 })
 seed=oldSeed
}
function springSkiff(x,y,z,a){
 stats.boats++
 group(x,y,z,a,1,()=>{
  // Rounded ends, three strakes above the keel and two thwarts.
  let pt=(t,j,k)=>{
   const w=.656*(1-.94*abs(t)**2.18)
   return [(2.31+.11*k)*t,-.194+.183*k+(.18+.033*k)*t**4,w*j*(.51+.158*k)]
  }
  for(let n=0;n<18;n++){
   const u=n/9-1,v=(n+1)/9-1
   quad(pt(u,-1,0),pt(u,1,0),pt(v,1,0),pt(v,-1,0),stain)
   for(let j of [-1,1]){
    for(let k=0;k<3;k++){
     quad(pt(u,j,k),pt(u,j,k+1),pt(v,j,k+1),pt(v,j,k),[0x624331,0x906441,0xad8056][k])
     beam(pt(u,j,k+1),pt(v,j,k+1),k===2?.052:.014,k===2?0x553c2b:stain)
     if(n%2===1)beam(pt(u,j*.95,k),pt(u,j*.95,k+1),.035,0x674430)
    }
   }
  }
  for(let j of [-1,1]){
   beam(pt(j,0,0),pt(j,0,3),.068,stain,.054,6)
   box(j*.964,.273,0,.296,.078,1.093,0xa2794f)
  }
  for(let n=-3;n<=3;n++)box(0,.08,n*.129,3.23-.295*abs(n),.054,.125,tint(0x926943,1+.064*cos(n*2.71)))
  rod(-1.36,.339,.347,1.82,.371,-.257,.048,wood,.035,6)
  rod(-1.802,.339,.432,-1.222,.34,.321,.092,tan,.044)
  post(-2.222,.366,0,.262,.053,stain)
 })
 let U=[x-2.222*cos(a),y+.553,z+2.222*sin(a)],V=[185.38,.29,8.69]
 post(V[0],-1.76,V[2],2.31,.076,0x593c29)
 for(let i=0;i<4;i++)post(V[0],V[1]-.063+i*.043,V[2],.033,.096,reed,.097,8)
 let Q=pMix(U,V,.495);Q[1]-=.16
 beam(U,Q,.019,tan);beam(Q,V,.019,tan)
}


// Slender leaves and five-petal flowers are attached to the sedan canopy.
function springChair(x,y,z,a){
 group(x,y,z,a,1,()=>{
  chair(0,0,0,{roof:0x364b43,color:0x7d3427,fabric:0xcb9b67,uniform:0xa88865})
  for(let i=0;i<19;i++){
   let d=T*i/19,c=cos(d),s=sin(d)
   let foot=[c*.41,2.343,s*.45],elbow=[c*.72,2.55+r(-.06,.187),s*.77],A=[c*r(.84,1.16),r(2.54,2.96),s*r(.86,1.08)]
   beam(foot,elbow,.022,stain,.016,5);beam(elbow,A,.016,0x65402b,.005,4)
   for(let j=0;j<9;j++){
    let t=(j+.55)/9,U=j<5?pMix(foot,elbow,t*1.88):pMix(elbow,A,(t-.5)*2)
    const ang=d+(j%2?1:-1)*r(.48,1.25),h=r(.078,.245)
    const point=(l,w,Y)=>[U[0]+l*cos(ang)-w*sin(ang),U[1]+Y,U[2]+l*sin(ang)+w*cos(ang)]
    let col=pick([0x899c51,0x58773e,0xc5b664,0x92a550,0x5b723e,0x355634])
    quad(U,point(.117,.049,h*.67),point(.229,0,h),point(.102,-.039,h*.55),col)
    if((i+j)%4===0){
     let c=pick([0xf5ad83,0xf4cdaf,0xe77759,0xffedc0])
     let center=point(.071,0,h*.58+.057)
     for(let k=0;k<5;k++){
      let d=T*k/5+ang
      const V=w=>[center[0]+cos(w)*.086,center[1]+.029+.037*sin(ang+w),center[2]+sin(w)*.086]
      tri(center,V(d-.63),V(d+.63),tint(c,r(.9,1.07)))
     }
     orb(...center,.032,.042,.032,gold,5,2)
    }
   }
   if(i%3===0){
    let B=[A[0]*1.12,A[1]-.422,A[2]*1.11]
    beam(A,B,.008,0x72763d,.005)
    for(let j=0;j<7;j++){
     let U=pMix(A,B,j/7),l=(j%2?1:-1)
     tri(U,[U[0]-.094*s*l,U[1]-.095,U[2]+.095*c*l],[U[0]-.132*s*l,U[1]-.226,U[2]+.132*c*l],pick(grass))
    }
   }
  }
  for(let j of [-1,1])for(let i=-3;i<4;i++){
   let h=2.16+abs(i)*.027
   let A=[j*.737,h,i*.238],B=[j*.763,h-.143+.016*abs(i),i*.238+.113],C=[j*.736,h,(i+1)*.238]
   tri(A,B,C,i%2===0?0xa2402c:0xca783a)
   beam(A,B,.014,gold);beam(C,B,.014,gold)
  }
 })
}
function reedGate(x,y,z,a){
 group(x,y,z,a,1,()=>{
  let h=2.13
  for(let s of [-1,1]){
   let width=s>0?2.877:x>224?.681:x>172&&x<180?1.363:2.877
   if(width<2.877){
    const keep=seed
    rusticFence(s*(1.2055+width/2),0,width,0)
    seed=keep
   }
   rusticFence(s*2.644,0,2.877,0,width<2.877)
  }
  for(let j of [-1,1]){
   post(j*1.21,0,0,h+.38,.084,stain,.076,7)
   for(let z of [-.52,.52])rod(j*1.2,h+.38,0,j*1.21,h-.021,z,.061,wood)
   rod(j*1.21,.08,0,j*1.26,1.29,-.478,.047,stain)
   group(j*1.16,.074,0,j*.87,1,()=>{
    for(let k=0;k<12;k++){
     let d=-j*(k+.4)/10
     rod(d,0,0,d+r(-.023,.023),1.12+r(.04,.27),0,.038,tint(tan,r(.76,.95)),.024)
    }
    for(let H of [.156,.967])rod(0,H,.023,-1.15*j,H,.023,.053,wood)
    rod(0,.143,-.026,-1.15*j,.976,-.026,.048,stain)
   })
  }
  for(let j of [-1,1]){
   rod(-1.52,h-.036,.451*j,1.52,h-.036,.451*j,.059,stain)
   quad([-1.48,h+.355,0],[1.48,h+.355,0],[1.48,h,.551*j],[-1.48,h,.551*j],0x9a7646)
   for(let k=0;k<57;k++){
    let X=-1.477+k*.052
    rod(X,h+.385,.018*j,X,h+r(-.104,.025),r(.52,.67)*j,.048,tint(0xb7985c,r(.74,1.19)),.039)
   }
  }
  rod(-1.62,h+.418,0,1.62,h+.418,0,.072,0x644831,.068,7)
  rod(-1.45,h-.039,0,1.45,h-.039,0,.084,stain)
 })
}
function farmPile(x,y,z,a){
 group(x,y,z,a,1,()=>{
  for(let j=0;j<5;j++)for(let k=0;k<8-j;k++){
   let u=(k-3.5+.5*j)*.163,v=.082+j*.139
   let d=r(.53,.79),w=r(.061,.089)
   rod(u,v,-d,u,v,d,w,pick([0x704b30,0x513929,0x815138]),w,7)
   rod(u,v,d-.01,u,v,d+.004,.77*w,tint(0xc49968,r(.81,1.13)),w*.68,6)
  }
  for(let i of [-1,1])for(let j of [-1,1])post(i*.69,0,j*.377,.73,.041,wood)
 })
}
function leadBeast(x,z,a,size,opts,length,side,mode='lead'){
 const muzzle=animal(x,.044,z,a,false,size,opts)
 const [u,y,v]=pToParent(x,.041,z,a,1)([side,0,length])
 let arm=side<0?1:0
 const hand=human(u,y,v,a,mode,opts.coat||0xd1b68a,{hat:'wrap',size:.97,lean:.119,stride:.226,turn:side<0?.76:-.38,hands:side<0?[[-.255,.799,.275],[.363,.924,-.151]]:[[-.377,.949,-.16],[.268,.817,.281]]})[arm]
 let U=muzzle
 for(let k=1;k<=6;k++){
  const V=pMix(muzzle,hand,k/6)
  V[1]-=.148*sin(k*p/6)
  beam(U,V,.0145,0x664528,.014,5);U=V
 }
 return hand
}
function countryLife(){
 seed=32753
 // Two veiled riders leave the hamlet. Each short rein terminates in its guide's palm.
 leadBeast(139.03,road(139.03)+1.39,1.698,.881,{donkey:true,color:0x76614d,rider:'woman',outfit:0xba7459,coat:0xd8c39e,riderPose:{mantle:0x754c3d,turn:-.16,hat:'wrap'}},1.93,-.438)
 leadBeast(133.82,road(133.82)-.84,1.619,.875,{donkey:true,color:0x49433d,rider:'woman',outfit:0x8d9983,coat:0x66847f,riderPose:{mantle:0xcba57a,turn:.27,hat:'wrap'}},1.88,-.474)
 human(136.99,.045,road(136.99)+.39,1.696,'porter',0x756053,{stride:.212})
 human(131.56,.045,road(131.56)-1.09,1.68,'pole',0x9f6d45)
 human(129.46,.047,road(129.46)-.63,1.7,'child',0x9f4736,{pose:'walk'})
 human(130.06,.047,road(130.06)+.32,1.691,'woman',0xc98b6a,{pose:'walk'})
 // A decorated litter and the family winding around the village outlet.
 springChair(166,.043,road(166),-1.251)
 human(162.38,.044,road(162.38)+.069,-1.28,'lead',0x694433,{pose:'point',hat:'bun',lean:.195,stride:.323,hands:[[-.261,1.02,-.181],[.184,1.232,.743]]})
 human(160.84,.044,road(160.84)-.39,-1.032,'child',0xbd653d,{pose:'walk',stride:.248})
 human(159.37,.041,road(159.37)+.338,-1.126,'woman',0xc28664,{pose:'walk',turn:.66})
 human(158.35,.042,road(158.35)-.648,-1.146,'scholar',0x516a6b,{pose:'walk'})
 human(165.12,.046,road(165.12)-1.52,-1.022,'woman',0x87987f,{pose:'walk'})
 human(169.61,.044,road(169.61)-.17,-1.064,'pole',0x92724b,{lean:.152,stride:.269})
 human(170.18,.044,road(170.18)+1.28,-1.491,'child',0xbd5139,{pose:'walk'})
 human(171.54,.044,road(171.54)+1.42,-1.371,'woman',0xb7826b,{pose:'walk',turn:.62})
 human(172.28,.044,road(172.28)-.39,-1.478,'porter',0x969070,{stride:.176})
 human(173.73,.044,road(173.73)+.23,-1.61,'farmer',0x4d5b53)
 animal(176.36,.043,road(176.36)+.47,-1.84,false,1.023,{rider:'scholar',riderPose:{hat:'straw',turn:.24},color:0x623f2a,outfit:0xffe1b8})
 human(178.96,.044,road(178.96)+.248,-1.86,'pole',0x9f7656)
 for(let [x,d,t] of [[219,-.8,'farmer'],[222,.34,'pole'],[236,1.12,'porter'],[151,1.5,'porter'],[124,2.23,'pole'],[121.3,-.65,'farmer'],[120,1.47,'woman']])human(x,.05,road(x)+d,-1.56,t)
 // The opening convoy follows a broken diagonal, with the lead mule nearest the viewer.
 for(let [x,d,a,size,c] of [[197.23,-1.29,1.49,.806,0x60493c],[200.33,-.98,1.54,.876,0x705d45],[202.98,-.314,1.372,.83,0x614c3a],[205.91,.63,1.21,.809,0x94836a]]){
  animal(x,.044,road(x)+d,a,false,size,{pack:true,donkey:true,color:c,cargo:x<199?1:x<202?2:x<205?3:4})
 }
 leadBeast(208.73,road(208.73)+1.55,1.306,.862,{donkey:true,pack:true,cargo:5,color:0x66503e,coat:0xc09154},1.944,.54)
 human(195.56,.041,road(195.56)-1.24,1.53,'porter',0x995c3e,{hat:'wrap',stride:.197})
 homesteads()
}

function homesteads(){
 // Fences, brushwood, straw rain hoods over the yard gates.
 for(let [x,z,a] of [[145.61,7.88,-.34],[173.69,-5.074,-.091],[207.3,-7.33,.158],[225.87,-12.47,-.423]]){
  reedGate(x,0,z,a)

 }
 for(let [x,z,a] of [[147.85,5.67,-.38],[157.66,-2.94,-.35],[179.71,-6.87,-.11],[205.05,-11.07,.095],[216.923,-6.611,-.31],[225,-14.91,-.53],[227.51,-9.873,-.27],[153.33,-14.88,.17]])farmPile(x,.006,z,a)
 for(let [x,z,l,a] of [[136.26,7.19,7.81,.149],[154.11,-1.77,6.81,-.36],[181.51,-10.34,12,1.501],[219.12,-8.73,7.13,.06],[230.28,-17.94,6.5,1.2],[221.71,11.14,11.35,.15],[237.21,-16.72,9.764,.44],[235.47,-11.94,6.79,1.9],[177.27,21.82,13,.207],[152.22,26.72,8,-.091]])rusticFence(x,z,l,a)
 // Village stock and the man at the tether.
 animal(133.84,.015,5.93,.914,false,1.031,{pasture:true,ox:true,color:0x564637})
 animal(135.64,.016,5.47,.708,false,.674,{pasture:true,ox:true,color:0x9e8059})
 human(137.63,.024,5.31,-1.98,'farmer',0x877961,{pose:'bow'})
 basket(136.945,.016,5.10,.946)
 // Sparse high branches and willow boles frame the open path.
 for(let [x,z,s,t='bare'] of [[129.74,9.02,1.46],[139.54,4.13,1.05,'pollard'],[146.19,23.68,1.15,'pollard'],[151.59,21.83,1.33,'pollard'],[155.25,17.64,1.453,'pollard'],[161.82,14.926,1.234,'pollard'],[164.43,16.65,.94,'pollard'],[159.94,18.76,1.38,'pollard'],[175.75,10.87,1.21,'pollard'],[176.93,13.38,1.632,'pollard'],[180.86,10.82,1.49],[172.42,-18.226,1.57,'pollard'],[182.64,-2.39,1.47,'willow'],[196.13,5.793,1.62],[198.98,-10.656,1.231,'willow'],[201.47,-6.94,1.35],[205.132,-5.25,1.21],[212.417,-6.89,1.39,'pollard'],[214.71,-4.581,1.22],[218.53,6.855,1.47],[219.58,-6.75,1.668],[224.8,-5.96,1.17],[228.49,-4.884,1.77],[231.77,-12.118,.93,'plum'],[236.61,6.93,1.57],[241.451,-3.64,1.49],[239.61,-8.377,1.627],[239.948,-9.712,.95],[241.764,-21.34,1.381,'pollard']])tree(x,z,s,t)
 for(let k=0;k<81;k++){
  let z=r(-15,23),side=sign(),x=brookEdge(z,side)+side*r(.1,.81)
  if(abs(z-road(189))<2.081||side<0&&z>7.73&&z<10.17)continue
  for(let j=0;j<13;j++){
   let X=x+r(-.38,.33),Z=z+r(-.31,.37),h=r(.298,1.079),D=r(-.373,.389)
   let A=[X,-1.39,Z],B=[X+D*.462,h*.44,Z+.022],C=[X+D,h,Z+r(-.19,.202)],c=pick([0xbba454,0x9b9747,0x7e833c,0x8e9541,0xa3a251])
   quad(A,[X+.121,-1.38,Z+.076],[B[0]+.052,B[1]+.082,B[2]+.059],B,c)
   tri(B,[B[0]+.058,B[1]+.078,B[2]+.066],C,c)
   if(j===4)rod(...C,C[0]+D*.14,h+.23,C[2],.023,0x876038,.021)
  }
 }
}

