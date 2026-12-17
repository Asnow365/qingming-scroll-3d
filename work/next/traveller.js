import {dress,tresses,foldedParasol} from './legend.js'
import {portrait,glaze,spline} from './xia-head.js'
// Song walking dress. Anatomical +Z is forward, -X holds the sheathed jian.
// All animations share identical vertex order so they can be baked to morphs.
import {planks} from './walkground.js'
const {sin,cos,PI,sqrt,max,min,hypot,abs}=Math,turn=2*PI
const silk=0xffefd3,gold=0xd7a761,bright=0xffdc93,dark=0x142d37,jade=0x81c7b1,shoe=0x1a2130,
 skin=0xffd7bc,shadow=0xe7a780,ink=0x211d23,hair=0x24212a,sash=0x7a222e,red=0xb73d35,leather=0x4b2930
const tone=(c,t)=>min(255,Math.round((c>>16)*t))*65536+min(255,Math.round((c>>8&255)*t))*256+min(255,Math.round((c&255)*t))
const plus=(A,B,t=1)=>[A[0]+B[0]*t,A[1]+B[1]*t,A[2]+B[2]*t]
const mix=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t]
const diff=(A,B)=>plus(A,B,-1),unit=A=>{let s=1/(hypot(...A)||1);return [A[0]*s,A[1]*s,A[2]*s]}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const up=[0,1,0],front=[0,0,1],side=[1,0,0]
export function traveller(){
 const pos=new Float32Array(285000*3),col=new Uint8Array(285000*4)
 let surface=0;const heads=[];let n=0,ox,oy,oz,C,S,H
 function vertex(q,c){
  pos[n*3]=ox+H*(q[0]*C+q[2]*S);pos[n*3+1]=oy+H*q[1];pos[n*3+2]=oz+H*(q[2]*C-q[0]*S)
  col[n*4]=c>>16;col[n*4+1]=c>>8;col[n*4+2]=c;col[n*4+3]=surface;n++
 }
 function cloth(U,V,fn){
  let prev
  for(let j=0;j<=V;j++){
   const row=[]
   for(let i=0;i<=U;i++){
    let q=fn(i/U,j/V,i,j);row.push(q)
    if(j&&i){
     let a=prev[i-1],b=prev[i],d=row[i-1]
     vertex(...a);vertex(...b);vertex(...q);vertex(...a);vertex(...q);vertex(...d)
    }
   }
   prev=row
  }
 }
 function tri(a,b,c,t){vertex(a,t);vertex(b,t);vertex(c,t)}
 function quad(a,b,c,d,t){tri(a,b,c,t);tri(a,c,d,t)}
 // Ring loft with broadcloth variation around the warp.
 function loft(rows,N,palette,fn,capA=true,capB=true,shade=0){
  let prev
  for(let i=0;i<rows.length;i++){
   let row=[],middle=[0,0,0]
   for(let j=0;j<N;j++){
    let p=fn(rows[i],turn*j/N,j,i)
    row.push(p);middle=plus(middle,p,1/N)
   }
   let c=Array.isArray(palette)?palette[max(0,i-1)]:palette
   for(let j=0;j<N;j++){
    let k=(j+1)%N
    if(i)quad(prev[j],prev[k],row[k],row[j],shade?tone(c,1+shade*sin(2.5*j)):c)
    if((!i&&capA)||(i===rows.length-1&&capB))tri(row[j],row[k],middle,c)
   }
   prev=row
  }
 }
 function body(rows,colors,N=16,fold=0){
  loft(rows,N,colors,([y,w,d,z=0,x=0,t=0,tilt=0],a,i)=>{
   let m=1-(i%2?fold:0)*t
   return [x+sin(a)*w*m,y+cos(a)*tilt,z+cos(a)*d*m]
  },true,true,fold*.34)
 }
 function orb([x,y,z],w,h,d,c,N=8){
  body([[-.98,.23],[-.56,.85],[.06,1],[.61,.79],[.98,.23]].map(([k,r])=>[y+h*k,w*r,d*r,z,x]),c,N)
 }
 function tube(A,B,r,s,c,N=6){
  const D=unit(diff(B,A)),U=unit(cross(abs(D[0])<.9?side:front,D)),V=cross(D,U)
  loft([[A,r],[B,s]],N,c,([p,q],a)=>plus(plus(p,U,q*cos(a)),V,q*sin(a)))
 }
 function stroke(points,c,widths,N=5){
  let prev,axis
  for(let i=0;i<points.length;i++){
   const p=points[i],d=unit(diff(points[min(i+1,points.length-1)],points[max(i-1,0)]))
   let u=unit(cross(axis||(abs(d[2])<.89?front:side),d)),v=cross(d,u),row=[]
   axis=v
   let w=typeof widths==='number'?widths:widths[i]
   for(let j=0;j<N;j++){let a=turn*j/N;row.push(plus(plus(p,u,w*cos(a)),v,w*sin(a)))}
   for(let j=0;j<N;j++){let k=(j+1)%N;if(prev)quad(prev[j],prev[k],row[k],row[j],c)}
   prev=row
  }
 }
 function ribbon(rows,u,c,t0=0,t1=1){
  let A,B
  for(let r of rows){
   let a=plus(r,u,t0),b=plus(r,u,t1)
   if(A)quad(A,B,b,a,c)
   A=a;B=b
  }
 }
 function pose({x,y,z,dir,phase=0,amount=0,time=0,wave=0,blink=null,flat=false,size=1,look=0,run=0,family=0,role=0}){
  ox=x;oy=y;oz=z;C=cos(dir);S=sin(dir);H=size;n=0
  if(family)role=0
  const bai=role===2,qing=role===1
  const kit={cloth,stroke,body,orb,tube,quad,surface:x=>surface=x}
  const coat=bai?0xf3f6ec:qing?0x32996c:family?0xbf5845:0x297f79,fold=bai?0xd8eeec:qing?0x215f48:family?0x994137:0x154654,border=bai?0x648698:qing?0x133b32:family?0x673238:0x102d41,
   band=bai?0xa7d6e5:qing?0x80c59e:family?0xffbf85:0x8dd7c1,inner=family?0xf1a56c:0x25495a
  const stride=sin(phase)*amount,step=cos(phase)*amount,lean=.017+amount*(.048+.06*run),rise=.029*amount*cos(phase*2)+.004*sin(time*2.6)
  const waist=.97+rise,dy=rise-lean*lean*.43
  // Walking gait. Both soles compensate for the local slope of the arched planks.
  for(let i of [-1,1]){
   let lift=max(0,step*i)*(.112+.104*run),f=(.303+run*.093)*stride*i,dx=.093*i
   let slope=flat?0:planks(x+dx*C+f*S,z+f*C-dx*S)-planks(x,z)
   let h=.083+lift+max(-.224,min(.224,slope))
   let knee=[.079*i,.48+rise*.43+lift*.62,.033+.49*f+.58*lift],ankle=[dx,h,f]
   tube([dx,.83+rise,0],knee,.078,.067,inner,9)
   let leg=t=>mix(ankle,knee,t)
   tube(knee,ankle,.066,.046,inner,10)
   tube(leg(.04),leg(.71),.05,.064,0x373237,9)
   for(let j=0;j<3;j++){let t=.55+.074*j;tube(leg(t),leg(t+.036),.062,.062,t>.68?gold:leather,9)}
   if(!family){
    for(let j of [0,.62,.84])tube(leg(j),leg(j+.039),j?.067:.06,j?.067:.057,j===.62?jade:gold,10)
    surface=249
   }
   body([[h-.08,.065,.121,f+.047,dx],[h-.062,.069,.121,f+.047,dx],[h-.036,.071,.118,f+.045,dx],[h+.013,.06,.082,f+.013,dx],[h+.045,.054,.054,f,dx]],[0x834937,shoe,shoe,shoe],12)
   orb([dx,h-.035,f+.139],.044,.033,.036,shoe)
   tube([dx-.027,h-.007,f+.142],[dx+.027,h-.007,f+.142],.005,.005,gold)
   surface=0
  }
  const drapeDepth=.224+.186*abs(stride)+.071*run
  if(role) dress(bai,kit,{time,phase,amount,run,step,stride,rise,lean,dy,waist,wave})
  else if(family){
  const hem=(family?.065:.266)+rise*.27,sw=.021*stride,tilt=.026*step,W=family?.363:.29,D=(family?.301:.215)+.13*abs(stride)+.044*run
  const rows=[[hem,W,D,-.03,sw,1,tilt],[hem+.026,W,D,-.03,sw,1,tilt],[hem+.089,W*.98,D,-.031,sw,1,tilt],[.602+rise*.41,.238,.173+D*.13,-.013,0,.8],[waist,.142,.112,0,0,.21]]
  for(let r of rows){r[1]*=.823;r[2]*=.871}
  body(rows,[border,inner,inner,inner],32,.09)
  // Song-style crossed lapels, slim waist and a flared, split travelling robe.
  const lower=[[hem+.068,W*1.037,D*1.09,-.031],[hem+.077,W*1.038,D*1.09,-.031],[hem+.118,W*1.029,D*1.081,-.029],[hem+.126,W*1.028,D*1.077,-.029],[hem+.175,W*1.013,D*1.051,-.029],[.71+rise*.5,.222,.174+D*.086,-.017],[waist,.143,.117,.001]]
  function flap([y,w,d,z],a,j,l){
   let b=l===6?0:l===5?.44:1
   a=.068+b*(.47-.33*(family?1:0))+(a/turn*40/39)*(turn-b*(family?.27:.923))
   let m=1-.066*(j%2)*b
   return [sw*b+sin(a)*w*m,y+b*(cos(a)*tilt+.038*cos(a)+.023*cos(a*2.7)),z+cos(a)*d*m]
  }
  loft(lower,40,[gold,border,band,fold,coat,coat],flap,false,false,.042)
  for(const j of [0,39]){
   let p=lower.map(q=>flap(q,turn*j/40,j,lower.indexOf(q)))
   stroke(p,border,.011,6);stroke(p.map(t=>plus(t,front,.008)),gold,.0035,5)
  }
  // Embroidered band of paired chevrons along the lower edge.
  for(let j=0;j<39;j++){
   let a=j*turn/40
   let A=flap(lower[1],a,j,1),B=flap(lower[1],a+turn/40,j+1,1)
   let U=flap(lower[2],a,j,2),V=flap(lower[2],a+turn/40,j+1,2)
   let point=(w,h)=>{
    let p=mix(mix(A,U,h),mix(B,V,h),w)
    return [p[0]*1.008,p[1],p[2]*1.008]
   }
   let t=j%2?.24:.73
   quad(point(0,t-.068),point(0,t+.068),point(1,1.05-t),point(1,.914-t),j%2?gold:band)
  }
  const waistY=waist+.062,neckY=1.405+dy
  const chest=[[waist-.03,.15,.115,.002],[waistY,.145,.112,.009],[1.158+dy,.173,.126,.018+.52*lean],[1.247+dy,.187,.126,.022+.79*lean],[1.338+dy,.19,.103,lean],[1.381+dy,.133,.087,lean],[neckY,.081,.073,lean]]
  body(chest,coat,24,.02)
  tube([0,neckY-.092,lean],[0,neckY+.132,lean+.018],family?.057:.048,family?.055:.043, family?skin:0xf4c3ab,32)
  body([[neckY-.008,.083,.074,lean],[neckY+.014,.078,.072,lean],[neckY+.024,.071,.069,lean]],[border,silk],18)
  function chestPoint(X,Y,Z=0){
   let j=1
   while(j<chest.length-1&&chest[j][0]<Y)j++
   let l=chest[j-1],r=chest[j],f=min(1,max(0,(Y-l[0])/(r[0]-l[0])))
   let [_,w,d]=mix(l,r,f)
   return [X,Y,Z+(l[3]+(r[3]-l[3])*f)+d*sqrt(max(.05,1-(X/w)**2))]
  }
  for(let i of [-1,1]){
   let lip=(u,v)=>chestPoint(i*(.071*(1-u)-(i==1?.147:-.001)*u+v*(.59+.17*u)),neckY+.011-u*(i==1?.35:.094),.007+.003*i)
   for(let [l,r,c] of [[-.037,-.018,silk],[-.018,.017,border],[.017,.022,gold],[.022,.031,band]]){
    for(let k=0;k<14;k++){let a=k/14,b=(k+1)/14;quad(lip(a,l),lip(a,r),lip(b,r),lip(b,l),c)}
   }
  }
  }else{
  // A fitted inner robe and two split travelling panels with a kingfisher-to-ink dye.
  const hem=(family?.065:.196)+rise*.27,sw=.028*stride,tilt=.029*step,W=.328,D=drapeDepth
  const rows=[[hem,W,D,-.036,sw,1,tilt],[hem+.016,W,D,-.035,sw,1,tilt],[hem+.089,W*.98,D,-.031,sw,1,tilt],[.602+rise*.41,.238,.173+D*.13,-.013,0,.8],[waist,.142,.112,0,0,.21]]
  for(let r of rows){r[1]*=.732;r[2]*=.795}
  rows[3][1]=.165;rows[3][2]=.145+.111*abs(stride)+.044*step**2
  rows[2][2]+=.035*abs(stride)
  rows[0][2]+=.052*abs(stride)
  rows[1][2]+=.052*abs(stride)
  rows[4][1]=.132;rows[4][2]=.094
  for(let k=0;k<4;k++)rows[k][3]=-.002+abs(stride)*.032+.031*step**2
  surface=249
  body(rows,family?[border,inner,inner,inner]:[gold,0x14364c,0x163c53,0x235465],48,.06)
  const flap=(u,v,lift=0)=>{
   // Coordinates follow the cloth, so brocade stays attached in any pose.
   let a=.008+turn*u+(1-2*u)*(family?.125:.497)*(1-v)**1.28
   let l=1-v,g=sin(PI*v)
   let r=1-.053*(.5+.5*cos(14*a+.62*v))*l+.019*cos(8*a-.63*v)
   let w=(.153+.046*g+(W-.132)*l*l)*r+lift
   let d=(.129+.059*g+(D*1.13-.121)*l*l)*r+lift
   let fy=hem+(family?.042:.026)+(.09*cos(a)+.018*sin(2*a)+.007*cos(5*a))*(family?.24:.87)+.023
   let y=fy+(waist-fy)*v+(tilt*cos(a)+.037*amount*sin(a+phase))*l*l
   return [sw*l+sin(a)*w,y,-.036*l+.004+(.033*step**2+.033*abs(stride))*l+cos(a)*d]
  }
  cloth(80,14,(u,v)=>{
   const k=.5+.5*cos(14*u*turn+v*.5)
   return [flap(u,v),family?coat:glaze(glaze(0x11304d,0x118287,Math.pow(v,.76)),0x60ceae,.145*k+.073*sin(4*u*PI))]
  })
  function banding(v,depth,c,r=.0023){
   cloth(100,1,(t,k)=>[flap(t,v+k*depth,r),c])
  }
  banding(.002,.009,gold);banding(.012,.073,border)
  banding(.088,.006,bright);banding(.099,.008,band)
  for(let j of [0,1]){
   for(let [x,w,c] of [[.001,.013,border],[.002,.0023,gold],[.012,.0016,bright]]){
    cloth(1,20,(u,v)=>[flap(j+(1-2*j)*(x+u*w),v,.004+x*.19),c])
   }
  }
  if(!family){
   for(let j=0;j<24;j++){
    let P=(s,t)=>flap((j+.5+s)/24,t,.006)
    for(let i of [-1,1]){
     let at=(t,v)=>P(i*t*.5,.042+(.027-.002*v)*cos(PI*t)+.005*v)
     cloth(8,1,(t,v)=>[at(t,v),gold])
     cloth(5,1,(t,v)=>[P(i*t*.307,.16-.07*t+v*.023*sin(PI*t)),0x479995])
    }
    const a=P(-.06,.04),b=P(0,.053),d=P(.06,.04),e=P(0,.026)
    quad(a,b,d,e,bright)
   }
   // Ivory underlap and narrow brocade tongues.
   for(let j of [-1,1]){
    let ribbonPoint=(s,v)=>{
     let y=waist-.579*v+(j<0?.076:0)*v+.029*step*v
     let x=j*(.058+.059*v+.019*sin(PI*v))+.035*v*stride+.016*v*sin(phase)*amount
     const scale=.023+.009*sin(v*PI)
     return [x+scale*s,y+.032*v**5*abs(s),.133+.047*sin(v*PI)+(.078+.204*abs(stride)+.024*run)*v+.036*step**2*v+.013*step*v+.016*(1-s*s)*v]
    }
    for(let [a,b,c] of [[-1,-.91,gold],[-.91,.91,j>0?0x2f9292:0x1b535d],[.91,1,gold]]){
     cloth(2,18,(u,v)=>[ribbonPoint(a+(b-a)*u,v),glaze(c,border,.21*v)])
    }
    for(let r of [.044,.078,.86,.88,.93]){
     cloth(3,1,(u,v)=>{
      const p=ribbonPoint(u*2-1,r+.011*v-.027*sin(PI*u))
      p[2]+=.003
      return [p,r===.86?jade:bright]
     })
    }
    for(let m of [0,1,2]){
     const A=(x,y)=>plus(ribbonPoint(x,.734+.061*y-m*.14),[0,0,.002])
     quad(A(0,1),A(-.43,0),A(0,-1),A(.43,0),m===0?bright:jade)
    }
   }
  }
  // Raised crossover lapels and a fitted collar.
  const waistY=waist+.058,neckY=1.405+dy
  const chest=[[waist-.03,.146,.115,.002],[waistY,.133,.108,.009],[1.144+dy,.15,.12,.018+.52*lean],[1.24+dy,.17,.119,.02+.79*lean],[1.321+dy,.182,.103,lean],[1.371+dy,.147,.087,lean],[neckY,.077,.067,lean]]
  function chestPoint(X,Y,Z=0){
   let j=1
   while(j<chest.length-1&&chest[j][0]<Y)j++
   let l=chest[j-1],r=chest[j],f=min(1,max(0,(Y-l[0])/(r[0]-l[0])))
   let [_,w,d]=mix(l,r,f)
   return [X,Y,Z+(l[3]+(r[3]-l[3])*f)+d*sqrt(max(.035,1-(X/w)**2))]
  }
  cloth(42,12,(u,v)=>{
   let [y,w,d,z]=spline(chest,v),a=u*turn
   return [[w*sin(a),y,z+d*cos(a)],family?coat:glaze(0x135163,0x289a8a,.16+.76*v+.051*cos(a*14))]
  })
  surface=family?0:253
  tube([0,neckY-.092,lean],[0,neckY+.132,lean+.018],family?.057:.048,family?.055:.043, family?skin:0xf1bca5,32)
  surface=family?0:249
  body([[neckY-.012,.081,.072,lean],[neckY+.017,.071,.068,lean],[neckY+.032,.063,.061,lean],[neckY+.038,.06,.059,lean]],[border,silk,gold],32)
  for(let i of [-1,1]){
   const lip=(u,v)=>chestPoint(i*(.056*(1-u)-(i===1?.089:-.006)*u+v*(.81+.15*u)),neckY+.026-u*(i===1?.459:.147),.013+.005*i-.019*u**8)
   for(let [l,r,c] of [[-.044,-.015,silk],[-.015,-.012,gold],[-.012,.026,border],[.026,.03,bright],[.03,.04,band]]){
    cloth(24,2,(u,t)=>[lip(u,l+(r-l)*t),c])
   }
   if(!family)for(let j=0;j<9;j++){
    let at=(u,t)=>lip((j+.12+.79*u)/9,.004+t*.008*sin(u*PI))
    cloth(5,1,(u,t)=>[at(u,t),j%2?jade:gold])
   }
  }
  if(!family){
   // Crossed silk shoulder mantle, open over the raised collar.
   for(const i of [-1,1]){
    let shape=(t,v,h=0)=>{
     const hoop=t*PI*1.1-.148
     let w=.074+v*.18,d=.081+.059*v
     let y=1.432+dy-v*.052-.048*v*v+.021*v*max(0,sin(hoop))+.068*v*sin(hoop)**2*wave*(i>0?1:0)-cos(hoop)**2*(.018+.11*v)+h
     return [i*(w*sin(hoop)+.05*(1-sin(hoop))+.023*cos(hoop)*v-.023*max(0,-cos(hoop))),y,lean+(d-.002*max(0,-cos(hoop))*v)*cos(hoop)+.02*max(0,cos(hoop))*v]
    }
    for(let [a,b,c] of [[0,.094,border],[.094,.126,gold],[.126,.8,silk],[.8,.91,band],[.91,.96,border],[.96,1,gold]]){
     cloth(34,4,(t,v)=>{
      const q=shape(t,a+(b-a)*v)
      return [q,c===silk?glaze(0xb9cebf,0xffefd4,.61+.32*sin(PI*t*7)):c]
     })
    }
    // Sprigs of gilded leaves embroidered along the shoulder.
    for(let j=0;j<9;j++)for(let sign of [-1,1]){
     cloth(5,1,(u,v)=>{
      const q=shape(.085+.044*(j+u),.51+sign*(.192*u+.118*v*sin(PI*u)),.0024)
      return [q,j%3===0?0xae773d:0x43837d]
     })
    }
   }
  }
  surface=0
  }
  // Deep woven belt, clasp, jade pendant.
  if(role===0){
  if(!family){
   surface=249
   body([[waist-.055,.162,.136,.004],[waist-.048,.166,.136,.004],[waist-.024,.166,.133,.004],[waist+.008,.164,.135,.004],[waist+.021,.165,.134,.004],[waist+.047,.156,.126,.005],[waist+.053,.156,.125,.004]],[gold,0x392533,border,0x943039,0x133644,gold],42)
   surface=250
   for(let j of [-1,1]){
    for(let r=0;r<7;r++){
     let a=j*(.34+r*.396)
     let u=.17*sin(a),z=.141*cos(a)+.004
     orb([u,waist+.002,z],.008,.019,.008,r%2?jade:gold,6)
    }
    stroke([[.041*j,waist,.146],[.068*j,waist-.013,.136],[.11*j,waist+.01,.113],[.119*j,waist+.031,.099]],gold,[.0027,.006,.0037,.001],6)
   }
   for(let j=0;j<8;j++){
    let a=turn*j/8
    let p=(f,g=0)=>[.061*f*sin(a+g),waist+.048*f*cos(a+g),.15-.005*f]
    quad(p(.53),p(.73,-.234),p(1),p(.73,.234),j%2?bright:gold)
   }
   orb([0,waist,.148],.036,.034,.014,gold,16)
   orb([0,waist,.158],.027,.025,.011,0x1b827d,16)
   orb([-.005,waist+.008,.169],.01,.006,.003,0xabeed3,8)
   // Pendant loops and braided necklace.
   const L=[.092,waist,.125],M=[.134+.009*step,waist-.097,.157],B=[.143+.018*step,waist-.196,.164+.055*abs(stride)]
   stroke([L,M,B],gold,.0034)
   for(let j=0;j<9;j++)orb(mix(M,B,j/9),.005,.006,.005,j%2?bright:jade,5)
   orb(B,.02,.032,.009,jade,10)
   stroke([B,plus(B,[.006,-.036,.003]),plus(B,[.021+.011*step,-.127,.035])],red,[.005,.009,.014],8)
   for(let i of [-1,1]){
    stroke([[i*.066,1.4+dy,.083+lean],[i*.071,1.354+dy,.133+lean],[i*.067,1.317+dy,.158+lean],[i*.032,1.261+dy,.174+lean],[0,1.25+dy,.177+lean]],gold,.0024,6)
   }
   const pearl=[0,1.246+dy,.177+lean]
   orb(pearl,.017,.023,.011,gold,9);orb(plus(pearl,front,.008),.011,.018,.008,jade,9)
   orb(plus(pearl,up,-.032),.006,.009,.006,gold,7)
   surface=0
  }else{
  body([[waist-.044,.164,.128,.004],[waist-.035,.165,.132,.004],[waist+.031,.165,.132,.005],[waist+.041,.161,.128,.006]],[gold,family?border:sash,gold],24)
  orb([0,waist,.138],.044,.036,.014,gold)
  orb([0,waist,.151],.028,.021,.009,jade)
  stroke([[.105,waist,.11],[.14,waist-.111,.111],[.148+.012*step,waist-.179,.14]],gold,.006)
  orb([.148+.012*step,waist-.183,.14],.022,.029,.013,jade)
  tube([.148+.012*step,waist-.211,.14],[.157+.019*step,waist-.316,.18],.01,.021,red)
  }

  }
  for(let i of [-1,1]){
   const armed=i<0&&!family,sign=i===1?wave:0
   let A=[i*.16,1.298+dy,lean-.004]
   let E=armed?[-.234,1.055+dy,-.02]:[.219*i,1.044+dy,-.006-.117*stride*i]
   let P=armed?[-.284,.893+dy+.023*step,.149+.053*stride]:[i*.247,.829+dy+.082*abs(stride),.145-.25*stride*i]
   if(family){E=[i*.242,1.067+dy,.077];P=[i*.127,1+dy,.295]}
   E=mix(E,[family?.272:.389,family?1.226:1.241,.169],sign)
   P=mix(P,[family?.274+.066*sin(time*7):.495+.062*sin(time*7),family?1.385:1.506,.259],sign)
   if(i>0){
    E[2]+=.062*sin(PI*sign)
    P[2]+=.247*sin(PI*sign)
   }
   if(!family)surface=249
   // Continuous upper/forearm sleeve loft. The draped underside hangs in world Y.
   let fore=unit(diff(P,E)),cuff=plus(P,fore,-.107),axis=unit(diff(E,A))
   let sleeve=[
    [plus(A,axis,-.071),.033,axis,0],[plus(A,axis,-.043),.072,axis,.002],[A,.092,axis,.012],
    [mix(A,E,.18),.098,axis,.014],[mix(A,E,.61),.095,axis,.031],
    [mix(A,E,.86),.101,axis,.036],[E,.108,unit(plus(axis,fore)),.042],
    [mix(E,cuff,.29),.104,fore,.043],[mix(E,cuff,.63),family?.114:.094,fore,family?.066:.043],
    [mix(E,cuff,.8),family?.119:.089,fore,family?.066:.036],[mix(E,cuff,.86),family?.119:.088,fore,family?.065:.033],
    [cuff,family?.121:.083,fore,family?.063:.023],[cuff,family?.092:.067,fore,family?.045:.02],
    [plus(cuff,fore,.026),.054,fore,.006]]
   if(!family){
    for(let j=0;j<sleeve.length;j++){
     const k=sleeve[j]
     k[1]*=j<3?.682:j<7?.78:j===7?.785:j==8?.769:.712
     k[3]*=.75
    }
    if(bai)for(let j=4;j<=12;j++){
     const s=(j-4)/8
     sleeve[j][1]*=1+.72*s
     sleeve[j][3]+=.079*s
    }
    // Ivory bracers and engraved bands against teal silk.
    const br=(t,u,r,s,c)=>tube(plus(cuff,fore,t),plus(cuff,fore,u),r,s,c,18)
    br(.012,.082,.045,.036,border)
    br(.024,.031,.045,.044,gold)
    br(.04,.063,.042,.04,0x32616a)
    br(.066,.075,.039,.038,bright)
    br(.074,.087,.038,.035,0xe1cda9)
   }
   loft(sleeve,20,[coat,coat,coat,coat,coat,coat,coat,coat,fold,band,border,gold,silk],([c,r,d,g],a,j)=>{
    let U=unit(cross(d,side)),V=cross(U,d),L=r*(j%2?.974:1)
    let v=plus(plus(c,U,L*sin(a)),V,L*cos(a))
    v[1]-=g*(1+.6*sin(a));return v
   },true,true,.032)
   if(!family&&!bai){
    const a=unit(diff(E,A)),U=unit(cross(a,side)),V=cross(U,a)
    const P=(f,t)=>{
     const p=mix(A,E,f)
     const t0=(f-.18)/.43
     const L=.0018+(.098-.003*t0)*.78*(1-.013*(1-cos(10*t)))
     let q=plus(plus(p,U,L*sin(t)),V,L*cos(t))
     q[1]-=.75*(.014+.017*t0)*(1+.6*sin(t))
     return q
    }
    for(let m=0;m<3;m++){
     cloth(26,1,(u,v)=>{
      let f=.327+m*.092+.057*cos(u*turn)+v*(m===1?.066:.014)
      return [P(f,u*turn),m===1?0x236461:gold]
     })
    }
    for(let j=0;j<10;j++){
     let at=(t,w)=>{
      const p=P(.452+.057*cos(j*turn/10)+.077*t,(j+w)*turn/10)
      return plus(p,unit(diff(p,mix(A,E,.452))),.002)
     }
     quad(at(-1,0),at(0,-.23),at(1,0),at(0,.23),j%2?bright:jade)
    }
   }
   surface=0
   tube(plus(cuff,fore,.001),P,.033,.031,skin,8)
   if(armed){
    // Closed scabbard held along the outside of the leading leg.
    const D=unit([role?.126:.055,.578+.08*step,1]),J=t=>plus(P,D,t)
    const section=(t,u,r,s,c,N=8)=>tube(J(t),J(u),r,s,c,N)
    if(bai)foldedParasol(kit,{D,J,section,step,amount})
    else{
    section(-.876,-.135,.017,.026,0x132834,14)
    for(let sig of [-1,1]){
     const outward=unit(cross(side,D))
     const f=(t,l)=>{
      const r=.017+.009*t
      return plus(plus(J(-.836+t*.665),side,r*sin(l)),outward,sig*r*cos(l)*1.07)
     }
     for(let j of [-1,1]){
      stroke(Array.from({length:10},(_,i)=>f(i/9,.55*j)),0xbf9a6a,.0014,5)
     }
     for(let k=0;k<6;k++){
      let pt=(t,y)=>f(k/6+.11*t,y)
      quad(pt(0,0),pt(.5,-.24),pt(1,0),pt(.5,.24),k%2?gold:jade)
     }
    }
    section(-.897,-.86,.016,.022,gold)
    section(-.861,-.835,.022,.022,0xb96d39)
    section(-.847,-.838,.023,.023,bright)
    for(let j of [-.527,-.471,-.318,-.216,-.188])section(j,j+.016,.031,.031,gold)
    section(-.164,-.129,.034,.036,0xa95833)
    section(-.15,-.135,.037,.037,bright)
    section(-.137,-.103,.037,.028,gold)
    surface=250
    let G=J(-.117),bar=unit(cross(side,D))
    for(let j of [-1,1]){
     let T=plus(G,bar,j*.068),K=plus(T,D,.014)
     tube(G,T,.023,.012,gold,7);orb(K,.013,.012,.018,bright,6)
    }
    section(-.107,.138,.018,.016,leather,10)
    for(let j=-5;j<=6;j++)section(.021*j,.021*j+.007,.019,.019,j%3?0x384844:gold)
    section(.136,.16,.025,.029,bright);section(.161,.177,.028,.016,gold)
    orb(J(.174),.016,.016,.016,jade)
    let loop=plus(J(.153),[-.025,-.078,-.022]),end=plus(loop,[-.012+.029*step,-.158,-.045-.119*amount])
    stroke([J(.151),plus(J(.154),[-.023,.01,.012]),loop],red,.004)
    orb(loop,.012,.017,.012,jade,6)
    tube(plus(loop,up,-.014),end,.008,.021,red,9)
    }
    surface=0
    orb(plus(P,side,-.014),.029,.06,.052,skin)
    for(let j=0;j<4;j++){
     let v=J(.019*j-.031),q=plus(v,[.017,.007,0])
     tube(plus(v,[-.018,-.017,.008]),plus(q,[.005,-.022,.013]),.012,.01,skin,6)
     orb(q,.013,.024,.012,skin,6)
    }
    tube(plus(P,[-.023,.027,0]),plus(P,[.014,.033,.032]),.015,.011,skin,7)
   }else{
    const u=unit(cross(fore,side)),v=cross(u,fore)
    let across=unit(mix(u,v,sign))
    orb(P,.031,.042,.032,skin,12)
    for(let j=0;j<4;j++){
     let B=plus(plus(P,fore,.017),across,.016*j-.024)
     let U=plus(B,fore,[.063,.077,.071,.057][j]*(1-.48*(1-sign)))
     let V=plus(U,v,-.011*(1-sign)*i)
     tube(B,V,.0104,.0068,skin,6);orb(V,.0068,.0077,.0067,skin,5)
    }
    tube(plus(P,across,-.021),plus(plus(P,fore,.032),across,-.052),.015,.0085,skin)
   }
  }
  if(!family&&!role){
   // A leather satchel carries the message. The sash and hair ties trail the gait.
   let strap=[[-.096,1.344+dy,.029+lean],[-.102,1.316+dy,-.057+lean],[-.076,1.276+dy,-.112+.86*lean],[.028,1.162+dy,-.129+.52*lean],[.132,waist,-.156]]
   ribbon(strap,[.017,.013,0],leather,-1,1)
   stroke(strap.map(p=>plus(p,[.011,.009,-.003])),0xb68550,.0023)
   let by=waist-.035+.014*step
   surface=249
   const oldX=ox,oldY=oy,oldZ=oz,oldH=H
   ox+=H*(.042*C-.043*S);oz+=H*(-.043*C-.042*S);oy+=H*.205;H*=.755
   body([[by-.105,.138,.046,-.19,.121],[by+.082,.155,.056,-.184,.121],[by+.114,.148,.054,-.184,.121]],[leather,0xab5d37],8)
   quad([-.011,by+.099,-.238],[.249,by+.099,-.238],[.253,by+.016,-.248],[-.01,by+.016,-.248],0xa8522d)
   tri([-.01,by+.016,-.248],[.253,by+.016,-.248],[.128,by-.045,-.257],0x984526)
   orb([.127,by-.019,-.258],.018,.018,.011,bright)
   const scroll=t=>mix([-.074,by+.018,-.157],[.269,by+.199,-.163],t)
   tube(scroll(0),scroll(1),.034,.034,silk,11)
   for(let t of [0,.91])tube(scroll(t),scroll(t+.079),.037,.037,leather)
   for(let j=0;j<15;j++){
    let x=-.002+j*.016
    let q=[x,by+.026-.061*(1-abs(x-.122)/.125),-.263]
    tube(q,plus(q,[.008,0,0]),.0019,.0019,gold,4)
   }
   ox=oldX;oy=oldY;oz=oldZ;H=oldH;surface=0
   orb([-.093,waist,-.111],.047,.047,.039,red)
   for(let j of [-1,1]){
    let A=[-.092,waist,-.121],B=[-.12+j*.024,waist-.167,-.237],U=[-.108+.045*j+.04*(1-amount)*sin(5.2*time+j)+.033*stride,waist-.299,-drapeDepth-.062-.062*run],V=[-.122+.084*j+.05*(1-amount)*sin(time*5.2+j)+.038*stride,waist-.427+.046*j,-drapeDepth-.098-amount*(.141+.052*sin(phase))]
    ribbon([A,B,U,V],[.019,.006,-.005],j<0?sash:red,-1,1)
    ribbon([mix(U,V,.91),mix(U,V,.945)],[.02,.006,-.006],gold,-1,1)
   }
  }
  // Painted facial planes, from chin to temples. Feature curves follow the cheek,
  // rather than being tangent to a flat mask.
  let hz=lean*1.21+.013
  ox+=H*S*hz;oz+=H*C*hz;oy+=H*((role?1.553:1.573)+dy);H*=family?.924:.918;C=cos(dir+look);S=sin(dir+look)
  if(!family){
   const sculpt=heads[role]??=portrait(role)
   H=size*(role?.826:.792)
   const {p,c,lids}=sculpt,base=n*3
   col.set(c,n*4)
   for(let j=0;j<p.length;j+=3){
    const k=n*3
    pos[k]=ox+H*(p[j]*C+p[j+2]*S)
    pos[k+1]=oy+H*p[j+1]
    pos[k+2]=oz+H*(p[j+2]*C-p[j]*S)
    n++
   }
   const close=blink??max(0,1-abs((time+.51)%4.19-2.095)/.119)
   if(close>.001)for(let k=0;k<lids.length;k+=3){
    const j=base+lids[k],dz=lids[k+2]*H*close
    pos[j]+=S*dz
    pos[j+1]+=H*lids[k+1]*close
    pos[j+2]+=C*dz
   }
   if(role)tresses(bai,kit,{time,phase,amount,run})
   else{
   // The queue flows from the crown in a shallow S. A travelling wave runs from root
   // to tip, lagging behind the stride. Closed loops use the locomotion phase.
   const pull=amount*(.185+.124*run)
   const wake=t=>.052*sin(phase-4*t)*amount+.021*sin(2.6*time-t*4)*(1-amount)
   const path=[
    [0,.183,-.109,.041,.041],[.006,.152,-.193,.061,.05],
    [-.006,.093,-.26,.079,.051],[-.019,-.05+.11*pull,-.266-.17*pull,.081,.038],
    [-.061,-.264+.21*pull,-.289-.49*pull,.078,.047],
    [-.042,-.44+.41*pull,-.344-.84*pull,.067,.044],
    [.023,-.624+.59*pull,-.414-1.01*pull,.056,.032],
    [-.014,-.757+.71*pull,-.438-1.19*pull,.043,.022],[-.075,-.819+.75*pull,-.43-1.31*pull,.0003,.001]]
   for(let k=0;k<path.length;k++){
    let t=k/8
    path[k][0]+=wake(t)*t*1.83
    path[k][1]+=.028*t*sin(phase-6*t)*amount
    path[k][2]+=.024*t*sin(2.6*time-4*t)*(1-amount)
   }
   const ring=Array.from({length:26},(_,j)=>spline(path,j/25))
   surface=251
   for(let b=0;b<12;b++){
    let a=turn*b/12
    const X=sin(a),Z=cos(a),k=b%3===0?.75:.9
    cloth(7,25,(u,v,m,r)=>{
     let [x,y,z,w,d]=ring[r],t=turn*u,V=sin(PI*v)
     const Y=(b%4-.95)*.059*v*v
     const p=[x+w*(X*k+cos(t)*.44)+X*.061*v**5+.02*V*sin(v*9+a),y+Y,z+d*(Z*k+sin(t)*.64)+Z*.029*v**4]
     const light=(.5+.48*cos(t-a))*(.41+.59*abs(sin(v*10+.6*a)))
     return [p,glaze(b%2?0x101422:0x171522,0x393447,light)]
    })
   }
   for(let j=-1;j<=1;j+=2){
    let lines=ring.map(([x,y,z,w,d],k)=>{
     let f=k/25
     return [x+j*(w*.85+.041*f+.023*sin(8*f)*f),y+.14*f*f,z-.012-.021*sin(f*8)]
    })
    for(let a=0;a<2;a++)stroke(lines.map(([x,y,z],k)=>[x+j*.021*a*sin(k*.201),y+k*.0025*a,z]),a?0x372939:0x1d1829,lines.map((_,k)=>.00034+.0054*sin(PI*k/25)**.8))
    surface=249
    const tie=path.map(([x,y,z,w,d],k)=>{
     let t=k/8,h=w*.86+.043*t+.035*sin(t*8)*t
     return [x+j*h+j*.07*t*t,y+.07*t+.035*j*t,z-.045-t*.021]
    })
    for(const [a,b,c] of [[-1,-.88,gold],[-.88,.88,j===1?0x147275:0x8c3133],[.88,1,gold]]){
     cloth(1,24,(u,t)=>{
      let p=spline(tie,t)
      let d=(a+u*(b-a))*(.009+.008*t)
      return [[p[0]+d,p[1]+d*sin(t*9),p[2]+.65*d*cos(t*10)],c]
     })
    }
    surface=250
    orb(tie[8],.008,.012,.007,bright,7)
    surface=251
   }
   surface=0

   }
  }else{
  const face=[[-.121,.019,.033,.056],[-.112,.046,.054,.045],[-.092,.068,.073,.03],[-.063,.091,.096,.014],[-.032,.104,.111,.003],[.001,.109,.116,0],[.032,.107,.115,-.002],[.066,.112,.114,-.011],[.096,.099,.109,-.017],[.119,.07,.089,-.028],[.13,.043,.061,-.031]]
  body(face,[0xf6bc96,0xffc7a0,skin,skin,skin,skin,skin,skin,skin,skin],28)
  function F(u,v,h=.002){
   let j=1
   while(j<face.length-1&&face[j][0]<v)j++
   const a=face[j-1],b=face[j],f=max(0,min(1,(v-a[0])/(b[0]-a[0])))
   const [,w,d]=mix(a,b,f)
   return [u,v,a[3]*(1-f)+b[3]*f+sqrt(max(.01,1-(u/w)**2))*d+h]
  }
  function contour(fn,N,c){
   let [a,b]=fn(0)
   for(let i=1;i<=N;i++){
    let [A,B]=fn(i/N);quad(a,b,B,A,c);a=A;b=B
   }
  }
  for(let i of [-1,1]){
   // Slender almond eyes. Dark lashes, warm iris and a glint on each cornea.

   const shape=(u,top,z=0)=>{
    let x=.019+.056*u
    let y=-.001+.004*u+(top?.011:-.006)*sin(PI*u)
    return F(i*x,y+z,.0026)
   }
   contour(t=>[shape(t,true),shape(t,false)],9,0xffefe1)
   orb(F(i*.044,.001,.0039),.0103,.0091,.0038,0x503027,11)
   orb(F(i*.044,.002,.0055),.0076,.008,.0026,ink,10)
   orb(F(i*.045-.003,.006,.0084),.0025,.0028,.0018,0xffffff,6)
   contour(t=>{
    let u=t*1.084,x=.018+u*.056
    let y=-.001+.004*u+.011*sin(PI*min(1,u))+.037*max(0,u-1)
    return [F(x*i,y-.0012,.006),F(x*i,y+.001+.0043*sin(PI*t),.006)]
   },10,0x2a1a1c)
   contour(t=>{let x=.02+.055*t,y=-.001+.004*t-.006*sin(PI*t);return [F(x*i,y,.004),F(x*i,y-.0025*sin(t*PI),.004)]},8,0x824239)
   // Soft curved brows with tapered ends.
   contour(t=>{
    let x=i*(.017+.066*t),y=.034-.003*t+.007*sin(PI*t)
    return [F(x,y+.0027*sin(t*PI),.003),F(x,y-.0049*(1-t*t),.003)]
   },9,0x472928)
   contour(t=>{
    let x=i*(.036+.052*t),y=-.031+.008*t,r=sin(PI*t)*.009
    return [F(x,y-r,.001),F(x,y+r,.001)]
   },7,0xffc9a2)
   orb([.107*i,-.019,-.016],.017,.033,.02,0xf9bb94,8)
   orb([.119*i,-.016,-.016],.007,.019,.013,0xe89b78,7)
   if(family){orb([i*.113,-.052,-.013],.009,.009,.009,gold,6);orb([i*.113,-.073,-.013],.009,.016,.009,silk,7)}
  }
  const tip=[0,-.031,.128]
  for(let i of [-1,1]){
   let p=F(.009*i,-.038),nose=F(.011*i,-.029)
   tri(F(.007*i,.01),tip,nose,0xf9c29e)
   tri(F(.007*i,.01),F(0,.015),tip,skin)
   tri(nose,p,tip,0xf5b78b)
   tri(p,F(0,-.044),tip,0xf3b391)
   tube(F(.005*i,-.039,.005),F(.013*i,-.037,.005),.0015,.0007,0xb5715b,5)
  }
  contour(t=>{
   let x=(t-.5)*.048,y=-.068+.007*(2*t-1)**2
   return [F(x,y+.009*sin(PI*t)*(.86-.21*cos(turn*(t-.5)*2)),.004),F(x,y,.004)]
  },12,0xb04a40)
  contour(t=>{
   let x=(t-.5)*.048,y=-.068+.007*(2*t-1)**2
   return [F(x,y,.0045),F(x,y-.006*sin(t*PI),.0045)]
  },10,0xd75a4b)
  // A centre sweep and overlapping locks from the brow to the nape.
  body([[-.088,.05,.057,-.085],[-.049,.089,.081,-.068],[.026,.125,.119,-.041],[.08,.119,.119,-.029],[.134,.091,.09,-.035],[.159,.045,.043,-.038]],hair,22)
  function lock(a,t,g=0){
   let first=abs(a)<1.55?(.092-.097*(abs(a)/1.55)**1.67-.015*Math.exp(-((a+.23)**2)*46)):-.008
   let b=a+.17*sin(a+.23)*sin(t*PI),m=.127*(1-.57*t*t)+g
   return [sin(b)*m,first+(.157-first)*sin(PI*t*.5)+.004*cos(3*a)*sin(PI*t),cos(b)*(m+.009)-.022-.018*t]
  }
  for(let k=0;k<28;k++){
   let a=(k/28-.5)*turn,b=a+turn/28
   let c=[0x242027,0x2f2930,0x25212b,0x29242b][k%4]
   for(let j=0;j<6;j++){
    let t=j/6,q=(j+1)/6
    quad(lock(a,t),lock(b,t),lock(b,q),lock(a,q),c)
   }
   let p=[lock(a,0),lock(b,0)]
   quad(...p,lock(b,0,-.032),lock(a,0,-.032),hair)
   if(k%2===0)stroke([.009,.22,.46,.68,.91].map(t=>lock(a,t,.0004)),0x443a3d,[.0004,.0019,.0022,.0012,.0003],4)
  }
  for(let i of [-1,1]){

   stroke([[.1*i,.082,.04],[.111*i,.039,.037],[.108*i,.003,.028],[.104*i,-.038,.027],[.097*i,-.062,.023]],hair,[.019,.017,.012,.006,.0006],7)
   stroke([[.105*i,.04,.042],[.106*i,.003,.044],[.098*i,-.034,.049],[.098*i,-.071,.031],[.111*i,-.103,.021]],0x39292a,[.004,.004,.0028,.0016,.0005],5)
   stroke([[.113*i,.019,-.046],[.096*i,-.058,-.076],[.053*i,-.101,-.077],[.035*i,-.123,-.05]],hair,[.011,.013,.007,.0005])
  }

   orb([0,.144,-.094],.102,.077,.099,hair,15)
   orb([-.009,.197,-.064],.074,.047,.073,ink,14)
   tube([-.155,.151,-.041],[.149,.219,-.089],.005,.004,bright,7)
   for(let j of [-1,1]){
    let p=[j*.094,.15,-.013]
    for(let t=0;t<5;t++)orb(plus(p,[.021*cos(t*turn/5),.021*sin(t*turn/5),.002]),.015,.016,.009,j===1?0xffdab7:silk,7)
    orb(plus(p,front,.009),.014,.014,.009,gold,7)
    stroke([[.117*j,.166,-.042],[.13*j,.116,-.038],[.139*j,.065,-.035]],gold,.0025)
    orb([.14*j,.058,-.035],.009,.013,.009,bright,7)
   }
   for(let j=-3;j<=3;j++)orb([.019*j,.152-.026*cos(j*.446),.024],.008,.009,.007,gold,6)
  }
  if(n>pos.length/3)throw Error('Traveller geometry buffer overflow '+n)
  return {pos,col,n}
 }
 return {pose,pos,col}
}
