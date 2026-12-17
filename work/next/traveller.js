// Articulated traveller, local forward +Z. Shared by the real-time and film renderers.
import {planks} from './walkground.js'
const {sin,cos,PI,sqrt,max,min}=Math,TAU=2*PI
const teal=0x24737b,lining=0x174353,hem=0x18525e,trim=0xe8c681,linen=0xffebc2,
skin=0xdb9f74,ink=0x302724,sash=0xae3924,red=0xc54a2d,hide=0x743b24,reed=0xd8a352
const tone=(c,t)=>min(255,Math.round((c>>16)*t))*65536+min(255,Math.round((c>>8&255)*t))*256+min(255,Math.round((c&255)*t))
const mix=(A,B,t)=>A.map((x,k)=>x+(B[k]-x)*t)
export function traveller(){
 const pos=new Float32Array(36000*3),col=new Uint8Array(36000*4)
 let n=0,ox,oy,oz,C,S,H
 function vertex(q,c){
  pos[n*3]=ox+H*(q[0]*C+q[2]*S);pos[n*3+1]=oy+H*q[1];pos[n*3+2]=oz+H*(q[2]*C-q[0]*S)
  col[n*4]=c>>16;col[n*4+1]=c>>8;col[n*4+2]=c;col[n*4+3]=0;n++
 }
 function tri(a,b,c,t){vertex(a,t);vertex(b,t);vertex(c,t)}
 function quad(a,b,c,d,t){tri(a,b,c,t);tri(a,c,d,t)}
 function tube(A,B,r,s,c,N=8){
  let x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],L=Math.hypot(x,y,z)||1,l=Math.hypot(x,z),u=l?z/l:1,v=l?-x/l:0
  let P,Q
  for(let k=0;k<=N;k++){
   let a=(k+.5)*TAU/N,f=cos(a),g=sin(a),R=[u*f+v*g*y/L,g*l/L,v*f-u*g*y/L]
   let U=A.map((m,i)=>m+r*R[i]),V=B.map((m,i)=>m+s*R[i])
   if(k){quad(P,U,V,Q,c);tri(V,Q,B,c);tri(P,U,A,c)}
   P=U;Q=V
  }
 }
 function shell(rings,colors,N=12,pleat=0){
  let prev
  for(let k=0;k<rings.length;k++){
   let [y,w,d,z=0,x=0,fold=0,tilt=0]=rings[k],row=[]
   for(let j=0;j<N;j++){
    let a=TAU*j/N,m=1-(j%2?pleat:0)*fold
    row.push([x+sin(a)*w*m,y+tilt*cos(a),z+d*cos(a)*m])
   }
   const c=Array.isArray(colors)?colors[max(0,k-1)]:colors
   for(let j=0;j<N;j++){
    let i=(j+1)%N
    if(prev)quad(prev[j],prev[i],row[i],row[j],c)
    if(k===0||k===rings.length-1)tri(row[i],row[j],[x,y,z],c)
   }
   prev=row
  }
 }
 function orb(x,y,z,w,h,d,c,N=9){
  shell([[-.94,.28],[-.5,.86],[.1,1],[.65,.76],[1,.18]].map(([k,r])=>[y+h*k,w*r,d*r,z,x]),c,N)
 }
 function pose({x,y,z,dir,phase=0,amount=0,time=0,wave=0,size=1,look=0,run=0,family=0}){
  const teal=family===1?0xaf3925:family===2?0xdc9345:0x24737b,hem=family?0x7e3927:0x18525e
  ox=x;oy=y;oz=z;C=cos(dir);S=sin(dir);H=size;n=0
  let stride=sin(phase)*amount,step=cos(phase)*amount,lean=.045+amount*(.056+.073*run),rise=.036*amount*cos(phase*2)+.007*sin(time*2.6)
  let waist=.912+rise,dy=rise-lean*lean*.57
  for(let i of [-1,1]){
   let lift=max(0,step*i)*(.135+run*.148),f=(.316+run*.12)*stride*i,dx=.114*i
   let slope=planks(x+dx*C+f*S,z+f*C-dx*S)-planks(x,z)
   let h=.096+lift+max(-.237,min(.237,slope))
   let knee=[i*.117,.478+rise*.43+lift*.64,.065+.48*f+lift*.8],ankle=[dx,h,f]
   tube([dx,.836+rise,0],knee,.106,.111,0x493f37)
   tube(knee,ankle,.098,.069,0x493d32)
   tube(mix(knee,ankle,.4),ankle,.084,.07,0xe2c391)
   for(let j=0;j<3;j++){let t=.5+.14*j;tube(mix(knee,ankle,t),mix(knee,ankle,t+.039),.083,.081,0x806044)}
   orb(dx,h-.04,f+.056,.094,.069,.161,ink,8)
   orb(dx,h-.077,f+.056,.094,.018,.163,0x8d5e3e,8)
  }
  let k=.053*step,sw=.023*stride,D=.304+.088*Math.abs(stride)+.045*run
  shell([[.286+rise,.337,D,-.042,sw,1,k],[.307+rise,.339,D,-.042,sw,1,k],[.33+rise,.335,D,-.041,sw,1,k],[.407+rise,.317,D*.96,-.032,sw,1,k],[.72+rise,.262,.207,-.013,0,.7],[waist,.184,.146],[1.23+dy,.225,.169,lean*.7],[1.346+dy,.231,.126,lean],[1.39+dy,.111,.098,lean]], [lining,trim,hem,teal,teal,teal,teal,hem],22,.088)
  for(let i of [-1,1]){
   quad([.088*i,1.407+dy,.06+lean],[.127*i,1.361+dy,.102+lean],[.006,1.132+dy,.174+lean*.5],[-.023*i,1.194+dy,.177+lean*.58],linen)
   tube([i*.1,1.39+dy,lean+.076],[0,1.162+dy,.181+lean*.52],.011,.011,0xf2c26c,5)
   const shoulder=[i*.194,1.3+dy,lean],elbow=[i*.29,1.039+dy,-stride*i*.16+lean*.32-.044],hand=[i*.293,.858+dy+Math.abs(stride)*.065,-stride*i*.35+.15]
   if(i===1&&wave){elbow[0]+=.183*wave;elbow[1]+=.288*wave;hand[0]+=(.352+.093*sin(time*7))*wave;hand[1]+=.698*wave;hand[2]+=.144*wave}
   orb(...shoulder,.125,.125,.127,teal)
   tube(shoulder,elbow,.131,.128,teal,10)
   orb(...elbow,.134,.137,.128,teal)
   tube(elbow,mix(elbow,hand,.811),.137,.143,teal,10)
   tube(mix(elbow,hand,.731),mix(elbow,hand,.885),.148,.143,hem,10)
   tube(mix(elbow,hand,.813),mix(elbow,hand,.853),.148,.147,trim,10)
   tube(mix(elbow,hand,.863),mix(elbow,hand,.958),.111,.091,linen,9)
   orb(...hand,.058,.081,.054,skin,7)
  }
  shell([[waist-.067,.218,.162],[waist-.05,.223,.17],[waist+.017,.207,.158],[waist+.038,.205,.159]],[hide,sash,0x83291a])
  if(!family){
  // Knotted red sash, hanging ends and the sealed rectangular dispatch case.
  orb(-.144,waist,-.127,.073,.076,.054,red)
  for(let i of [-1,1]){
   let A=[-.162,waist,-.144],B=[-.205+i*.043,waist-.2,-.225-amount*.097],P=[-.21+i*.074+.042*sin(time*4+i),waist-.429+.047*i,-D-.035-amount*(.152+.041*sin(time*8))]
   for(let q of [B,P]){let [a,b,c]=A,[u,v,w]=q;quad([a-.031,b,c],[a+.031,b,c],[u+.034,v,w],[u-.034,v,w],i<0?sash:red);A=q}
  }
  const strap=(A,B)=>{const offset=(pt,k)=>[pt[0]+.026*k,pt[1]+k*.023,pt[2]];quad(offset(A,-1),offset(A,1),offset(B,1),offset(B,-1),hide)}
  strap([-.189,1.346+dy,lean+.103],[.179,waist,.146])
  strap([-.189,1.346+dy,lean+.103],[-.18,1.368+dy,lean-.102])
  strap([-.18,1.368+dy,lean-.102],[-.082,1.238+dy,lean*.7-.164])
  strap([-.082,1.238+dy,lean*.7-.164],[.189,waist,-.162])
  let by=waist-.026+.013*step
  shell([[by-.125,.18,.061,-.224,.117],[by+.12,.189,.073,-.228,.117],[by+.143,.181,.066,-.229,.117]],[0x80442c,0xb76c38],8)
  quad([-.054,by+.116,-.293],[.28,by+.116,-.293],[.28,by+.029,-.3],[-.054,by+.029,-.3],0xb46a32)
  tri([-.052,by+.034,-.3],[.281,by+.034,-.3],[.115,by-.063,-.309],0xae5d31)
  orb(.117,by-.014,-.31,.026,.026,.013,trim,8)
  tube([-.127,by-.045,-.187],[.29,by+.196,-.191],.043,.043,linen)
  for(let t of [0,.91])tube([-.127+t*.417,by-.045+t*.241,-.187],[-.089+t*.417,by-.023+t*.241,-.187],.048,.048,hide)
  }else{
   shell([[.164,.36,.321,0,0,1],[.18,.365,.327,0,0,1],[.21,.36,.322,0,0,1],[waist,.188,.149]],[hem,trim,teal],22,.09)
   orb(-.143,waist,.132,.052,.074,.04,trim)
  }
  // Face, collar, bound hair and sewn bamboo hat.
  tube([0,1.32+dy,lean],[0,1.53+dy,lean+.019],.079,.085,skin)
  const hy=1.542+dy,hz=lean*1.22+.029
  let c=C,s=S,m=ox,l=oz,b=oy
  ox+=H*S*hz;oz+=H*C*hz;oy+=hy*H;C=cos(dir+look);S=sin(dir+look)
  shell([[-.117,.056,.064,.028],[-.056,.114,.099,.023],[.051,.128,.128],[.131,.106,.108]],skin,12)
  orb(0,.066,-.053,.144,.146,.129,ink)
  for(let i of [-1,1]){
   orb(i*.126,-.009,.005,.023,.039,.028,skin,6)
   tube([.028*i,.012,.128],[.072*i,.019,.11],.008,.006,ink,5)
   tube([.023*i,.043,.125],[.081*i,.051,.091],.011,.005,ink,5)
   tube([.144*i,.132,-.015],[.116*i,-.043,-.011],.027,.012,ink)
   if(!family)tube([.144*i,.09,.018],[.073*i,-.128,.061],.006,.005,hide)
  }
  tri([-.02,-.036,.123],[.019,-.036,.123],[0,-.011,.155],0xc6855e)
  for(let i of [-1,1])tube([0,-.07,.122],[.03*i,-.061,.117],.005,.005,0x8b4938,5)
  if(family){
   orb(0,.099,-.047,.155,.131,.156,ink)
   orb(0,.215,-.061,.094,.095,.091,ink)
   tube([-.167,.182,-.048],[.133,.214,-.106],.014,.011,trim)
   for(let j=0;j<5;j++)orb(-.141+.031*cos(1.257*j),.176+.031*sin(1.257*j),.009,.021,.025,.025,linen)
   orb(-.137,.18,.016,.019,.018,.026,red)
  }else{
  const hat=(i,k,dy=0)=>{let a=TAU*i/32;return [sin(a)*k,.352-k*.611+dy-.032*k*cos(a),cos(a)*k]}
  for(let j=0;j<32;j++){
   for(let [r,t] of [[.053,.123],[.123,.244],[.244,.355]]){
    quad(hat(j,r),hat(j+1,r),hat(j+1,t),hat(j,t),tone(reed,1+.064*cos(j*2.49)))
    if(j%2===0)tube(hat(j,r,.003),hat(j,t,.003),.004,.004,0x935b29,4)
   }
   tube(hat(j,.355),hat(j+1,.355),.012,.012,0x674226,5)
   tube(hat(j,.313,.005),hat(j+1,.313,.005),.005,.005,0xf1c572,4)
  }
  tube([0,.307,0],[0,.351,0],.069,.046,0x9d361e,12)
  }
  C=c;S=s;ox=m;oy=b;oz=l
  if(n>pos.length/3)throw Error('Traveller geometry buffer overflow')
  return {pos,col,n}
 }
 return {pose,pos,col}
}
