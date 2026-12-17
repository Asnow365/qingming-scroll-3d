// Miniatures for the Bian River scroll. The local forward axis is +Z.
const robes=[0xac4c32,0x9b5138,0xd29a67,0x745947,0xb4a083,0xf5deb4,0x3e6870,0x557478,0x354c50,0x39495c,0x865e42,0x889267,0x958064,0xcdb28b,0x688785,0xebddbf,0x857578]
const pLinen=[0xd5c5a0,0xd9ad7e,0x89959a,0xd7be94,0xeee0c1,0xb99a7a,0xb4b29b]
const pSash=[0x61392b,0x984534,0x443730,0x37484b,0x3a3232]
const pSKIN=[0xd89f71,0xf0bc89,0xe1a977,0xefbc90,0xd79568]
const pHair=0x292728, pBoot=0x362c28
const pMix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u)
const pToParent=(x,y,z,a,s)=>q=>[x+s*(q[0]*cos(a)+q[2]*sin(a)),y+s*q[1],z+s*(q[2]*cos(a)-q[0]*sin(a))]
// Profile rings: height, half width, half depth, forward displacement, side displacement, pleat, twist.
function pShell(rows,colors,N=8,top=true,bottom=false){
 let pre
 for(let j=0;j<rows.length;j++){
  let [y,rx,rz,z=0,x=0,pleat=0,twist=0]=rows[j],cur=[]
  for(let i=0;i<N;i++){
   let a=T*i/N+twist,w=i%2?1-pleat:1
   cur.push([x+rx*w*sin(a),y,z+rz*w*cos(a)])
  }
  let tc=Array.isArray(colors)?colors[max(0,j-1)]:colors
  for(let i=0;i<N;i++){
   let k=(i+1)%N
   if(pre)quad(pre[i],pre[k],cur[k],cur[i],tc)
   if(top&&j===rows.length-1)tri(cur[i],[x,y,z],cur[k],tc)
   if(bottom&&!j)tri(cur[k],[x,y,z],cur[i],tc)
  }
  pre=cur
 }
}
function pBand(a,b,w,c){
 let u=b[0]-a[0],v=b[1]-a[1],L=Math.hypot(u,v)||1,dx=-v*w/L,dy=u*w/L
 quad([a[0]-dx,a[1]-dy,a[2]],[a[0]+dx,a[1]+dy,a[2]],[b[0]+dx,b[1]+dy,b[2]],[b[0]-dx,b[1]-dy,b[2]],c)
}
function umbrella(x,y,z,size,c=reed){
 group(x,y,z,0,size,()=>{
  post(0,0,0,2.422,.03,stain)
  post(0,0,0,.17,.042,dark)
  post(0,2.35,0,.126,.061,wood,.045)
  let pt=(i,k)=>[k*cos(i*T/20),2.38-.12*k-.243*k*k,k*sin(i*T/20)]
  for(let i=0;i<20;i++){
   let cc=tint(c,i%2?1:.958)
   tri(pt(i,0),pt(i,.57),pt(i+1,.57),cc)
   for(let [l,m,g] of [[.57,.924,cc],[.924,.949,tint(c,.61)],[.949,1,cc]]){
    quad(pt(i,l),pt(i,m),pt(i+1,m),pt(i+1,l),g)
   }
   for(let k of [0,.57]){
    let m=k?.998:.57
    quad(pt(i,k),pt(i+.047,k),pt(i+.047,m),pt(i,m),stain)
   }
   if(i%2===0)beam([0,1.975,0],pt(i,.574),.012,tan,.008,3)
  }
 })
}
function basket(x,y,z,s,c=reed){
 group(x,y,z,0,s,()=>{
  pShell([[0,.268,.268],[.042,.293,.293],[.37,.358,.358],[.414,.349,.349],[.462,.382,.382],[.494,.387,.387],[.494,.345,.345],[.426,.343,.343]],
    [stain,tint(c,.91),wood,c,stain,tan,tint(c,.68)],9,true,true)
  for(let i=0;i<9;i++){
   let t=i*T/9
   quad([.297*sin(t),.045,.297*cos(t)],[.297*sin(t+.05),.045,.297*cos(t+.05)],[.361*sin(t+.05),.374,.361*cos(t+.05)],[.361*sin(t),.374,.361*cos(t)],tint(c,.68))
  }
 })
}
function pHead(look,chin,skin,hair,hat,fem,kid,beard){
 group(0,1.496,chin,look,kid?1.175:1,()=>{
  // Chin, brow and cheek bones. Half the back of the head is dark hair.
  let m=hat==='bald'
  pShell([[-.095,.051,.053,.026],[-.041,.107,.113,.015],[.075,.111,.124,.003],[.13,.102,.116,-.012]],skin,8,false,false)
  for(let i of [-1,1]){
   let g=(x,y,z)=>[x*i,y,z]
   tri(g(.016,.028,.126),g(.073,.034,.106),g(.046,.021,.118),hair)
   tri(g(.016,.006,.129),g(.072,.011,.108),g(.041,-.006,.121),0x39291e)
   tri(g(.107,.027,.007),g(.135,.005,.003),g(.105,-.049,.019),tint(skin,.93))
   tri(g(.112,.039,.013),g(.105,-.044,.019),g(.11,.006,-.041),skin)
   tri([0,.011,.131],g(.019,-.029,.125),[0,-.027,.154],tint(skin,i>0?.87:1.05))
   if(!m)quad(g(.079,.089,.095),g(.117,.103,.006),g(.11,-.015,.019),g(.096,.041,.057),hair)
  }
  tri([-.03,-.052,.126],[.03,-.052,.126],[0,-.063,.121],fem?0xa23c31:0x8e4e3a)
  if(beard){
   for(let i of [-1,1])tri([0,-.038,.134],[.053*i,-.057,.123],[.026*i,-.041,.131],hair)
   if(beard===2)tri([-.036,-.082,.105],[.036,-.082,.105],[0,-.18,.126],hair)
  }
  pShell([[.071,.116,.13,.002],[.135,.112,.118,-.011],[.175,.067,.068,-.009]],m?skin:hair,8)
  if(!m)for(let i of [-1,1]){
   let arc=(j,y,h)=>[.123*i*sin(j),y,-.011+.134*cos(j)*h]
   for(let j=0;j<3;j++){
    let t=1.16+j*.66
    quad(arc(t,.11,1.05),arc(t+.66,.11,1.05),arc(t+.66,-.043,.85),arc(t,-.043,.85),hair)
   }
  }
  if(hat==='straw'){
   pShell([[.084,.314,.308],[.099,.314,.308],[.217,.093,.089],[.227,.061,.058]],[0x906533,0xd7b878,0xa67844],12)
   for(let i of [-1,1])tri([i*.123,.105,-.007],[i*.156,.097,.021],[0,-.146,.075],stain)
  }else if(hat==='futou'||hat==='official'||hat==='guard'){
   let c=hat==='guard'?0x483d36:hair
   pShell([[.059,.127,.141],[.109,.137,.144],[.198,.121,.129,-.023],[.225,.083,.079,-.037]],
    [tint(c,1.31),c,c],7)
   for(let i of [-1,1]){
    let L=hat==='official'?.41:hat==='guard'?.133:.18,H=hat==='official'?.096:-.014
    quad([i*.062,.103,-.097],[i*.084,.148,-.11],[i*L,H+.033,-.22],[i*L,H,-.22],c)
    if(hat!=='official')tri([i*.081,.136,-.105],[i*L,H+.033,-.22],[i*(L+.012),H-.086,-.224],c)
   }
  }else if(hat==='wrap'){
   pShell([[.061,.123,.14],[.097,.135,.147],[.148,.111,.129,-.009]],[0xd6b890,0xf5e3bf],7)
   for(let j of [-1,1])tri([-.042,.147,-.108],[.04,.129,-.128],[j*.081,-.098,-.166],cream)
  }else if(!m){
   if(kid){
    for(let i of [-1,1])orb(i*.084,.151,-.008,.061,.062,.061,hair,5,3)
   }else{
    orb(0,.19,-.049,fem?.105:.066,fem?.105:.068,.074,hair,6,3)
    if(fem){
     rod(-.124,.193,-.046,.159,.215,-.046,.013,0xc99c48,.012,3)
     orb(.133,.215,-.046,.037,.037,.037,lac,4,2)
     tri([.12,.197,-.046],[.141,.197,-.046],[.126,.092,-.038],gold)
    }
   }
  }
 })
}
function pSleeve(a,b,c,clothColor,trim,skin,wide){
 let Q=pMix(c,b,.185),R=pMix(c,b,.3)
 beam(a,b,.097,clothColor,wide?.145:.093,5)
 beam(b,R,wide?.139:.103,clothColor,wide?.151:.101,5)
 beam(R,Q,wide?.153:.105,trim,wide?.149:.096,5)
 beam(pMix(c,b,.27),c,.051,skin,.05,4)
 orb(...c,.052,.058,.059,skin,5,2)
}
function pFan(q,c=paper){
 let [x,y,z]=q
 rod(x,y-.059,z,x+.083,y+.284,z+.036,.015,stain,.012,3)
 let pt=(i,f)=>[x+.058+.155*f*sin(i*T/12),y+.298+.185*f*cos(i*T/12),z+.026]
 for(let i=0;i<12;i++){
  tri(pt(0,0),pt(i,.93),pt(i+1,.93),c)
  quad(pt(i,.93),pt(i+1,.93),pt(i+1,1),pt(i,1),tan)
 }
}
function human(x,y,z,a=0,mode='',outfit,opts={}){
 if(mode&&typeof mode==='object'){opts=mode;mode=opts.mode||'';outfit=opts.outfit||outfit}
 if(outfit&&typeof outfit==='object'){opts=outfit;outfit=opts.outfit}
 stats.people++
 let kid=mode==='child',fem=opts.female??(mode==='woman'||!mode&&r()<.22),monk=mode==='monk',guard=mode==='guard',oar=mode==='oar'
 let workman=['pole','oar','pull','porter','bearer','lead','farmer','vendor'].includes(mode),noble=mode==='scholar'||mode==='merchant'||mode==='fan'
 let pose=opts.pose||mode
 if(!pose||pose==='woman')pose=pick(['walk','walk','walk','walk','rest','talk','greet','talk','idle'])
 let sit=pose==='sit',kneel=pose==='kneel',ride=pose==='ride',low=sit||kneel
 let size=opts.size??(kid?r(.58,.755):r(.932,1.056))
 let cl=outfit??(fem?pick([0x9c4033,0xba7462,0xdaaa84,0x56817f,0xc4cdb1,0xbd5643,0xd99c84]):workman?pick(pLinen):guard?pick([0x643227,0x435960]):monk?0xab7941:noble?pick([blue,cream,0xbb8d74,0x688585,0xd5be99]):pick(robes))
 let skin=pick(pSKIN),sash=pick(pSash),leg=pick(pLinen),hair=(!kid&&!fem&&!guard&&r()<.073)?0x79736d:pHair
 let hat=opts.hat||(monk?'bald':guard?'guard':fem||kid?'bun':noble?pick(['futou','official']):workman?pick(['bun','wrap','wrap','straw','straw','bun']):pick(['bun','wrap','futou','futou','bun','straw','bun','futou']))
 let look=opts.turn??r(-.43,.43),beard=opts.beard??(kid||fem||monk?0:pick([0,0,0,1,2]))
 let short=workman||guard||kid||!noble&&!fem&&!monk&&r()<.34
 let waist=low?.57:.905
 let lean=opts.lean??(pose==='bow'?.406:pose==='look'?.271:oar||pose==='porter'||pose==='vendor'?.197:pose==='pull'?-.144:workman?.085:r(-.03,.072))
 let drop=lean*lean*.91,hips=waist-.905
 let stride=opts.stride??(pose==='walk'||mode==='lead'||mode==='pole'||mode==='bearer'||mode==='farmer'?sign()*r(.148,.248):oar||mode==='pull'?.258:r(-.062,.063))
 let result
 group(x,y,z,a,size,()=>{
  const dh=hips-drop
  let shoulderZ=lean,headZ=lean*1.27+.031
  // Hose, trousers and low cloth shoes visible beneath the hem.
  for(let j of [-1,1]){
   let hi=[j*(ride?.23:.094),waist-.073,0],knee=[j*(ride?.436:low?.176:.114),kneel?.139:sit?.457:ride?.576:.466,low?.393:ride?.236:stride*j*.43+.053]
   let ankle=[j*(ride?.463:low?.161:.112),ride?.264:.095,kneel?-.26:sit?.461:ride?.029:stride*j]
   if(short||low||ride){
    beam(hi,knee,.114,leg,.102,5)
    beam(knee,ankle,.101,leg,.067,5)
    if(workman)beam(pMix(knee,ankle,.48),ankle,.095,0x59483a,.071,5)
   }else beam(knee,ankle,.071,leg,.064,4)
   let [xx,yy,zz]=ankle
   orb(xx,yy-.035,zz+(kneel?-.051:.046),.081,.074,.15,pBoot,5,3)
  }
  // Inner skirt pleats and overcoat. Thin binding follows the bottom hem.
  let lowY=ride?.584:low?.15:short?r(.436,.613):r(.109,.176)
  let rad=ride?.41:low?.284:short?.259:fem?.326:.29,rz=ride?.264:low?.29:.17+abs(stride)*.61,offset=low?.227:-.024
  let skirt=fem?pick([0x914133,0x4a6566,0x68574a,0xb57651,0x4a555e]):cl
  let trim=guard?0x9a7147:short?tint(cl,.79):tint(cl,.70)
  pShell([[lowY,rad,rz,offset,0,.096],[lowY+.033,rad-.006,rz-.003,offset,0,.092],[waist-.12,.203,.151,0,0,.034,.075],[waist,.172,.135]], [tint(skirt,.72),skirt,skirt],fem?14:10,false,true)
  // Wrapped coat, throat and belt.
  pShell([[waist-.042,.184,.141],[1.24+dh,.213,.152,shoulderZ*.78],[1.33+dh,.211,.115,shoulderZ],[1.369+dh,.102,.09,shoulderZ]],cl,8)
  let lapel=fem?0xfbe2ba:pick([cream,0xe0c999,tint(cl,.57)])
  const mid=[0,1.184+dh,.162+shoulderZ*.74]
  pBand([.087,1.376+dh,.061+lean],mid,.024,lapel)
  pBand([-.087,1.376+dh,.061+lean],mid,.023,lapel)
  pBand(mid,[.132,waist+.034,.11+lean*.12],.022,lapel)
  pShell([[waist-.033,.192,.147],[waist+.041,.195,.148,lean*.112]],sash,8,false)
  if(mode==='vendor'||mode==='farmer'||mode==='porter'){
   quad([-.135,waist-.026,.138],[.135,waist-.026,.138],[.178,.488,.253],[-.178,.488,.253],0x43585c)
  }else if(!low&&!ride){
   tri([.076,waist+.024,.155],[.132,waist+.002,.147],[.174,waist-.254,.199],sash)
   tri([.078,waist+.01,.154],[.126,waist-.019,.159],[.071,waist-.321,.204],tint(sash,.83))
  }
  rod(0,1.325+dh,shoulderZ,0,1.455+dh,headZ,.071,skin,.066,6)
  group(0,dh,0,0,1,()=>pHead(look,headZ,skin,hair,hat,fem,kid,beard))
  if(opts.mantle){
   const c=opts.mantle
   // A cloth travelling hood, open over the face and draped down the back.
   const pt=(i,j)=>{
    const [y,radius,spread,off,arc]=[[1.829,.083,.071,.002,.90],[1.74,.171,.156,-.008,.84],[1.54,.186,.177,-.016,.681],[1.318,.261,.212,-.052,.564],[1.14,.29,.225,-.14,.494]][j]
    const v=(i/8-1)*p*arc,d=(1+.036*cos(4*i))
    return [radius*sin(v)*d,y+dh+.032*(j/4)**2*cos(3*v),headZ+off-spread*cos(v)*d]
   }
   for(let i=0;i<16;i++){
    tri(pt(i,0),pt(i+1,0),[0,1.86+dh,headZ],c)
    for(let j=0;j<4;j++)quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),tint(c,.92+.084*cos(i*2.7)))
    beam(pt(i,4),pt(i+1,4),.009,cream)
   }
   for(let i of [0,16])for(let j=0;j<4;j++)beam(pt(i,j),pt(i,j+1),.013,cream)
  }
  // Hands are authored in this figure's space and returned in the parent's space.
  let hands=[[-.294,.803,-stride*.97],[.294,.81,stride*.94]]
  switch(pose){
   case 'fan':hands=[[-.067,1.064,.263],[.284,1.007,.31]];break
   case 'point':hands=[[.017,.949,.191],[.24,1.46,.637]];break
   case 'look':hands=[[-.21,.984,.52],[.249,.995,.527]];break
   case 'bow':hands=[[-.041,.858,.586],[.041,.846,.598]];break
   case 'pull':hands=[[-.06,1.10,.47],[.02,1.01,.34]];break
   case 'merchant':case 'scholar':case 'greet':case 'monk':hands=[[-.031,1.116,.302],[.018,1.124,.32]];break
   case 'rest':case 'woman':hands=[[-.044,.976,.224],[.037,.952,.229]];break
   case 'idle':hands=[[-.136,.907,-.192],[.091,.907,-.186]];break
   case 'talk':hands=[[-.254,1.153,.338],[.092,.971,.187]];break
   case 'sit':case 'kneel':hands=[[-.136,.59,.372],[.162,.571,.37]];break
   case 'ride':hands=[[-.08,1.056,.451],[.08,1.055,.45]];break
   case 'oar':hands=[[-.12,1.30,.49],[.16,.99,.58]];break
   case 'lead':hands=[[-.399,1.10,.263],[.098,1.001,.224]];break
   case 'guard':hands=[[.007,.976,.164],[.354,1.202,.217]];break
   case 'vendor':hands=[[-.264,.952,.47],[.109,1.084,.603]];break
   case 'porter':hands=[[-.163,1.32,.26],[.171,1.332,.264]];break
   case 'bearer':hands=[[-.26,1.34,.316],[.26,1.34,.316]];break
   case 'pole':case 'farmer':hands=[[-.176,1.37,.437],[.244,.88,.168]];break
   case 'umbrella':hands=[[-.213,.822,.079],[.245,1.1,.249]];break
  }
  if(opts.oar){
   let [A,B]=opts.oar.map(([u,v,w])=>[((u-x)*cos(a)-(w-z)*sin(a))/size,(v-y)/size,((u-x)*sin(a)+(w-z)*cos(a))/size])
   let line=B.map((v,i)=>v-A[i]),L=Math.hypot(...line)||1
   let t=line.reduce((q,v,i)=>q+v*([0,1.145,.409][i]-A[i]),0)/(L*L)
   hands=[pMix(A,B,t-.179/L),pMix(A,B,t+.179/L)]
   if(hands[0][0]>hands[1][0])hands.reverse()
  }
  if(opts.hands)hands=opts.hands
  result=hands.map(pToParent(x,y,z,a,size))
  for(let i of [-1,1]){
   let sh=[i*.177,1.271+dh,lean],hand=hands[i>0?1:0],dist=Math.hypot(...sh.map((v,j)=>hand[j]-v))
   let elbow=pMix(sh,hand,.51),slack=sqrt(max(0,.319**2-dist**2*.25))
   elbow[1]-=slack*.977;elbow[0]+=i*(slack*.506+.033)
   if(pose==='walk'){elbow[2]-=.061}
   pSleeve(sh,elbow,hand,cl,trim,skin,!short)
  }
  if(pose==='pole'||pose==='farmer'){
   // The split bamboo stays on one shoulder. Rope loops actually reach the baskets.
   let q=[-.176,1.386,.025],front=[-.176,1.355,1.031],back=[-.176,1.337,-.926]
   for(let e of [front,back]){
    beam(q,e,.038,tan,.029,5)
    if(pose==='pole'){
     basket(e[0],.21,e[2],.738)
     for(let i of [-1,1])beam(e,[e[0]+i*.256,.57,e[2]],.013,stain,.012,3)
    }
   }
   if(pose==='farmer'){
    rod(...back,-.176,.876,-.968,.039,wood,.034)
    box(-.176,.874,-.963,.218,.162,.052,slate)
   }
  }
  if(pose==='porter'){
   orb(0,1.202,-.236,.328,.383,.263,tan,8,5)
   for(let i of [-1,1]){let A=[i*.144,1.429,.038];beam([i*.144,1.5,-.254],A,.036,dark);beam(A,hands[i>0?1:0],.036,dark)}
  }
  if(pose==='umbrella')umbrella(.245,.551,.249,.726,pick(cloth))
  if(pose==='fan')pFan(hands[1],pick([cream,blue,reed]))
  if(pose==='guard'){
   post(.354,.008,.217,2.177,.028,wood,.023,5)
   post(.354,2.14,.217,.272,.064,slate,0,6)
   for(let j of [-1,1])tri([.33,2.116,.217],[.377,2.122,.217],[.239,1.877,.217+j*.064],lac)
  }
 })
 return result
}


// A continuous body loft follows the spine in the animal's sagittal plane.
// Each section is center Y, center Z, transverse radius, vertical radius.
function pHide(rows,tc,N=9){
 let prev
 for(let j=0;j<rows.length;j++){
  let [y,z,w,d]=rows[j],A=rows[max(0,j-1)],B=rows[min(rows.length-1,j+1)],dy=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dy,dz)||1
  let row=[]
  for(let i=0;i<N;i++){
   let co=cos(i*T/N),si=sin(i*T/N)
   row.push([w*si,y+d*co*dz/l,z-d*co*dy/l])
  }
  let c=Array.isArray(tc)?tc[max(0,j-1)]:tc
  for(let i=0;i<N;i++){
   let k=(i+1)%N
   if(prev)quad(prev[i],prev[k],row[k],row[i],c)
   if(!j||j===rows.length-1)tri(row[i],row[k],[0,y,z],c)
  }
  prev=row
 }
}
function animal(x,y,z,a=0,cam=false,size=1,opts={}){
 if(typeof cam==='object'){opts=cam;cam=!!opts.cam;size=opts.size??size}
 if(typeof size==='object'){opts=size;size=opts.size??1}
 stats.animals++
 let ox=opts.ox,donkey=opts.donkey??(!cam&&!ox&&size<.81),load=opts.pack??cam
 let c=opts.color||pick(cam?[0xb88750,0xa66e40,0x99663b]:ox?[0x584331,0x89643c,0x4e4031]:donkey?[0x76614d,0x8f7c65,0x696254]:[0x975a32,0x663e2c,0x4a392d,0x744931,0xb48866,0x93542d,0xb6a58a])
 let mane=cam?tint(c,.62):0x392c25,lower=cam?tint(c,.81):tint(c,.66),hide=ox?0x64402a:0x573427,tc=pick([0x863d2f,0x476268,0x78603f,0xbf703f])
 let h=cam?1.463:ox?1.047:1.108,step=sign(),snout
 group(x,y,z,a,size,()=>{
  pHide([[h+.109,-.856,.184,.141],[h+.077,-.699,.33,.314],[h,-.414,.355,.364],[h-.026,.06,.362,.401],[h+.012,.388,.345,.422],[h+.07,.616,.301,.38],[h+.142,.761,.205,.223]],c,12)
  for(let j of [-1,1])for(let i of [-1,1]){
   let s=step*i*(cam?1:j)*r(.11,.255),xo=.198*i,heel=j*.576+s
   let hip=[xo,h+.065,j*.501],thigh=[xo,h-.302,j*.523+.119+s*.23],knee=[xo,h*.46,j*(j<0?.696:.559)+s*.68],fet=[xo,.181,heel-.067]
   beam(hip,thigh,j<0?.188:.169,c,.125,7)
   beam(thigh,knee,.131,c,.079,6)
   orb(...knee,.082,.112,.086,lower,5,3)
   beam(knee,fet,.058,lower,.049,6)
   orb(...fet,.059,.076,.066,lower,5,3)
   beam(fet,[xo,.063,heel],.061,lower,.063,6)
   if(cam)orb(xo,.065,heel+.041,.092,.071,.128,mane,6,3)
   else if(ox)for(let d of [-1,1])orb(xo+.038*d,.065,heel+.037,.044,.075,.092,pBoot,5,3)
   else{post(xo,.001,heel+.019,.103,.086,pBoot,.064,7);post(xo,.114,heel-.043,.11,.061,tint(c,1.38),.054,6)}
  }
  let hh=h+(cam?.941:ox?.333:.626)
  if(cam){
   // S-shaped neck and hanging wool on the throat of a Bactrian camel.
   pHide([[h+.163,.418,.314,.303],[h-.013,.702,.261,.287],[h+.007,.969,.211,.223],[h+.277,1.148,.151,.173],[hh-.209,1.114,.131,.132],[hh-.046,1.177,.115,.102]],c,10)
   for(let i=0;i<12;i++){
    let z0=.645+.045*i,yy=h-.18+.34*(i/12)**2
    tri([-.164,yy+.089,z0],[.164,yy+.089,z0],[.096*sin(i),yy-r(.16,.32),z0+.065],tint(mane,r(.93,1.38)))
    for(let j of [-1,1])tri([j*.153,yy+.114,z0-.11],[j*.166,yy+.17,z0+.061],[j*.118,yy-r(.104,.218),z0+.036],tint(c,r(.59,.78)))
   }
   for(let j of [-1,1]){
    orb(0,h+.349,j*.361,.239,.361,.288,c,7,5)
    orb(0,h+.642,j*.361,.152,.11,.177,tint(c,.75),6,3)
   }
  }else{
   pHide([[h+.167,.403,.278,.313],[h+.199,.668,.247,.298],[h+(hh-h)*.767,.824,.146,.201],[hh+.022,.981,.113,.144]],c,10)
   if(!ox)for(let j=0;j<15;j++){
    let t=j/14,z0=.326+.654*t,s=h+.413+.389*t**.83
    tri([.035,s,z0],[.116,s-.041,z0+.079],[.142,s-r(.177,.327),z0+.021],mane)
    tri([-.054,s,z0],[.027,s,z0+.064],[-.078,s-.249,z0+.026],mane)
   }
   beam([0,h+.361,.34],[0,hh+.138,.917],.095,mane,.086,7)
  }
  let zz=cam?1.172:.974,nose=zz+(cam?.389:.397),ny=hh-(cam?.069:ox?.229:.312)
  let cc=donkey?tint(c,1.51):tint(c,.78)
  pHide([[hh-.018,zz-.108,.09,.127],[hh,zz+.021,.162,.178],[hh-.037,zz+.166,.14,.153],[ny+.056,nose-.083,.103,.117],[ny,nose,.119,.104],[ny-.021,nose+.075,.086,.069]],[c,c,c,cc,cc],10)
  orb(0,hh-.113,zz+.043,.156,.153,.176,c,8,4)
  beam([0,ny+.061,nose-.092],[0,ny+.025,nose-.052],.129,hide,.131,9)
  let brow=[0,hh+.136,zz+.048]
  for(let i of [-1,1]){
   let ear=[i*.183,hh+(cam?.247:donkey?.484:.334),zz-.076]
   beam([i*.077,hh+.092,zz+.004],ear,.068,c,.018,6)
   tri([i*.08,hh+.159,zz+.048],[i*.134,hh+.167,zz+.022],ear,mane)
   if(ox){
    beam([i*.082,hh+.123,zz],[i*.356,hh+.257,zz+.028],.075,0xd6b37d,.057,6)
    beam([i*.356,hh+.257,zz+.028],[i*.389,hh+.441,zz-.041],.06,0x987650,0,6)
   }
   let eye=[i*.142,hh+.027,zz+.122]
   orb(...eye,.027,.031,.041,pHair,6,3)
   orb(i*.159,hh+.037,zz+.139,.012,.011,.012,paper,4,2)
   orb(i*.096,ny+.013,nose+.032,.019,.022,.024,pHair,5,2)
   rod(i*.101,ny-.031,nose+.064,i*.071,ny-.059,nose-.073,.011,pBoot,.008,3)
   let cheek=[i*.147,hh-.033,zz-.023],ring=[i*.132,ny+.046,nose-.083]
   if(opts.pasture)continue
   beam(cheek,ring,.021,hide)
   beam(cheek,brow,.026,hide)
   orb(...ring,.032,.035,.034,gold,5,3)
   if(!cam){
    beam(ring,[i*.307,h+.208,.416],.015,hide)
    beam([i*.307,h+.208,.416],[i*.304,h+.349,-.209],.014,hide)
   }
  }
  snout=[-.13,ny+.046,nose-.083]
  let tail=[0,h+.14,-.812],hinge=[.068*step,h-.41,-1.021],end=[.184*step,max(.18,h-1.026),-1.094]
  beam(tail,hinge,cam||ox?.039:.097,cam||ox?lower:mane,cam||ox?.024:.112,7)
  beam(hinge,end,cam||ox?.025:.123,mane,.04,7)
  if(cam||ox)beam(pMix(hinge,end,.656),end,.078,mane,.023,6)
  for(let i=0;i<5;i++)beam(pMix(hinge,end,.675),[end[0]+i*.023-.043,end[1]-.137,end[2]+.047*sin(i)],.021,mane,0,4)
  if(opts.pasture)return
  // Cloth saddle blanket with contrasting edging, cinch and pack frames.
  for(let i of [-1,1]){
   let edge=[i*.355,h+.12,-.049]
   quad([0,h+.416,-.491],[0,h+.447,.408],[i*.373,h+.17,.36],[i*.358,h+.154,-.516],tc)
   quad([i*.358,h+.154,-.516],[i*.373,h+.17,.36],[i*.377,h-.027,.346],[i*.358,h-.044,-.521],tc)
   beam([i*.364,h-.044,-.521],[i*.377,h-.027,.346],.029,0xc39454)
   beam(edge,[i*.312,h-.259,-.049],.044,hide)
   beam([i*.312,h-.259,-.049],[0,h-.462,-.049],.044,hide)
   if(load){
    let s0=cam?.633:.551
    box(i*.371,h+.139,-.033,.138,.509,.852,stain)
    for(let side of [-1,1])rod(i*.443,h-.183,.35*side,i*.291,h+.681,.275*side,.042,wood)
    const base=opts.cargo?[tan,0xac824c,0xa88968,0x947559,0xc9a56e,0x745633][opts.cargo]:tan
    box(i*.494,h+.072,-.017,.413,s0,.729,base)
    for(let j of [-1,1]){
     box(i*.494,h+.072+j*.197,-.017,.434,.061,.757,hide)
     box(i*.494,h+.072,j*.241-.017,.435,s0+.012,.061,hide)
     rod(i*.46,h+.072+s0/2,j*.234,i*.214,h+.567,j*.284,.031,stain)
    }
    let type=opts.cargo
    if(!type)orb(i*.494,h+s0*.568,-.029,.194,.151,.356,tint(tan,1.18),7,4)
    else{
     // Thin bamboo coils and the folded lip of the carrying baskets.
     for(let j=0;j<6;j++)box(i*.701,h-.109+j*.073,-.022,.017,.016,.729,tint(base,1.31))
     if(type===1||type===3||type===5){
      let c=type===1?0xc3a073:type===3?0x736558:0x7a583c
      for(let j=0;j<2;j++){
       let Y=h+.416+j*.135,Z=-.237+.409*j
       orb(i*.494,Y,Z,.194,.191,.243,c,7,4)
       for(let q of [-1,1])rod(i*.693,Y-.041,Z+q*.148,i*.535,Y+.163,Z+q*.091,.015,stain)
      }
     }else{
      for(let j=-1;j<=1;j++){
       let X=i*(.483+.121*j),Y=h+.478-.042*abs(j)
       rod(X,Y,-.569,X,Y,.412,.099,j===0?0x826843:0x9a7643,.098,9)
       for(let q of [-1,1])rod(X,Y,q*.238,X,Y,q*.238+.038,.108,stain,.109,9)
      }
     }
     for(let q of [-1,1])rod(i*.719,h+.043,.219*q,i*.61,h+.587,.21*q,.021,hide)
    }
    for(let j of [-1,1])rod(i*.669,h-.112,.315*j,i*.708,h+.232,-.316*j,.019,stain)
   }
  }
  if(!cam){
   orb(0,h+.418,-.064,.291,.087,.364,hide,8,4)
   for(let k of [-1,1])orb(0,h+.485,k*.274-.054,.279,.092,.078,mane,6,3)
  }
  if(opts.cargo&&opts.cargo!==2&&opts.cargo!==4){
   let c=opts.cargo===5?0x65503d:opts.cargo===1?0x6a7060:0x9d6e43
   orb(0,h+.636,-.104,.492,.233,.377,c,8,5)
   for(let q of [-1,1]){
    let top=[0,h+.87,q*.207-.097]
    for(let j of [-1,1]){
     let mid=[j*.35,h+.789,q*.216-.097]
     beam(top,mid,.022,reed);beam(mid,[j*.616,h+.473,.229*q-.088],.022,tan)
    }
   }
  }
  if(opts.rider){
   let mode=typeof opts.rider==='string'?opts.rider:'scholar'
   let hands=human(0,h-.266,-.056,0,mode,opts.outfit,{size:.943,pose:'ride',lean:.066,...opts.riderPose})
   for(let i of [-1,1])beam(hands[i===1?1:0],[.13*i,ny+.046,nose-.083],.011,stain)
  }
 })
 return pToParent(x,y,z,a,size)(snout)
}
function wheel(x,y,z,s){
 let dir=Math.sign(x)||1,pt=(u,f,d=0)=>[x+dir*d,y+s*f*cos(u),z+s*f*sin(u)]
 for(let k=0;k<20;k++){
  let a=k*T/20,b=(k+1)*T/20
  for(let i of [-1,1]){
   quad(pt(a,.879,i*.052),pt(b,.879,i*.052),pt(b,1,i*.052),pt(a,1,i*.052),i===1?wood:stain)
   quad(pt(a,.981,i*.058),pt(b,.981,i*.058),pt(b,1,i*.058),pt(a,1,i*.058),pBoot)
  }
  quad(pt(a,1,.061),pt(b,1,.061),pt(b,1,-.061),pt(a,1,-.061),pBoot)
  quad(pt(a,.879,.052),pt(b,.879,.052),pt(b,.879,-.052),pt(a,.879,-.052),stain)
  beam(pt(a,.111),pt(a,.913),.037,cedar,.027)
 }
 rod(x-.166,y,z,x+.166,y,z,.153,wood,.153,9)
 rod(x+.134*dir,y,z,x+.216*dir,y,z,.123,stain,.097,8)
 rod(x+.191*dir,y,z,x+.252*dir,y,z,.07,0x71502e,.067,6)
}
function cart(x,z,a,covered=false,opts={}){
 group(x,opts.y||0,z,a,opts.size||1,()=>{
  box(0,.754,0,1.624,.162,2.372,stain)
  box(0,.692,0,2.119,.178,.184,wood)
  for(let i=0;i<10;i++)box(.16*(i-4.5),.855,0,.152,.046,2.379,tint(tan,1.015-.1*(i%2)))
  for(let j of [-1,1]){
   wheel(j*.96,.711,0,.707)
   rod(j*.714,.747,-1.111,j*.502,1.076,3.586,.097,wood,.071)
   for(let k=0;k<3;k++)box(j*.786,.926+k*.144,0,.079,.136,2.36,k%2?tan:cedar)
   for(let k of [-1,0,1])box(j*.825,1.012,1.087*k,.058,.574,.081,wood)
   for(let k of [-1,1])box(0,1.039,1.136*k,1.561,.323,.073,cedar)
  }
  if(covered){
   canopy(0,1.175,0,1.644,2.351,0xcfad78,.414)
   for(let i of [-1,1])for(let k of [-1,0,1])box(.813*i,1.337,k*1.109,.088,.596,.075,stain)
   box(0,1.547,-1.146,1.592,.756,.036,tint(reed,.82))
   for(let i of [-1,1])rod(i*.75,1.256,1.148,i*.427,2.136,1.148,.192,cream,.174,7)
   basket(.247,.88,.71,1)
  }else{
   for(let i=0;i<3;i++)for(let j of [-1,1]){
    let u=j*.361,v=(i-1)*.696
    orb(u,1.134,v,.397,.255,.38,tint(reed,r(.86,1.08)),7,4)
    post(u,1.337,v,.105,.047,stain,.074)
   }
   for(let j of [-1,1]){
    orb(.044,1.477,.342*j,.398,.224,.392,tint(reed,.93),7,4)
    rod(-.765,1.212,-.814*j,.749,1.227,.805*j,.028,dark)
   }
  }
  let muzzle=animal(0,0,2.778,0,false,1,{ox:opts.ox})
  for(let i of [-1,1])rod(i*.502,1.076,3.543,i*.16,1.47,3.21,.056,hideCart())
  function hideCart(){return 0x503221}
  rod(-.188,1.471,3.203,.188,1.471,3.203,.061,stain)
  let hands=human(1.153,0,2.866,.07,'lead',opts.outfit)
  beam(hands[0],[-muzzle[0],muzzle[1],muzzle[2]],.015,stain,.015,3)
  if(opts.tandem){
      animal(-1.23,.012,2.69,.012,false,.91,{donkey:true})
      rod(-1.66,1.263,3.13,.393,1.463,3.158,.067,wood)
      rod(-1.598,1.252,3.126,-.784,.994,1.066,.019,stain)
      rod(-.818,1.316,3.126,-.645,.964,1.013,.019,stain)
  }
 })
}
function chair(x,z,a,opts={}){
 group(x,opts.y||0,z,a,opts.size||1,()=>{
  const incline=opts.slope||(()=>0)
  let c=opts.color||0x863f2d,tex=opts.fabric||0xd7ad72
  box(0,.621,0,1.11,.141,1.327,stain)
  box(0,1.026,0,1.073,.741,1.286,c)
  for(let i of [-1,1]){
   for(let j of [-1,1]){
    box(.52*i,1.426,.624*j,.091,1.671,.083,stain)
    box(.52*i,1.341,.624*j,.104,.078,.107,gold)
   }
   box(i*.527,1.663,0,.052,.68,1.22,0x46352e)
   box(0,1.673,i*.624,1,.726,.045,0x623a28)
   for(let l=-4;l<=4;l++){
    box(i*.57,1.676,.119*l,.027,.639,.029,tan)
    box(.099*l,1.666,i*.654,.024,.673,.021,tan)
   }
   for(let k of [1.393,1.637,1.911]){
    box(i*.58,k,0,.034,.039,1.247,tan)
    box(0,k,i*.669,1.035,.036,.029,tan)
   }
   for(let k of [.707,1.272,2.074]){
    box(.54*i,k,0,.073,.086,1.48,stain)
    box(0,k,.653*i,1.197,.081,.069,stain)
   }
   // Drawn-back side curtains, tasseled valances and finials.
   for(let j of [-1,1]){
    let A=[.61*i,2.053,.091*j],B=[.604*i,2.078,.572*j],Q=[.62*i,1.43,.52*j]
    tri(A,B,Q,tex)
    tri(A,[.609*i,1.907,.043*j],Q,tint(tex,.803))
    beam(Q,[.618*i,1.418,.349*j],.022,lac)
    post(.632*i,1.773,j*.696,.379,.027,stain)
    orb(.634*i,1.756,j*.696,.061,.073,.061,gold,6,3)
    post(.634*i,1.521,j*.696,.203,.052,lac,.023,5)
   }
   box(.614*i,1.068,0,.051,.039,1.378,gold)
   if(opts.slope){
    for(let j of [-1,1])rod(.262*i,1.342,0,.262*i,1.342+incline(2.24*j),2.24*j,.057,dark,.057,7)
   }else rod(.262*i,1.342,-2.24,.262*i,1.342,2.24,.057,dark,.057,7)
   for(let j of [-1,1]){
    rod(.248*i,1.349+incline(.757*j),.757*j,.482*i,.671,.668*j,.041,wood)
    rod(.262*i,1.341+incline(2.08*j),2.08*j,.262*i,1.341+incline(2.209*j),2.209*j,.062,tan)
   }
   human(0,incline(i*1.604),i*1.604,0,'bearer',opts.uniform||blue,{size:1,hat:'wrap',stride:i*.132,hands:opts.slope?[-1,1].map(side=>[side*.26,1.341+incline(i*1.604+.287)-incline(i*1.604),.287]):null})
  }
  // Light silk canopy with a rounded crown, braided edges and raised corners.
  let L=[[-1,-1],[-1,0],[-1,1],[0,1],[1,1],[1,0],[1,-1],[0,-1]]
  let pt=(i,k)=>{let [j,l]=L[i%8];return [.735*j*k,2.148+.344*(1-k*k)+.101*abs(j*l)*k**4,.796*l*k]}
  let tc=opts.roof||0x3e5050
  for(let j=0;j<8;j++){
   tri(pt(j,0),pt(j,.61),pt(j+1,.61),tc)
   quad(pt(j,.61),pt(j,1),pt(j+1,1),pt(j+1,.61),tc)
   beam(pt(j,1),pt(j+1,1),.043,wood)
   if(!(j%2)){
    beam(pt(j,1),pt(j,.61),.031,tan)
    beam(pt(j,.61),pt(j,0),.027,tan)
   }
  }
  post(0,2.483,0,.146,.084,gold,.043)
  orb(0,2.632,0,.061,.074,.061,gold,7,3)
 })
}
