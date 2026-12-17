// Miniatures for the Bian River scroll. The local forward axis is +Z.
const robes=[0xb74935,0x954337,0xda9a42,0x805a4a,0xb9aa89,0xf5deb4,0x477c77,0x678f96,0x384f56,0x374f68,0xa26a49,0x99ad82,0x977d62,0xcfb287,0x7a9f87,0xeee1c5,0x91768e]
const pLinen=[0xd5c5a0,0xd9ad7e,0x89959a,0xd7be94,0xeee0c1,0xb99a7a,0xb4b29b]
const pSash=[0x61392b,0x984534,0x443730,0x37484b,0x3a3232]
const pSKIN=[0xdea377,0xf0bc89,0xe7ad80,0xefbc90,0xdd9e71]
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
// Oblong cheeks, drawn brows, folded hair and Song-style headwear.
// Variant indices depend on placement and consume no scene randomness.
function pHead(look,chin,skin,hair,hat,fem,kid,beard,id){
 group(0,1.496,chin,look,kid?1.157:1,()=>{
  let monk=hat==='bald',old=hair!==pHair,slim=fem?.935:kid?1.055:1
  let rose=fem?0xb94d3e:0x975343,brow=old?0x655a4d:0x3d2a22,lip=fem?.024:.028
  const cheek=[[-.108,.034,.046,.046],[-.084,.072,.081,.031],[-.038,.102,.111,.018],[.012,.113,.122,.007],[.077,.112,.125,.002],[.132,.091,.099,-.005],[.161,.05,.062,-.008]]
  pShell(cheek.map(([y,x,z,w])=>[y,x*slim,z,w]),[tint(skin,.93),skin,skin,skin,skin,skin],12,monk,true)
  for(let i of [-1,1]){
   let g=(x,y,z)=>[x*i*slim,y,z]
   // The lid and iris rest on the same two cheek facets.
   let e=kid?.004:fem?.002:0
   tri(g(.018,.03,.126),g(.055,.041,.115),g(.047,.032,.118),brow)
   tri(g(.055,.041,.115),g(.083,.031,.094),g(.047,.032,.118),brow)
   quad(g(.016,.005,.127),g(.044,.014+e,.121),g(.071,.011,.104),g(.043,-.006-e,.121),0xffe3bc)
   tri(g(.015,.004,.128),g(.042,.017+e,.122),g(.047,.011+e,.121),brow)
   quad(g(.042,.017+e,.122),g(.078,.015,.1),g(.064,.009,.11),g(.044,.009,.122),brow)
   quad(g(.032,.011+e,.125),g(.052,.011+e,.12),g(.05,-.005-e,.12),g(.034,-.004-e,.125),0x342420)
   tri(g(.035,.009,.126),g(.042,.009,.125),g(.036,.003,.126),paper)
   tri([0,.016,.13],g(.015,-.029,.128),[0,-.025,fem?.147:.152],tint(skin,i>0?.93:1.04))
   tri(g(.015,-.029,.128),[0,-.034,.13],[0,-.025,fem?.147:.152],tint(skin,.77))
   tri([0,-.054,.127],g(.01,-.049,.126),g(lip,-.051,.121),rose)
   tri([0,-.054,.127],g(lip,-.051,.121),[0,-.062,.123],rose)
   orb(...g(.111,-.001,.006),.018,.033,.026,tint(skin,.97),5,3)
   if(fem&&!kid){
    rod(...g(.119,-.025,.011),...g(.117,-.056,.014),.004,gold,.003,3)
    orb(...g(.117,-.063,.014),.009,.013,.009,paper,4,2)
   }
   if(beard)quad([0,-.037,.132],g(.035,-.041,.125),g(.061,-.07,.1),g(.026,-.049,.129),hair)
  }
  if(beard===2||old&&!monk){
   pShell([[-(old?.226:.166),.009,.009,.113],[-.119,.035,.03,.094],[-.086,.047,.043,.073]],hair,6,false)
  }
  if(!monk){
   // A swept hairline follows the temples and dips to the nape.
   const cap=(j,n)=>{
    let a=T*j/14,w=cos(a),v=rampHair(w),r=sin(a)
    let [y,x,d,z,t]=[
     [.077-.137*(1-v)-.009*cos(a*3),.111,.131,-.009,0],
     [.114-.066*(1-v),.124,.143,-.008,.105],
     [.164-.031*(1-v),.09,.107,-.008,.26],
     [.182,.045,.051,-.019,.38]][n]
    return [sin(a+t)*x*slim,y,z+cos(a+t)*d+(n?0:.01*v)]
   }
   function rampHair(q){return min(1,max(0,(q+.029)*1.65))}
   for(let j=0;j<14;j++){
    const color=tint(hair,[1,1.134,.921,1.08][j%4])
    for(let n=0;n<3;n++)quad(cap(j,n),cap(j+1,n),cap(j+1,n+1),cap(j,n+1),color)
    tri(cap(j,3),cap(j+1,3),[0,.188,-.021],hair)
   }
   for(let i of [-1,1]){
    tri([.071*slim*i,.083,.098],[.11*slim*i,.049,.051],[.102*slim*i,-.029,.059],hair)
    tri([.039*slim*i,.091,.128],[.105*slim*i,.043,.07],[.099*slim*i,.017,.071],hair)
   }
  }
  if(hat==='straw'){
   pShell([[.079,.309,.306],[.093,.311,.31],[.217,.091,.091],[.233,.049,.047]],[0x86542f,0xe2be78,0x956034],12)
   for(let i=0;i<12;i++){
    let a=T*i/12
    tri([.051*sin(a),.232,.051*cos(a)],[.309*sin(a+.02),.097,.308*cos(a+.02)],[.309*sin(a),.097,.308*cos(a)],0xb3894c)
   }
   for(let i of [-1,1])tri([i*.117,.105,.007],[i*.142,.097,.029],[0,-.136,.089],stain)
  }else if(hat==='futou'||hat==='official'||hat==='guard'){
   const high=hat==='official',c=hat==='guard'?0x4b4338:0x2a2a2c
   pShell([[.054,.127,.147],[.082,.133,.15],[.144,.124,.144,-.013],[.203,.105,.111,-.033],[.216,.067,.073,-.041]], [tint(c,1.35),c,c,c],10)
   for(let i of [-1,1]){
    let L=high?.386:hat==='guard'?.143:.188,H=high?.104:-.017
    quad([i*.062,.103,-.097],[i*.084,.148,-.11],[i*L,H+.03,-.194],[i*L,H,-.194],c)
    if(!high)tri([i*.081,.136,-.105],[i*L,H+.03,-.19],[i*(L+.012),H-.073,-.196],c)
   }
  }else if(hat==='wrap'){
   pShell([[.065,.127,.144],[.096,.134,.154],[.152,.118,.138,-.013],[.188,.074,.077,-.031]],[0xc6ad87,0xeddfbf,0xffe9c4],9)
   for(let j of [-1,1])tri([-.042,.147,-.12],[.04,.129,-.149],[j*.081,-.098,-.17],cream)
  }else if(!monk){
   if(kid){
    for(let i of [-1,1]){
     orb(i*.083,.157,-.029,.056,.053,.056,hair,6,3)
     tri([i*.108,.14,-.087],[i*.078,.126,-.079],[i*.137,.028,-.111],lac)
    }
   }else if(fem){
    const y=[.208,.178,.141][id%3],z=[-.055,-.09,-.134][id%3]
    orb(0,y,z,.109,.082,.081,hair,8,4)
    rod(-.127,y-.018,z,.136,y+.022,z,.009,gold,.006,4)
    const hue=[lac,0xdf9762,0xf7e8c4,0x9cc4ac][id%4]
    for(let i=0;i<5;i++)orb(.092+.022*cos(i*T/5),y+.008+.022*sin(i*T/5),z+.041,.018,.017,.019,hue,4,2)
    orb(.092,y+.008,z+.059,.012,.012,.013,gold,5,2)
    for(let j of [0,1]){
     rod(.129+j*.015,y+.016,z,.13+j*.015,y-.09-j*.028,z,.0034,0xd7ac53,.003,3)
     orb(.13+j*.015,y-.09-j*.028,z,.007,.01,.007,cream,4,2)
    }
   }else{
    pShell([[.159,.051,.049,-.036],[.193,.06,.058,-.039],[.211,.06,.059,-.039],[.241,.057,.059,-.046],[.261,.032,.035,-.047]],[hair,id%2?0xb79960:0x9d5d36,hair,hair],7)
    rod(-.089,.202,-.048,.076,.216,-.048,.006,stain,.004,3)
   }
  }
 })
}
// Draped sleeves follow one continuous bent centre line. Parallel transport
// avoids twisting the cuff when figures reach across their body.
function pSleeve(a,b,c,body,trim,skin,wide,fem){
 const minus=(A,B)=>A.map((x,i)=>x-B[i]),dot=(A,B)=>A.reduce((s,v,j)=>s+v*B[j],0)
 const unit=v=>{let l=Math.hypot(...v)||1;return v.map(t=>t/l)}
 const cross=([x,y,z],[v,w,d])=>[y*d-z*w,z*v-x*d,x*w-y*v]
 let side=Math.sign(a[0]),k=wide?(fem?1:1.04):.83
 let sag=(wide?.109:.038)*Math.min(1,Math.hypot(c[2]-b[2],c[0]-b[0])*4+.15)
 let sh=[a[0]*.72,a[1]+.034,a[2]]
 let rows=[
  [sh,.067,0,body],
  [pMix(a,b,.087),.108,.004,body],
  [pMix(a,b,.77),.123,.64*sag,body],
  [b,.133,.98*sag,body],
  [pMix(b,c,.26),.128,sag,body],
  [pMix(b,c,.634),.121,sag*.91,body],
  [pMix(b,c,.727),.124,sag*.88,trim],
  [pMix(b,c,.727),.08,.027,tint(trim,.68)],
  [pMix(b,c,.802),.069,.014,0xf4e5c7],
  [pMix(b,c,.823),.042,0,0xd5c2a1],
  [pMix(b,c,.964),.047,0,skin],
  [pMix(b,c,1.057),.046,0,skin],
  [pMix(b,c,1.175),.029,0,tint(skin,.962)],
 ]
 let u=[1,0,0],prev,axis=[0,-1,0]
 for(let j=0;j<rows.length;j++){
  let [o,r,drop,t]=rows[j]
  if(j<=4){
   axis=unit(minus(rows[j+1][0],rows[Math.max(j-1,0)][0]))
   if(Math.abs(dot(axis,u))>.983)u=Math.abs(axis[2])<.85?[0,0,1]:[0,1,0]
   const d=dot(u,axis);u=unit(minus(u,axis.map(t=>t*d)))
  }
  const v=cross(axis,u),points=[]
  for(let m=0;m<7;m++){
   let ang=T*m/7,dx=cos(ang),dy=sin(ang)*(j>8?.76:1),scale=j<8?k:1
   let q=o.map((w,i)=>w+scale*r*(dx*u[i]+dy*v[i]))
   q[1]-=drop*(1-.48*(dx*u[1]+dy*v[1]))
   points.push(q)
  }
  for(let m=0;m<7;m++){
   let f=(m+1)%7
   if(prev)quad(prev[m],prev[f],points[f],points[m],t)
   if(j===rows.length-1)tri(points[m],points[f],pMix(b,c,1.217),skin)
  }
  prev=points
 }
 let thumb=pMix(b,c,.991);thumb[0]-=.034*side;thumb[1]+=.023
 orb(...thumb,.024,.027,.026,tint(skin,1.02),4,2)
 let fold=pMix(b,c,1.023),v=cross(axis,u)
 for(let j of [-1,1]){
  let g=fold.map((w,i)=>w+j*.015*u[i]+.035*v[i])
  tri(g,g.map((w,i)=>w+.004*u[i]),g.map((w,i)=>w+.047*axis[i]-.008*v[i]),tint(skin,.74))
 }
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
 let cl=outfit??(fem?pick([0xb8553a,0x9a749d,0xe6ad7b,0x69a698,0xb7c9a1,0xce6649,0xe2aa8f]):workman?pick(pLinen):guard?pick([0x643227,0x435960]):monk?0xab7941:noble?pick([blue,cream,0xbb8d74,0x688585,0xd5be99]):pick(robes))
 let skin=pick(pSKIN),sash=pick(pSash),leg=pick(pLinen),hair=(!kid&&!fem&&!guard&&r()<.073)?0x79736d:pHair
 let hat=opts.hat||(monk?'bald':guard?'guard':fem||kid?'bun':noble?pick(['futou','official']):workman?pick(['bun','wrap','wrap','straw','straw','bun']):pick(['bun','wrap','futou','futou','bun','straw','bun','futou']))
 let look=opts.turn??r(-.43,.43),beard=opts.beard??(kid||fem||monk?0:pick([0,0,0,1,2]))
 if(fem||kid)skin=[0xf8ccb1,0xffd8ba,0xf4c49e,0xffd3b2][stats.people%4]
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
   group(xx,yy-.095,zz+(kneel?-.051:.046),kneel?p:0,1,()=>pShell([[.003,.075,.144],[.023,.081,.151],[.076,.077,.142],[.123,.061,.078,-.043]],[0x857057,pBoot,pBoot],7,true,true))
  }
  // Inner skirt pleats and overcoat. Thin binding follows the bottom hem.
  let lowY=ride?.584:low?.15:short?r(.436,.613):r(.109,.176)
  let id=stats.people
  let rad=ride?.412:low?.289:short?.249:fem?.331:.292,rz=ride?.274:low?.314:.191+abs(stride)*.62,offset=low?.211:-.024
  let skirt=fem?pick([0xb0523a,0x416a69,0x82738a,0xd39146,0x49627a]):cl
  let trim=guard?0x9a7147:short?tint(cl,.701):tint(cl,.632)
  let accent=fem?0xf6ddb5:noble?0xd9b77b:trim
  let bottom=waist-.129,width=fem?.164:.183,swivel=low||ride?0:stride*.152
  let rings=[[lowY,rad,rz,offset,swivel,.072,-.05],[lowY+.017,rad,rz,offset,swivel,.072,-.05],
   [lowY+.041,rad*.993,rz*.991,offset,swivel,.07,-.04],
   [pMix([lowY],[bottom],.66)[0],rad*.47+.113,rz*.47+.091,offset*.49,swivel*.41,.049,.039],
   [bottom,.205,.157,0,0,.035,.095],[waist,width,.141]]
  pShell(rings,[trim,accent,skirt,skirt,skirt],fem?16:12,false,true)
  if(fem&&!ride&&!low){
   // The long open beizi hangs over a contrasting pleated skirt.
   const outer=(j,h)=>{
    let [u,w,d,z=0,x=0]=rings[h],theta=.43+.12*(5-h)/5+j/12*(T-.86-.24*(5-h)/5)
    return [x+sin(theta)*(w+.012),u+.035*(1-h/5),z+cos(theta)*(d+.016)]
   }
   for(let j=0;j<12;j++)for(let l of [1,3,4]){
    let k=l===1?3:l+1
    quad(outer(j,l),outer(j+1,l),outer(j+1,k),outer(j,k),j===0||j===11?tint(cl,.882):cl)
    if(j===0||j===11){
     let a=j===0?0:12
     quad(outer(a,l),outer(a,l).map((v,i)=>v+(i===0?.025*(j?1:-1):0)),outer(a,k).map((v,i)=>v+(i===0?.025*(j?1:-1):0)),outer(a,k),trim)
    }
   }
  }
  // Overlapping cross collar, silk inner edge, flat cloth waist tie.
  let chest=fem?.189:.203
  pShell([[waist-.059,width+.012,.142],[waist+.069,width,.139,lean*.108],[1.186+dh,chest,.148,lean*.701],[1.279+dh,chest+.008,.129,lean*.935],[1.331+dh,.159,.108,lean],[1.361+dh,.092,.091,lean]],cl,10)
  let lapel=fem?0xffe9ca:pick([cream,0xe5d2af,tint(cl,.61)])
  let turn=[0,1.161+dh,.158+lean*.69]
  for(let side of [-1,1]){
   let collar=[[side*.08,1.376+dh,.056+lean],[side*.089,1.324+dh,.105+lean],[side*.052,1.249+dh,.147+lean*.856],turn]
   if(side<0)collar.push([.088,1.053+dh*.63,.137+lean*.338],[width*.81,waist+.033,.09+lean*.091])
   for(let j=1;j<collar.length;j++){
    let a=collar[j-1],b=collar[j]
    pBand(a,b,.036,trim)
    let edge=q=>[q[0]-.011*side,q[1]+.006,q[2]+.006+(side<0?.004:0)]
    pBand(edge(a),edge(b),.017,lapel)
   }
  }
  pShell([[waist-.041,width+.026,.161],[waist-.027,width+.026,.161],[waist+.028,width+.019,.158,lean*.072],[waist+.041,width+.019,.157,lean*.096]],[tint(sash,.862),sash,tint(sash,1.17)],10,false)
  if(mode==='vendor'||mode==='farmer'||mode==='porter'){
   quad([-.126,waist-.026,.145],[.126,waist-.026,.145],[.157,.494,.212],[-.157,.494,.212],0x43585c)
  }else if(!low&&!ride){
   orb(.091,waist,.143,.036,.033,.031,sash,5,2)
   for(let j of [-1,1]){
    let a=[.091,waist,.152],b=[.097+.021*j,waist-.169,.166],e=[.102+.041*j,waist-.278-.055*j,.198]
    pBand(a,b,.018,sash);pBand(b,e,.017,tint(sash,.913))
    if(fem||noble)orb(...e,.014,.018,.014,j<0?gold:0x98b093,4,2)
   }
  }
  rod(0,1.322+dh,shoulderZ,0,1.455+dh,headZ,fem?.058:.069,skin,fem?.052:.06,7)
  group(0,dh,0,0,1,()=>pHead(look,headZ,skin,hair,hat,fem,kid,beard,id))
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
   let sh=[i*(fem?.169:.183),1.259+dh,lean],hand=hands[i>0?1:0],dist=Math.hypot(...sh.map((v,j)=>hand[j]-v))
   let vec=hand.map((v,j)=>(v-sh[j])/(dist||1)),aim=[i*.69,-.841,-.574]
   let proj=aim.reduce((v,u,j)=>v+u*vec[j],0),axis=aim.map((v,j)=>v-proj*vec[j])
   let slack=sqrt(max(0,.289**2-dist**2*.25)),length=Math.hypot(...axis)||1
   let elbow=pMix(sh,hand,.5).map((q,j)=>q+axis[j]*slack/length)
   pSleeve(sh,elbow,hand,cl,trim,skin,!short,fem)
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
