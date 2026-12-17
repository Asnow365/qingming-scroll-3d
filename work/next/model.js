import chars from './chars.json'
import earcut from 'earcut'
export const water=-1.32
export function world(emit,hierarchy=null,waterEvents=null){
let seed=1034
function r(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*(seed/4294967296)}
const {cos,sin,PI:p,sqrt,abs,max,min,round,pow}=Math,pi=p,T=2*p,pick=a=>a[Math.floor(r()*a.length)],sign=()=>r()<.5?-1:1
const stain=0x583c2b,dark=0x402e25,wood=0x8f5131,cedar=0xb36c3e,tan=0xc4905b,reed=0xd9ae69,lac=0xa3331e,cream=0xf9dfaf,paper=0xffeac3,blue=0x45636c,slate=0x465353,ink=0x272626,gold=0xe2ad50,soil=0xb08f63,stone=0x928575
const leaf=[0x788448,0x9ba457,0x5e7341,0x869048,0x5b7046,0x475f41,0x8b934d],grass=[0xaeb061,0x798c48,0xa8a35e,0xc4b574,0x839253]
const cloth=[0x992f20,0xc85430,0xddae59,0xb88a50,0xeee0b7,0xf1ce8a,0x487276,0xe2c18d,0xdba373,0x395562]
let X=0,Y=0,Z=0,C=1,S=0,H=1,kind=0,tag='大地',iswet=false, stats={people:0,trees:0,boats:0,houses:0,animals:0,triangles:0}
let pos=new Float32Array(1200000),col=new Uint8Array(1600000),uv=new Int16Array(800000),n=0
function flush(name=tag,wet=false){
 if(n){emit(tag,pos.slice(0,n*3),col.slice(0,n*4),uv.slice(0,n*2),iswet);stats.triangles+=n/3;n=0}
 tag=name; iswet=wet
}
function group(x,y,z,a,h,f){
 const O=X,P=Y,Q=Z,A=C,B=S,L=H
 X+=H*(C*x+S*z);Y+=y*H;Z+=H*(-S*x+C*z);H*=h;C=A*cos(a)-B*sin(a);S=B*cos(a)+A*sin(a);f()
 X=O;Y=P;Z=Q;C=A;S=B;H=L
}
function tint(c,f){return Math.min(255,round((c>>16)*f))<<16|Math.min(255,round((c>>8&255)*f))<<8|Math.min(255,round((c&255)*f))}
function v(q,c){
 let i=n*3,j=n*4;pos[i]=X+H*(q[0]*C+q[2]*S);pos[i+1]=Y+H*q[1];pos[i+2]=Z+H*(-q[0]*S+q[2]*C)
 if(onArch)pos[i+1]+=liftToDeck(pos[i],pos[i+1],pos[i+2]);
 col[j]=c>>16;col[j+1]=c>>8;col[j+2]=c;col[j+3]=kind;uv[2*n]=q[3]?round(q[3]*128):0;uv[2*n+1]=q[4]?round(q[4]*128):0;n++
}
function tri(a,b,c,t){
 if(a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2]||b[0]===c[0]&&b[1]===c[1]&&b[2]===c[2]||a[0]===c[0]&&a[1]===c[1]&&a[2]===c[2])return
 if(n>399950)flush(tag,iswet);v(a,t);v(b,t);v(c,t)}
function quad(a,b,c,d,t){tri(a,b,c,t);tri(a,c,d,t)}
function box(x,y,z,w,h,d,t){
 let A=x-w/2,B=x+w/2,F=y-h/2,G=y+h/2,I=z-d/2,J=z+d/2
 let a=[A,F,I],b=[B,F,I],c=[B,F,J],e=[A,F,J],a1=[A,G,I],b1=[B,G,I],c1=[B,G,J],e1=[A,G,J]
 quad(a,e,c,b,tint(t,.78));quad(a1,e1,c1,b1,t);quad(a,b,b1,a1,t);quad(b,c,c1,b1,t);quad(c,e,e1,c1,t);quad(e,a,a1,e1,t)
}
function plate(x,y,z,w,d,t){quad([x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],t)}
function beam(a,b,w,t,w2=w,m=4){
 let u=b[0]-a[0],v=b[1]-a[1],j=b[2]-a[2],l=Math.hypot(u,v,j)||1,L=Math.hypot(u,j),f=L?j/L:1,g=L?-u/L:0
 let D,E
 for(let i=0;i<=m;i++){
 let A=T*(i+(m==4?.5:0))/m,co=cos(A),si=sin(A),x=co*f+si*g*v/l,y=si*L/l,z=co*g-si*f*v/l
 let k=[a[0]+w*x,a[1]+w*y,a[2]+w*z],o=[b[0]+w2*x,b[1]+w2*y,b[2]+w2*z]
 if(i){if(w)tri(D,k,E,t);if(w2)tri(k,o,E,t);if(m>4&&w2>.09)tri(E,o,b,t)}
 D=k;E=o
 }
}
const rod=(x,y,z,X,Y,Z,w,t,W=w,m=4)=>beam([x,y,z],[X,Y,Z],w,t,W,m)
function post(x,y,z,h,w,t,W=w,m=6){rod(x,y,z,x,y+h,z,w,t,W,m)}
function orb(x,y,z,w,h,d,c,m=6,s=3,jit=0){
 let last
 for(let k=0;k<=s;k++){
 const F=p*(k/s-.5),row=[]
 for(let i=0;i<m;i++){
 let A=T*(i+.36*(k%2))/m,L=cos(F)*(jit?r(1-jit,1+jit):1)
 row.push([x+w*L*cos(A),y+h*(sin(F)+(jit&&k&&k<s?r(-jit,jit):0)),z+d*L*sin(A)])
 }
 if(k)for(let i=0;i<m;i++){let j=(i+1)%m,tc=jit?tint(c,r(.89,1.1)):c
 if(k>1)tri(last[i],last[j],row[j],tc);if(k<s)tri(row[j],row[i],last[i],tc)}
 last=row
 }
}
function shade(x,y,z,w,d){
 for(let i=0;i<10;i++){let a=T*i/10,b=T*(i+1)/10;tri([x,y,z],[x+w*cos(a),y,z+d*sin(a)],[x+w*cos(b),y,z+d*sin(b)],0x907754)}
}
const glyphs={}
function glyph(c,x,y,z,s,t){
 if(!chars[c])return
 if(!glyphs[c]){
  const loops=chars[c].map(l=>l.filter((p,i)=>!i||p[0]!==l[i-1][0]||p[1]!==l[i-1][1])).filter(l=>l.length>2)
  const encloses=(l,[x,y])=>{let inside=false;for(let i=0,j=l.length-1;i<l.length;j=i++){
    let [x1,y1]=l[i],[x2,y2]=l[j]
    if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)inside=!inside
   }return inside}
  const rings=loops.map(l=>({l,size:abs(l.reduce((s,[x,y],i)=>{let a=l[(i+1)%l.length];return s+x*a[1]-y*a[0]},0))})).sort((a,b)=>b.size-a.size)
  const g=[]
  for(let i=0;i<rings.length;i++){
    const a=rings[i]
    for(let j=i-1;j>=0;j--)if(rings[j].size>a.size&&encloses(rings[j].l,a.l[0])){a.parent=rings[j];break}
    a.level=a.parent?a.parent.level+1:0
  }
  for(let a of rings)if(!(a.level%2)){
    const points=[...a.l],holes=[]
    for(let b of rings)if(b.parent===a){holes.push(points.length);points.push(...b.l)}
    for(let n of earcut(points.flat(),holes))g.push(points[n])
  }
  glyphs[c]=g
 }
 let g=glyphs[c];if(n+g.length>399990)flush(tag,iswet)
 for(let q of g)v([x+s*q[0]*.01,y+s*q[1]*.01,z],t)
}
function board(x,y,z,w,text,vert=false,tc=dark,bg=paper){
 const l=text.length,W=w*(vert?1:l*.87),H=w*(vert?l*.93:1)
 box(x,y,z,W,H,.10,bg)
 for(let d of [-1,1]){
 box(x+d*(W/2-.038),y,z,.048,H,.118,wood);box(x,y+d*(H/2-.035),z,W,.05,.118,wood)}
 for(let i=0;i<l;i++)glyph(text[i],x+(vert?0:(l/2-.5-i)*.84*w),y+(vert?(l/2-.5-i)*.89*w:0),z+.061,w*.85,tc)
}
function lantern(x,y,z,s=1){
 post(x,y-.22*s,z,.22*s,.018,stain)
 orb(x,y-.48*s,z,.27*s,.34*s,.27*s,0xcb3921,8,5)
 for(let j of [.19,.47,.77])post(x,y-j*s,z,.05*s,(j===.47?.272:.174)*s,j===.47?0xe45426:gold,undefined,8)
 post(x,y-1.02*s,z,.25*s,.048*s,lac,.02)
}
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
function stall(x,y,z,a=0,s=1,style=0){
 if(style>=20)return bridgeGoods(x,y,z,a,s,style)
 const old=seed;seed=(1e6+Math.floor(abs(X+x)*73517+abs(Z+z)*6337+style*13999))>>>0
 group(x,y,z,a,s,()=>{
 const clothColor=pick([0xb16a43,0xca9859,0xb58c57,0x567278,0xdcc092,0xbe915e,0xb55331,0xb9864e])
 const trade=pick(['fruit','fruit','tea','cloth','pottery','books','cakes'])
 box(0,.77,0,2.87,.135,1.22,tan)
 for(let i of [-1,1])for(let j of [-1,1])box(1.19*i,.377,.42*j,.097,.764,.097,stain)
 for(let i of [-1,1]){
  box(0,.27,.417*i,2.43,.083,.074,wood)
  box(i*1.189,.47,0,.068,.073,1.14,wood)
 }
 for(let i of [-1,0,1]){
  let f=pick([0xc05a29,0x9d3320,0xe3af43,0x74833e,0xe4c694])
  if(trade==='fruit'||trade==='cakes'){
   box(i*.893,.921,0,.82,.157,.9,wood)
   for(let k=0;k<9;k++)orb(i*.893+(k%3-1)*.257,1.067+(k===4?.085:0),(Math.floor(k/3)-1)*.241,.143,trade==='cakes'?.108:.142,.107,trade==='cakes'?cream:f,5,3)
  }else if(trade==='pottery'||trade==='tea'){
   for(let k=-1;k<=1;k+=2){
   let c=pick([0x896d43,0xc49d6d,0x5c847a,0xadad87,0x805142]),a=i*.884+k*.188
   timberVessel(a,.834,-.17,r(.57,.76),c)
   post(a,.839,.29,.163,.068,0xe8d6b3,.143,7)
   post(a,1.002,.29,.007,.113,trade==='tea'?0x7b5031:0x998564,undefined,7)
   }
  }else if(trade==='books'){
   for(let k=0;k<=2+i;k++){
    let xx=i*.88+r(-.039,.039)
    box(xx,.883+k*.113,0,.68,.094,.66,0xe5cd9a);box(xx,.94+k*.113,0,.7,.016,.681,pick([stain,blue,0x866346]))
    box(xx+.19,.957+k*.113,.1,.085,.009,.326,cream)
   }
  }else{
   for(let j=0;j<5;j++){
    let u=i*.9+(j<3?j-1:j-3.5)*.285,h=j<3?.97:1.205
    rod(u,h,-.42,u,h,.35,.141,pick(cloth),undefined,8)
    rod(u,h,.35,u,h,.39,.124,cream,.124,8)
    rod(u,h,.39,u,h,.397,.063,tan,.063,8)
   }
  }
 }
 if(!style)umbrella(.6,0,-.62,1.45,clothColor)
 if(style===1){
  for(let i of [-1,1])for(let j of [-1,1]){
   post(i*1.44,0,j*1.09,2.47-j*.228,.049,wood)
   rod(i*1.44,2.083,j*1.09,i*1.1,2.47-j*.228,j*1.09,.044,wood)
   rod(i*1.6,2.47-j*.228,j*1.09,0,2.47-j*.228,j*1.09,.049,wood)
  }
  for(let k=0;k<9;k++){
   let x=k*.37-1.665,c=k%2?tint(clothColor,1.096):clothColor
   const pt=(l,j)=>[x+l*.37,2.73-.543*j-.078*sin(j*p),-1.36+2.7*j]
   for(let j of [0,.25,.5,.75])quad(pt(0,j),pt(1,j),pt(1,j+.25),pt(0,j+.25),c)
   box(x+.185,2.07,1.335,.365,.24,.038,c)
   box(x+.185,1.99,1.358,.361,.024,.015,0xe5c487)
  }
 }
 human(-.27,0,-.93,.18,'vendor')
 })
 seed=old
}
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
function path(pts,w,col){
 for(let j=0;j<pts.length-1;j++){
 let [x,z]=pts[j],[u,v]=pts[j+1];if(x!==u&&(x>=-124&&x<-114||x>=186&&x<192))continue;let W=w/2*(x!==u&&x>168?(1-.603*Math.exp(-(((x-188)/9)**2))):1),L=Math.hypot(u-x,v-z),A=(v-z)*W/L,B=(x-u)*W/L
 if(x!==u&&x>=182&&x<196){if(x===184||x===192){r();r();continue}if(x===182)u=183.75;if(x===194)x=194.25}
 let h=.032
 quad([x+A,h,z+B],[u+A,h,v+B],[u-A,h,v-B],[x-A,h,z-B],col)
 for(let k of [-1,1]){let t=1+r(.04,.22);quad([x+A*k,h,z+B*k],[u+A*k,h,v+B*k],[u+A*k*t,.006,v+B*k*t],[x+A*k*t,.006,z+B*k*t],0xc6ab7a)}
 if(x!==u&&(abs(x+119)<10||abs(x-189)<7))continue;for(let k=0;k<12;k++){let a=k*T/12,b=(k+1)*T/12;tri([x,h,z],[x+W*cos(a),h,z+W*sin(a)],[x+W*cos(b),h,z+W*sin(b)],col)}
 }
}
const road=x=>x<-87?0:x<-55?(x+87)*.328:x<-15?bank(x)+8.42:x<0?23:x<26?-23:x<100?bank(x,-1)-8.52:x<123?12.4+.26*(x-100):x<162?18.38-(x-123)*.445:1.03+2.44*sin((x-162)*.088)-(x<184?(3.98*sin((x-162)*p/22)**2):0)
function terrain(){
 let base=0xbda375
 for(let x=-248;x<248;x+=2)for(let j of [-1,1]){
 if((x>=-124&&x<-114)||(x>=178&&x<200))continue
 let pt=(i,k,h)=>[i,h,max(-84,min(84,bank(i,j)+k*j))]
 kind=1
 let a=pt(x,1.47,0),b=pt(x+2,1.47,0)
 quad(a,b,[x+2,0,84*j],[x,0,84*j],base)
 let cc=tint(0xbca073,r(.91,1.081)),o=r(-.51,.19)
 for(let [k,h,c] of [[.08,-.36,cc],[-.486,-1,0x94724c],[-1.32,-1.8,0x826845]]){
 let l=pt(x,k+.23*sin(x*2),h),m=pt(x+2,k+.23*sin((x+2)*2),h)
 quad(a,b,m,l,c)
 let u=pt(x,k+.19,h),v=pt(x,k-.51,h)
 
 a=l;b=m
 }
 kind=0
 if(abs(bank(x,j))<77){
 for(let k=0;k<4;k++){let X=x+r(0,1.95),z=bank(X,j)+j*r(-.67,.38)
 orb(X,r(-1.356,-.84),z,r(.36,1.37),r(.34,.8),r(.39,.91),pick([0x927555,stone,0x735f4d,0xa48e6b]),5,2,.27)}
 if(r()<.65)for(let m=0;m<36;m++){
 let u=x+r(-1,1),v=bank(u,j)+j*r(.15,1.92),h=r(.27,1.31);tri([u,-.378,v],[u+.111,-.38,v+.09],[u+r(-.21,.21),h,v+r(-.274,.26)],pick(grass))}
 }
 }
 // A shallow sinuous tributary and the old timber crossing.
 const fringe=brookEdge
 for(let z=-84;z<84;z+=1.5)for(let j of [-1,1]){
 let W=189+(j<0?-11:11),X=fringe(z,j),B=fringe(z+1.5,j)
 kind=1
 quad([W,0,z],[W,0,z+1.5],[B+j*.76,0,z+1.5],[X+j*.76,0,z],base)
 quad([X+j*.76,0,z],[B+j*.76,0,z+1.5],[B-j*.51,-1.65,z+1.5],[X-j*.51,-1.65,z],tint(0x998255,r(.86,1.07)))
 kind=0
 for(let n=0;n<2;n++)orb(X+j*r(-.36,.66),r(-1.36,-.84),z+r(0,1.55),r(.42,.85),r(.34,.76),r(.53,1.07),pick([0x98805d,0x817050,0x716249]),5,3,.23)
 for(let n=0;n<9;n++){
 let a=X+j*r(.27,1.2),b=z+r(0,1.5)
 // Keep each reed on its own bank, outside the low bridge and abutments.
 // Preserve the number of random samples and the order of all triangles.
 const crossing=road(189),dz=b-crossing
 if(abs(dz)<2.16){
  b=crossing+(dz<0?-1:1)*(2.23+abs(dz)*.82)
  a+=fringe(b,j)-X
 }
 tri([a,-.91,b],[a+.135,-.91,b+.15],[a+r(-.25,.22),r(.19,.96),b+r(-.27,.28)],pick(grass))}
 }
 for(let [x,w] of [[-119,5]])for(let i of [-1,1]){
 box(x+i*w,-.9,0,1.47,1.822,168,x<0?stone:soil)
 if(x<0)for(let j=-80;j<80;j+=2.7)box(x+i*(w-.68),-.82,j,.28,1.58,2.65,tint(0x938064,r(.91,1.14)))
 }
 kind=1
 let pts=[]
 for(let i=-248;i<=-2;i+=2)pts.push([i,road(i)])
 path(pts,11,0xd9bd8a);pts=[]
 for(let i=0;i<=248;i+=2)pts.push([i,road(i)])
 path(pts,7.76,0xd9bd8a)
 for(let j of [-1,1])path([[-6*j,18*j],[-7.6*j,23*j],[-10*j,37*j],[-12*j,60*j]],10.26,0xd9bd8a)
 path([[-199,0],[-199,-33]],6.89,0xd2b884)
 path([[-214,0],[-214,52]],4.36,0xcbb07e)
 path([[-159,0],[-159,34]],5.53,0xd6ba86)
 for(let x of [-96,56,111,167])path([[x,road(x)],[x===167?166.2:x,x===167?-18:(x>0?-72:64)]],5.9,0xd0b382)
 kind=0
 for(let i=0;i<2950;i++){
 let x=r(-243,243),z=road(x)+r(-5.47,5.47)
 if(abs(x+119)<5||abs(x-189)<5||abs(x)<2)continue
 if(abs(x-189)<9&&abs(z-road(x))>2.15){r();r();r();continue}
 let w=r(.056,.41),d=r(.034,.17)
 tri([x,.043,z],[x+w,.043,z+d],[x-w*.74,.043,z+d*1.1],pick([0xc3a470,0xe5cd99,0xbca57e]))
 }
 flush('汴河 · 水面',true)
 kind=2
 for(let x=-162;x<162;x+=2){
 let pt=(i,j)=>[i,water,max(-83.99,min(83.99,bank(i,j)+1.16*j))]
 quad(pt(x,-1),pt(x,1),pt(x+2,1),pt(x+2,-1),0x699587)
 }
 plate(-119,water,0,5,84,0x779787)
 for(let z=-84;z<84;z+=1.5){
 const pt=(q,i)=>[fringe(q,i)+i*.61,water,q]
 quad(pt(z,1),pt(z,-1),pt(z+1.5,-1),pt(z+1.5,1),0x709785)
 }
 kind=0;flush('郊野 · 田畴')
}
function minorBridge(x,w,d,c,z){
 group(x,0,z,0,1,()=>{
 box(0,.046,0,w,.25,d,stain)
 let steps=Math.ceil(w/.34)
 for(let j=0;j<steps;j++)box(-w/2+w*(j+.5)/steps,.214,0,w/steps-.007,.092,d+.24,tint(c,r(.89,1.16)))
 for(let i of [-1,1]){
 box(0,-.114,i*d*.42,w,.21,.245,dark)
 for(let k=0;k<6;k++){
 let x=w*(k/6-.5)
 rod(x,-.94,i*d*.49,x+w/6,-.095,i*d*.49,.113,wood)
 rod(x,-.095,i*d*.49,x+w/6,-.94,i*d*.49,.113,wood)
 }
 }
 for(let j of [-1,1]){
 for(let k=0;k<7;k++){
 let u=w*(k/6-.5)
 post(u,-1.44,d*.5*j,2.72,.115,stain)
 post(u,1.29,d*.5*j,.126,.124,tan,.068)
 }
 box(0,1.153,d*.5*j,w+.45,.12,.14,wood);box(0,.65,d*.5*j,w+.25,.078,.079,wood)}
 })
}
function rusticFence(x,z,w,a=0,muted=false){
 group(x,0,z,a,1,()=>{
 let col=0x83603b
 if(!muted)for(let k=0;k<2;k++)rod(-w/2,.31+k*.42,0,w/2,.31+k*.42,0,.047,col,.044,5)
 for(let i=-w/2;i<w/2;i+=r(.29,.43)){
 let y=r(.79,1.13)
 let xx=i+r(-.072,.072),zz=r(-.057,.057),c=tint(tan,r(.76,.96))
 if(!muted)rod(i,0,0,xx,y,zz,.046,c,.034,4)}
 })
}
function hay(x,z,s){
 group(x,0,z,0,s,()=>{
 post(0,0,0,1.71,1.42,0xb6924d,1.24,12)
 post(0,1.68,0,1.15,1.55,0xac8140,.11,12)
 for(let i=0;i<38;i++){
 let a=i*.165
 rod(sin(a)*1.45,1.56,cos(a)*1.45,.02,2.78,.02,.049,tint(0xc4a158,r(.75,1.09)),.037,4)}
 post(0,2.61,0,.65,.057,stain)
 })
}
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


function farm(){
 // Small fields are terraced around the first stream rather than repeated rectangular platforms.
 for(let [x,z,w,d,a] of [[224,36,32,16,.1],[218,53,44,14,.1],[164,48,24,15,-.21],[169,32,18,13,-.23],[147,42,13,14,-.2],[157,-40,32,14,.18],[162,-54,29,11,.18],[207,-41,20,21,.16],[230,-44,20,14,-.04],[228,-58,21,11,.01],[139,-53,12,16,.29]]){
 group(x,0,z,a,1,()=>{
  let f=pick([0xb7aa69,0xada155,0xc4b36b,0xd0b47f,0x989f59])
  plate(0,.03,0,w/2,d/2,f)
  for(let i=0;i<d-1;i++){
   let z=i+1-d/2
   box(0,.084,z,w-.65,.112,.71,tint(f,r(.75,.92)))
   for(let k=0;k<w*.83;k++){
    let X=r(-.46,.46)*w,Y=r(.25,.48)
    for(let j of [-1,0,1])tri([X-.083,.108,z],[X+.09,.111,z+.05],[X+j*.19,Y,z+r(-.17,.23)],pick(grass))
   }
  }
 })
 }
 farmArch(189,0,road(189))
 for(let n=0;n<25;n++)r() // Preserve the established courtyard seeds.
 for(let [x,z,w,d,a] of [[144,0,7,5,-.44],[154,-8,9,5,-.33],[160,-17,8,5,1.04],[176,-11,7.3,4,-.07],[207,-16,9,5,.11],[218.32,-16.64,7,5,.142],[228.11,-23.96,6,5,-.82],[206,-26,9,5,.06],[144,-13,8,5,-.48],[127,2,7,5,-.15]]){
 house(x,z,w,d,a,{village:true,stubble:true,shallow:false,roof:pick([0xa6814f,0x806341,0x706957,0x8f7147])})
 group(x,0,z,a,1,()=>{
   rusticFence(-w*.35,d*.5+4.4,w*.58,-.08,[144,176,207,228.11].includes(x))
   rusticFence(-w*.615,1.23,d+5,.5*p,x===228.11||x===160)
   for(let i=0;i<3;i++){
     let xx=w*.311+r(-.052,.052),zz=d*.5+r(1.31,1.411)
     basket(xx+(i===1?-.53:i===2?.49:0),.012,zz+(i===0?.658:0),r(.817,1.041))
   }
   if(r()<.58)human(-.69,0,d/2+1.67,r(-1.12,1.11),pick(['farmer','woman']))
 })
 }
 for(let [x,z,s] of [[151.45,-18.09,.93],[232.67,-15.33,.88],[216,-27,1.21],[165,-9,.69],[179,-17,.84]])hay(x,z,s)
 for(let [x,z,h,t] of [[136.4,3.4,1.48,'bare'],[151.2,3.3,1.19,'pollard'],[147,19,1.42,'pollard'],[152,15,1.32,'pollard'],[157,12,1.15,'pollard'],[162,9.5,1.24,'pollard'],[170,-6.7,1.46,'bare'],[178.44,-5.22,.86,'pink'],[183,8,1.48,'bare'],[183,-19,1.29,'willow'],[195,-5,1.19,'bare'],[200,-6,1.33,'bare'],[199.818,12.036,1.221,'pollard'],[214.9,7.85,1.37,'bare'],[226,8,.96,'willow'],[233,6,1.18,'bare'],[238,-6,1.3,'bare'],[211.14,-10.934,.839,'pink'],[210.07,-9.369,1.39,'bare'],[223,-13,1.17,''],[142.3,-21.74,.89,''],[133.48,-2.98,1.12,'pollard'],[126,11,.9,'bare']])tree(x,z,h,t)
 for(let i=0;i<12;i++){
 let z=r(13,51),x=189+sign()*r(4.78,7.28)
 if(x<189)x=Math.min(x,brookEdge(z,-1)-1.33);else x=Math.max(x,brookEdge(z,1)+1.32)
 if(x>189&&z<25)x+=4.87
 tree(x,z,r(.65,1.31),pick(['willow','pollard','bare']))
 }
 countryLife()
}
function freight(x,z,y=0,a=0,n=2){
 group(x,y,z,a,1,()=>{
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){
   let u=(i-(n-1)*.5)*1.29,v=(j-.5)*.92
   if((i+j)%3===1){
   box(u,.445,v,1.193,.89,.85,0xb8854f)
   for(let k of [-1,1]){
   box(u+k*.37,.449,v,.06,.94,.873,0x654321)
   box(u,.445,v+k*.43,.993,.069,.026,0x85572f)}
   }else{
   for(let l=0;l<2+(i===0);l++){
    let u1=u+.052*l
    orb(u1,.24+l*.39,v,.663,.267,.459,tint(0xdab175,r(.87,1.06)),8,4)
    for(let k of [-1,1])rod(u1+.25*k,.443+l*.39,v-.244,u1+.25*k,.443+l*.39,v+.244,.034,0x986337)
   }}
 }
 })
}
function towpath(x,z,n,a){
 group(x,.055,z,a,1,()=>{
 let first,m,nx
 for(let i=0;i<n;i++){
 let u=i*1.98
 const h=human(u,0,0,p/2,'porter',pick([0xb1936b,0x817365,0x51656b,0xd6b694]),{lean:.22,turn:.1})
 if(h){
 let pos=[u+.19,1.33,.165]
 if(i)beam(first,pos,.022,stain)
 first=pos
 beam([u-.17,1.3,.18],h[1],.016,stain)}
 }
 if(first)beam(first,[n*2.39,.06,-1.2],.023,stain)
 })
}
function docks(){
 for(let [x,j,w,d] of [[-38,-1,19,4.26],[28,-1,12,4.7],[57,-1,17.6,5.6],[83,-1,16,4.64],[96,-1,7,3.81],[35.5,1,13,3.4],[-61,1,13,4]]){
 let angle=Math.atan((bank(x+1,j)-bank(x-1,j))/2)
 wharf(x,bank(x,j)-j*(d*.5-1.17),-angle,w,d,j)
 freight(x-w*.26,bank(x-w*.26,j)+j*2.54,0,-angle,2)
 }
 for(let [x,w,d,k,name] of [[26,8.3,6,1,'脚店'],[38.6,11.7,6.28,2,'客店'],[50,8.21,5.35,1,'米行'],[62,10.29,6.62,1,'陈家铺'],[74,12.97,6.93,2,'酒'],[86,8.8,6.38,1,'香茶'],[96.5,9.27,6.14,1,'食店'],[110.5,9,6.38,1,'张家']]){
 let z=road(x)-(10.15+d*.21)
 house(x,z,w,d,-dir(x),{name,levels:k,fine:k===2})
 group(x,z*0,z,-dir(x),1,()=>{
  for(let i=0;i<3;i++)basket(-w*.31+i*.731,.021,d*.5+1.71,.896)
  for(let j=0;j<3;j++){
  let u=w*.23+j*1.05
  if(j===0||j===2)human(u,.05,d*.5+1.81,j?-.8:1.2,j?'merchant':'vendor')
  }
 })
 }
 for(let [x,z,w,d,a] of [[21,-46,9,5.7,.14],[37,-44.65,12.63,8.9,-.344],[56,-38,9.7,6,-.17],[79,-23,13.58,8,-.426],[99,-11,11,6,-.41],[116,-5,8,6,-.142],[45,-58,12,6,0],[52,43,10,5.63,.21]]){
 if(abs(z-center(x))>half(x)+7)house(x,z,w,d,a,{village:x>100,shallow:true,roof:0x636154})
 }
 for(let [x,j,t,h,d] of [[-24,-1,'bare',1.1,4],[-31,-1,'pollard',.88,6],[-53,-1,'willow',1.32,4.3],[-62,-1,'bare',1.16,6],[-77,-1,'willow',1.16,5],[21,1,'willow',1.19,3.8],[27,1,'plum',1.21,4],[43,1,'willow',1.29,4.5],[47,1,'pollard',1.21,5.6],[57,1,'bare',1.18,4.4],[63,1,'',1.06,5.13],[73,1,'pollard',1.3,6],[80,1,'willow',1.17,4.71],[37,-1,'pollard',1.24,2.36],[68,-1,'bare',1.19,2.3],[77,-1,'willow',1.01,2.92],[91,-1,'pollard',1.27,3.0],[103,-1,'bare',1.02,3.13],[114,-1,'pollard',1.18,2.92],[117,-1,'pollard',1.28,4.1]]){
  if(abs(bank(x,j))<69)tree(x,bank(x,j)+j*d,h,t)
 }
 for(let [x,z,h,t] of [[29,-38,1.23,'bare'],[45,-32.66,1.04,'pink'],[64,-25,1.29,''],[71,-20.7,1.06,'willow'],[94,-15,1.28,'bare'],[102,-4,1.32,'willow'],[103,3,1,'pollard'],[118,4,1.31,'pollard']])tree(x,z,h,t)
 // Loading crews, boatmen and towpath ropes.
 for(let x of [22.88,39,49,62.4,70.4,88.83,101]){
 let z=bank(x,-1)-3.46
 if(x!==39&&x!==70.4)freight(x,z,.02,-dir(x),3)
 for(let k=0;k<4;k++){
 let u=x+k*.921-1.282
 human(u,.061,bank(u,-1)-4.966,k%2===0?.45:-1.09,['bow','merchant','porter','lead'][k])
 }}
 for(let k=0;k<73;k++){
 let x=18+k*1.368
 if(abs(x-46)<3.25||abs(x-98)<3.51||abs(x-76)<4.12)continue
 let a=(k%4===0?1:-1)*p/2-dir(x)+r(-.23,.26)
 human(x,.061,road(x)+sign()*r(.94,2.79),a,pick(['','woman','','','farmer','scholar','merchant','child','pole','']))
 }
 towpath(76,road(76)-.34,4,-.407)
 cart(46,road(46),-p/2-dir(46));cart(99,road(99),-p/2-.48,true)
 // All ships have independent moorings along the same water mesh.
 for(let [x,d,l,type,rev,ang=0] of [
 [7.64,-2.93,18.66,2,1,1.36],[-4.42,-4.881,12.51,5,0,.931],
 [-15.8,3.9,13.26,0,0],[-19.96,-8.7,13,0,0],[-38,-7.55,15,4,0],[-34.21,3,8.58,3,1],
 [-56,-5.26,16,0,1],[-71,3.85,14.47,1,1],[-90,-6.46,17,0,0],[-99,10,10.66,3,1,.21],
 [30,-4.5,14.33,0,1],[25,6.83,9.87,3,1],[44.86,1.2,15.7,1,1],[50.9,-8.3,11.7,0,0],
 [61,6.83,15.65,0,0],[67.7,-8.78,16.68,4,1],[81.3,5.4,15.29,1,1],[87,-10.8,13.21,0,0],
 [94.8,12.98,13.65,3,1],[101.56,-5,14,0,1],[109,-16,10.61,4,1,-.22],[110,4.4,10.72,3,0,-.42],[118.44,-18.63,11.6,0,1,-.34]
 ])boat(x,vz(x,d),l,type,rev,ang)
}
function gate(){
  const Y=9.56, e=13.65, tY=Y+2.55
  const buff=0xb69469,coping=0xa18a68,redWood=0x803922,ground=0xb19a77
  // The north and south retaining walls of the gate slope in as they rise,
  // leaving the throat rectangular, as in the painting.
  group(-141,0,0,0,1,()=>{
    const xAt=h=>7.65-1.31*h/Y
    function dressedSide(i,j,z1,z2,y0,y1,base,sz=1) {
      const pt=(h,z,o=0)=>[i*(xAt(h)+o),h,j*z]
      quad(pt(y0,z1),pt(y0,z2),pt(y1,z2),pt(y1,z1),base)
      let nH=round((y1-y0)/(.164*sz))
      for(let m=0;m<nH;m++){
        let hy=y0+(y1-y0)*m/nH,dh=(y1-y0)/nH
        let z=z1
        const cc=tint(base,r(.947,1.055))
        let yb=hy+dh-.015
        quad(pt(hy,z1,.018),pt(hy,z2,.018),pt(yb,z2,.018),pt(yb,z1,.018),cc)
        while(z<z2){
          let zE=min(z2,z+r(.85,2.3)*sz)
          if(zE-z>.15){
            const tc=tint(cc,r(.95,1.052))
            quad(pt(hy,z,.031),pt(hy,zE-.036,.031),pt(yb,zE-.036,.031),pt(yb,z,.031),tc)
          }
          z=zE
        }
      }
    }
    const u=4.36
    for(let j of [-1,1]){
      for(let i of [-1,1]){
        dressedSide(i,j,u,e,0,Y,buff)
        dressedSide(i,j,0,u,7.22,Y,buff)
        quad([i*xAt(0),0,e*j],[i*xAt(Y),Y,e*j],[0,Y,e*j],[0,0,e*j],buff)
      }
      quad([-xAt(0),0,u*j],[xAt(0),0,u*j],[xAt(7.22),7.22,u*j],[-xAt(7.22),7.22,u*j],0x896444)
      for(let k=0;k<9;k++){
        let x=1.56*(k-4)
        box(x,3.55,4.22*j,.27,7.10,.31,stain)
        box(x,.21,4.21*j,.38,.45,.45,stone)
        box(x,6.83,4.18*j,.46,.27,.55,wood)
      }
      for(let a of [-1,1]){
        // Fixed-open doors backed by the side walls. Nail heads sit on the exposed face.
        let mid=a*3.78
        for(let k=0;k<11;k++)box(mid+(k-5)*.336,3.34,j*3.949,.33,6.62,.16,k%2?0x78331f:0x71321f)
        for(let h of [.43,2.26,4.51,6.26]){
          box(mid,h,j*3.823,3.768,.17,.121,0x4b3024)
          for(let k=0;k<7;k++)orb(mid+(k-3)*.528,h,j*3.754,.051,.055,.059,0xbb8f4f,5,2)
        }
        box(mid+a*1.83,3.35,j*3.925,.25,6.77,.34,0x462f23)
        box(mid-a*1.83,3.35,j*3.925,.21,6.77,.27,redWood)
      }
      for(let h of [.23,.64])rod(-xAt(h),h,e*j,xAt(h),h,e*j,.1,0x987e5c)
    }
    box(0,7.265,0,13.21,.18,8.79,stain)
    for(let k=-4;k<=4;k++)box(k*1.56,7.003,0,.38,.44,8.55,stain)
    for(let j of [-1,1]){
      // Door frames are square, with a narrow strip of vertical boards above the lintel.
      for(let i of [-1,1]){
        box(j*6.73,3.584,i*4.225,.48,7.18,.45,0x60321f)
        rod(j*7.74,0,i*4.52,j*6.61,7.47,i*4.52,.213,0xc4a376)
        box(j*6.745,.287,i*4.24,.63,.61,.61,stone)
        rod(j*6.91,6.36,i*4.26,j*6.81,7.043,i*3.62,.126,wood)
      }
      box(j*6.695,7.477,0,.161,.81,8.865,stain)
      for(let k=-20;k<=20;k++)box(j*6.805,7.48,k*.205,.102,.638,.088,tan)
      for(let h of [7.032,7.821]){
        box(j*(xAt(h)+.261),h,0,.407,.24,9.346,0xa7774d)
        box(j*(xAt(h)+.348),h+.148,0,.35,.062,9.538,0x67432b)
      }
      for(let i of [-1,1]){
        box(j*6.82,7.412,i*4.398,.45,1.202,.212,tan)
        rod(j*6.792,7.96,i*4.3,j*6.841,7.79,i*5.01,.104,stain)
        for(let h of [.292,.61])box(j*xAt(h),h,i*(e+u)*.5,.3,.22,e-u,0x86735f)
      }
    }
    box(0,Y-.22,0,12.98,.31,2*e+.12,0x8e795b)
    box(0,Y-.047,0,13.37,.094,2*e+.37,ground)
    for(let k=-6;k<=6;k++){
      box(k*.979,Y+.009,0,.949,.018,2*e-.18,tint(0xb49d78,r(.95,1.07)))
    }
    for(let i of [-1,1]){
      group(i*6.39,Y,0,p/2,1,()=>rail(0,.013,0,2*e,wood,1.055))
      for(let k=-6;k<=6;k++)box(i*6.53,Y-.257,k*2.065,.422,.2,.198,stain)
    }
    house(0,0,13.44,8.16,p/2,{base:Y,tower:true,levels:2,fine:true,roof:0x535955})
    // A narrower flight links the flat terrace to the central doorway above.
    function stairs(z,y,run,rise,count,half,signum,high=false){
      let f=signum,dr=run/count,dh=rise/count
      for(let k=0;k<count;k++){
        let top=y-dh*k,h=high?.203:top
        box(0,top-.5*h,f*(z+(k+.5)*dr),half*2,h,dr+.006,high?wood:(k%2?0xaf8c60:0xa8865e))
        box(0,top+.012,f*(z+(k+.5)*dr),2*half+.027,.046,dr-.01,tint(high?0xb98953:0xc2a173,r(.956,1.045)))
      }
      for(let i of [-1,1]){
        let xx=i*(half-.06),end=z+run
        rod(xx,y-.092,z*f,xx,y-rise-.092,end*f,.176,high?stain:0x877156)
        for(let h of [.264,.872])rod(xx,y+h,z*f,xx,y-rise+h,end*f,h>.6?.078:.062,wood)
        for(let k=0;k<=count;k++){
          let h=y-k*dh
          if(k%3===0||k===count){
            box(xx,h+.452,f*(z+k*dr),.104,1.096,.112,stain)
            box(xx,h+1.04,f*(z+k*dr),.17,.078,.17,tan)
          }
        }
        if(!high){
          let x=i*(half+.009)
          quad([x,y-.054,z*f],[x,y-rise,end*f],[x,-.008,end*f],[x,-.008,z*f],0xa18762)
        }
      }
    }
    for(let j of [-1,1]){
      stairs(7.96,tY,3.998,2.55,14,1.108,j,true)
      stairs(e,Y,15.69,Y,49,1.498,j)
      rail(3.96,Y+.01,j*e,4.87,wood,1.066)
      rail(-5.957,Y+.01,j*e,.86,wood,1.066)
      // Earthen city walls are substantially lower than the stone-faced gate.
      // They join the platform beside the stair, leaving a continuous footway.
      let last
      for(let l=0;l<=34;l++){
        let z=e+2.054*l,k=max(0,1-l/8),h=5.04+(Y-5.04)*k
        const row=[
          [-6.72,0,j*z],[-5.47,h,j*z],[-2.11,h,j*z],[-1.63,0,j*z]
        ]
        if(last){
          for(let i=0;i<3;i++)quad(last[i],last[i+1],row[i+1],row[i],i===1?0xb89f76:0xab8d62)
          for(let a of [1,2]){
            let b=last[a],c=row[a]
            for(let q of [0,.41,.82]){
              rod(b[0],b[1]+q,b[2],c[0],c[1]+q,c[2],q>.6?.26:.308,q>.6?0x867353:0x9c7d59)
            }
            for(let q=0;q<7;q++){
              let y=.037+q*.109+r(-.018,.036),t=a===1?0:3
              let pt=(v,u,d)=>[(1-u)*v[t][0]+u*v[a][0]+(a===1?-.01:.01),u*v[a][1],v[t][2]+d]
              quad(pt(last,y,0),pt(row,y,0),pt(row,y+.084,0),pt(last,y+.084,0),tint(0xab8d62,r(.95,1.04)))
            }
          }
        }
        last=row
      }
      quad(...last,0x967954)
    }
  })
  // The wooden crossing has two pier pairs and a smooth raised carriageway.
  function deck(u){return .06+.26*(1-(u/6.36)**2)}
  group(-119,0,0,0,1,()=>{
    for(let i of [-1,1]){
      let x=3.21*i
      for(let z of [-4,-2,0,2,4]){
        post(x,-1.535,z,1.58,.187,stain,.182,7)
        for(let j of [-1,1])rod(x,-1.01,z,x+j*.914,-.109,z,.087,wood)
      }
      box(x,-.118,0,.28,.279,9.41,wood)
    }
    for(let k=0;k<32;k++){
      let x=(k-16)*.4,u=x+.393,y=deck(x),v=deck(u)
      quad([x,y,-4.62],[u,v,-4.62],[u,v,4.62],[x,y,4.62],tint(0xb48756,r(.915,1.066)))
      for(let j of [-1,1])box(x+.2,(v+y)/2-.068,j*4.61,.387,.136,.075,0x775137)
    }
    for(let z of [-4.2,-2.5,0,2.5,4.2]){
      for(let k=0;k<8;k++){
        let x=1.6*(k-4),n=x+1.6
        rod(x,deck(x)-.192,z,n,deck(n)-.192,z,.189,stain)
        if(abs(z)<4)continue
        for(let h of [.22,.84])rod(x,deck(x)+h,z,n,deck(n)+h,z,.077,wood)
        rod(x,deck(x)+.21,z,x+.47,deck(x)+.84,z,.055,cedar)
        rod(n,deck(n)+.21,z,n-.47,deck(n)+.84,z,.055,cedar)
      }
      if(abs(z)>4)for(let k=-4;k<=4;k++){
        let x=1.6*k
        box(x,deck(x)+.522,z,.145,1.108,.146,stain)
        box(x,deck(x)+1.058,z,.19,.082,.19,cedar)
      }
    }
  })
  for(let i of [-1,1]){
    for(let [x,z,s,type] of [[-130.65,12.96,1.21,'bare'],[-129.54,22,1.43,'willow'],[-132.5,35,1.56,''],[-126.95,31,1.05,'bare'],[-128.7,47,1.57,'willow'],[-138.15,29.5,1.22,'bare'],[-138.68,35,1.3,''],[-142.07,41,1.15,'willow'],[-110.03,14,.97,'bare'],[-111.2,27,1.05,'willow']])
      tree(x+r(-.48,.48),z*i,s,type)
    for(let x of [-125.24,-112.67]){
      for(let k=0;k<20;k++){
        let z=i*(6.39+r(.35,48)),u=x+r(-.287,.238)
        for(let t=0;t<12;t++){
          let a=r(0,T),m=r(.074,.48),b=sin(a)*m,c=cos(a)*m
          tri([u+b,.004,z+c],[u+b+.071,.004,z+c+.073],[u+2*b,r(.28,.79),z+1.5*c],pick(grass))
        }
      }
    }
  }
  // Camels head out of the city. The nearest camel is already clear of the lintel.
  let muzzles=[],gait=[]
  for(let l=0;l<6;l++){
    let x=-156.63+l*4.154,z=.264+.394*sin(l*.935)
    const head=animal(x,.06,z,p/2+.059*sin(l),true,1.03+.04*cos(l),{pack:true})
    muzzles.push(head||[x+1.522,2.45,z]);gait.push([x,1.965,z+.54])
  }
  for(let l=0;l<5;l++){
    let a=muzzles[l],b=gait[l+1],m=[(a[0]+b[0])/2,1.912,b[2]]
    beam(a,m,.018,dark);beam(m,b,.018,dark)
  }
  let leader=human(-133.27,.05,-1.11,p/2-.291,'lead',blue)
  if(leader)beam(muzzles[5],leader[1],.019,stain)
  let rear=human(-158.54,.05,1.11,p/2,'lead',0x78513c)
  if(rear)beam(gait[0],rear[0],.021,stain)
  for(let [x,z,a,m] of [
    [-154.48,-2.2,-1.2,'porter'],[-151.85,2.25,2.7,'look'],[-149.62,3.12,-1,'scholar'],
    [-146.5,-2.5,1,''],[-142.32,2.47,1.6,'pole'],[-138.08,-2.52,-1.67,'woman'],[-136.82,-2.369,-1.4,'child'],
    [-132.52,2.44,-2.257,'monk'],[-131.56,1.84,-1.31,'look'],[-130.373,-3.23,-.23,'vendor'],[-130.86,-2.18,2.61,'merchant'],
    [-128.98,-4.76,1.1,'farmer'],[-128.07,.524,1.57,'pole'],[-127.56,3.72,3.15,'woman'],
    [-125.38,-3.25,-1.43,'bow'],[-124.38,3.16,.04,'look'],[-123.53,3.37,.6,'point'],
    [-122.05,-3.46,3.14,'look'],[-121.184,-3.51,-2.76,'scholar'],[-120.47,3.4,.35,'woman'],
    [-118.99,2.47,1.53,'pole'],[-117.91,-3.56,3.03,'look'],[-116.573,3.46,.25,'look'],[-115.67,2.646,-1.1,'child'],
    [-115.233,-2.87,-1.58,'bow'],[-111.07,3.11,-.13,'umbrella'],[-110.177,3.18,.82,'merchant']
  ])human(x,abs(x+119)<6.4?deck(x+119):.05,z,a,m)
  group(-123.44,deck(-4.44),-.663,0,1,()=>cart(0,0,p/2,true,{ox:true}))
  animal(-128.44,.055,-2.2,-p/2,false,.86,{donkey:true,pack:true})
  animal(-114.56,deck(4.44),.26,-p/2,false,1.044,{rider:'scholar'})
  for(let k=0;k<3;k++)basket(-130.53+k*.736,.057,-4.139,.886)
}
function market(){
 for(let j of [-1,1]){
 let bx=-6*j
 for(let d of [-1,1]){
 let h=j===-1&&d===-1
 let x=bx+14.64*d
 if(!(j<0&&d>0))house(x,j*28.3,11.68,7.13,j===-1?0:p,{name:h?'十千脚店':j>0&&d===-1?'香饮子':'食店',levels:h?2:1,fine:true})
 for(let k=0;k<4;k++){
 let z=j*(21.2+4.46*k)
 stall(bx-j*(k*.58)+d*(5.3+k*.05),.044,z,-d*p/2-j*.11,1.04,k===1?0:k===0?2:1)
 }
 for(let k=0;k<14;k++){
 let z=j*(19.65+k*1.32+(k===0?.362:0))
 let m=k%6===0?'pole':pick(['','','scholar','farmer','point','woman','child'])
 human(bx-j*k*.21+d*r(1.2,3.66),.054,z,j===1?-2.96:.29,m)
 }
 }
 let X=bx-j*3
 if(j===1)cart(X,38.35,p-.13,true)
 else animal(X,0,-31,0,false,.94,{rider:'scholar'})
 for(let x of [-17.36,-21.86,-26.51]){
  if(j===1)stall(x,.042,bank(x,1)+2.57,-.3,1.06,pick([0,1,2]))
  else{let z=bank(x,-1)-3.2;stall(x,.033,z,-.25,1.01,pick([0,2]))}
 }
 }
 for(let [x,z,h,t] of [[-29,21.7,1.04,'pollard'],[18,24.8,.91,'bare'],[-19.6,-24.5,1.05,'willow'],[14.63,-28,1.11,'pollard'],[22.14,-37.21,1.03,''],[-6,-34.3,1.02,'pink'],[5.6,35.4,1.19,'bare'],[-2,39,1.04,'pink'],[-26,34.1,1.21,''],[-54,29.6,1.06,'bare'],[-76,24,1.24,'pollard'],[-76.95,-15.44,1.09,'pollard'],[-104,-18,1.21,'willow']])tree(x,z,h,t)
 for(let [x,w,h,name,d] of [[-35,10.21,2,'酒肆',1],[-48,12,1,'纸扇',1],[-62,11.62,1,'茶汤',1],[-77,12,1,'香饮子',1],[-90,8.73,2,'陈家',1],[-103,11.84,1,'茶坊',1],[-84,11.4,1,'客店',-1],[-99,11,1,'米行',-1]]){
 let z=road(x),a=x<-86?.03:x<-57?-.296:-.34
 house(x,z+(12.56+cos(x)*.42)*d,w,6.42,a+(d>0?p:0),{name,levels:h,fine:h===2||name==='茶坊'})
 if(d===1&&x>-80){
 for(let l=0;l<2;l++){let X=x+l*4.9
 stall(X,.046,road(X)-5.96,a,1.12,pick([0,1,2]))}
 }
 }
 for(let j=0;j<2;j++)for(let k=0;k<52;k++){
 let x=-109+k*1.83+.57*j+r(-.19,.19)
 if(abs(x+29)<.87||abs(x+64)<.79)continue
 human(x,.056,road(x)+(j===0?1:-1)*r(1.6,4.08),j*p+p/2-.27+r(-.184,.25),pick(['','','woman','scholar','vendor','pole','monk','farmer','child','umbrella','bow']))
 }
 for(let x of [-34,-63,-91])cart(x,road(x),-p/2-(x===-91?.06:.295),x===-63)
 animal(-74.38,.046,road(-74.38),-1.89,false,.96,{ox:true})
 for(let x of [-48,-50.65,-53.39])animal(x,.043,road(x),1.31,false,.88,{pack:true,donkey:true})
 for(let x of [-59,-43,-25]){
  let v=x===-25?23.96:road(x)+6.7
  for(let i=0;i<4;i++)human(x+i*.86,.052,v+.38*sin(i),i*.75,'look')
 }
 // Tower of bamboo poles at the south foot — the large suspended striped shop sign.
 hongTea(4.366,.022,19.226,-.112)
 group(-19.68,0,21.6,.28,1,()=>{
  for(let i of [-1,1])for(let j of [-1,1]){
   post(1.43*i,0,j*.65,6.98,.068,stain)
   rod(i*1.43,1.6,j*.65,i*1.43,6.18,-j*.65,.046,tan)
  }
  for(let y of [3.17,4.42,5.11,5.66])for(let j of [-1,1])rod(-1.93,y,j*.67,1.93,y,j*.67,.067,wood)
  for(let i=-4;i<5;i++)post(i*.347,4.53,-.03,2.65+1.38*cos(i*.37),.038,wood,.017)
  rod(1.4,6.2,0,5.06,6.2,0,.069,wood)
  shopStreamer()
 })
}
function city(){
// Inner city. Coordinates are in the same space as the shop fronts and main street.
  function innerSite(label,x,z,draw){
    if(!hierarchy)return draw()
    flush(tag,iswet)
    hierarchy.enter(tag,label,[x,0,z])
    draw()
    flush(tag,iswet)
    hierarchy.leave()
  }
  function residences(){
    seed=605817
    // Surveyed street openings are retained at x=-199, -214 and -159.
    // The depths behind the visible roof ridges are an interpretation.
    const ashTile=[0x515453,0x55585a,0x676157,0x60605b,0x565250,0x706350]
    function coping(x,z,len,a,h=1.84){
      if(len<.18)return
      const col=pick([0xd4b484,0xd5b589,0xdab98c,0xcfaf88,0xceb28b])
      group(x,0,z,a,1,()=>{
        box(0,h*.5,0,len,h,.24,col)
        box(0,.155,0,len+.01,.31,.308,0x847662)
        for(let side of [-1,1]){
          let l=-len/2-.055,u=len/2+.055,v=side*.292
          kind=3
          quad([l,h+.161,0,l,0],[u,h+.161,0,u,0],[u,h,v,u,.298],[l,h,v,l,.298],0x53504a)
          kind=0
          box(0,h-.031,v,len+.1,.067,.044,0x564536)
        }
        box(0,h+.163,0,len+.12,.081,.092,0x49494a)
        let n=Math.ceil(len/4.5)
        for(let i=0;i<=n;i++){
          let u=len*(i/n-.5)
          box(u,h*.5,0,.157,h,.337,0x94664a)
          box(u,.223,0,.29,.448,.414,stone)
        }
      })
    }
    function lot(x0,x1,j,d,back,gx,sz){
      let mid=(x0+x1)/2,L=x1-x0,D=back-d,h=sz?1.94:1.66
      // Irregular yellow earth, tiled perimeter walls, sandstone thresholds.
      plate(mid,.015,(d+back)*j/2,L*.5,D*.5,pick([0xb99e74,0xc5a97d,0xc2a277]))
      for(let x of [x0,x1])coping(x,j*(d+back)*.5,D,p/2,h)
      coping(mid,j*back,L,0,h)
      let W=sz?3.15:2.31
      for(let [a,b] of [[x0,gx-W/2],[gx+W/2,x1]])coping((a+b)/2,j*d,b-a,0,h)
      group(gx,0,j*d,j>0?p:0,1,()=>{
        box(0,.073,0,W+.6,.14,1.46,0x9b896d)
        for(let k of [-1,1]){
          let px=k*W*.5
          post(px,0,0,2.43,.112,stain,.106,7)
          box(px,.18,0,.364,.36,.423,stone)
          box(px,2.309,0,.19,.162,1.032,wood)
          rod(px,1.914,0,px-k*.44,2.23,0,.063,cedar)
          box(px,1.17,.32,.182,2.25,.064,0x81442d)
          for(let n=0;n<5;n++)box(px,1.887-n*.309,.36,.084,.086,.015,reed)
        }
        box(0,2.331,0,W+.55,.286,.247,stain)
        box(0,2.34,.13,.712,.27,.048,0x704329)
        roof(2.51,W+1.03,1.73,.59,0x565657,.53,false,{far:true,wu:true})
        for(let n=0;n<5;n++)box(.05*sin(n*1.53),.033,-.95-n*.548,W*.732,.043,.494,tint(0xaf9b7e,r(.88,1.09)))
      })
    }
    // Each lot has its own facade, ridge direction and eave heights.
    const plans=[
     // Street side, inner and outer limits, passage x, gate size.
     [-245,-223,-1,22.7,58.6,-228.2,1],
     [-220,-203,-1,22,55,-216.65,0],
     [-195.3,-171.8,-1,24.1,58.7,-183.7,1],
     [-169.5,-149.15,-1,20.95,56.9,-162.1,0],
     [-245.4,-217.85,1,20.94,57.65,-232.3,0],
     [-211.2,-190.7,1,22.9,56.3,-197.4,1],
     [-187.55,-162.45,1,23.13,58.42,-177.8,1],
     [-156.65,-148.8,1,21.3,54.55,-152.65,0]]
    for(let [i,q] of plans.entries())innerSite('院墙与门楼 0'+(i+1),(q[1]+q[0])/2,(q[3]+q[4])*q[2]/2,()=>lot(...q))
    // [x,z,span,depth,quarter-turn,skew,storeys,roof form,wall height]
    const blocks=[
      [-234.1,-52.8,15.7,7.32,0,.012,1,.64,3.63],
      [-241.27,-39,11.61,4.54,1,.014,1,0,2.87],
      [-226.86,-39,11.8,4.31,-1,.015,1,.5,3.08],
      [-238.1,-27.27,9.91,5.53,2,.045,1,0,3.04],
      [-228.37,-27.76,5.58,3.43,-1,.011,1,0,2.8],
      [-210.87,-49.63,11.12,6.64,0,-.038,2,.71,3.35],
      [-216.41,-37.8,10.38,4.02,1,.028,1,0,2.9],
      [-206.6,-38.12,9.46,4.16,-1,-.043,1,.65,3.48],
      [-209.66,-27.23,7.63,4.98,-1,.04,1,0,3.26],
      [-183.71,-52.67,17.24,7.82,0,.003,2,.75,3.34],
      [-191.29,-40.14,11.03,5.03,1,0,1,.49,3.42],
      [-175.9,-40.16,10.53,4.93,-1,0,1,.49,3.42],
      [-190.56,-29.12,6.63,5.07,0,0,1,0,2.86],
      [-176.56,-29.12,6.56,5.09,0,0,1,0,2.86],
      [-159.77,-51.4,15.29,6.71,0,.021,1,0,3.26],
      [-165.82,-40.76,8.03,4.32,1,.013,1,0,3.02],
      [-153.35,-39.91,10.72,5.3,-1,.051,1,.65,3.51],
      [-165.72,-28.34,9.44,4.32,1,-.064,1,0,2.83],
      [-155.38,-26.73,8.91,6.68,0,-.015,1,.72,3.31],
      [-237.35,51.95,11.52,6.21,2,.09,2,.62,3.26],
      [-224.33,52.41,9.89,6.22,2,.002,1,.64,3.38],
      [-241.21,38.11,11.83,4.94,1,-.056,1,0,3.27],
      [-230.73,40.89,9.38,4.56,2,.054,1,0,2.85],
      [-221.69,37.21,11.16,4.31,-1,.0,1,.55,3.15],
      [-239.46,25.49,8.04,5.36,0,-.043,1,.55,3.11],
      [-225.99,25.26,9.72,5.21,0,.07,1,.48,3.34],
      [-200.74,50.5,14.91,6.3,2,.016,1,.76,3.26],
      [-207.94,37.63,9.69,3.44,1,0,1,0,2.83],
      [-194.43,39.4,9.26,4.63,-1,.009,2,.65,3.07],
      [-204.09,27.39,10.65,5.45,0,-.017,1,.67,3.57],
      [-194.24,29.27,5.89,4.1,-1,-.035,1,0,2.86],
      [-175.35,52.55,18.33,7.56,2,-.014,1,.69,3.82],
      [-183.34,40.28,10.66,4.97,1,-.037,1,0,3.07],
      [-166.73,40.16,9.83,5.12,-1,.034,1,0,3.22],
      [-183.3,28.33,6.72,5.26,0,.06,1,.52,2.87],
      [-170.36,28.71,10.14,6.49,0,-.038,2,.74,3.12],
      [-152.72,26.64,6.32,4.64,-1,0,1,0,2.87],
      [-152.57,38.14,9.79,4.13,1,-.012,1,.41,3.03],
      [-152.92,49.35,6.63,4.28,1,0,1,0,3.16]
    ]
    for(let [i,[x,z,w,d,k,turn,levels,hip,hh]] of blocks.entries()){
      let tc=ashTile[(i*7+Math.floor(i/4))%ashTile.length]
      let carved=[0,5,9,19,26,31,35].includes(i)
      house(x,z,w,d,k*p/2+turn,{levels,court:true,shallow:!carved,storey:hh,hip,wu:i===31||i===0,roof:tc,wood:pick([0x785137,0x815237,0x6e4333,0x824934]),wall:pick([0xe0c399,0xd7b587,0xe8c699,0xdec39c])})
    }
    // Three shops turn a corner instead of extending the same facade.
    for(let [x,z,w,d,a,h] of [[-199.08,-46.39,8.1,4.46,1.566,3.16],[-215.12,45.51,9.33,3.66,1.565,2.79],[-159.44,49.59,7.54,3.58,1.58,2.96]])
     house(x,z,w,d,a,{court:true,shallow:true,hip:0,storey:h,roof:0x65594a})
    for(let [x,z,s,t] of [[-231.72,-41.7,.94,'pink'],[-236,-34.05,.86,'bare'],[-212.92,-42.8,.87,'pollard'],[-185.71,-37.54,1.05,'bare'],[-180.43,-42.68,.78,'plum'],[-160.56,-31.52,.91,'pink'],[-157.9,-43.51,.8,'bare'],[-234.58,33.41,1.15,'bare'],[-226.35,46.28,.88,'plum'],[-202.45,38.42,.79,'plum'],[-197.77,44.29,.88,'bare'],[-177.56,44.47,.92,'pink'],[-173.16,36.57,.95,'bare'],[-151.44,32.06,.62,'pollard']])tree(x,z,s,t)
    for(let [i,[x,z]] of [[-234.25,-39.85],[-211.98,-35.46],[-182.64,-38],[-160.39,-38.8],[-231.89,34.95],[-200.65,35.24],[-176.48,40.13]].entries()){
      box(x,.76,z,2.47,.131,.918,tint(tan,.918))
      for(let j of [-1,1])for(let k of [-1,1])post(x+1.01*j,.026,z+.332*k,.717,.057,wood)
      if(i%3===0)for(let l of [-1,0,1])wineJar(x+l*.718,.826,z,.63,0x665144)
      else for(let j of [-1,1])basket(x+.63*j,.82,z,.73,0xc99853)
      for(let j of [-1,1])human(x+.475*j,.031,z+1.13*j,j<0?.19:3.3,i%2===0?j<0?'bow':'vendor':j<0?'woman':'look')
    }
  }

  function waterMarket(){
    // A continuous stone apron and four square curbs, as in the street detail.
    const save=seed;seed=6287641
    function pail(x,y,z,s=1,c=0x936541){
      group(x,y,z,0,s,()=>{
        post(0,0,0,.513,.241,c,.298,12)
        post(0,.514,0,.012,.253,0x4b6860,.253,12)
        for(let h of [.082,.422])post(0,h,0,.047,.264+.086*h,0x524239,.266+.086*h,12)
        for(let m=0;m<12;m++){
          const a=m*p/6
          rod(.24*cos(a),.055,.24*sin(a),.302*cos(a),.517,.302*sin(a),.011,0x69432c)
        }
        for(let k of [-1,1])rod(.264*k,.44,0,.211*k,.808,0,.027,stain)
        rod(-.227,.811,0,.227,.811,0,.043,tan)
      })
    }
    innerSite('街角 · 四眼井',-226.54,-8.61,()=>group(-226.54,0,-8.61,-.042,1,()=>{
      box(0,.088,0,5.53,.124,3.97,0x968060)
      for(let i=0;i<8;i++)for(let j=0;j<6;j++)box((i-3.5)*.683,.161,(j-2.5)*.655,.671,.086,.642,tint(0xbca789,r(.878,1.068)))
      for(let i of [-1,1])for(let j of [-1,1]){
        let x=.761*i,z=.748*j
        box(x,.212,z,1.079,.022,1.067,0x383126)
        box(x,.226,z,.944,.016,.941,0x314239)
        for(let l of [-1,1]){
          box(x+l*.593,.315,z,.21,.244,1.378,0x866a4d)
          box(x,.315,z+l*.592,.976,.244,.203,0x916e46)
          box(x+l*.59,.461,z,.231,.065,1.395,tint(0xbca379,r(.941,1.084)))
          box(x,.461,z+l*.59,.932,.066,.236,tint(0xb9a384,r(.941,1.081)))
          for(let k of [-1,1])post(x+.587*l,.493,z+.571*k,.014,.027,stain)
        }
      }
      // Sling, metal hoops, dark wet stones and a drawn rope.
      pail(-2.32,.216,1.26,1.18);pail(-2.46,.216,.412,.88)
      pail(2.27,.216,-.91,.94);pail(2.23,.216,.46,.86)
      for(let k=0;k<3;k++){
        for(let j=0;j<15;j++){
          const h=j*T/15,a=h+T/15,s=.221+k*.028
          rod(-2.161+s*cos(h),.231,-1.35+s*sin(h),-2.161+s*cos(a),.231,-1.35+s*sin(a),.016,0xad8650)
        }
      }
      let h=human(1.868,.207,1.164,-1.99,'kneel',0xb28257,{lean:.21})
      if(h)beam(h[0],[.798,.248,.776],.012,stain)
      let g=human(-1.947,.208,-.578,1.579,'bow',0x807361)
      if(g)beam(g[1],[-.757,.243,-.734],.014,wood)
      rod(-2.28,.729,1.23,-2.18,.753,.421,.033,stain)
    }))
    human(-229.61,.04,-8.86,1.82,'look',0xd5b784)
    human(-224.06,.045,-6.04,1.56,'pole',0x957958)
    human(-222.92,.043,-8.26,-.684,'woman',0xb06b4a)
    // Overlapping oil-paper shades and porcelain cups east of the wells.
    for(let [x,z,s,c] of [[-221.67,-7.22,1.433,0x98613b],[-220.32,-9.19,1.637,0x956240],[-216.45,-7.32,1.44,0x946243]]){
      umbrella(x,.045,z,s,c)
      box(x,.746,z+.479,1.56,.106,.736,0xb07c4a)
      for(let i of [-1,1])for(let j of [-1,1])box(x+.633*i,.392,z+.479+.245*j,.094,.701,.094,wood)
      for(let i of [-1,0,1]){
        post(x+.439*i,.809,z+.478,.148,.061,cream,.123,9)
        post(x+.439*i,.96,z+.478,.005,.107,0x77502e,undefined,9)
      }
    }
    human(-221.64,.051,-7.847,.45,'vendor',0x677362)
    human(-217.34,.05,-5.85,-2.883,'merchant',0x967354)
    human(-216.25,.049,-8.27,.19,'scholar',0xd3b986)
    // Projecting canopy and a vertical incense sign facing the junction.
    group(-206.12,0,-10.1,.213,1,()=>{
      canvas(-.526,2.326,1.333,5.34,2.47,0xc9a164,.76)
      post(2.262,0,2.124,4.165,.066,dark)
      rod(1.792,4.088,2.121,2.757,4.088,2.121,.045,tan)
      board(2.268,2.404,2.23,.385,'刘家上色沉檀拣香',true,0x3e3022,0xe3cb9c)
      for(let j=0;j<2;j++){
        let u=-1.26+2.24*j
        box(u,.785,1.41,2.15,.104,.866,0x976645)
        for(let i of [-1,1])for(let k of [-1,1])box(u+i*.893,.397,1.409+.308*k,.105,.761,.105,wood)
        for(let i of [-1,0,1]){
          let x=u+.582*i
          box(x,.936,1.406,.487,.212,.448,0x744830)
          for(let k=0;k<7;k++)rod(x-.172+.052*k,.996,1.4,x-.16+k*.06,1.472+.032*((i+k)%4),1.369,.025,k%3===1?0xc8a269:0x92623b)
        }
      }
    })
    // Ox traffic enters the side lane behind the crowd.
    cart(-197.46,-18.77,-.136,false,{ox:true,size:1.04,tandem:true})
    cart(-200.2,-31.49,.137,true,{ox:true,size:.948})
    for(let [x,z,a,m] of [[-200.96,-9.52,.38,'woman'],[-200.24,-8.87,2.45,'merchant'],[-197.98,-12.51,-1.836,'porter'],[-196.45,-10.16,-1.55,'pole'],[-201.35,-22.57,.216,'porter'],[-197.56,-25.14,.136,'look'],[-197.72,-34.56,-2.42,'scholar']])
      human(x,.041,z,a,m)
    seed=save
  }


  const darkred=0x8f3420,ash=0x53595a,awn=0xe0bc7d
  const ground=.055
  function wineJar(x,y,z,h=1,c=0x726548){
    group(x,y,z,0,h,()=>{
      for(let [y1,y2,r1,r2] of [[0,.074,.269,.292],[.074,.57,.292,.389],[.57,.777,.389,.355],[.777,.875,.355,.214],[.875,.93,.214,.214],[.93,.982,.24,.24]])
        post(0,y1,0,y2-y1,r1,c,r2,9)
      post(0,.973,0,.045,.234,0xc47b42,.16,8)
      for(let h of [.212,.656])post(0,h,0,.034,h>.5?.39:.331,0x534536,undefined,9)
      quad([-.083,.366,.349],[.083,.366,.349],[.083,.592,.391],[-.083,.592,.391],0xa9412c)
    })
  }
  function vat(x,y,z,s=1,c=tan){
    group(x,y,z,0,s,()=>{
      post(0,0,0,.925,.49,c,.511,12)
      post(0,.922,0,.032,.45,0x855033,.46,12)
      for(let i=0;i<12;i++){
        let a=i*T/12
        rod(.488*cos(a),.061,.488*sin(a),.514*cos(a),.932,.514*sin(a),.016,stain,.016,3)
      }
      for(let v of [.113,.583,.89])post(0,v,0,.055,.529,stain,.529,12)
      box(0,.968,0,.883,.042,.146,0xba8c53)
    })
  }
  function parcel(x,y,z,sz=1){
    group(x,y,z,0,sz,()=>{
      box(0,.243,0,1.119,.481,.786,pick([0xd5ad7c,0xdab67c,0xc2a271]))
      for(let j of [-1,1])box(j*.267,.243,0,.046,.495,.803,stain)
      box(0,.243,0,1.136,.502,.053,stain)
      box(0,.228,0,1.137,.054,.801,0x775032)
    })
  }
  function canvas(x,y,z,w,d,c,dh=.61){
    for(let j of [-1,1]){
      post(x+j*(w/2-.16),0,z+d*.43,y,.052,wood)
      rod(x+j*(w/2-.16),y,z+d*.5,x+j*(w/2-.16),y+dh,z-d*.5,.07,wood)
    }
    let N=round(w/.52)
    for(let k=0;k<N;k++){
      let l=x+w*(k/N-.5),v=l+w/N,u=tint(c,r(.968,1.04))
      quad([l,y+.01,z+d*.5],[v,y+.01,z+d*.5],[v,y+dh,z-d*.5],[l,y+dh,z-d*.5],u)
      quad([l,y+.01,z+d*.5],[v,y+.01,z+d*.5],[v,y-.19,z+d*.5+.018],[l,y-.19,z+d*.5+.018],u)
    }
    rod(x-w/2,y-.19,z+d*.5,x+w/2,y-.19,z+d*.5,.031,0x936335)
  }
  // Sunyang's painted timber gateway with two levels of silk fringe,
  // bamboo flower standards and pierced festival ornaments.
  function wineGate(){
    group(-185.1,0,-6.89,0,1,()=>{
      const silk=[0xa13c22,0x537068,0xc59145,0xa84b2e,0xe6bc79,0x5f8080]
      const lit=[0xe6b863,0xcc4f30,0xb74429,0xdd8d3a,0xe4ad6d,0xd05739]
      function foil(x,y,z,w,h,c){
        quad([x,y+h,z],[x+w,y,z],[x,y-h,z],[x-w,y,z],c)
      }
      function bloom(x,y,z,s){
        for(let i=0;i<8;i++){
          let a=i*T/8,b=(i+1)*T/8,m=(a+b)*.5
          quad([x,y,z],[x+s*.62*cos(a),y+s*.62*sin(a),z+.017],[x+s*cos(m),y+s*sin(m),z-.04],[x+s*.62*cos(b),y+s*.62*sin(b),z+.017],i%2?0xb82b1c:0xe36b3d)
        }
        orb(x,y,z+.034,s*.382,s*.384,s*.311,gold,6,3)
      }
      function spire(x,y,z,s){
        group(x,y,z,0,s,()=>{
          post(0,0,0,1.918,.033,stain,.026,5)
          for(let i of [-1,1]){
            rod(0,.376,0,i*.434,1.096,0,.032,gold)
            rod(i*.434,1.096,0,0,1.755,0,.032,gold)
            rod(0,.68,0,i*.276,1.094,0,.024,wood)
            rod(i*.276,1.094,0,0,1.527,0,.024,wood)
            for(let [x,y] of [[.25,.384],[.43,.661],[.556,.916]]){
              rod(0,0,0,x*i,y,.02,.03,0x597045,.014)
              foil(x*i,y,.03,.102,.187,0x667844)
              bloom(x*i,y+.15,.061,.092)
            }
          }
          bloom(0,1.065,.04,.251)
          bloom(0,1.734,.024,.166)
          orb(0,1.964,0,.068,.091,.066,gold,6,3)
        })
      }
      function apron(w,y,z,depth,h){
        // The upturned end panels return down both sides of the facade.
        let rows=[[-w-.87,y+.49,z-depth*.43],[-w,y,z],[w,y,z],[w+.87,y+.49,z-depth*.43]]
        for(let j=0;j<3;j++){
          let a=rows[j],b=rows[j+1]
          const pt=(q,t,d=0)=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q+t,a[2]+(b[2]-a[2])*q+d]
          for(let [y1,y2,c] of [[0,.13,darkred],[.13,.31,0x587267],[.31,.374,gold],[.374,.45,darkred]]){
            quad(pt(0,y1),pt(1,y1),pt(1,y2),pt(0,y2),c)
          }
          beam(pt(0,.463),pt(1,.463),.044,0xd69d54)
          const N=round((b[0]-a[0])/.301)
          for(let k=0;k<N;k++){
            let u=k/N,v=(k+1)/N,tc=silk[k%silk.length]
            quad(pt(u,0),pt(v,0),pt(v,-h,.012),pt(u,-h,.012),tc)
            tri(pt(u,-h,.012),pt(v,-h,.012),pt(.5*(u+v),-h-.073,.014),tc)
          }
          for(let k=0;k<N;++k)beam(pt(k/N,.098,.018),pt(k/N,.331,.018),.018,tan)
        }
        for(let i of [-1,1]){
          const x=i*(w+.87)
          beam([x,y+.987,z-depth*.43],[x+i*.653,y+1.363,z-depth*.5],.086,darkred,.024)
          for(let h of [.031,.445,.813])rod(i*w,y+h,z-.067,i*w,y+h+.142,z-depth,.072,wood)
          rod(i*w,y+.811,z-.067,i*w,y+.031,z-.067,.054,wood)
        }
      }
      for(let i of [-1,1]){
        for(let x of [2.449,5.666]){
          let u=i*x
          post(u,.011,.057,5.744,.143,darkred,.112,8)
          post(u,.011,.057,.322,.223,stone,.192,8)
          for(let h of [2.684,3.273,4.703,5.361])box(u,h,.057,.301,.145,.284,0xc28b49)
          rod(u,2.845,.057,u+.437*i,3.362,.057,.084,wood)
        }
        for(let h of [.336,.74])box(i*4.03,h,.134,3.262,.077,.101,wood)
        for(let k=0;k<17;k++)box(i*(2.524+k*.184),.41,.134,.049,.694,.05,tan)
        for(let h of [3.705,5.873])for(let l of [1,2,3]){
          let q=1.677*i*l
          spire(q,h,h>5?-.242:.273,l===2?.79:.667)
        }
        for(let j of [1,2]){
          let x=i*(j===1?2.965:5.11)
          rod(x,3.02,.177,x,2.755,.177,.022,stain)
          orb(x,2.51,.177,.189,.316,.185,lit[(j+2)%6],8,5)
          post(x,2.036,.177,.195,.058,0xbd3720,.044)
          for(let h of [2.253,2.734])post(x,h,.177,.044,.153,wood,undefined,7)
        }
        let u=i*4.113
        for(let q of [-1,1])rod(u+.25*q,3.05,.3,u+.25*q,2.84,.3,.025,stain)
        board(u,2.095,.30,.833,i<0?'正店':'香醪',true,0x422b1b,cream)
        for(let v of [-.29,-.15,0,.15,.29])post(u+v,1.096,.305,.25,.031,darkred)
      }
      for(let h of [3.31,4.02,5.374,5.84])box(0,h,-.041,11.595,.088,.112,wood)
      apron(5.733,3.315,.192,2.511,.29)
      apron(5.733,5.474,-.37,2.09,.29)
      apron(1.962,3.107,1.031,2.146,.258)
      for(let k=-3;k<=3;k++){
        let x=.579*k
        rod(x,3.65,.273,x,3.13,1.027,.058,stain)
        orb(x,3.83,.481,.222,.227,.179,k%2?0xcc5529:0xebbc62,8,4)
        bloom(x,3.831,.653,.093)
      }
      for(let i of [-1,1])for(let j of [0,1,2,3]){
        let x=i*(.771+j*1.379)
        rod(x,5.508,-.417,x,4.117,.024,.02,stain)
        for(let l=0;l<4;l++)foil(x,5.185-.23*l,-.312+.071*l,.142,.135,lit[(l+j)%6])
      }
      spire(0,5.863,-.25,.958)
      for(let i of [-1,1]){
        let u=i*2.81
        basket(u,.062,1.114,1.633)
        for(let k=0;k<23;k++){
          let a=k*T/23,h=r(.714,1.19)
          rod(u+.489*cos(a),.615,1.114+.469*sin(a),u+.773*cos(a),h,1.114+.737*sin(a),.023,0x774029,.01)
        }
      }
    })
  }
  house(-185.1,-14.846,15.42,8.91,0,{levels:2,landmark:true,fine:true,hip:.337,roof:0x505959,name:'孙羊正店'})
  wineGate()
  // The two low workshops next to the tower house tea scales, tied bales and wine vats.
  house(-154.18,-12.728,7.972,6.81,0,{name:'脚店',hip:0,roof:0x696352})
  house(-168.15,-13.063,10.756,6.51,0,{name:'酒',hip:0,roof:0x59564c})
  canvas(-154.34,2.292,-8.008,7.161,2.303,0xd9b471,.424)
  for(let j=0;j<2;j++)for(let k=0;k<3-j;k++)
    for(let l=0;l<2;l++)parcel(-152.492-l*1.077,.049+j*.484,-6.033+.841*k-.178*j,.96)
  for(let l=0;l<4;l++)vat(-171.36+l*1.103,.056,-7.567,.978,l%2?tan:0xb17b40)
  for(let l=0;l<3;l++)wineJar(-170.861+l*.951,.055,-8.667,.936,l%2?0x464e3d:0x723c23)
  tree(-161.51,-6.833,1.324,'bare')
  tree(-174.678,-10.011,1.113,'bare')
  for(let [x,z,a,m] of [[-151.26,-5.36,-1.56,'idle'],[-154.14,-4.37,1.438,'point'],[-155.54,-4.68,1.29,'merchant'],[-156.35,-5.721,.68,'bow'],[-155.02,-7.747,.25,'vendor'],[-156.18,-8.221,-.57,'merchant'],[-163.42,-5.2,.04,'look'],[-164.45,-6.25,.64,'fan'],[-168.82,-6.285,2.711,'merchant'],[-168.37,-5.17,2.938,'porter']])
    human(x,ground,z,a,m)
  animal(-165.67,ground,-5.213,1.36,false,.828,{donkey:true,pack:true})
  // Two porters share the shafts of a cargo barrow.
  group(-165.69,ground,-1.111,-1.41,1,()=>{
    wheel(0,.655,0,.664)
    for(let i of [-1,1]){
      box(.474*i,.844,0,.653,.112,2.041,wood)
      rod(.223*i,.77,-1.878,.231*i,.89,1.824,.055,stain)
      for(let j of [-1,1])orb(i*.523,1.171,j*.483,.401,.326,.575,reed,7,4)
    }
    human(0,0,-1.841,0,'pull')
    human(0,0,1.932,0,'porter')
    animal(.338,0,3.891,0,false,.841,{donkey:true,pack:true})
  })
  for(let [x,z,a,m] of [[-191.55,-5.82,-.41,'scholar'],[-190.77,-4.54,-1.76,'fan'],[-189.53,-5.36,.157,'woman'],[-186.72,-5.695,-.18,'merchant'],[-185.41,-6.585,1.37,'scholar'],[-184.467,-6.292,-1.867,'merchant'],[-185.846,-4.826,-.193,'woman'],[-185.116,-4.295,2.132,'child'],[-184.253,-4.456,-1.97,'woman'],[-182.077,-4.487,-1.273,'bow'],[-180.608,-5.284,.164,'fan'],[-186.736,-3.081,1.35,'porter'],[-187.953,-3.727,2.667,''],[-178.516,-6.173,-.21,'look'],[-179.566,-5.536,.328,'merchant']])
    human(x,ground,z,a,m)
  animal(-178.738,ground,-3.428,-1.57,false,.892,{ox:true,pack:true})
  animal(-175.019,ground,-3.366,-1.57,false,.921,{donkey:true,pack:true})
  human(-180.003,ground,-2.649,-1.29,'lead')
  human(-176.521,ground,-1.912,-1.156,'porter')
  // Two sedan chairs move in single file past the entrance.
  chair(-190.32,1.132,p/2)
  chair(-183.786,1.109,p/2+.046)
  human(-187.112,ground,2.193,1.026,'point')
  human(-194.08,ground,1.601,1.129,'fan')
  animal(-174.772,ground,2.532,-1.708,false,1.0,{rider:'scholar'})
  human(-171.84,ground,2.151,-1.594,'lead')
  human(-172.049,ground,3.57,-1.472,'porter')


  // A staggered cross street leads to the smaller businesses at the left end of the scroll.
  for(let [x,z,w,d,name,levels] of [[-208.42,-14.46,8.75,7.64,'刘家',1],[-219.85,-15.336,7.29,7.51,'香饮子',1],[-233,-15.1,12.81,9.28,'赵太丞家',2],[-239,14,8.64,6.7,'花果',1],[-226,14,11.79,7.31,'解库',1],[-206,14,8.87,6.76,'茶汤',1],[-194,15.46,11.08,8.1,'酒',1],[-181.3,14.86,10.31,8.41,'纸马',1],[-168.65,14.17,9.06,7.27,'杂货',1],[-152.97,15.2,6.76,6.68,'油糕',1]]){
    house(x,z,w,d,z>0?p:name==='刘家'?.205:0,{name,levels,fine:levels===2||name==='刘家',roof:pick([0x545753,0x5c5f59,0x625f58])})
  }
  residences()
  // Resume the original seeded street layout outside this block.
  seed=720123502
  let tables=[[-219.32,-6.391],[-211.91,-7.98],[-194.59,7.23],[-176.38,6.3],[-224,6.66],[-152,7.1],[-240,-7.41]]
  tables.forEach(([x,z],i)=>stall(x,.051,z,z<0?.03:p+.08,1.06,i%3))
  for(let [x,z,h,t] of [[-211,9.4,1.33,'bare'],[-201.65,-12.34,1.27,'pollard'],[-223.16,-10.605,1.41,'bare'],[-237,8.14,1.04,'pink'],[-188,9.16,1.12,'bare'],[-161,7.14,1.1,'pollard']])tree(x,z,h,t)
  waterMarket()
  cart(-218.2,-.56,-p/2,true,{ox:true});cart(-202.46,1.28,p/2,false)
  for(let i=0;i<64;i++){
    let x=-240.6+i*.789,j=i%2?1:-1,z=j*(r(2.73,5.34))
    human(x,.055,z,p*.5*j+r(-.81,.81),pick(['','scholar','farmer','vendor','woman','look','child','monk','pole','fan']))
  }
  for(let i=0;i<29;i++)human(-192+i*1.267,.052,4.22+r(-.85,.93)+(i===1?1.11:0),p*.5+r(-.49,.59),pick(['','look','farmer','woman','child']))
  for(let i=0;i<7;i++){
    let z=-15.54-i*2.01
    human(-200.49+r(-.43,.43),.045,z,i%2?p:0,'')
  }
  for(let [x,z] of [[-232.34,-7.21],[-205.01,-5.88],[-182.39,7.51],[-217,6.62]]){
    umbrella(x,0,z,1.49,pick([0xb87a3f,0xa5693b,0x88684c,0xc4a161]))
    for(let j=0;j<4;j++)human(x+1.24*cos(j*1.57),.047,z+1.24*sin(j*1.57),-p*.5-j*p*.5,j===0?'vendor':'look')
  }
  // Keep the remainder of the scroll independent of inner-city construction.
  seed=1370185163
}

// Courts beyond the frontages, drying yards and riverbank footpaths
function precincts(){
 seed=817632
 for(let [x,z,w,d,a,levels] of [[-8,-48,11.43,7.4,-.15,1],[-21,-41,8.62,6.71,.71,1],[-25.26,-52.71,9.84,5.2,-.24,1],[-14.46,-57.81,9.5,6.4,-.62,1],[-61.17,-53.72,6.2,5,-.36,1],[2,-46,6.8,5.47,-1.33,1],[4.3,-57,10.1,6,.21,1],[18.4,-35.46,5.54,5.16,-.37,1],[17.67,36.23,5.81,5.77,3.10,1],[25.7,33.8,8.37,6.19,3.33,1],[35.3,41.2,8.39,6.45,2.68,2],[19.86,47.14,10.32,6.88,-.361,1],[6,51,11.94,5.96,-.14,1],[83.7,-41.77,10.14,6.3,.34,1],[90.6,-31.67,7.9,5.61,-.35,1],[69.25,-40.3,8.43,6.72,.385,1],[65.2,51.61,11.49,5.61,-.52,1],[120,-25,8,4.83,.36,1],[130.51,-36.66,9,4.8,-.4,1],[178,-30,9.4,5.7,.293,1]]){
   if(abs(z-center(x))<half(x)+7)continue
   house(x,z,w,d,a,{levels,shallow:true,village:x>80})
   group(x,0,z,a,1,()=>{
    rusticFence(0,-d*.5-1.61,w+.87)
    if(r()<.68)rusticFence(w*.56,.62,d+4.2,p*.5)
    if(x<132){
      freight(-w*.22,d*.5+1.67,.023,0,1)
      human(.79,.02,d*.5+1.54,-.41,'farmer')
    }
   })
 }
 for(let [x,z,h,t] of [[-3.93,-23.67,1.03,'willow'],[-11.37,-34.13,1.16,'pink'],[14.71,-39,1.16,'pollard'],[-15.65,-44.3,1.42,'far'],[-28.61,-31.7,1.42,'willow'],[-38.85,-31.72,1.08,'bare'],[-47.11,-43,1.15,'plum'],[-64,-47,1.3,'far'],[11.24,19.56,.845,'willow'],[15.67,23.9,.96,'pollard'],[30.82,31.42,1.04,'willow'],[53.72,36.6,.94,'bare'],[35.3,50.1,.85,'far'],[15.1,49.95,1.35,'bare'],[3.9,41,1.53,'far'],[.33,36.67,1.21,'plum'],[64.81,-33.15,1.27,'willow'],[94.7,-42,1.21,'bare'],[72.68,-29.67,1.15,'plum'],[108.92,-27.81,1.09,''],[129,-21,1.17,'willow'],[140.1,-25.26,1.16,''],[166,-29.51,1.16,'far'],[196,-34.91,1.04,'pollard']])tree(x,z,h,t)
 for(let [x,z,w,d,a] of [[18.29,-41.01,5,2,0],[-22.06,-30,4.47,2.31,.3],[119.35,-17.3,7.41,2.2,-.26],[-68.2,27.45,7,2,2.84],[153.3,-20.74,4.8,2.04,-.16]]){
  group(x,0,z,a,1,()=>{
   for(let j of [-1,1])post(j*w/2,0,0,2.62,.053,stain)
   rod(-w/2,2.58,0,w/2,2.58,0,.043,wood)
   for(let k=0;k<6;k++){
    let q=pick([0x9d694a,0x3f5e66,0xb37845,0x7b412d,0xd7b782]),left=w*(k/6-.478),s=w*.123
    for(let l=0;l<4;l++){
     let pt=(i,t)=>[left+s*i/4,2.55-1.82*t+.05*cos(i*2),t*.161+.064*sin(i*3)]
     quad(pt(l,0),pt(l+1,0),pt(l+1,1),pt(l,1),tint(q,l%2?.93:1))
    }
   }
   human(1.56,.049,.71,-2.67,'woman')
  })
 }
}

// Optional object-level export. WebGL keeps its spatial batches and identical geometry.
if(hierarchy){
 const ordinals=new Map()
 function separated(fn,label,where,title=()=>null){
  
  return function(...args){
   const [x=0,y=0,z=0]=where(...args)
   const anchor=[X+H*(x*C+z*S),Y+H*y,Z+H*(z*C-x*S)]
   const note=title(...args)
   flush(tag,iswet)
   let id=(ordinals.get(label) || 0)+1;ordinals.set(label,id)
   hierarchy.enter(tag,label+' '+String(id).padStart(3,'0')+(note?' · '+note:''),anchor)
   let value=fn(...args)
   flush(tag,iswet)
   hierarchy.leave()
   return value
  }
 }
 const ground=(x,z)=>[x,0,z],xyz=(x,y,z)=>[x,y,z]
 const roles={farmer:'农人',vendor:'商贩',woman:'妇人',child:'孩童',merchant:'商贾',scholar:'士人',oar:'船工',pole:'担夫',porter:'脚夫',guard:'守卫',monk:'僧人',bow:'俯身',look:'围观',bearer:'轿夫',pull:'牵索',kneel:'跪姿',sit:'坐姿',lead:'牵行',umbrella:'撑伞',point:'指引'}
 house=separated(house,'建筑',ground,(x,z,w,d,a,opt)=>opt?.name||(opt?.tower?'城楼':opt?.village?'村舍':opt?.levels===2?'二层楼':'屋舍'))
 human=separated(human,'人物',xyz,(x,y,z,a,t)=>roles[t])
 animal=separated(animal,'牲畜',xyz,(x,y,z,a,c,s,o)=>c?'骆驼':o?.ox?'牛':o?.donkey?'驴':'马')
 cart=separated(cart,'车舆',ground)
 tree=separated(tree,'树木',(x,z,s,t,y)=>[x,y,z],(x,z,s,t)=>({far:'远林',bare:'疏枝',pollard:'截柳',willow:'垂柳',plum:'梅',pink:'花木'})[t])
 stall=separated(stall,'摊铺',xyz)
 boat=separated(boat,'舟船',(x,z)=>[x,water,z],(x,z,l,t)=>t===5?'桥下木料船':t===2?'虹桥落桅':t===3?'小舟':t===1?'帆船':'漕船')
 wharf=separated(wharf,'码头',ground)
 hongTea=separated(hongTea,'茶棚',xyz)
 hongMarker=separated(hongMarker,'桥表',xyz,()=>'十字木与鹤')
 bridgeShade=separated(bridgeShade,'席棚',(z,side)=>[side*3.179,arch(z),z])
 bridge=separated(bridge,'虹桥',()=>[0,0,0])
 leadBeast=separated(leadBeast,'牵驴',ground)
 springSkiff=separated(springSkiff,'舟船',xyz,()=>'溪边系舟')
 springChair=separated(springChair,'花轿',xyz,()=>'插柳簪花')
 farmArch=separated(farmArch,'小桥',xyz,()=>'木桩便桥')
 reedGate=separated(reedGate,'柴门',xyz)
 farmPile=separated(farmPile,'柴垛',xyz)
 minorBridge=separated(minorBridge,'小桥',(x,w,d,c,z)=>[x,0,z])
}

seed=2147;terrain();seed=1253;farm();flush('木拱虹桥');seed=23273;bridge();flush('漕运与码头');seed=33622;docks();flush('桥市与酒肆');seed=38369;market();flush('城垣与驼队');seed=208514;gate();flush('城内坊市');seed=712911;city()
function signFar(x,z){return abs(z)<61.8&&x< -20?Math.sign(z)*(61.82+(abs(z)-56)*.9):z}
for(let k=-236;k<244;k+=36){
 flush('远林与村舍')
 for(let j of [-1,1]){
 for(let m=0;m<8;m++){
 let x=k+r(0,32),z=j*r(56,78)
 if(abs(x+141)<6||abs(x+119)<6||abs(x-189)<3||abs(z-center(x))<half(x)+3)continue
 tree(x,signFar(x,z),r(1,2.16),'far')
 }
 if(k<0&&k>-112)for(let m=0;m<2;m++)for(let l=0;l<2;l++){
 let x=k+16*l+r(2.47,5.52),z=j*(41.56+m*12.7+r(-1.2,1.8))
 if(abs(x+9)<11||abs(z-center(x))<half(x)+7||abs(z-road(x))<18||abs(x)<7)continue
 house(x,z,r(9,13),r(6,8),r(-.15,.15)+(j>0?p:0),{shallow:true,levels:r()<.119?2:1,village:k>82})
 }
 }
}
flush("柳岸 · 春草与行旅")
for(let k=0;k<1250;k++){
 let x=r(-224,239),j=sign(),z=road(x)+j*r(5.63,36.5)
 if(abs(z-center(x))<half(x)+2||abs(x+119)<5||abs(x-189)<3||abs(x)<6||x<-146||abs(x+141)<6||abs(z)>60)continue
 if(abs(x-189)<9&&abs(x-brookEdge(z,0))<abs(brookEdge(z,1)-brookEdge(z,0))+.98){for(let n=0;n<30;n++)r();continue}
 for(let l=0;l<6;l++){
 let xx=x+r(-.43,.43),zz=z+r(-.23,.23),h=r(.12,.36)
 for(let d of [-1,1])tri([xx,.006,zz],[xx+.07,.006,zz+.065],[xx+.14*d,h,zz+.143*d],pick(grass))
 }
}
for(let [x,z,a,s] of [[-23,16,0,1.06],[15,-18,0,1],[-12.2,23.5,0,1],[39,-10,-.27,.92],[-69,6.28,-.38,1.18]]){
 group(x,0,z,a,s,()=>{
 post(0,0,0,5.41,.068,stain);rod(-.27,5.18,0,1.16,5.18,0,.053,stain)
 board(.611,3.67,0,1.043,pick(['香茶','茶酒','脚店','酒']),true,paper,pick([lac,blue,0xbb572c]))
 tri([0,5.43,0],[0,5.89,0],[1.96,5.39,.073],lac)
 })
}
flush('里巷庭园');precincts()
flush('郊野 · 春溪渡头')
springSkiff(189.832,water,9.31,-.188)
flush();return stats
}

