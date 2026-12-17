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
