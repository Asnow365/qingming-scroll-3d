// Two new costumes from the folk tale. Coordinates in the head group are local
// to the eye plane. Model space has +Z forward. Warm metal uses surface 250.
import {glaze,spline} from './xia-head.js'
const {sin,cos,PI,abs,max,min,sqrt}=Math,T=2*PI
const gilt=0xc99c56, light=0xffe8ad, pearl=0xfff8df, ink=0x132035
const green=0x087456, jade=0x57d2ad, sea=0x3d7695, ice=0xb4e2ec
const add=(p,d,k=1)=>p.map((x,i)=>x+d[i]*k)
const rgb=(p,c,m=250)=>[...p,c,m]
export function ornaments(white,{patch,stone,vein,lock,face}){
 // The flowers have folded petals with a central ridge and curled tips.
 function bloom(x,y,z,r,tint,N=6,tilt=0){
  for(let j=0;j<N;j++){
   let a=T*j/N+tilt
   patch(5,6,(u,t)=>{
    const w=r*(u-.5)*sin(PI*t*.97)**.72*(N===5?1.09:.79),d=r*(.09+t)
    return rgb([x+sin(a)*d+w*cos(a),y+d*cos(a)-w*sin(a),
      z+r*(.3*t+.17*cos(t*PI*2)+.14*(2*u-1)**2+.055*cos(a*3))],glaze(tint,pearl,.19+.77*t+.07*sin(PI*u)))
   })
  }
  stone([x,y,z+.23*r],r*.27,r*.27,r*.21,gilt,10,5)
  stone([x,y,z+.42*r],r*.17,r*.17,r*.18,light,8,5)
 }
 function loop(x,y,z,w,h,tilt,r,j){
  let X=cos(tilt),Y=sin(tilt)
  patch(40,10,(u,t)=>{
   const p=sin(u*T)*(w+r*cos(t*T)),q=cos(u*T)*(h+r*cos(t*T))
   return rgb([x+p*X+q*Y,y+q*X-p*Y,z+.008*sin(T*u)+r*sin(t*T)],glaze(0x10111e,0x393342,.37+.24*cos(7*t*T+5*u)+.23*cos(4*u*T+j)),251)
  })
 }
 function drop(x,y,z,len,c){
  vein([[x,y,z],[x+.003,y-len*.5,z+.002],[x,y-len,z]],.00115,gilt,9,5)
  for(let i=0;i<3;i++)stone([x,y-len*(.24+.295*i),z+.002],.0036,.0037,.0036,i===1?c:pearl,7,4)
  stone([x,y-len-.009,z],.0055,.012,.0055,c,8,5)
  stone([x,y-len-.022,z],.0025,.0025,.0025,light,6,4)
 }
 if(white){
  // A tall cloud knot, a crescent comb and an asymmetric cluster of gardenias.
  for(const i of [-1,1]){
   loop(i*.025,.169,-.092,.044,.055,i*.47,.024,i)
   loop(i*.026,.165,-.121,.046,.043,-.52*i,.017,1)
   if(i===1)stone([0,.152,-.104],.075,.060,.069,0x181723,18,8,251)
   for(let j=0;j<5;j++){
    const k=j/4
    vein([[.02*i,.18+.033*k,-.061],[.066*i,.169+.028*k,-.029],[.078*i,.14+.012*k,-.022]],.0023,j%2?0x36313b:0x171324,12,4,251)
   }
   vein([[0,.117,.083],[i*.052,.109,.079],[i*.095,.098,.033],[i*.132,.119,-.058],[i*.161,.132,-.136]],t=>.0035*(1-t)+.0004,gilt,20)
   for(let j=0;j<8;j++){
    const t=j/8
    stone([i*(.04+.066*t),.117-.025*t+.011*t*t,.091-.047*t*t],.0041,.0044,.004,j%2?pearl:light,6,4)
   }
   lock([[i*.098,.079,.04,.006,.009],[i*.122,.052,.024,.023,.011],[i*.121,-.03,.016,.012,.013],[i*.103,-.116,.027,.014,.009],[i*.115,-.175,.112,.014,.009],[i*.128,-.272,.179,.008,.008],[i*.102,-.363,.201,.0004,.0004]],i+3,26,9)
   drop(.13*i,.074,.009,i>0?.102:.089,ice)
   drop(.141*i,.081,-.004,.056,pearl)
   for(let k=0;k<3;k++)vein([[i*.086,.119,.059],[i*(.082+.025*k),.157,.026],[i*(.106+.025*k),.181-.019*k,-.004]],t=>.0056*sin(PI*t)+.0004,k%2?sea:light,10,6)
  }
  bloom(-.106,.098,.052,.044,0x83bbca,6,.64)
  bloom(-.072,.125,.078,.026,0x91aabc,5)
  bloom(-.139,.074,.033,.022,0xc1aaa0,5,.22)
  bloom(.117,.09,.038,.028,0x92bcda,5)
  for(let j=0;j<3;j++){
   const q=(j-1)*.005
   patch(8,3,(u,v)=>face(q*(.43+1.15*u)+.0021*(v*2-1)*(u===1?0:sin(PI*u)),.045+(.012-abs(q))*u,.0012,0xb84a4e))
  }
 }else{
  // Interlaced side knots, two lacquer pins and a spray of kingfisher leaves.
  for(let i of [-1,1]){
   loop(i*.079,.142,-.077,.039,.045,.92*i,.022,i)
   stone([i*.077,.137,-.08],.053,.043,.06,0x191e24,18,9,251)
   for(let k=0;k<4;k++)vein([[i*.053,.132,-.025],[i*.052,.17+.0037*k,-.042],[i*(.11+.008*k),.167,-.056],[i*.119,.119,-.049]],.0021,k%2?0x303344:0x1f222b,13,4,251)
   loop(i*.085,.137,-.063,.034,.041,-.69*i,.013,-i)
   vein([[i*.059,.146,-.018],[i*.1,.12,-.004],[i*.128,.097,-.024],[i*.145,.08,-.083]],.0061,green,14)
   for(let j=0;j<4;j++){
    const x=i*(.069+.019*j)
    const tip=[x+i*(.011+.009*j),.193-.019*j,-.035]
    let nodes=[[i*.074,.116,.043],[x,.13-.008*j,.027],tip]
    vein(nodes,t=>.011*sin(PI*t)**.8+.0003,j%2?jade:green,13,6)
    vein(nodes.map(p=>add(p,[0,0,.008])),t=>.0018*(1-t)+.0003,light,11)
   }
   bloom(.098*i,.106,.048,.024,0xdd8134,5,.8)
   drop(i*.124,.095,.015,.042,jade)
   vein([[i*.079,.076,.031],[.14*i,.099,.007],[.182*i,.117,-.02]],t=>.0028*(1-t)+.0004,light)
   // A pair of curled temple locks.
   lock([[i*.1,.096,.052,.008,.009],[i*.122,.046,.032,.012,.009],[i*.113,-.028,.05,.009,.011],[i*.135,-.085,.04,.007,.006],[i*.117,-.128,.036,.003,.003],[i*.094,-.118,.05,.0001,.0001]],i+7,20,8)
  }
  for(let j=0;j<5;j++){
   let x=.021*j-.039
   lock([[x*.42,.147,.061,.006,.011],[x*.9,.103,.109,.012,.009],[x,.074,.122,.009,.011],[x-.024,.061+.009*cos(j*1.6),.125,.00012,.00018]],j,15,7)
  }
  patch(10,6,(u,v)=>face(-.061+.00165*sin(T*u)*sin(PI*v),-.024+.00165*cos(T*u)*sin(PI*v),.001+.0004*v,0x542b30))
 }
}
export function tresses(white,{cloth,stroke,orb,surface},{time,phase,amount,run}){
 const wind=(u)=>u*(amount*.097*sin(phase-4*u)+(1-amount)*.033*sin(time*2.6-u*4))
 const lift=amount*(.111+.072*run)
 surface(251)
 if(white){
  // The centre panel and the outer tresses have different wave speeds.
  for(let j=-6;j<=6;j++){
   const k=j/6,h=abs(k),o=.5+.5*cos(4.2*j)
   const path=(u,v)=>{
    const b=sin(v*PI),r=1-v**5
    const x=(.076+.077*b+.061*v)*k+.49*wind(v)+.023*sin(9*v+2*k)*v
    const y=.087-.999*v+.13*v*h+.046*o*v+lift*v*v
    const z=-.104-.219*v-.045*b+.042*h-.037*o-lift*v*1.69
    return [x+(.027+.011*b)*r*cos(T*u),y,z+.031*r*sin(T*u)]
   }
   cloth(8,25,(u,v)=>[path(u,v),glaze(0x101121,0x3b3b53,.3+.17*cos(2*u*T)+.12*sin(12*v+k)+.05*cos(j))])
  }
  for(let i of [-1,1]){
   const P=Array.from({length:22},(_,j)=>{
    let v=j/21
    return [i*(.1+.10*sin(PI*v))+.041*sin(8*v)*v+wind(v)*.39,.094-.822*v+lift*v*.62,-.114-.294*v-.124*sin(PI*v)-lift*v*2]
   })
   stroke(P,0x191928,P.map((_,j)=>.012*(1-j/21)**.4+.0003),7)
  }
 }else{
  // Unequal twin braids. Each strand is lofted around a common moving axis.
  for(let i of [-1,1]){
   let axis=t=>[i*(.084+.068*sin(PI*t*.87))+.68*wind(t),.115-(i>0?.783:.694)*t+.63*lift*t,-.109-.193*t-.039*sin(PI*t)-lift*t*1.71]
   for(let l=0;l<3;l++){
    cloth(7,63,(u,v)=>{
     const a=10.5*PI*v+l*T/3,b=.021*(1-.544*v),p=axis(v)
     return [[p[0]+b*(sin(a)+.91*cos(u*T)),p[1],p[2]+b*(cos(a*2)*.56+.86*sin(u*T))],glaze(0x101b20,0x364146,.29+.18*cos(a)+.21*sin(T*u)) ]
    })
   }
   surface(250)
   let p=axis(1)
   orb(p,.022,.028,.023,gilt,10)
   orb(p,.023,.016,.024,jade,10)
   surface(251)
   stroke([p,axis(1.11),axis(1.23)],ink,[.014,.027,.0006],9)
  }
 }
 // Water-coloured silk strips stream independently off the hairpins.
 surface(249)
 for(let i of [-1,1]){
  const path=(u,t)=>{
   const w=(u-.5)*(.026+.014*t),a=t*7+i
   return [i*(.105+.09*sin(PI*t*.94)+.024*t*t)+wind(t)+w*cos(a),.081-(white?.77:.52)*t+lift*t+.011*sin(6*t)+.8*abs(w)*t**8,-.09-.28*t-.041*sin(PI*t)-lift*t*2+w*sin(a)]
  }
  cloth(4,25,(u,t)=>[path(u,t),glaze(white?ice:green,white?pearl:jade,u*.81)])
  for(let edge of [0,.954])cloth(1,25,(u,t)=>[path(edge+u*.046,t),light])
 }
 surface(0)
}

export function dress(white,{cloth,stroke,orb,body,tube,surface,quad},{time,phase,amount,run,step,stride,rise,lean,dy,waist,wave}){
 const edge=white?0x59829a:0x13453f,lining=white?0xd3eced:0x26916d,silk=white?0xfef6ed:0x76d6a0
 const trim=white?0x93c4cf:0x70c999
 const wind=v=>.018*v*sin(2.6*time-4*v)*(1-amount)+.045*v*amount*sin(phase-v*3)
 surface(249)
 // Stepped hems: an uninterrupted pleated underskirt and a separate split overgown.
 function skirt(u,t,layer=0,pad=0){
  const k=1-t,l=k*k,fl=sin(t*PI)
  const gap=layer*(white?.54:.755)*k**.87
  const a=T*u+gap*(1-2*u)
  const wav=.5+.5*cos((white?16:12)*a+.7*k)
  const lift=(white?.093:.158)+layer*(white?.082:.113)+layer*(.038*cos(a)+.03*sin(2*a)+.016*cos(5*a))
  const h=waist*(1-k)+k*(lift+rise*.25)+l*(.034*step*cos(a)+.021*amount*sin(phase+a))
  const w=.139+(white?.182:.121)*l+.038*fl+layer*(.018+.029*k)+pad
  const d=.109+((white?.16:.115)+.185*abs(stride)+.061*run)*l+.039*fl+layer*(.021+.023*k)+pad+.048*abs(stride)*fl
  const r=1-(.039+.048*k)*wav
  return [.018*stride*k+wind(l)*.55+sin(a)*w*r,h,.004-.039*k+.034*step**2*k+.018*abs(stride)*k+cos(a)*d*r]
 }
 for(let layer=0;layer<2;layer++){
  const base=white?(layer?0x9dced8:0x749fb9):(layer?0x0b413e:0x10293b)
  const top=white?(layer?0xfffbf1:0xdeeced):(layer?0x209464:0x126457)
  cloth(96,17,(u,t)=>{
   const f=.045*cos(u*T*(white?16:12)+t)-.028*cos(8*u*T)
   const c=glaze(base,top,(white?1-(1-t)**4:sqrt(t))+.09*layer)
   return [skirt(u,t,layer),glaze(c,white?0x648dad:0x80dab2,.063+f)]
  })
  for(let [t,h,c] of [[0,.007,gilt],[.007,.022,edge],[.029,.005,light],[.067,.006,trim]]){
   cloth(96,1,(u,v)=>[skirt(u,t+v*h,layer,.003),c])
  }
 }
 for(let side of [0,1]){
  for(let [a,b,c] of [[.0001,.013,edge],[.002,.0037,gilt],[.009,.011,trim],[.014,.017,light]]){
   cloth(2,19,(u,t)=>[skirt(side+(1-2*side)*(a+u*(b-a)),t,1,.004),c])
  }
 }
 // Paired leaves and dew drops follow the folds rather than crossing in front of them.
 for(let i=0;i<21;i++){
  for(let j of [-1,1]){
   cloth(5,2,(u,v)=>{
    let a=(i+.5+j*.443*u)/21,t=.054+.058*u+.021*(v-.5)*2*sin(PI*u)+(i%2?.019:0)*u
    return [skirt(a,t,1,.006),j===1?(white?pearl:jade):light]
   })
  }
  const F=(s,t)=>skirt((i+.5+s)/21,t,1,.008)
  quad(F(0,.094),F(.071,.124),F(0,i%2?.175:.148),F(-.071,.124),white?sea:gilt)
 }
 // Jacket and right-closing lapel.
 const Y=1.404+dy
 const chest=[[waist-.039,.147,.105,.009],[waist+.042,.138,.11,.009],[1.143+dy,.144,.112,.018+.49*lean],[1.237+dy,.169,.121,.019+.81*lean],[1.322+dy,.18,.098,lean],[1.374+dy,.134,.079,lean],[Y,.072,.065,lean]]
 const bodice=(a,t)=>{
  const [y,w,d,z]=spline(chest,t)
  return [w*sin(a),y,z+d*cos(a)]
 }
 cloth(44,15,(u,v)=>[bodice(u*T,v),white?glaze(0xafcedc,0xfff9ed,.17+.93*v):glaze(0x155443,0x60cc92,.19+.61*v+.07*cos(12*T*u))])
 surface(253)
 tube([0,Y-.125,lean],[0,Y+.126,lean+.019],.048,.039,0xf3c3ae,24)
 surface(249)
 body([[Y-.023,.077,.068,lean],[Y+.005,.072,.069,lean],[Y+.012,.061,.062,lean]],[edge,pearl],26)
 for(let i of [-1,1]){
  const lip=(u,v,r=0)=>{
   const t=1-u*(i===1?.97:.344)
   const [y,w,d,z]=spline(chest,t)
   const x=i*(.056-(i>0?.148:.052)*u+v*(.7+.22*u))
   return [x,y+(1-u)**4*.008,z+.01+.005*i+d*sqrt(max(.054,1-(x/w)**2))+r]
  }
  for(let [l,r,c] of [[-.042,-.018,pearl],[-.018,-.014,gilt],[-.014,.007,edge],[.007,.031,trim],[.031,.035,light],[.035,.042,edge]]){
   cloth(31,2,(u,v)=>[lip(u,l+v*(r-l)),c])
  }
  for(let k=0;k<9;k++)cloth(7,1,(u,v)=>[lip((k+u)/9,.019+.009*cos(PI*u)+.003*v,.0026),pearl])
 }
 // Floating shoulder silk ends in two ribbons behind the wearer.
 for(let i of [-1,1]){
  const left=i<0
  const lift=left?0:wave
  const nodes=[[.076,1.16+dy,.115+.58*lean,.002],[.141,1.279+dy,.104+lean,.026],
   [.176,1.35+dy+.044*lift,.048+lean,.041],[.16,1.364+dy+.02*lift,-.028+lean,.045],
   [.131,1.29+dy,-.102+lean,.056],[.15,1.136+dy,-.14,.041],[.167,waist,-.194,.039],
   [.181,waist-.252,-.242-.211*amount,.042],[left?.182:.265,waist-.454,-.296-.266*amount,.051],
   [left?.156:.24,waist-(white?.685:.525)+amount*.184,-.423-.325*amount,.018]]
  const shawl=(u,v)=>{
   const [x,y,z,w]=spline(nodes,v),l=(u-.5)*w*2
   return [i*(x+l*cos(v*3.21)+.017*sin(PI*u)*v*v)+wind(v)*v*(left?.44:1),y+abs(l)*v**8+.021*v*v*step,z+l*sin(4*v)+.012*sin(u*PI)]
  }
  cloth(7,42,(u,v)=>[shawl(u,v),glaze(white?0x6698af:0x236850,white?pearl:0x70c698,.31+.65*sin(PI*u)+.077*sin(v*13))])
  for(let e of [0,.97])cloth(1,42,(u,v)=>[shawl(e+.03*u,v),light])
  // Embroidered hanging ribbons below the cummerbund.
  const ribbon=(u,t)=>{
   const p=skirt((i<0?1:0)+i*(.042+.029*t),1-.76*t,0,.022+.011*t)
   return [p[0]+(u-.5)*(.038+.025*t)+wind(t),p[1]+t*.04*i+.04*abs(u-.5)*t**6,p[2]+.017*sin(PI*t)+.016]
  }
  cloth(4,21,(u,v)=>[ribbon(u,v),glaze(i===1?edge:lining,silk,.35*sin(PI*u))])
  for(let e of [0,.95])cloth(1,21,(u,v)=>[ribbon(e+.05*u,v),light])
 }
 // Two linked arcs of seed pearls, a small enamel pendant and a raised silk leaf.
 surface(250)
 for(let i of [-1,1]){
  let q=[[i*.052,Y,.061+lean],[i*.07,Y-.06,.111+lean],[i*.058,Y-.101,.135+lean],[i*.024,Y-.143,.161+lean],[0,Y-.152,.169+lean]]
  const points=Array.from({length:21},(_,k)=>spline(q,k/20))
  stroke(points,gilt,.00187,5)
  for(let k=1;k<20;k+=3)orb(points[k],.0041,.0041,.0041,k%2?light:pearl,6)
  for(let k=0;k<3;k++)cloth(7,2,(u,t)=>{
   let v=sin(PI*u)*.008*(2*t-1)
   return [[i*(.066+.027*u+.009*k)+v,Y-.057-.024*k-.019*u+v,.119+lean+k*.01],white?sea:light]
  })
 }
 let charm=[0,Y-.156,.167+lean]
 orb(charm,.017,.02,.009,gilt,12)
 orb(add(charm,[0,0,.005]),.013,.014,.008,white?sea:jade,11)
 orb(add(charm,[0,-.027,0]),.006,.009,.006,pearl,8)
 surface(249)
 const belt=[[-.042,.17,.141],[-.036,.172,.142],[-.016,.172,.142],[.015,.171,.141],[.036,.167,.139],[.044,.165,.136]]
 body(belt.map(([y,w,d])=>[waist+y,w,d,.004]),[gilt,edge,white?0x8bb3ca:0x277b60,edge,light],48)
 surface(250)
 for(let i of [-1,1]){
  const beads=Array.from({length:9},(_,k)=>{
   let t=k/8,x=.135*i*t
   return [x,waist-.088*sin(PI*t),.16*sqrt(1-(x/.18)**2)+.014]
  })
  stroke(beads,gilt,.0027)
  for(let p of beads.slice(1))orb(p,.0046,.0046,.0046,pearl,6)
 }
 for(let j=0;j<7;j++){
  const petals=(u,v)=>{
   let a=T*j/7+.44*(2*u-1)*(v===1?0:sin(PI*v)),r=.009+.05*v
   return [[r*sin(a),waist+r*cos(a),.152+.011*sin(PI*v)],j%2?light:gilt]
  }
  cloth(4,6,petals)
 }
 orb([0,waist,.163],.026,.028,.013,white?sea:green,12)
 orb([0,waist,.177],.013,.019,.006,white?ice:jade,10)
 let B=[.092+.023*step,waist-.202,.235+.033*abs(stride)]
 stroke([[0,waist-.02,.17],[.053,waist-.123,.198],B],gilt,.0031)
 orb(B,.017,.029,.011,white?ice:jade,10)
 for(let j=-1;j<=1;j++){
  stroke([add(B,[0,-.023,0]),add(B,[.009*j,-.059,.009]),add(B,[.015*j+.034*step,-.171+.009*j,.041+.058*abs(stride)])],j===0?light:edge,[.005,.008,.009],6)
 }
 surface(0)
}

export function foldedParasol({cloth,orb,tube,stroke,surface},{D,J,section,step,amount}){
 // A bamboo spine, folded paper, a silk tie and ivory handle.
 const N=[0,D[2],-D[1]],X=[-1,0,0]
 section(-.93,.17,.009,.013,0x9b6141,12)
 const point=(u,v,r=0)=>{
  const a=T*u,k=cos(18*a)
  const b=.013+v*.072-.017*Math.exp(-((v-.65)**2)/.003)+r+.0061*k*v
  return add(add(J(-.824+v*.657+.022*k*v**6),X,b*cos(a)),N,b*sin(a))
 }
 surface(249)
 cloth(108,18,(u,v)=>[point(u,v),glaze(0x9cc5d3,0xfff3d5,.33+v*.44+.22*cos(u*18*T))])
 for(let [v,d,c] of [[.069,.012,gilt],[.623,.046,sea],[.672,.009,gilt],[.918,.046,0x7d97ab],[.966,.009,gilt]]){
  cloth(108,2,(t,u)=>[point(t,v+u*d,.002),c])
 }
 for(let k=0;k<18;k++){
  const p=Array.from({length:13},(_,j)=>point(k/18,j/12,.001))
  stroke(p,k%2?0x826548:0xe4d4af,.0016,4)
  orb(p.at(-1),.005,.005,.005,gilt,6)
 }
 surface(250)
 for(let [a,b,r,c] of [[-.938,-.896,.014,gilt],[-.855,-.817,.022,sea],[-.838,-.83,.024,light],[-.157,-.094,.022,gilt],[-.092,.14,.017,pearl],[.14,.18,.022,gilt],[.18,.201,.03,sea]])section(a,b,r,r,c,12)
 orb(J(.211),.02,.02,.02,ice,9)
 const end=add(J(.169),[-.046,-.115,-.018])
 stroke([J(.169),add(J(.168),[-.045,.017,.03]),end],gilt,.003)
 orb(end,.013,.021,.012,ice,8)
 tube(add(end,[0,-.014,0]),add(end,[.02*step,-.137,-.058*amount]),.009,.02,sea,9)
}
