// Handscroll, bridgeheads. +Z points to the near approach in bridge coordinates.
let onArch=0
const brS=sin(hongAngle),brC=cos(hongAngle)
function onBoards(f){
 // The arched platform and geometry are built in the same world system.
 onArch++
 try {return f()} finally {onArch--}
}
function liftToDeck(x,y,z){
 const at=x*brS+z*brC,h=arch(at)
 // Contact follows the planks. Do not shear standing figures or their faces.
 return (h-onArchBase)*min(1,max(0,1-(y-onArchBase-.14)/.65))
}
let onArchBase=0
function crossArch(z,f){
 let before=onArchBase;onArchBase=arch(z)
 try{return onBoards(f)}finally{onArchBase=before}
}
function hongMarker(x,y,z,facing){
 // Slender banded shafts set just beyond the rails. The cross pieces are flat blades.
 group(x,y,z,.185,1,()=>{
  const ochre=0x976237,timber=0xb98148
  const h=8.15
  box(0,.138,0,.612,.314,.588,stone)
  box(0,.364,0,.462,.205,.461,0xb09c7b)
  post(0,.435,0,h-.43,.144,ochre,.078,10)
  for(const s of [-1,1]){
   rod(.216*s,.426,.0,.099*s,1.48,.0,.047,stain)
   rod(.0,.426,.214*s,.0,1.25,.081*s,.046,stain)
  }
  for(const t of [.52,1.36,2.8,5.425,7.805,h]){
   let a=.165-.008*t
   post(0,t,0,.127,a,stain,a,9)
   for(let q of [.017,.084])post(0,t+q,0,.022,a+.004,tan,a+.004,9)
  }
  for(let k of [-1,1]){
   const W=1.26,pt=(i,j,z)=>[i*W,6.716+i*.558*k+j*.087,z+k*.081]
   for(let j of [-1,1]){
    quad(pt(-1,-1,j*.041),pt(1,-1,j*.041),pt(1,1,j*.041),pt(-1,1,j*.041),timber)
    quad(pt(j,-1,-.041),pt(j,1,-.041),pt(j,1,.041),pt(j,-1,.041),wood)
    quad(pt(-1,j,-.041),pt(-1,j,.041),pt(1,j,.041),pt(1,j,-.041),j>0?reed:wood)
   }
   for(let q of [-.89,-.16,.16,.89])beam(pt(q,-1.08,.053),pt(q,1.08,.053),.025,stain)
  }
  post(0,h+.092,0,.073,.204,0x503425,.227,9)
  post(0,h+.165,0,.04,.23,tan,.23,9)
  group(0,h+.205,0,.094,1,()=>{
   // Small carving from the silhouette above the X, ivory with a swept dark tail.
   const body=0xefe2ba,under=0xd6c79e
   for(const j of [-1,1])rod(.068*j,.0,.057*j,-.046*j,.317,.057*j,.028,dark,.022,5)
   orb(-.032,.423,0,.389,.187,.156,under,10,5)
   for(const j of [-1,1]){
    orb(-.105,.475,.101*j,.343,.12,.063,body,9,4)
    for(let k=0;k<4;k++){
     let u=[-.179,.51-k*.036,.129*j]
     beam(u,[-.571+.026*k,.344+.042*k,.128*j],.051,k===3?body:slate,.018,5)
    }
    tri([-.17,.454,.06*j],[-.457,.42,.119*j],[-.62,.275,.074*j],slate)
   }
   let points=[[.147,.42,0],[.308,.485,0],[.428,.645,0],[.427,.794,0],[.506,.854,0]]
   for(let i=0;i<4;i++)beam(points[i],points[i+1],.123-i*.019,i===2?slate:body,.101-i*.016,7)
   orb(.535,.854,0,.132,.094,.086,body,9,4)
   orb(.523,.924,0,.077,.037,.069,lac,6,3)
   for(let j of [-1,1])orb(.586,.875,.077*j,.019,.019,.018,dark)
   rod(.624,.853,0,.928,.841,0,.045,dark,.005,6)
  })
 })
}

function wovenRailing(x,a,b){
 // Horizontal laths and long tapered splints as in the close-up at the crest.
 const side=Math.sign(x)
 for(let k=0;k<6;k++){
   const y=.199+k*.121,h=.061
   quad([x,arch(a)+y,a],[x,arch(b)+y,b],[x,arch(b)+y+h,b],[x,arch(a)+y+h,a],k%2?0x9c5030:0x9f5936)
   if(k%2===0)rod(x+side*.017,arch(a)+y+h,a,x+side*.017,arch(b)+y+h,b,.014,0xd79558)
 }
 if(round((a+19)/(b-a))%2===0){
  rod(x+.057*side,arch(a)+.924,a,x+side*.431,arch(a)-.265,a,.073,0x91502f,.058,5)
  rod(x+.27*side,arch(a)-.229,a,x+.478*side,arch(a)-.222,a,.084,stain)
 }
}

// Sloping roof mats on short timber outriggers over the display boards.
function bridgeShade(z,side,size,zOffset=0){
 group(side*3.179,arch(z),z,side>0?-p/2:p/2,1,()=>{
  const Y=(u,v)=>2.23-.202*v-.063*cos(u*1.23)+u*(-side*z*.026)
  const P=(u,v,lift=0)=>[u,Y(u,v)+lift,v+zOffset]
  const base=(u)=>arch(z+side*u)-arch(z)
  for(let s of [-1,1]){
   let u=s*(size-.16)
   for(let v of [-.835,.552]){
    beam([u,base(u),v+zOffset],P(u,v,.016),.053,stain,.039,6)
    beam([u,Y(u,v)-.37,v+zOffset],P(u*.76,v),.043,wood)
    beam([u,Y(u,v)-.069,v+zOffset],P(u,v,.095),.044,ropeFlax)
   }
  }
  const M=14
  for(let i=0;i<=M;i++){
   let x=size*(2*i/M-1),y=x+size*2/M
   if(i<M){
    for(let k=0;k<3;k++){
     let a=-1.133+.687*k,b=a+.687,tc=tint(0x9a6f45,.94+.033*((k+i*3)%5))
     quad(P(x,a),P(x,b),P(y,b),P(y,a),tc)
     beam(P(x,a,.018),P(y,a,.018),.017,0x62482c,undefined,4)
     for(let q of [.25,.5,.75])beam(P(x,a+q*.687,.013),P(y,a+q*.687,.013),.011,tint(tc,1.23),undefined,3)
    }
   }
   let w=i%7===0?.041:i%2===0?.024:.014
   beam(P(x,-1.172,.038),P(x,.982,.038),w,i%2===0?stain:reed,undefined,4)
   if(i%2===0)for(let v of [-1.093,-.43,.239,.9])beam(P(x-.061,v,.069),P(x+.061,v,.069),.024,0xdab77a)
  }
  for(let v of [-1.126,-.835,.552,.933])for(let i of [-1,1])beam(P(0,v,-.039),P(i*size,v,-.039),.041,wood)
 })
}
function bridgeGoods(x,y,z,a,s,style){
 group(x,y,z,a,s,()=>{
  let side=x<0?-1:1
  const table=style===23?.506:.796,width=1.465
  const floor=u=>arch(z+u*side*s)-y
  for(let i of [-1,1])for(let j of [-1,1]){
   let u=width*i*.859,v=j*.392,h=floor(u)/s
   box(u,(table+h)*.5,v,.081,table-h,.081,stain)
   rod(u,table-.137,v,u-.376*i,table-.025,v,.044,wood)
  }
  for(let i of [-1,1])box(0,table-.069,.412*i,2*width,.105,.074,wood)
  box(0,table,0,2*width,.075,1.044,tan)
  for(let i of [-1,1])box(0,table+.056,.48*i,2*width,.051,.044,stain)
  const h=table+.041
  for(let i=0;i<4;i++)for(let k=0;k<2;k++){
   let u=(i-1.5)*.703,v=(k-.5)*.451
   if(style===20){
    // Ring-foot bowls, celadon cups on a plain wooden stand.
    const glaze=[0x728c7b,0xe6d2a8,0xa19977,0x556d64][(i+k)%4]
    group(u,h,v,0,1,()=>{
     for(let m=0;m<1+(i+k)%3;m++){
      let yy=m*.059
      group(0,yy,0,0,1,()=>pShell([[0,.086,.086],[.046,.088,.088],[.081,.142,.142],[.162,.215,.214],[.167,.191,.191],[.089,.103,.103]], [wood,glaze,glaze,cream,tint(glaze,.84)],10,true,false))
     }
    })
   }else if(style===21){
    // Cleavers, small blades, scissors on a woven display mat.
    const u0=u-.27
    box(u,h+.011,v,.659,.024,.402,0xd8b57b)
    if(k===1&&i%2===0){
     for(let j of [-1,1]){
      let P=t=>[u-.17+.066*cos(t*T/8),h+.046,v+j*.079+.049*sin(t*T/8)]
      for(let t=0;t<8;t++)beam(P(t),P(t+1),.014,stain)
      rod(u-.112,h+.046,v+j*.074,u+.26,h+.045,v-.109*j,.021,0x4e514a,.008)
     }
    }else{
     box(u0+.1,h+.055,v,.203,.065,.063,wood)
     box(u+.106,h+.046,v,.361,.031,k===1?.067:.162,slate)
     box(u+.106,h+.055,v+(k===1?.033:.081),.359,.015,.018,0xc4b894)
    }
   }else{
    box(u,h+.032,v,.61,.057,.386,0x775138)
    for(let q of [-1,0,1])for(let b of [-1,1])orb(u+.186*q,h+.14,v+.088*b,.097,.096,.091,style===22?0xd89e37:0xf1d7a5,6,3)
   }
  }
  const u=-.164,yp=floor(u)/s
  human(u,yp,-.965,.062,'vendor',style===22?0xad6135:style===20?0x657373:0xb49772,{size:1.037,hat:'wrap',stride:.017,lean:.093,hands:[[-.236,1.14,.322],[.124,1.193,.44]]})
 })
}

// A man perched on the outside of the railing with a loose heaving line.
function hongHelper(z){
 const h=arch(z)
 let grasp=human(4.372,h+.482,z,p/2,'sit',0xc9a16f,{lean:.286,hat:'wrap',turn:-.33,size:1.002,hands:[[-.342,.656,.428],[.167,.537,.151]]})
 let a=grasp[0],b=[a[0]+.172,h-2.95,a[2]-.221]
 dockRope(a,b,.044,.027,stain)
 for(let i=0;i<16;i++){
  const q=t=>[b[0]+.144*sin(t*p/8),b[1]-.236+.236*cos(t*p/8),b[2]+.116*sin(t*p/8)]
  beam(q(i),q(i+1),.019,ropeFlax)
 }
 beam(grasp[1],grasp[0],.024,ropeFlax)
 dockRope(grasp[1],[4.237,h+.948,z-.326],.061,.022,stain)
 dockCoil(3.733,h+.067,z,.728,3)
}

// Vary the two streams of foot traffic around the horse, chairs, baskets and cordon.
function bridgeCrowd(){
 const restore=seed
 seed=827165
 let crowd=[]
 const enter=(x,z,a,mode,options={},color)=>{
   crowd.push([x,z])
   return crossArch(z,()=>human(x,arch(z),z,a,mode,color,options))
 }
 // Families, hurrying messengers, a customer at the cups and an escort signalling a passage.
 for(let [x,z,a,who] of [
  [-1.45,14.94,-1.47,'woman'],[-1.15,15.73,-1.77,'child'],[.4,13.75,2.78,'merchant'],
  [1.73,10.84,1.98,'scholar'],[1.67,9.86,.89,'merchant'],[-1.73,11.43,-1.75,'look'],
  [-1.47,6.02,-2.92,'walk'],[1.168,5.96,-2.5,'guard'],[2.63,5.41,1.38,'look'],
  [.28,4.15,2.42,'point'],[-1.46,3.65,-1.48,'scholar'],[-1.43,2.79,-.45,'fan'],
  [-1.01,1.04,2.91,'pole'],[.072,2.23,-.28,'merchant'],[.412,1.05,1.15,'bow'],
  [1.67,-.63,1.79,'child'],[2.36,-.65,1.225,'woman'],
  [-1.47,-1.92,-1.47,'merchant'],[-.827,-2.499,-1.37,'child'],[.456,-3.628,.31,'guard'],
  [-1.27,-4.04,-.55,'scholar'],[1.54,-5.41,.9,'look'],[1.62,-7.11,.185,'porter'],
  [-1.48,-7.11,-1.9,'merchant'],[-1.69,-8.41,.44,'walk'],[1.62,-10.06,1.24,'woman'],
  [-.19,-10.93,.161,'monk'],[-1.46,-12.06,-1.06,'look'],[-.74,-15,.34,'merchant'],
  [-1.67,-15.56,.48,'child'],[1.184,-16.01,-2.9,'woman']
 ]){
   let h=enter(x,z,a,who)
   if(who==='merchant'&&x<0&&abs(z+1.92)<.04){
    let A=h[0];post(A[0],A[1],A[2],.104,.056,0x769488,.103,9)
    post(A[0],A[1]+.106,A[2],.011,.084,0x936346,undefined,9)
   }
 }
 let stock=['walk','walk','walk','merchant','woman','woman','porter','scholar','','','','','monk','fan','child']
 const clear=(x,z,s)=>crowd.every(([a,b])=>((a-x)/s)**2+((b-z)/(s*1.08))**2>1)
 let count=0
 // Rejection sampling only in open areas of the deck. Give the sedan, pulleys and horse room.
 for(let i=0;i<380&&count<46;i++){
  let z=r(-18.56,18.43),x=r(-1.725,1.673)
  if(abs(x)<1.093&&abs(z+6.92)<2.45||abs(x)<.99&&abs(z-6.67)<1.92||abs(z-1.84)<.864&&x>.435||abs(z-1.06)<1.72&&abs(x+1.01)<.61||!clear(x,z,.916))continue
  let role=pick(stock),a=(x<-.33?0:p)+r(-.366,.396)
  if(abs(z)<4&&x>.87&&r()<.71){a=1.45;role=pick(['point','look','fan'])}
  enter(x,z,a,role)
  count++
 }
 for(let [x,z,a,role] of [
   [2.56,-4.773,1.45,'look'],[2.68,-3.92,1.214,'walk'],[2.541,-2.39,1.706,'look'],
   [2.417,3.53,.59,'scholar'],[2.935,6.315,1.182,'point'],
   [-2.632,8.47,-.405,'walk'],[-3.665,7.471,-1.73,'look'],[-3.67,6.242,-1.526,'look'],
   [-3.629,-14.47,-1.48,'look'],[-3.635,-15.361,-1.76,'point'],
   [3.693,16.872,-1.893,'vendor'],[2.53,17.24,1.643,'woman']
 ]){
  if(clear(x,z,.838))enter(x,z,a,role)
 }
 seed=restore
}

// Turn the two flank beams into joined spans. Collars bind each lap to its crossbeam.
function archJoinery(){
 for(let side of [-1,1]){
  let X=side*4.633
  let point=(z,offset,x=X)=>[x,arch(z)-.756-.0025*z*z+offset,z]
  for(let k=0;k<16;k++){
   let a=-16+2*k,b=a+2
   let c=tint(0x98532c,k%2?.936:1.04)
   for(let i of [-1,1]){
    let w=i*.145
    beam(point(a,w),point(b,w),.21,c,.21,4)
   }
   for(let i of [-1,1])beam(point(a,.303*i,X+.128*side),point(b,.303*i,X+.128*side),.027,i===1?tan:stain)
   if(k%2===0){
    for(let j of [-1,1])for(let l of [-1,1]){
     let z=a+j*.225+l*.042
     beam(point(z,-.4,X+side*.165),point(z,.391,X+side*.165),.037,j>0?0x70432c:0x613724)
    }
    let p0=point(a,-.083,X+side*.201)
    beam(p0,point(a,-.083,X+side*.382),.102,0x503325,.102,7)
    beam(point(a,-.083,X+side*.389),point(a,-.083,X+side*.412),.052,tan,.052,7)
   }
   for(let i of [0,1])beam(point(a+1.1*i,0,X),point(a+.932-.83*i,.531,X-.227*side),.083,cedar)
  }
 }
}

// Reed tea shelter and a customer looking towards the boat on the near bank.
function hongTea(x,y,z,a){
 let restore=seed;seed=702083
 group(x,y,z,a,1,()=>{
  for(let i of [-1,1])for(let j of [-1,1]){
   let u=2.217*i,v=1.043*j
   post(u,0,v,2.21,.068,stain,.06,7)
   rod(u,1.772,v,u,.466+1.706,v*.61,.043,wood)
   rod(u,1.711,v,u*.811,2.155,v,.039,wood)
   post(u,2.113,v,.115,.085,tan,undefined,6)
  }
  for(let j of [-1,1]){
   rod(-2.506,2.195,j*1.067,2.506,2.195,j*1.067,.07,stain,undefined,7)
   rod(j*2.224,2.199,-1.125,j*2.224,2.199,1.125,.062,wood)
   for(let h of [.44,.566,.697])rod(1.928*j,h,-1.04,2.246*j,h,.033,.043,tan)
   for(let i of [-1,1])rod(j*2.24,2.197,i*1.086,j*2.24,2.821,0,.059,wood)
   rod(j*2.217,.066,-1.033,j*2.217,2.266,-1.033,.043,wood)
  }
  for(let i=0;i<15;i++)box(0,.229+i*.126,-1.048,4.49,.121,.05,tint(0xad8050,i%3?.98:.813))
  rod(-2.68,2.838,0,2.68,2.838,0,.081,stain,undefined,6)
  for(let j of [-1,1]){
   let P=(k,t,h=0)=>[-2.572+k*.3215,2.871-.857*t+.031*sin(k*.77)+h,j*1.473*t]
   for(let i=0;i<16;i++){
    quad(P(i,0),P(i+1,0),P(i+1,1),P(i,1),tint(0x9d7342,1-.053*(i%3)))
    beam(P(i,0,.008),P(i,1,.008),i%4?.022:.04,i%4?reed:stain,undefined,4)
    for(let r of [.12,.51,.95])beam(P(i,r,.028),P(i+1,r,.028),.041,wood)
    let direction=j===1?.014:.041
    for(let m=0;m<5;m++){
     let u=i+m*.194
     beam(P(u,.019,direction),P(u,1.024,direction),.011,0xd5ae69,undefined,3)
    }
   }
   beam(P(16,0,.019),P(16,1,.019),.049,wood)
  }
  for(let i of [-1,1])for(let j of [-1,1])box(1.32*i,.452,.741+j*.274,.089,.883,.079,stain)
  box(0,.837,.734,3.061,.111,.811,tan)
  for(let k of [-1,0,1])for(let j of [-1,1]){
   let u=k*.381+.118,v=.763+j*.141
   post(u,.898,v,.13,.079,0xe3d3ab,.128,9)
   post(u,1.028,v,.006,.104,0x70482c,undefined,8)
  }
  timberVessel(1.056,.893,.81,.741,0x51665b)
  timberVessel(-1.086,.893,.78,.539,0x8f5531)
  basket(1.821,.023,-.107,1.055);basket(-1.896,.023,.319,1.08)
  for(let i of [-1,1])box(-1.0+i*.694,.217,1.486,.134,.414,.354,wood)
  box(-1.005,.445,1.486,1.824,.075,.42,tan)
  human(-.928,.018,1.455,p,'sit',0x617575,{turn:.38,hat:'bun'})
  human(.133,.035,-.052,.033,'vendor',0xb48862,{hat:'wrap'})
  human(1.247,.014,1.74,-2.731,'merchant',0xe3d1af)
  human(-2.988,.035,1.21,-2.27,'point',0x8d593e)
  human(-2.932,.036,-.224,-2.04,'look',0x526f70)
 })
 seed=restore
}
function shopStreamer(){
 let pt=(u,t)=>[4.779-u*2.904-.358*t+.129*sin(4.62*t)*t,6.09-t*(3.13+.113*cos(u*13))-.035*sin(T*u),.011+sin(u*16+1.73*t)*(.104+.177*t)+.298*t]
 for(let i=0;i<30;i++){
  let c=Math.floor(i/6)%2?0xeadab3:0x594431
  for(let j=0;j<9;j++){
   let a=i/30,b=(i+1)/30,t=j/9,s=t+1/9
   quad(pt(a,t),pt(b,t),pt(b,s),pt(a,s),tint(c,.958+.036*(i%3)))
   if(j===8)beam(pt(a,s),pt(b,s),.022,0x623e29)
   if(i%6===0)beam(pt(a,t),pt(a,s),.014,0x846037)
  }
  if(i%5===0){
   let b=pt(i/30,0)
   beam([b[0],6.248,0],b,.026,ropeFlax)
  }
 }
}
