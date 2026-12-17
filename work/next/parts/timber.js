// One family of timber bays. Dimensions refer to the column centre lines.
// All panel details are actual vertices so the exported model retains them.
function timberPanel(x,y,z,w,h,c){
 quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c)
}
function timberBand(A,B,height,c,offset=0){
 const edge=(P,h)=>[P[0],P[1]+h,P[2]]
 quad(edge(A,offset),edge(B,offset),edge(B,offset-height),edge(A,offset-height),c)
}
function timberBend(t){return t*(.43+.57*t)}
function roof(y,w,d,rise,tc,hip=.65,orn=false,style={}){
 const a=w/2,b=d/2,small=w<3,far=style.far||small,straw=style.thatch
 const wu=style.tower||small||style.wu
 const xie=hip>0&&!wu&&!straw
 const vHip=xie?.4:1
 const depth=hip?min(b*(xie?.87:hip),a*.79):0
 const g=a-depth*vHip
 const lift=rise*(hip?(wu?.204:.194):straw?.067:.103)
 const trim=tint(tc,straw?.84:1.28),ridge=tint(tc,.78)
 const width=v=>a-depth*min(v,vHip)
 const shell=(i,j,x,v,side=false)=>{
  const L=width(v),Y=y+rise*timberBend(v)
  const corner=lift*(1-v)*pow(max(0,(x/L-.47)/.53),2.6)
  return [i*x,Y+corner,j*b*(1-v),side?j*b*(1-v):i*x,side?v*depth:b*v]
 }
 const cap=(i,j,v)=>shell(i,j,width(v),v)
 const uv=(i,j,v,t)=>{
  const P=shell(i,j,width(v),v,true)
  P[1]-=lift*(1-v)*(1-t*t*t);P[2]*=t;P[3]=P[2]
  return P
 }
 const segments=far?[0,.4,.72,1]:[0,.185,.4,.61,.81,1]
 const grid=far?[0,.66,1]:[0,.48,.754,.9,1]
 const eave=(A,B)=>{
  if(small){beam(A,B,.069,ridge);return}
  timberBand(A,B,straw?.23:.191,straw?trim:stain)
  timberBand(A,B,.052,straw?tan:trim,.012)
  let D=[A[0],A[1]-.16,A[2]],E=[B[0],B[1]-.16,B[2]]
  if(!far)beam(D,E,.051,straw?stain:0x805338)
  else beam(A,B,.063,ridge)
 }
 const tileEnd=(P,n,sgn,brite)=>{
  // Round ceramic drip ends on the visible edge of the eave.
  let prev,Q=[...P]
  Q[1]-=.028;Q[n]+=.027*sgn
  for(let k=0;k<6;k++){
   let A=k*T/6,C=[...Q];C[2-n]+=.074*cos(A);C[1]+=.071*sin(A)
   if(k)tri(prev,C,Q,brite)
   else{let D=[...Q];D[1]-=.061;D[2-n]+=.036;tri(C,D,Q,brite)}
   prev=C
  }
 }
 for(let i of [-1,1])for(let j of [-1,1]){
  let last,end
  for(let v of segments){
   const row=grid.map(q=>shell(i,j,width(v)*q,v))
   if(last){
    kind=straw?0:3
    for(let k=1;k<row.length;k++)quad(last[k-1],last[k],row[k],row[k-1],tc)
    kind=0
    const R=last[last.length-1],S=row[row.length-1]
    beam(R,S,small?.046:orn?.101:.079,straw?trim:ridge)
    if(!far) {
     const P=[R[0],R[1]+.094,R[2]],Q=[S[0],S[1]+.094,S[2]]
     beam(P,Q,.037,trim)
     if(!hip||v>vHip)timberBand(R,S,.193,wood)
    }
   }else for(let k=1;k<row.length;k++)eave(row[k-1],row[k])
   last=row
   if(hip&&v<=vHip){
    const E=uv(i,j,v,0),F=uv(i,j,v,1)
    if(end){
     kind=straw?0:3
     if(v===1)tri(end[0],end[1],E,tc)
     else quad(end[0],end[1],F,E,tc)
     kind=0
    }else eave(E,F)
    end=[E,F]
   }
  }
  if(!wu||!hip){
   // Gable wall meets the upper roof above the kick of the hip.
   const start=hip?vHip:0,lower=uv(i,j,start,0)
   lower[0]=i*(g-.052);lower[1]-=.144
   let previous
   for(let v of segments){
    if(v<start)continue
    let P=cap(i,j,v)
    P[0]=i*(g-.052);P[1]-=.135
    if(previous){tri(lower,previous,P,style.wall||0xb78959);beam(previous,P,.078,stain)}
    previous=P
   }
   const tip=cap(i,j,1)
   const base=cap(i,j,start)
   beam(lower,[tip[0],tip[1]-.08,0],.096,wood)
   beam(lower,[base[0],base[1]-.12,base[2]],.099,stain)
   if(!far){
    let at=start+.36*(1-start),F=cap(i,j,at)
    let M=[i*g,lower[1]+.26*(tip[1]-lower[1]),0]
    rod(M[0],M[1],0,i*g,F[1]-.21,F[2],.063,wood)
    rod(i*g,lower[1]+.08,base[2]*.59,i*g,F[1]-.15,F[2],.058,cedar)
   }
  }
  if(!far){
   // Down-slope tile channels are shared at the ridge, clipped at a hip.
   let pitch=straw?.185:orn?.287:.35
   let N=max(3,round(a/pitch))
   for(let k=0;k<N;k++){
    const x=a*(k+.5)/N
    let E=shell(i,j,x,0)
    if(straw){
     let shift=.067*sin(k*7.1+j)+.035
     const P=shell(i,j,x,.029)
     tri(P,[E[0]-.09,E[1]-.21-shift,E[2]+j*.079],[E[0]+.094,E[1]-.18-shift,E[2]+j*.045],tint(tc,.84+.17*sin(k*2.47)))
     if(k%4===1)beam(E,shell(i,j,x,1),.022,0x886032)
     if(style.stubble){
      // Layered thatch ends stop at the next course's lashing.
      for(let n=0;n<4;n++){
       let t=7.53*k+4.17*n+7.422*i+1.17*j
       let start=n*.247+.029*sin(t),A=shell(i,j,x,start+.26),B=shell(i,j,x,start)
       const P=(U,s,l)=>[U[0]+s,U[1]+l,U[2]+l*j*.32]
       const c=tint(tc,.961+.098*sin(t*5.51))
       quad(P(A,-.079,.025),P(A,.086,.025),P(B,.067,.083),P(B,-.102,.067),c)
       tri(P(A,.053,.038),P(B,.087,.11),P(B,.048,.136),tint(c,1.14))
       tri(P(B,-.094,.066),P(B,.077,.08),P(B,.037,-.04),tint(c,.773))
      }
     }
    }else{
     if(orn||j>0)tileEnd(E,2,j,k%2?trim:tint(tc,1.12))
     let last=E
     let vmax=x<g||!depth?1:min(vHip,(a-x)/depth)
     if(!orn&&k%2===1)vmax=min(.195,vmax)
     if(!orn&&j<0)continue
     for(let v of segments.slice(1)){
      const V=min(vmax,v),B=shell(i,j,x,V)
      // A shallow crown. Its alternating faces give readable tile lines in GLB.
      const A=last
      const raised=(P,h)=>[P[0],P[1]+h,P[2]]
      const side=(P,k)=>[P[0]+k*.043,P[1]+.004,P[2]]
      quad(side(A,-1),raised(A,.04),raised(B,.04),side(B,-1),tint(tc,1.167))
      quad(raised(A,.04),side(A,1),side(B,1),raised(B,.04),tint(tc,.97))
      last=B
      if(v>=vmax)break
     }
    }
   }
   if(hip&&orn){
    const n=max(4,round(b/.31))
    for(let k=0;k<n;k++)tileEnd(uv(i,j,0,(k+.5)/n),0,i,k%2?trim:tc)
   }
   if(straw)for(let v of [.18,.51,.78]){
    let row=grid.map(q=>shell(i,j,width(v)*q,v))
    for(let k=1;k<row.length;k++)beam(row[k-1],row[k],.044,stain)
   }
   if(hip&&!straw){
    let E=cap(i,j,0),F=cap(i,j,.04)
    beam(E,[E[0]+i*.092,E[1]+.226,E[2]+j*.082],.081,ridge,.041,5)
    if(orn){
     let V=cap(i,j,.093)
     beam(F,[F[0],F[1]+.209,F[2]],.093,trim,.039,5)
     beam(V,[V[0],V[1]+.141,V[2]],.086,ridge,.052,5)
    }
   }
  }
 }
 const Y=y+rise,scale=small?.28:orn?1.1:.83
 const span=g+.128*scale
 box(0,Y+.069*scale,0,2*span,.209*scale,.276*scale,ridge)
 box(0,Y+.181*scale,0,2*span+.093*scale,.083*scale,.34*scale,trim)
 if(!straw)for(let i of [-1,1])group(i*span,Y,0,0,scale,()=>{
  const Q=[i*.24,orn?.634:.435,0]
  beam([-i*.15,.073,0],Q,.179,tc,.078,5)
  if(orn){
   beam([0,.097,0],[i*.155,.434,0],.212,trim,.123,5)
   beam(Q,[-i*.063,.78,0],.113,ridge,.064,5)
   rod(-i*.063,.78,0,-i*.183,.623,0,.068,tc,.021)
   rod(i*.325,.2,0,i*.41,.411,0,.096,tc,.017)
  }
 })
}
function rail(x,y,z,w,c=wood,h=.85,detail=0){
 let N=Math.ceil(w/(detail?1.41:1.19))
 box(x,y+h*.92,z,w,.098,.127,c)
 box(x,y+h*.21,z,w,.072,.093,c)
 if(detail)box(x,y+h*.74,z,w,.043,.082,tint(c,1.25))
 for(let j=0;j<=N;j++){
  let X=x-w/2+w*j/N
  box(X,y+h*.53,z,.108,1.063*h,.115,c)
  if(detail){
   box(X,y+h*1.038,z,.145,.064,.143,tint(c,1.46))
   if(j<N)for(let k of [-1,1]){
    let U=X+w/N*.5
    rod(U,h*.24+y,z,U+k*w/N*.452,y+h*.737,z,.044,tint(c,1.2))
   }
  }
 }
}
const signs=['香茶','陈家铺','茶坊','食店','果子','面食','羊肉','张家','米行','茶酒','彩绢','布铺','炊饼','纸扇','药铺','茶汤','油伞','杂货','绸缎']
function timberBracket(x,y,z,c,level=1){
 // Forward projecting bracket, with a central bearing block and stepped arms.
 const q=tint(c,1.24),warm=0xb27242
 box(x,y-.31,z+.076,.353,.202,.391,c)
 box(x,y-.177,z+.199,.617,.114,.337,q)
 box(x,y-.056,z+.257,.28,.167,.724,c)
 if(level===1)return
 box(x,y-.018,z+.431,.936,.108,.288,warm)
 for(let i of [-1,1]){
  rod(x+i*.21,y-.17,z+.146,x+i*.465,y-.012,z+.409,.081,c)
  box(x+i*.33,y+.078,z+.431,.177,.102,.245,0x5a4935)
 }
 if(level>2){
  box(x,y+.119,z+.41,1.142,.114,.369,tint(c,1.28))
  box(x,y+.168,z+.696,.213,.181,.823,warm)
  rod(x,y-.117,z+.18,x,y+.176,z+1.121,.126,c)
  for(let i of [-1,1])box(x+i*.494,y+.254,z+.46,.181,.196,.234,c)
 }
}
function timberWindow(x,y,z,w,h,c,style=0,plain=false){
 // Paper, woven screens and vertical bar windows use inset panels.
 const frame=tint(c,1.28),base=[0x533928,0x684b32,0xc79b60,0x48352b][style]
 timberPanel(x,y,z,w,h,base)
 const N=max(4,round(w/(plain?.33:.18)))
 for(let k=1;k<N;k++){
  let q=x+w*(k/N-.5)
  timberPanel(q,y,z+.017,k===(N>>1)?.076:.044,h,frame)
 }
 for(let i of [-1,1]){
  timberPanel(x+i*(w/2-.035),y,z+.023,.081,h,c)
  if(plain)timberPanel(x,y+i*(h/2-.024),z+.026,w,.071,c)
  else box(x,y+i*(h/2-.021),z+.022,w+.024,.089,i===1?.107:.163,c)
 }
 if(!plain){
  if(style===2||style===3)for(let j of [-.32,.32])timberPanel(x,y+j*h,z+.031,w,.038,c)
  if(style!==3)timberPanel(x,y+.027,z+.03,w,.049,tint(c,1.36))
  if(style===1)for(let j of [-1,1])timberPanel(x,y+j*h*.21,z+.029,w,.031,c)
 }
}
function timberFrame(w,d,b,h,c,wall,N,far,fine,open,level){
 let top=b+h
 for(let i of [-1,1]){
  box(0,top-.201,d*.5*i,w+.314,.22,.228,c)
  box(0,b+.146,d*.5*i,w,.182,.192,c)
  box(w*.5*i,top-.201,0,.226,.212,d+.19,c)
  if(!far){
   box(w*.5*i,b+.146,0,.164,.219,d,c)
   box(w*.5*i,b+.789,0,.121,.121,d,c)
   box(0,top-.356,d*.5*i,w+.318,.095,.175,tint(c,1.29))
  }
 }
 for(let side=0;side<4;side++){
  let front=side%2===0,span=front?w:d,depth=front?d:w,M=front?N:max(3,round(d/2.31))
  group(0,0,0,side*p/2,1,()=>{
   let f=depth/2
   for(let j=0;j<=M;j++){
    let x=span*(j/M-.5)
    if(front||j>0&&j<M){
     if(fine)post(x,b,f,h,.132,c,.117,8)
     else box(x,b+h*.5,f,.168,h+.061,.17,c)
     if(!far)box(x,b+.149,f,.27,.302,.273,level?tint(c,.84):stone)
     if(!far&&(side===0||fine||open))timberBracket(x,top-.064,f,c,open?3:side===0&&fine?2:1)
    }
    if(j===M||open||side===0)continue
    let U=span/M,V=x+U/2
    if(!far&&(side===2?j%2===1:j===Math.floor(M/2)))
     timberWindow(V,b+1.573,f-.012,U-.251,1.31,c,(j+level+side)%4,side!==2)
    if(!far&&fine)timberPanel(V,b+.498,f-.021,U-.173,.531,tint(c,1.33))
   }
   if(!far){
    box(0,top+.027,f+.225,span+.844,.158,.276,stain)
    if(fine){
     box(0,top+.115,f+.451,span+1.126,.097,.164,c)
     for(let j=0;j<M;j++)timberBracket(span*((j+.5)/M-.5),top-.044,f,c,1)
    }
   }
  })
 }
}
function timberTower(w,d,tc,c){
 const floor=2.55,top=6.68,wall=0xd5b485
 let W=w+2.48,D=d+2.48,N=7,M=3
 box(0,.12,0,W+.041,.274,D+.048,0xaa9070)
 box(0,.734,0,w+.22,1.241,d+.2,0xc7ab83)
 for(let j of [0,.29,.82,1.19])box(0,j+.056,0,w+.45,.134,d+.468,j===0?stone:c)
 for(let k=0;k<4;k++){
  let front=k%2===0,span=front?w:d,f=(front?d:w)*.5,n=front?N:M
  group(0,0,0,k*p/2,1,()=>{
   for(let l=0;l<=n*2;l++){
    let u=span*(l/(n*2)-.5)
    if(l%2===0)box(u,.755,f+.11,.22,1.14,.193,c)
    timberBracket(u,1.69,f+.128,c,l%2?1:3)
   }
   box(0,2.036,f+.881,span+2.113,.149,.233,0x644632)
   for(let q=0;q<round(span/.326);q++)box(-span*.5+span*(q+.5)/round(span/.326),2.165,f+.639,.105,.118,1.231,0xbe8351)
   box(0,2.233,f+1.118,span+2.33,.132,.167,c)
   if(front)rail(0,floor,f+1.178,span+2.317,c,1.017,1)
   else{
    let L=span*.5+1.162-1.16
    for(let j of [-1,1])rail((1.16+L*.5)*j,floor,f+1.178,L,c,1.013,1)
   }
  })
 }
 box(0,floor-.105,0,W,.21,D,0x99643d)
 // A continuous gallery in the upper storey. The gable entrances reach
 // the external straight flights added by the city wall.
 for(let k=0;k<4;k++){
  let front=k%2===0,span=front?w:d,f=(front?d:w)*.5,n=front?N:M
  group(0,0,0,k*p/2,1,()=>{
   const U=span/n
   for(let l=0;l<n;l++){
    const x=U*(l+.5)-span/2
    const door=l===Math.floor(n/2)
    box(x,top-.612,f-.01,U,.822,.141,wall)
    box(x,top-1.052,f,U,.121,.181,c)
    if(!door){
     box(x,floor+.441,f-.01,U,.883,.141,wall)
     box(x,floor+.909,f,U,.121,.163,c)
     timberWindow(x,floor+1.891,f+.033,U-.167,1.866,c,3)
     timberWindow(x,floor+1.891,f-.042,U-.167,1.866,c,3,true)
    }else{
     for(let j of [-1,1]){
      box(x+j*(U*.5-.201),floor+1.457,f-.297,.102,2.919,.594,0x743d28)
      box(x+j*(U*.5-.201),floor+1.312,f-.537,.161,.133,.112,tan)
     }
    }
    box(x,top-.553,f+.072,U,.065,.081,0xba8e56)
   }
   for(let l=0;l<n*2+1;l++){
    let X=U*l/2-span/2
    if(l%2===0&&(!k||front||l&&l<n*2)){
     post(X,floor,f,top-floor,.156,c,.132,8)
     box(X,floor+.124,f,.346,.245,.327,0x927b65)
    }
    timberBracket(X,top-.178,f,c,l%2?2:3)
   }
   for(let [rise,ext,t] of [[-.215,.21,c],[.064,.765,stain],[.21,1.107,wood]]){
    box(0,top+rise,f+ext,span+ext*2+.21,.107,.228,t)
   }
   const count=round((span+3.86)/.23)
   for(let l=0;l<count;l++){
    const X=(span+3.86)*((l+.5)/count-.5)
    const e=Math.abs(X/(span/2+2.1))
    let lift=.637*pow(max(0,(e-.47)/.53),2.6)
    rod(X,top+.206,f+.98,X,top-.083+lift,f+2.018,.067,0xa4744a)
   }
  })
 }
 box(0,top+.198,0,w+2.68,.197,d+2.67,0x6a4934)
 roof(top,w+4.2,d+4.2,min((d+4.2)*.292,3.74),tc,.858,true,{tower:true})
}
function timberVessel(x,y,z,h,c){
 post(x,y,z,h*.183,h*.116,c,h*.215,6)
 post(x,y+h*.183,z,h*.529,h*.215,c,h*.316,6)
 post(x,y+h*.712,z,h*.17,h*.316,tint(c,1.13),h*.152,6)
 post(x,y+h*.882,z,h*.115,h*.156,c,h*.147,6)
}
function timberTrade(x,z,w,name,c,index){
 const type=/茶|酒|店|食|饭|羊|汤|肉|面/.test(name)?0:/布|绢|扇|伞|绸|缎|彩/.test(name)?1:/药|太丞/.test(name)?2:3
 const R=0x693d28,cc=tint(c,1.21)
 box(x,.378,z,w,.746,.503,R)
 box(x,.78,z,w+.054,.083,.599,tan)
 box(x,.402,z+.25,w-.073,.522,.038,cc)
 for(let u of [-.431,0,.431])box(x+u*w,.435,z+.287,.039,.617,.032,stain)
 if(!type){
  for(let k=0;k<3;k++)timberVessel(x+(k-1)*w*.301,.821,z+(k%2?.079:0),[.59,.44,.513][k],[0x80492b,0x87a099,0xb88040][(k+index)%3])
 }else if(type===1){
  for(let k=0;k<5;k++){
   let u=x+(k-2)*w*.172
   rod(u,.88,z-.28,u,.88,z+.282,.089,cloth[(index+k)%cloth.length],.089,6)
  }
 }else if(type===2){
  box(x,1.211,z-.41,w,.785,.246,wood)
  for(let ix=0;ix<4;ix++)for(let iy=0;iy<3;iy++){
   let u=x+(ix-1.5)*w*.23
   box(u,.978+iy*.232,z-.264,w*.218,.18,.065,0xb17441)
   timberPanel(u,.978+iy*.232,z-.223,.12,.081,cream)
  }
 }else{
  for(let m of [-1,1]){
   let X=x+m*w*.243
   box(X,.876,z,w*.461,.132,.561,tint(tan,.84))
   let t=[0x98a04e,0xd58a2b,0xe2bb72,0xa83a21][(index+m+1)%4]
   for(let k=0;k<5;k++)orb(X+w*.123*cos(k*T/5),.966,z+.15*sin(k*T/5),.134,.109,.127,t,4,2)
  }
 }
}

function house(x,z,w,d,a=0,opt={}){
 const {levels=1,name='',village=false,fine=false,shallow=false,open=false,base=0,tower=false,landmark=false}=opt
 const far=shallow&&!fine&&!name
 const tc=opt.roof||(village&&r()<.61?pick([0x9a723e,0x99713f,0xb58d54]):pick([0x454d4c,0x445359,0x515856,0x635d51,0x474e4c,0x626256]))
 const c=opt.wood||(fine?0x8e412a:pick([wood,0x75432b,0x683e28,0x834428]))
 const wall=opt.wall||pick([0xe4c896,0xf0d8ab,0xf3ddb1,0xc2a477,0xdcb77e])
 const hip=fine?.72:village?0:pick([.46,.6,.68,0])
 const banner=name&&(fine||r()<.43),flag= banner?pick([0x943528,stain,blue]):0
 const f=d/2,hh=opt.storey??(village?2.67:3.22),pl=.29
 const theme=abs(round(x*7)+round(z*19)+name.length*5)
 const straw=opt.thatch??(village&&(tc>>16)>120)
 const n=opt.bays||max(3,2*round((w/2.28-1)/2)+1)
 const porch=landmark?1:!far&&levels>1?.799:0
 const step=hh+.44
 stats.houses++
 group(x,base,z,a,1,()=>{
  if(tower){timberTower(w,d,tc,c);return}
  box(0,pl*.46,0,w+.51,pl*1.1,d+.55,stone)
  if(!far){
   box(0,pl-.021,0,w+.553,.068,d+.605,0xb7a17e)
   let size=min(w*.47,w/n*(fine?1.6:1.1))
   box(0,.078,f+.506,size+.31,.145,.633,0xac916d)
   box(0,.18,f+.316,size,.098,.492,0xc3a376)
  }
  const U=w/n
  for(let k=0;k<levels;k++){
   const b=pl+k*step,top=b+hh,last=k===levels-1
   const inset=far||open?0:name?min(f*.62,k?1.47:1.86):.31
   // Recessed shop interior, with side returns. Each bay can be furnished
   // independently of its neighbours.
   if(!open){
    if(inset){
     box(0,b+hh*.5,-inset*.5,w-.262,hh,d-.133-inset,wall)
     for(let i of [-1,1])box(i*(w*.5-.125),b+hh*.5,f-inset*.5,.129,hh,inset+.15,wall)
     if(name)timberPanel(0,b+hh*.5,f-inset-.043,w-.229,hh,0x4e3224)
    }else box(0,b+hh*.5,0,w-.165,hh,d-.12,wall)
   }
   box(0,top-.089,0,w+.133,.167,d+.202,0x6c4730)
   timberFrame(w,d,b,hh,c,wall,n,far,fine,open,k)
   if(far&&opt.court){
     // Lattice vents on the gable walls and the elevation facing the lane.
     for(let i of [-1,1])group(0,0,0,i*p*.5,1,()=>{
       let m=max(3,round(d/2.31)),u=d/m
       let n=m%2===1?0:i*u*.5
       timberWindow(n,b+hh*.618,w/2+.021,u*.804,hh*.292,c,theme%4,true)
       box(n,b+hh*.466,w/2+.098,u*.882,.089,.224,wood)
     })
     group(0,0,0,p,1,()=>{
       for(let j=0;j<n;j++){
         const X=(j-Math.floor(n*.5))*U
         if(j%2!==0)continue
         timberWindow(X,b+hh*.579,f+.013,U*.711,hh*.352,c,(theme+k)%4,true)
         if(!k&&theme%3===1){
           box(X,b+hh*.394,f+.076,U*.802,.091,.227,stain)
           for(let i of [-1,1])rod(X+i*U*.36,b+hh*.41,f+.16,X+i*U*.36,b+hh*.298,f,.032,stain)
         }
       }
     })
   }
   if(!open)group(0,b+.014,0,0,1,()=>{
    for(let l=0;l<n;l++){
     const q=l-Math.floor(n*.5),X=U*q
     const door=q===0&&(!k||name),win=!door&&(!name||k&&abs(q)!==1)
     let W=U-.183
     if(far){
      if(door)timberPanel(X,1.166,f,W*.77,2.158,dark)
      else if(l%2===0)timberWindow(X,1.602,f,W-.16,1.344,c,theme%3,true)
      continue
     }
     if(win){
      timberPanel(X,.456,f-.034,W,.871,name?tint(c,1.25):wall)
      timberPanel(X,hh-.502,f-.032,W,1.02,wall)
      let h=village?1.139:1.571
      timberWindow(X,.833+h*.5,f,W,h,c,(theme+k)%4)
      if(name||fine)timberPanel(X,.441,f,W-.214,.438,tint(c,1.125))
     }else{
      if(!name)timberPanel(X,1.161,f-inset,W,2.283,0x4a3022)
      for(let i of [-1,1]){
       let L=door?.27:.135
       box(X+i*(W*.5-L*.5),1.141,f-.065,L,2.211,.087,tint(c,1.3))
       if(door)for(let v of [.313,1.157,1.995])
        box(X+i*(W*.5-L*.5),v,f-.006,L,.091,.059,stain)
      }
      if(!door&&!k&&name)timberTrade(X,f+.034,U*.755,name,c,l)
      if(!k&&name&&l%2!==0&&fine){
       for(let j of [.76,1.324,1.985])box(X,j,f-inset+.07,U*.89,.08,.281,0xbd8652)
       for(let j=0;j<3;j++)timberVessel(X+(j-1)*U*.23,1.365,f-inset+.124,.45,0x897764)
      }
     }
     if(name){
      let height=hh-.565
      timberPanel(X,height,f+.006,W,.409,0x5f3b2a)
      for(let m=0;m<7;m++)timberPanel(X+(m-3)*W/7,height,f+.036,.043,.417,0xbb8657)
      box(X,height-.236,f,W,.089,.123,wood)
     }
    }
    if(name&&landmark&&k){
     const saved=seed
     for(let i of [-1,1])human(i*U,0,f+.326,i*.373,'woman')
     seed=saved
    }
   })
   if(!last){
    let depth=far?.415:max(.65,porch)
    box(0,top+.199,0,w+depth*2,.486,d+depth*2,c)
    box(0,top+.399,0,w+depth*2+.108,.093,d+depth*2+.059,tan)
    if(!far){
     const L=w+2*depth
     for(let j of [-1,1]){
      box(0,top+.071,j*(f+depth+.016),L+.144,.111,.182,stain)
      rail(0,top+.448,j*(f+depth),L,c,.856,fine&&j>0?1:0)
      group(j*(w*.5+depth),top+.448,0,p/2,1,()=>rail(0,0,0,d+depth*2,c,.856))
     }
     for(let j=0;j<n*3;j++)
      box((j+.5)*w/(n*3)-w/2,top-.051,f+depth*.51,.122,.163,depth+.276,0x8c5238)
    }
   }else{
    roof(top,w+(fine?2.61:1.73),d+(fine?2.62:1.83),(d+1.8)*(fine?.278:straw?.28:.238),tc,opt.hip??hip,fine,{far,wall,thatch:straw,wu:opt.wu,stubble:opt.stubble})
   }
  }
  if(name){
   const W=min(1.02,w*.742/name.length)
   board(0,hh-.337,f+.347,W,name,false,cream,0x473125)
   for(let i of [-1,1])lantern((w/2-.54)*i,hh+.173,f+.549,fine?1.043:.86)
   if(banner&&!landmark&&name!=='刘家'){
    let L=name==='赵太丞家'?-w*.5+1.19:w*.5-.44
    box(L,hh+.014,f+1.137,.098,.107,2.475,dark)
    rod(L,hh-.45,f+.135,L,hh+.021,f+1.31,.068,wood)
    for(let i of [-1,1])post(L+i*.268,hh-.367,f+2.208,.39,.021,stain)
    board(L,hh-1.106,f+2.208,.788,name==='赵太丞家'?'生药':name.slice(-2),true,cream,flag)
   }
  }
 })
}

