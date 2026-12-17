import chars from './chars.json'
import earcut from 'earcut'
export const water=-1.32
export function world(emit){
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
 X+=H*(C*x+S*z);Y+=y*H;Z+=H*(-S*x+C*z);H*=h;C=A*cos(a)+B*sin(a);S=B*cos(a)-A*sin(a);f()
 X=O;Y=P;Z=Q;C=A;S=B;H=L
}
function tint(c,f){return Math.min(255,round((c>>16)*f))<<16|Math.min(255,round((c>>8&255)*f))<<8|Math.min(255,round((c&255)*f))}
function v(q,c){
 let i=n*3,j=n*4;pos[i]=X+H*(q[0]*C+q[2]*S);pos[i+1]=Y+H*q[1];pos[i+2]=Z+H*(-q[0]*S+q[2]*C)
 col[j]=c>>16;col[j+1]=c>>8;col[j+2]=c;col[j+3]=kind;uv[2*n]=q[3]?round(q[3]*128):0;uv[2*n+1]=q[4]?round(q[4]*128):0;n++
}
function tri(a,b,c,t){if(n>399950)flush(tag,iswet);v(a,t);v(b,t);v(c,t)}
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
 if(!glyphs[c]){let g=[]
 for(const path of chars[c]){let id=earcut(path.flat())
 for(let q of id)g.push(path[q])}glyphs[c]=g}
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
function roof(y,w,d,rise,tc,hip=.65,orn=false){
 let a=w/2,b=d/2,K=min(b*hip,a*.74),lift=rise*(hip?.24:.085)
 let pt=(i,j,u,v)=>[i*u*(a-K*v),y+rise*(v*.5+v*v*.5)+lift*(1-v)*pow(abs(u),4),j*b*(1-v),u*(a-K*v),v*b]
 for(let i of [-1,1])for(let j of [-1,1]){
 let last
 for(let k=0;k<=(orn?6:4);k++){
 let V=k/(orn?6:4),row=[]
 for(let q of [0,.46,.79,1])row.push(pt(i,j,q,V))
 if(k){
 kind=3;for(let l=0;l<3;l++)quad(last[l],last[l+1],row[l+1],row[l],tc)
 kind=0;beam(last[3],row[3],orn?.145:.102,tint(tc,1.35),undefined,5)
 }else for(let l=0;l<3;l++){beam(row[l],row[l+1],.145,stain)
 let a=row[l].slice(),b=row[l+1].slice();a[1]+=.08;b[1]+=.08;beam(a,b,.083,tint(tc,1.42))}
 last=row
 }
 if(hip){
 let O
 for(let k=0;k<=4;k++){
 let V=k/4,A=pt(i,j,1,V),B=[A[0],A[1]-lift*(1-V),0,0,K*V]; A[3]=A[2];A[4]=K*V
 if(O){kind=3;quad(O[0],O[1],B,A,tc);kind=0}
 else {beam(A,B,.15,stain);beam([A[0],A[1]+.08,A[2]],[B[0],B[1]+.08,B[2]],.068,tint(tc,1.4))}
 O=[A,B]
 }
 }else {
 let A=pt(i,j,1,0),B=pt(i,j,1,.5),D=pt(i,j,1,1),E=[i*a,y-.1,0];tri(A,B,E,tan);tri(B,D,E,tan);beam(E,D,.12,wood)
 }
 }
 let Y=y+rise
 box(0,Y+.07,0,2*(a-K)+.58,.22,.28,tc)
 box(0,Y+.2,0,2*(a-K)+.69,.092,.36,tint(tc,1.42))
 for(let i of [-1,1]){
 let L=i*(a-K+.2)
 rod(L,Y+.08,0,L+i*.36,Y+(orn?.74:.49),0,.218,tc,.061,6)
 if(orn){rod(L+i*.26,Y+.6,0,L-i*.24,Y+.9,0,.175,tc,.023,5)
 for(let k=0;k<4;k++){let A=pt(i,1,1,k*.065);for(let j of [-1,1])post(A[0],A[1],A[2]*j,.34,.10,tint(tc,1.1),.035,5)}}
 }
}
function rail(x,y,z,w,c=wood,h=.85){
 box(x,y+h*.95,z,w,.1,.115,c);box(x,y+h*.28,z,w,.078,.084,c)
 let N=Math.ceil(w/1.25)
 for(let j=0;j<=N;j++)box(x-w/2+w*j/N,y+h*.55,z,.12,1.1*h,.12,c)
}
const signs=['香茶','陈家铺','茶坊','食店','果子','面食','羊肉','张家','米行','茶酒','彩帛','布铺','炊饼','纸扇','药铺','茶汤','油伞','杂货','绸缎']
function house(x,z,w,d,a=0,opt={}){
 const {levels=1,name='',village=false,fine=false,shallow=false,open=false,base=0}=opt
 let hh=village?2.67:3.22,pl=.29,tc=opt.roof|| (village&&r()<.61?pick([0x9a723e,0x99713f,0xb58d54]):pick([0x454d4c,0x445359,0x515856,0x635d51,0x474e4c,0x626256])),c=fine?0x913e26:pick([wood,0x75432b,0x683e28,0x834428]),wall=pick([0xe4c896,0xf0d8ab,0xf3ddb1,0xc2a477,0xdcb77e])
 stats.houses++
 group(x,base,z,a,1,()=>{
 box(0,pl*.46,0,w+.5,pl*1.1,d+.55,stone)
 if(!shallow){box(0,.096,d/2+.55,w*.46,.19,1,0xb69f7d)}
 for(let k=0;k<levels;k++){
 let b=pl+k*(hh+.44),y=b+hh,f=d/2,n=max(3,round(w/2.33))
 if(!open)box(0,b+hh*.5,0,w-.16,hh,d-.12,wall)
 else box(0,b+hh-.11,0,w,.18,d,stain)
 for(let j=0;j<=n;j++){
 let X=w*(j/n-.5)
 for(let l of [-1,1]){box(X,b+hh/2,l*f,.185,hh+.19,.185,c)
 if(fine){box(X,y-.25,l*f,.45,.28,.53,c);box(X,y-.075,l*f,.77,.18,.78,0xb07942);box(X,b+.16,l*f,.31,.32,.31,stone)}}
 if(j<n&&!open){
 const W=w/n-.22,xx=X+w/n*.5
 if(!shallow||j%2){
 let door=!k&&(j===Math.floor(n/2)||name&&j%2===1)
 box(xx,b+(door?1.23:1.56),f,W,door?2.45:1.38,.09,door?dark:0x503b2c)
 if(!door){
 let N=shallow?3:7
 for(let o=1;o<N;o++)box(xx+(o/N-.5)*W,b+1.56,f+.058,.046,1.37,.037,cedar)
 box(xx,b+1.61,f+.06,W,.05,.039,tan);box(xx,b+.85,f+.06,W,.105,.2,c)
 }else if(name)box(xx,b+.48,f+.17,W,.82,.52,tan)
 }}
 }
 for(let i of [-1,1]){
 box(0,y-.17,i*f,w+.41,.29,.33,c);box(0,b+.19,i*f,w,.28,.22,c)
 box(i*w/2,y-.17,0,.24,.28,d+.18,c)
 if(!shallow){for(let l of [-.25,0,.25])box(i*w/2,b+hh/2,d*l,.153,hh,.16,c)
 box(i*w/2,b+hh*.21,0,.16,.14,d,c)}
 }
 if(k<levels-1){
 box(0,y+.22,0,w+.93,.44,d+.8,c)
 if(open){
 for(let i of [-1,1])for(let j of [-1,1]){
 let A=[0,y+.76,j*f,0,2],B=[i*w/2,y+.76,j*f,w/2,2],D=[i*(w/2+2.26),y+.32,j*(f+2.26),w/2+2.26,0],E=[0,y-.39,j*(f+2.26),0,0],F=[i*(w/2+2.26),y-.39,0,0,0],G=[i*w/2,y+.76,0,0,2]
 let L=[i*(w/2-.71),y-.17,j*(f+2.26),w/2-.71,0]
 kind=3;quad(A,B,L,E,tc);tri(B,D,L,tc);B=[B[0],B[1],B[2],f,2];D=[D[0],D[1],D[2],f+2.26,0];quad(B,G,F,D,tc);kind=0
 for(let [m,n] of [[D,L],[L,E],[D,F],[D,B]]){beam(m,n,.134,stain);beam([m[0],m[1]+.12,m[2]],[n[0],n[1]+.12,n[2]],.088,0x75807b)}
 }
 }else for(let j of [-1,1]){rod(-w/2-.86,y,j*(f+.88),w/2+.86,y,j*(f+.88),.13,c)
 let q=j*(f+.9);kind=3;quad([-w/2-.86,y,q,-w/2,0],[w/2+.86,y,q,w/2,0],[w/2+.1,y+.67,j*f,w/2,1],[-w/2-.1,y+.67,j*f,-w/2,1],tc);kind=0}
 rail(0,y+.5,f+.42,w+.74,c)
 }else roof(y,w+(fine?2.7:1.8),d+(fine?2.6:1.8),(d+1.8)*(fine?.278:.229),tc,(fine?.72:village?0:pick([.46,.6,.68,0])),fine)
 }
 if(name){
 let v=d/2
 board(0,hh-.24,v+.46,min(1.01,w*.74/name.length),name,false,cream,0x433028)
 for(let i of [-1,1])lantern((w/2-.47)*i,hh+.19,v+.58,fine?1.19:.89)
 if(fine||r()<.43){let q=pick([lac,stain,blue])
 box(w/2-.4,hh+.24,v+1.23,.095,.105,2.66,dark)
 board(w/2-.4,hh-1,v+2.42,.9,name.slice(-2),true,cream,q)}
 }
 })
}

const robes=[0xb95135,0x9f402b,0xda9263,0x725346,0xd2c3a1,0xf5deb4,0x3c666e,0x566e72,0x38494b,0x384252,0x816043,0x8c936b,0x968067,0xc9ac8a,0x648887,0xf1e6c5,0x857578]
function umbrella(x,y,z,size,c=reed){
 post(x,y,z,size*2.23,size*.045,stain)
 group(x,y+size*2.26,z,0,size,()=>{
 post(0,0,0,.2,.054,wood)
 let pt=(i,k)=>[k*cos(i*T/16),.12-.14*k-.27*k*k,k*sin(i*T/16)]
 for(let i=0;i<16;i++){
 let cc=tint(c,i%2?1:.95)
 tri(pt(i,0),pt(i,.6),pt(i+1,.6),cc)
 quad(pt(i,.6),pt(i,1),pt(i+1,1),pt(i+1,.6),cc)
 beam(pt(i,.6),pt(i,1),.012,wood)
 }
 })
}
function basket(x,y,z,s,c=reed){
 post(x,y,z,.49*s,.28*s,tint(c,.87),.39*s,9)
 for(let j of [.12,.42])post(x,y+j*s,z,.047*s,(.33+j*.18)*s,stain,undefined,9)
}
function human(x,y,z,a=0,mode='',outfit){
 stats.people++
 let skin=pick([0xd1996c,0xf3bc8d,0xe7aa7c]),cl=outfit||pick(robes),leg=pick([0x433b33,0x565859,0x594736,0xc0a689]),hat=r(),fem=mode==='woman'||!mode&&r()<.22,walk=r(.02,.25)
 group(x,y,z,a,r(.9,1.05),()=>{
 if(fem)cl=pick([0x9c3a2e,0xc07c64,0xe1ad87,0x678e8b,0xcee0be,0xc05848])
 let skirt=fem?.10:r(.27,.58),b=mode==='oar'?.2:0
 for(let d of [-1,1]){
 rod(.105*d,.71,0,.12*d,.071,d*walk,.12,leg,.084,5)
 box(.12*d,.064,d*walk+.066,.15,.128,.262,ink)
 let l=mode==='pole'?.37:r(.07,.35)
 rod(.185*d,1.26,b,.329*d,.93,b+l*.52,.13,cl,.14,6)
 rod(.329*d,.93,b+l*.52,d*.235,1.01+(mode==='pole'?.21:0),b+l,.127,cl,.106,6)
 orb(d*.235,1+(mode==='pole'?.21:0),b+l+.064,.081,.083,.085,skin,4,2)
 }
 post(0,skirt,0,.9-skirt,fem?.38:.315,fem?pick([cl,0x913725,0x4d5965]):cl,.224,7)
 rod(0,.83,0,0,1.32,b,.218,cl,.27,7)
 post(0,.852,.02,.095,.248,pick([dark,stain,ink]),.237,7)
 rod(.145,1.33,b+.12,-.147,.95,b*.35+.17,.04,cream)
 orb(0,1.491,b+.042,.168,.233,.176,skin,7,4)
 for(let j of [-1,1])orb(.069*j,1.495,b+.19,.021,.027,.022,ink,4,2)
 orb(0,1.596,b-.008,.191,.17,.19,ink,7,3)
 if(fem||hat<.29)orb(0,1.755,b-.074,.099,.105,.099,ink,5,3)
 else if(hat>.66||mode==='oar'||mode==='pole')post(0,1.644,b,.238,.394,reed,.056,10)
 else{post(0,1.6,b,.122,.203,ink,.144,7);rod(-.31,1.619,b-.18,.31,1.619,b-.18,.035,ink)}
 if(mode==='pole'){rod(-1,1.321,.295,1,1.321,.295,.046,tan)
 for(let j of [-1,1]){basket(j*.894,.19,.3,.83)
 for(let k of [-1,1])rod(j*.894,1.321,.295,j*.894,.56,.295+k*.286,.018,dark)}}
 if(mode==='umbrella')umbrella(.26,.49,.29,.77,pick(cloth))
 })
}
function animal(x,y,z,a=0,cam=false,size=1){
 let c=cam?pick([0xab7441,0x9a6738,0xb78651]):pick([0x75452c,0x613f2b,0x46372e,0xb68862,0xceae83,0x835034])
 stats.animals++
 group(x,y,z,a,size,()=>{
 let h=cam?1.47:1.14
 orb(0,h,0,.429,.48,1.0,c,8,5)
 for(let j of [-1,1]){
 for(let i of [-1,1]){
 let b=j*r(.42,.85),l=r(-.22,.22)
 rod(.2*i,h,j*.62,.223*i,.5,b,.175,c,.084,6);rod(.223*i,.5,b,.22*i,.101,b+l,.088,c,.063,6)
 post(.22*i,0,b+l,.124,.1,ink,.089)
 }
 if(cam){orb(0,h+.35,j*.442,.304,.45,.28,c,6,3);box(j*.41,h+.135,0,.328,.591,.82,tan);box(j*.41,h+.112,0,.35,.105,.858,dark)}
 }
 let hh=h+(cam?1.1:.668)
 rod(0,h,.6,0,h+.34,1.01,.35,c,.236,7);rod(0,h+.34,1.01,0,hh,1.12,.24,c,.181,7)
 rod(0,hh+.067,1.086,0,hh-.14,1.63,.245,c,.135,7)
 rod(0,hh-.076,1.456,0,hh-.082,1.535,.165,lac)
 for(let i of [-1,1]){
 rod(i*.11,hh+.164,1.13,.156*i,hh+.408,1.095,.084,c,0)
 orb(.182*i,hh+.079,1.284,.041,.043,.044,ink,5,2)
 rod(.163*i,hh-.076,1.456,.322*i,h+.174,.12,.022,dark)}
 rod(0,h+.04,-.91,0,h-.69,-1.23,.086,ink,.149,6)
 if(!cam){rod(0,h+.23,.52,0,hh+.109,1.01,.163,ink,.107,6)
 box(0,h+.441,-.156,.88,.141,.694,pick([blue,lac,stain]));box(0,h+.54,-.151,.62,.178,.385,dark)}
 })
}
function wheel(x,y,z,s){
 for(let k=0;k<14;k++){
 let a=k*T/14,b=(k+1)*T/14
 rod(x,y+cos(a)*s,z+sin(a)*s,x,y+cos(b)*s,z+sin(b)*s,.081,dark)
 rod(x,y,z,x,y+cos(a)*s,z+sin(a)*s,.031,wood)
 }
 rod(x-.18,y,z,x+.18,y,z,.12,wood,undefined,7)
}
function cart(x,z,a,covered=false){
 group(x,0,z,a,1,()=>{
 box(0,.78,0,1.64,.23,2.36,wood)
 for(let j of [-1,1]){wheel(j*.93,.7,0,.71)
 rod(j*.74,.74,-.9,j*.594,1.08,3.72,.096,wood)
 box(j*.76,1.038,0,.108,.409,2.32,cedar)}
 if(covered)canopy(0,1.08,0,1.91,2.38,cream,.41)
 else for(let j=0;j<7;j++)orb(.37*(j%2?1:-1),1.134+(j>4?.37:0),r(-.82,.82),.42,.308,.541,reed,6,3)
 animal(0,0,2.86,0);human(1.23,0,2.71,.16)
 })
}
function chair(x,z,a){
 group(x,0,z,a,1,()=>{
 box(0,1.39,0,1.21,1.5,1.56,0x8f4126)
 box(0,1.61,0,1.245,.614,.86,0xd09051)
 for(let i of [-1,1]){
 human(0,0,i*1.72,0,'',blue)
 box(.376*i,1.29,0,.084,.082,4.56,dark)
 for(let j of [-1,1])box(.595*i,1.41,.75*j,.08,1.6,.082,dark)}
 roof(2.096,1.63,1.98,.456,0x3c5454,.67);post(0,2.67,0,.17,.092,gold)
 })
}
function tree(x,z,s=1,type='',y=0){
 stats.trees++
 let willow=type==='willow',bare=type==='bare',pink=type==='pink',far=type==='far',c=pink?pick([0xf4c3a5,0xe8ae9c,0xf4d8bf]):willow?pick([0x95a956,0xa3ad58,0x8b9b4e]):pick(leaf),bark=pick([0x4d3729,0x55402c,0x604837,0x48352b])
 group(x,y,z,r(0,T),s,()=>{
 let off=r(-.42,.56)
 rod(0,-.14,0,off,2.46,0,.395,bark,.25,7)
 rod(off,2.46,0,off-.27,4.44,.31,.257,bark,.115,6)
 if(!far)for(let j=0;j<5;j++)rod(0,.86,0,.82*cos(j*1.25),.036,.82*sin(j*1.25),.192,bark,.034)
 let N=far?6:8
 for(let j=0;j<N;j++){
 let u=j*2.4+r(-.4,.4),l=r(2.1,3.59)*(1-j/(N*1.61)),h=r(3.15,4.5)+j*.37,pt=[l*sin(u)+off,h,l*cos(u)],mid=[off+l*.63*sin(u),h-r(1.1,2.0),l*.58*cos(u)]
 beam([off-.18,1.75+.29*j,0],mid,.176,bark,.105);beam(mid,pt,.107,bark,.031)
 if(!far)for(let k of [-1,1]){
 let a=u+k*.68,pp=[pt[0]+1.21*sin(a),h+r(-.48,.62),pt[2]+1.21*cos(a)]
 beam(mid,pp,.071,bark,.023)
 if(bare||willow){
 for(let q=0;q<(bare?6:2);q++){
 let v=r(0,T),e=[pp[0]+r(.31,1.28)*sin(v),pp[1]+r(.32,1.48),pp[2]+r(.31,1.28)*cos(v)]
 beam(pp,e,.034,bark,.008);beam([(e[0]+pp[0])*.5,(e[1]+pp[1])*.5,(e[2]+pp[2])*.5],[e[0]+r(-.71,.64),e[1]+.32,e[2]+r(-.63,.61)],.016,bark,.002)
 }}
 }
 if(!bare){
 kind=4
 let L=far?2.28:willow?1.18:1.56,cc=tint(c,r(.78,1.16))
 orb(...pt,L,L*(far?.8:.57),L*.92,cc,7,4,.27)
 if(!far)for(let i=0;i<(pink?17:8);i++){let a=r(0,T),l=r(.67,1.23)*L,w=r(.37,.93)*(pink?.77:1)
 orb(pt[0]+cos(a)*l,h+r(-.54,.76),pt[2]+sin(a)*l,w,w*.74,w*.86,tint(c,r(.78,1.27)),5,3,.21)}
 let keep=seed
 if(!far)for(let k=0;k<(pink?29:17);k++){
 let a=r(0,T),d=r(.67,1.25),m=r(.12,.36),cc=tint(c,r(.76,1.29))
 let x=pt[0]+sin(a)*L*d,y=pt[1]+r(-.56,.86),z=pt[2]+cos(a)*L*d
 for(let j=0;j<3;j++){
 let m1=a+j*T/3
 tri([x,y,z],[x+m*sin(m1),y+m*.62,z+m*cos(m1)],[x+m*sin(m1+1.9),y+r(-.16,.35),z+m*cos(m1+1.9)],cc)
 }
 }
 seed=keep
 if(willow)for(let k=0;k<15;k++){
 let a=r(0,T),x1=pt[0]+1.28*cos(a),z1=pt[2]+1.23*sin(a),l=r(1.13,min(h-.26,4.4)),m=r(.24,.84),m1=r(.036,.094)
 let P=[x1,h+r(-.31,.38),z1],Q=[x1+cos(a)*m,h-l*.45,z1+sin(a)*m],R=[Q[0]+.08,h-l,Q[2]-.16],t=tint(c,r(.91,1.23))
 beam(P,Q,m1,t,m1*.81,3);beam(Q,R,m1*.84,t,.014,3)
 }
 kind=0
 }
 }
 })
}
function stall(x,y,z,a=0,s=1,style=0){
 group(x,y,z,a,s,()=>{
 const col=pick(cloth)
 box(0,.77,0,2.87,.135,1.22,tan)
 for(let i of [-1,1])for(let j of [-1,1])box(1.19*i,.377,.42*j,.097,.764,.097,stain)
 for(let i of [-1,0,1]){
 let f=pick([0xc05a29,0x9d3320,0xe3af43,0x74833e,0xe4c694])
 box(i*.893,.921,0,.82,.183,.9,wood)
 for(let k=0;k<8;k++)orb(i*.893+r(-.31,.31),1.093+r(0,.16),r(-.35,.35),.155,.151,.153,f,5,2)
 }
 if(!style)umbrella(.6,0,-.62,1.45,col)
 if(style===1){
 for(let i of [-1,1])for(let j of [-1,1])post(i*1.44,0,j*1.09,2.47-j*.228,.049,wood)
 for(let k=0;k<6;k++){let x=k*.56-1.68,c=k%2?tint(col,.83):col
 quad([x,2.73,-1.36],[x+.56,2.73,-1.36],[x+.56,2.187,1.34],[x,2.187,1.34],c)
 box(x+.28,2.07,1.335,.558,.24,.045,c)}
 }
 human(-.27,0,-.93,.18)
 })
}
function canopy(x,y,z,w,d,c,hi=0){
 let pt=(a,b)=>[x+.5*w*cos(a),y+hi+.446*w*sin(a),z+b]
 for(let i of [-1,1])if(hi)box(x+i*w*.5,y+hi/2,z,.076,hi,d,wood)
 for(let k=0;k<10;k++){
 let a=k*p/10,b=(k+1)*p/10
 quad(pt(a,d/2),pt(b,d/2),pt(b,-d/2),pt(a,-d/2),tint(c,k%2?.94:1))
 for(let m of [-.5,0,.5])beam(pt(a,d*m),pt(b,d*m),.046,stain)
 }
}

const original=x=>.00385*x*abs(x)+.064*x+Math.sign(x)*max(abs(x)-100,0)**2*.036,center=x=>original(x)-.127*max(0,-x-94)**2,half=x=>14.25+.00103*x*x+.94*sin(x*.136),bank=(x,j=1)=>center(x)+j*half(x),dir=x=>Math.atan(.0077*abs(x)+.064)
const vz=(x,z=0)=>center(x)+z
function boat(x,z,l,type=0,reverse=0,skew=0){
 let a=p/2-dir(x)+skew+(reverse?p:0),s=l/14
 stats.boats++
 group(x,water,z,a,s,()=>{
 const tc=pick([wood,0x84462c,0x72442a,0x885734]),t2=pick([0x91582f,tan,0xb87d47])
 let profile=[[-6.8,1.04,1.35],[-5.77,1.42,1.19],[-3.1,1.711,.99],[2.56,1.703,.98],[5.55,1.25,1.19],[7,.63,1.56]]
 for(let i=1;i<profile.length;i++){
 let [a,w,h]=profile[i-1],[b,u,k]=profile[i]
 for(let j of [-1,1]){
 let A=[j*w,h,a],B=[j*u,k,b],D=[j*w*.72,-.11,a],E=[j*u*.72,-.11,b]
 quad(A,B,E,D,tc);beam(A,B,.115,dark)
 for(let m of [.33,.72])rod(j*w*(.735+.28*m),h*m,a,j*u*(.735+.28*m),k*m,b,.049,m>.5?t2:stain)
 let n=type===1?4:2
 if(type!==3&&i>1&&i<5)for(let o=0;o<n;o++){let f=o/n
 post(j*(w+(u-w)*f),h+(k-h)*f,a+(b-a)*f,.461,.051,tan)
 rod(j*w,h+.405,a,j*u,k+.405,b,.043,tan)}
 for(let o of [-1,1]){
 const f=r(.11,.24)
 let A=[j*(w*.79+f),.028,a],B=[j*(u*.79+f),.028,b]
 if(o>0)beam(A,B,.033,0xeddfb3,.007,3)
 }
 }
 quad([-w,h-.052,a],[w,h-.052,a],[u,k-.052,b],[-u,k-.052,b],t2)
 }
 for(let [a,w,h] of [profile[0],profile[5]]){
 quad([-w,h,a],[w,h,a],[w*.72,-.07,a],[-w*.72,-.07,a],tc)
 box(0,h,a,w*2+.22,.147,.175,stain)}
 rod(0,1.47,-6.85,0,-.25,-8.01,.17,dark,.35)
 if(type===1||type===2){
 box(0,1.63,-2.45,2.84,1.32,4.36,tan)
 box(0,1.88,-2.456,2.91,.652,4.25,dark)
 for(let j of [-1,1])for(let o=0;o<10;o++)box(j*1.444,1.898,-4.48+.46*o,.089,.72,.091,wood)
 canopy(0,2.23,-2.45,3.08,4.86,pick([reed,0xa37742,0x977649]))
 for(let i of [-1,1])lantern(1.292*i,2.41,.146,.73)
 }else if(type!==3){canopy(0,1,-1.88,3.21,5.42,reed,.34);canopy(0,1,1.95,3.08,2.06,0xc29c65,.22)}
 if(type===1){
 let c=pick([0xf7ddac,0xedcc92,0xe4b36f,0xd8a873])
 post(0,1,1.53,10.4,.128,stain,.076)
 for(let i of [-1,1]){
 rod(0,10.64,1.53,1.53*i,1.17,-4.86,.025,dark);rod(0,10.43,1.53,1.07*i,1.23,5.54,.018,stain)}
 group(0,3,1.53,-.74,1,()=>{
 let pt=(i,j)=>[(i-.51)*(4.8-1.4*j),7.24*j-.38*i,.13+.84*sin(i*p)+j*.33]
 for(let j=0;j<8;j++){
 for(let i=0;i<6;i++){let A=pt(i/6,j/8),B=pt((i+1)/6,j/8)
 quad(A,B,pt((i+1)/6,(j+1)/8),pt(i/6,(j+1)/8),c)
 beam(A,B,.042,stain)}
 for(let k of [0,1])beam(pt(k,j/8),pt(k,(j+1)/8),.036,stain)
 }
 beam(pt(0,1),pt(1,1),.057,wood)
 tri([0,8.21,0],[0,7.71,0],[-2.06,7.58,0],lac)
 })
 }else if(type===2){
 rod(1.14,1.47,5.71,1.21,2.93,-6.56,.124,wood,.078,7)
 for(let m of [-1,1]){human(.79*m,1,2.2+m,-.3,'oar');rod(.79*m,2.21,2.36+m,4.2*m,.08,5.28+m,.051,stain)}
 }
 human(-.63,1.19,-5.49,.36,'oar')
 rod(-.49,2.31,-5.47,-2.67,.02,-8.37,.076,wood,.126)
 if(s>.58)human(-.246,1.15,4.777,-.41,'oar')
 for(let i=0;i<(type===3?9:3);i++)basket(r(-.66,.66),.942,r(type===3?-3.9:2.86,3.96),r(.7,1.13))
 })
}
function wharf(x,z,a,w,d,j){
 group(x,-.35,z,a,1,()=>{
 for(let i=-w/2;i<w/2;i+=.42)box(i,0,0,.411,.205,d,tint(0xa36d42,r(.88,1.17)))
 for(let l of [-1,1]){
 box(0,-.169,l*d*.42,w,.26,.24,stain)
 for(let q=-w/2+.34;q<w/2;q+=2.52)post(q,-1.32,l*d*.42,1.956,.147,dark)}
 for(let k=0;k<9;k++)basket(r(-.41,.41)*w,.103,r(-.387,.395)*d,r(1,1.54))
 for(let k=0;k<3;k++)human(r(-.414,.414)*w,.121,r(-.28,.28)*d,r(0,T),k?'':'pole')
 })
}
const arch=z=>.12+5.95*(1-(z/19)**2)
function bridge(){
 for(let j of [-1,1]){
 box(0,-.78,j*16.264,9.85,2.42,3.72,stone)
 for(let i=0;i<5;i++)box(0,-.98+.312*i,j*(14.3+.069*i),9.55,.32,.83,tint(0x9b8162,r(.88,1.21)))
 for(let l of [-1,1]){
 post(l*4.55,0,j*18.91,4.03,.171,0x843a21,.161,8)
 post(l*4.55,3.79,j*18.91,.3,.31,gold)
 orb(l*4.55,4.18,j*18.91,.22,.249,.23,stain)
 rod(l*4.55-.87,3.46,j*18.91,l*4.55+.87,3.46,j*18.91,.08,dark)
 lantern(l*4.55-.56*l,3.46,j*18.91,1.21)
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
 for(let k=0;k<100;k++){
 let a=-19+.38*k,b=a+.38
 quad([-4.34,arch(a),a],[4.34,arch(a),a],[4.34,arch(b),b],[-4.34,arch(b),b],tint(0xbc8652,r(.86,1.084)))
 rod(-4.459,arch(a)-.188,a,4.459,arch(a)-.188,a,.206,stain,undefined,5)
 }
 for(let i of [-1,1])for(let k=0;k<32;k++){
 let a=38*(k/32-.5),b=a+38/32,x=4.33*i
 for(let [h,w,c] of [[-.51,.215,0x7a361e],[-.211,.226,0xb56131],[.079,.115,wood],[.48,.061,cedar],[.96,.077,0xce763d]]){
 rod(x,arch(a)+h,a,x,arch(b)+h,b,w,c,undefined,6)}
 post(x,arch(a),a,1.136,.099,0x943d20)
 if(k%2===0){post(x,arch(a)+1.045,a,.115,.126,tan)
 orb(x,arch(a)+1.23,a,.106,.119,.111,gold)}
 }
 for(let [x,z] of [[-3.1,-12],[-3.16,-7],[3.1,-10],[-3.12,-1.9],[-3,3.38],[3.2,9.2],[-3.13,12.26]]){
 stall(x,arch(z),z,-Math.sign(x)*p/2,.83,r()<.53?0:2)
 }
 for(let k=0;k<31;k++){
 let z=-18.56+1.205*k
 for(let j of [-1,0,1])if(r()>.18){
 let x=j*1.31+r(-.346,.319)
 human(x,arch(z),z,(k+j)%2?p:0,k%8===2&&j===0?'pole':r()<.064?'umbrella':'')}
 if(abs(z)<7.4)human(3.66,arch(z),z,p/2+.4,'',pick(robes))
 }
}

function path(pts,w,col){
 for(let j=0;j<pts.length-1;j++){
 let [x,z]=pts[j],[u,v]=pts[j+1];if(x!==u&&(x>=-124&&x<-114||x>=186&&x<192))continue;let W=w/2,L=Math.hypot(u-x,v-z),A=(v-z)*W/L,B=(x-u)*W/L
 let h=.032
 quad([x+A,h,z+B],[u+A,h,v+B],[u-A,h,v-B],[x-A,h,z-B],col)
 for(let k of [-1,1]){let t=1+r(.04,.22);quad([x+A*k,h,z+B*k],[u+A*k,h,v+B*k],[u+A*k*t,.006,v+B*k*t],[x+A*k*t,.006,z+B*k*t],0xc6ab7a)}
 if(x!==u&&(abs(x+119)<10||abs(x-189)<7))continue;for(let k=0;k<12;k++){let a=k*T/12,b=(k+1)*T/12;tri([x,h,z],[x+W*cos(a),h,z+W*sin(a)],[x+W*cos(b),h,z+W*sin(b)],col)}
 }
}
const road=x=>x<-87?0:x<-55?(x+87)*.328:x<-15?bank(x)+8.42:x<0?23:x<26?-23:x<100?bank(x,-1)-8.52:x<123?12.4+.26*(x-100):x<162?18.38-(x-123)*.445:1.03+2.44*sin((x-162)*.088)
function terrain(){
 let base=0xbda375
 for(let x=-248;x<248;x+=2)for(let j of [-1,1]){
 if((x>=-124&&x<-114)||(x>=186&&x<192))continue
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
 if(abs(original(x)+half(x)*j)<74){
 for(let k=0;k<4;k++){let X=x+r(0,1.95),z=bank(X,j)+j*r(-.67,.38)
 orb(X,r(-1.356,-.84),z,r(.36,1.37),r(.34,.8),r(.39,.91),pick([0x927555,stone,0x735f4d,0xa48e6b]),5,2,.27)}
 if(r()<.65)for(let m=0;m<36;m++){
 let u=x+r(-1,1),v=bank(u,j)+j*r(.15,1.92),h=r(.27,1.31);tri([u,-.378,v],[u+.111,-.38,v+.09],[u+r(-.21,.21),h,v+r(-.274,.26)],pick(grass))}
 }
 }
 for(let [x,w] of [[-119,5],[189,3]])for(let i of [-1,1]){
 box(x+i*w,-.9,0,1.47,1.822,168,x<0?stone:soil)
 if(x<0)for(let j=-80;j<80;j+=2.7)box(x+i*(w-.68),-.82,j,.28,1.58,2.65,tint(0x938064,r(.91,1.14)))
 }
 kind=1
 let pts=[]
 for(let i=-248;i<=-2;i+=2)pts.push([i,road(i)])
 path(pts,11,0xd9bd8a);pts=[]
 for(let i=0;i<=248;i+=2)pts.push([i,road(i)])
 path(pts,7.76,0xd9bd8a)
 for(let j of [-1,1])path([[0,19*j],[0,72*j]],10.68,0xd9bd8a)
 for(let x of [-211,-181,-158,-96,56,111,167])path([[x,road(x)],[x,(x>0?-72:64)]],5.9,0xd0b382)
 kind=0
 for(let i=0;i<2950;i++){
 let x=r(-243,243),z=road(x)+r(-5.47,5.47)
 if(abs(x+119)<5||abs(x-189)<3||abs(x)<2)continue
 let w=r(.056,.41),d=r(.034,.17)
 tri([x,.043,z],[x+w,.043,z+d],[x-w*.74,.043,z+d*1.1],pick([0xc3a470,0xe5cd99,0xbca57e]))
 }
 flush('汴河 · 水面',true)
 kind=2
 for(let x=-162;x<162;x+=2){
 let pt=(i,j)=>[i,water,max(-83.99,min(83.99,bank(i,j)+1.16*j))]
 quad(pt(x,-1),pt(x,1),pt(x+2,1),pt(x+2,-1),0x699587)
 }
 for(let [x,w] of [[-119,5],[189,3]])plate(x,water,0,w,84,0x779787)
 kind=0;flush('郊野 · 田畴')
}
function minorBridge(x,w,d,c,z){
 group(x,0,z,0,1,()=>{
 box(0,.1,0,w,.31,d,c)
 for(let j of [-1,1]){
 for(let k=0;k<7;k++){
 let u=w*(k/6-.5)
 post(u,-1.44,d*.5*j,2.72,.115,stain)
 box(u,.273,0,.094,.047,d,wood)
 }
 box(0,1.153,d*.5*j,w+.45,.12,.14,wood);box(0,.65,d*.5*j,w+.25,.078,.079,wood)}
 })
}
function farm(){
 for(let x=136;x<242;x+=12){
 if(x===184)continue
 for(let j of [-1,1])for(let k=0;k<3;k++){
 let z=road(x)+(19+15*k)*j
 if((x<165&&j===-1&&k===0)||(x>199&&k===0))continue
 const c=pick([0xb5ae64,0xa9a352,0xb6b062,0xc9ae69,0x969d57])
 plate(x,.031,z,5.87,7,c)
 for(let q=0;q<18;q++)box(x,.093,z-6.52+q*.76,11.52,.091,.437,tint(c,r(.77,.966)))
 if(r()<.32)for(let j=0;j<56;j++){
 let u=x+r(-5,5),v=z+r(-6.45,6.45)
 for(let k=0;k<4;k++)tri([u-.1,.124,v-.05],[u+.1,.124,v+.05],[u+r(-.24,.24),r(.33,.73),v+r(-.17,.15)],pick(grass))
 }
 }}
 minorBridge(189,8.3,6.54,0x96704a,road(189))
 for(let [x,z] of [[142,-12],[155,-16],[159,-32],[211,-13],[219,-22],[231,-12],[126,-3],[205,17],[217,18]]){
 house(x,z,r(6,10),r(4,6),r(-.32,.35),{village:true})
 rail(x,0,z+6.2,7.41,0x96683e,.86)
 tree(x-5.5,z-2,r(.92,1.39),pick(['pink','bare','willow','']))
 for(let i=0;i<3;i++)basket(x+r(-3,3),.031,z+4,r(.94,1.45))
 human(x,0,z+5,r(-1.12,1))
 }
 for(let k=0;k<32;k++){
 let x=r(121,239),j=sign();if(abs(x-189)<4)continue; if(x<177&&x>154&&j===1)j=-1
 tree(x,road(x)+j*r(5.8,10.7),r(.68,1.39),pick(['bare','willow','pink','','bare']))
 }
 for(let k=0;k<6;k++){let x=226+2.65*k,z=road(x);animal(x,0,z,-p/2,false,.796)
 for(let i of [-1,1])basket(x,.94,z+i*.383,.92)}
 chair(166,road(166),-p/2);cart(138,road(138),-1.93,true)
 for(let k=0;k<46;k++){let x=r(121,231)
 if(abs(x-189)>4)human(x,.07,road(x)+sign()*r(1.13,3.36),-1.57+r(-.2,.23),pick(['woman','','','pole','umbrella','']))}
 for(let x of [162,164,171,172.4])human(x,.049,road(x)+.321,-p/2,'',lac)
}
function docks(){
 for(let j of [-1,1])for(let u of [1,-1]){
 for(let k=0;k<11;k++){
 let x=u*r(12,106)
 if(j!==u&&abs(x)<78)continue
 if(x>0&&x<26&&j===1)x+=24;tree(x,bank(x,j)+j*r(3.56,7.61),r(.81,1.54),pick(['','willow','bare','willow','pink']))
 }}
 for(let [x,j,w,d] of [[-36,-1,19,4.26],[28,-1,14,5.34],[58,-1,19,6.23],[86,-1,17,5.43],[102,-1,9,4],[36,1,13,3.8],[-61,1,14,4]])
 wharf(x,bank(x,j)-j*(d*.5-1.24),-dir(x)+j*x*(-.0016),w,d,j)
 for(let x=15;x<123;x+=12.56){
 let z=road(x)-r(10.66,13)
 house(x,z,10.24,6.71,-dir(x),{name:pick(['脚店','酒','陈家铺','茶坊','米行','张家']),levels:r()<.35?2:1})
 for(let i=0;i<3;i++)basket(x+r(-3.5,3.5),.02,z+5.36,r(.74,1.49))
 if(r()<.76)tree(x-6.4,z-5,1.3,pick(['willow','','pink']))
 }
 for(let q=0;q<83;q++){
 let x=r(12,120)
 human(x,.061,road(x)+r(-3.61,3.5),-p/2-dir(x)+r(-.36,.33)+(r()<.4?p:0),pick(['','','','pole','woman','']))
 }
 cart(46,road(46),-p/2-dir(46));cart(99,road(99),-p/2-.48,true)
 for(let [x,d,l,type,rev,ang=0] of [[8.74,.86,19,2,1,-.16],[-17,2,14,0,0],[-21,-9.3,12.8,0,0],[-38,-6.5,14,1,0],[-34,2,9,3,1],[-55,-5,16,0,1],[-71,4,13,1,1],[-92,-4,21,0,0],[-102,8,10,3,1],[29,-5.5,14.2,0,1],[30,6,9,3,1],[44,1,18,1,1],[52,-9.8,12,0,0],[61,8,16,0,0],[68,-7.8,14,2,1],[80,4,14,1,1],[91,-15,14,0,0],[95,13,14,3,1],[103,-5,16,0,1],[112,-16,13,1,1],[113,-1,11,3,0],[119,-21,12,0,1]]){
 boat(x,vz(x,d),l,type,rev,ang)
 }

}

function gate(){
 for(let i of [-1,1]){
 for(let j=0;j<7;j++){
 let z=(10.5+j*11.12)*i
 group(-141,0,z,0,1,()=>{
 box(0,4.36,0,9.65,8.72,11.16,0x99805b)
 for(let d of [-1,1]){
 quad([d*5.9,0,-5.595],[d*5.9,0,5.595],[d*4.84,8.72,5.595],[d*4.84,8.72,-5.595],0x9d845e)
 box(d*4.78,8.87,0,.85,.69,11.17,stone)
 for(let k=-2;k<=2;k++){box(d*4.78,9.62,k*2.22,.82,.962,1.37,0xa28b68);box(d*4.78,10.14,k*2.22,.95,.148,1.438,0x776855)}
 for(let k=0;k<43;k++){
 let y=r(.26,8.65),b=5.92-1.06*y/8.72
 box(b*d,y,r(-5.21,5.21),.035,r(.039,.14),r(.36,1.64),pick([0x927653,0x876c49,0xbc996e]))}
 }
 })
 }
 box(-141,4.63,i*7.21,12.39,9.26,5.24,0x9e8766)
 box(-141,3.78,i*4.73,12.42,7.56,.59,stain)
 for(let j=0;j<5;j++)box(-141+4.2-j*2.12,3.62,i*4.36,.21,7.24,.21,wood)
 }
 box(-141,8.13,0,12.47,2.31,19.46,0x9e855e)
 box(-141,9.219,0,12.96,.46,20.16,0x796956)
 for(let j of [-1,1]){
 for(let i of [-1,1]){box(-141+6.23*j,3.63,i*4.52,.6,7.26,.53,stain);box(-141+6.19*j,3.92,i*5.077,.51,7.846,.46,wood)}
 for(let k=0;k<4;k++)box(-141+6.22*j,7.02+.47*k,0,.32,.43,10.89+k*.87,k%2?stain:wood)
 }
 house(-141,0,15.72,8.78,p/2,{base:9.38,levels:2,fine:true,roof:0x3e4b50,open:true})
 group(-141,9.46,0,p/2,1,()=>{
 for(let i of [-1,1]){
 for(let j=0;j<10;j++) {
 let u=15.4*(j/9-.5)
 box(u,5.28,i*4.41,.126,3.1,.126,0x6c2d20)
 box(u,6.33,i*4.45,.48,.32,.67,0xb35d35)
 box(u,6.54,i*4.54,.68,.11,.84,0xd09b58)
 if(j<9){
 for(let k=1;k<5;k++)box(u+.34*k,5.348,i*4.4,.071,1.72,.119,stain)
 }
 }
 for(let h of [4.52,6.04,6.31])box(0,h,i*4.41,15.84,.14,.17,0x823721)
 for(let k=0;k<6;k++){
 box(i*7.83,5.29,(k-2.5)*1.678,.17,3.14,.13,wood)
 box(i*7.83,6.38,(k-2.5)*1.678,.83,.224,.57,tan)
 }
 for(let h of [4.48,5.97])box(i*7.87,h,0,.18,.152,8.76,0x87331c)
 }
 for(let j of [-1,1]){rail(0,0,j*6.21,19.4,wood,1.16)
 for(let i=0;i<6;i++)lantern((i-2.5)*2.83,3.44,j*5.16,1.34)}
 for(let j of [-1,1])group(j*9.66,0,0,p/2,1,()=>rail(0,0,0,12.36,wood,1.16))
 for(let i=0;i<7;i++)human(r(-8,8),0,5.62,r(-.56,.56),'',pick([blue,stain,lac]))
 })
 minorBridge(-119,12.25,8.56,0xa47646,0)
 for(let k=0;k<6;k++){
 let x=-154.5+3.76*k
 animal(x,.063,.94+.34*sin(k),-p/2,true,1.08)
 human(x+1.27,.065,-.385,-p/2)
 }
 for(let x of [-132,-108,-151])for(let j of [-1,1])for(let l=0;l<7;l++)
 tree(x+r(-2,2),j*(11.94+l*7.48),r(.94,1.56),pick(['willow','willow','bare','','pink']))
 for(let k=0;k<27;k++){
 let x=r(-149,-107)
 human(x,abs(x+119)<6?.291:.051,sign()*r(1.89,3.78),sign()*p/2,r()<.217?'pole':'')
 }
}
function market(){
 for(let j of [-1,1]){
 for(let d of [-1,1]){
 let h=j===-1&&d===-1
 house(13.76*d,j*27.96,11.95,7.14,j===-1?0:p,{name:h?'孙羊正店':pick(['茶坊','酒肆','食店','茶酒']),levels:h||d===1&&j===1?2:1,fine:true})
 for(let k=0;k<3;k++){
 let z=j*(24.24+5.124*k)
 stall(d*r(5.23,6.11),.044,z,-d*p/2,1.08,k===1?0:1)
 }
 tree(22*d,j*25,r(1.04,1.28),d>0?'willow':'pink')
 for(let k=0;k<15;k++){
 let z=j*r(19.72,38.5)
 human(d*r(.26,3.93),.058,z,j===1?p:0,pick(['','','pole','','woman','umbrella']))
 }
 }
 for(let i=0;i<4;i++){let x=-9-i*4.56;stall(x,.043,j*(17.85+i*.5),j>0?p:0,1.02,pick([0,0,1,2]))}
 }
 cart(.85,38.37,p,true)
 for(let x=-28;x>-107;x-=12.35){
 let z=road(x),a=x<-86?0:-.32
 for(let j of [-1,1]){
 if(j===-1&&x>-79)continue
 house(x,z+12.13*j,10.09,6.74,a+(j>0?p:0),{name:pick(signs),levels:r()<.32?2:1,fine:r()<.45})
 if(r()<.67)tree(x-5.68,z+16.97*j,1.19,pick(['','willow','pink','bare']))
 }
 if(x>-75){stall(x,.044,z-5.21,a,1.13,pick([0,1,2]));stall(x-4.51,.052,z-6.61,a,1.04,pick([0,2]))}
 }
 for(let k=0;k<102;k++){
 let x=r(-109,-7.56)
 human(x,.065,road(x)+sign()*r(.98,4.34),sign()*p/2-.33,pick(['','woman','','','pole','','umbrella','']))}
 for(let x of [-35,-63,-91])cart(x,road(x),-p/2-.298,x===-63)
}
function city(){
 for(let j of [-1,1]){
 for(let k=0;k<7;k++){
 let x=-160-12.65*k,main=k===2&&j===-1
 house(x,j*(main?14.24:13.64),main?12.9:r(9,11.33),main?9.8:r(6.8,8.44),j>0?p:0,{name:main?'孙羊正店':pick(signs),fine:main||k===0||k===6,levels:main||k%3===0?2:1,roof:main?0x364e4d:0})
 if(k!==2)stall(x+r(-3.71,3.41),.061,j*6.68,j>0?p:0,1.12,pick([0,0,1,1,2]))
 if(k!==2&&k!==1)tree(x+5.9,j*10.8,r(.91,1.26),pick(['','pink','bare','willow']))
 }
 for(let l=0;l<3;l++)for(let k=0;k<7;k++){
 let x=-160-12.51*k+r(-1,1),z=j*(27+l*13)
 house(x,z,r(8,11.3),r(6.31,8.24),j>0?p:0,{shallow:true,levels:r()<.243?2:1})
 if(r()<.54)tree(x+6,z+3.21,r(.86,1.34),pick(['far','pink','bare','']))
 }
 }
 group(-185.3,0,-6.61,0,1,()=>{
 for(let i of [-1,1]){
 post(i*3.262,0,0,6.47,.198,wood);post(i*3.262,0,0,.7,.362,stone)
 for(let j=0;j<3;j++)lantern(i*(3.33+.443*j),5.04,0,1.12)
 for(let j=0;j<3;j++)rod(i*3.25,4.74+.36*j,0,i*(5.69-.64*j),6.08+.51*j,0,.097,wood)}
 for(let j of [4.1,4.42,5.167])box(0,j,0,10.36,.21,.228,0x9d3921)
 board(0,4.946,.226,1.19,'正店',false,cream,0x4e2922)
 for(let i=0;i<7;i++)lantern((i-3)*.84,4.18,0,.84)
 })
 for(let k=0;k<134;k++){
 let x=r(-243,-155),j=sign(),z=j*r(1.06,5.44)
 human(x,.065,z,(j*p/2)+r(-1.31,1.31),pick(['','','woman','umbrella','','','pole','','']))
 }
 cart(-165,.044,p/2,true);cart(-217,0,-p/2);chair(-189,0,p/2)
 for(let l=0;l<4;l++)animal(-200-l*2.83,0,-.28,p/2,false,.821)
}
terrain();farm();flush('木拱虹桥');bridge();flush('漕运与码头');docks();flush('桥市与酒肆');market();flush('城垣与驼队');gate();flush('城内坊市');city()
for(let k=-236;k<244;k+=36){
 flush('远林与村舍')
 for(let j of [-1,1]){
 for(let m=0;m<8;m++){
 let x=k+r(0,32),z=j*r(56,78)
 if(abs(x+141)<6||abs(x+119)<6||abs(x-189)<3||abs(z-center(x))<half(x)+3)continue
 tree(x,z,r(1,2.16),'far')
 }
 if(k<121&&k>-112)for(let m=0;m<2;m++)for(let l=0;l<2;l++){
 let x=k+16*l+r(2.47,5.52),z=j*(41.56+m*12.7+r(-1.2,1.8))
 if(abs(z-center(x))<half(x)+7||abs(z-road(x))<18||abs(x)<7)continue
 house(x,z,r(9,13),r(6,8),r(-.15,.15)+(j>0?p:0),{shallow:true,levels:r()<.119?2:1,village:k>82})
 }
 }
}
flush("柳岸 · 春草与行旅")
for(let k=0;k<1250;k++){
 let x=r(-224,239),j=sign(),z=road(x)+j*r(5.63,36.5)
 if(abs(z-center(x))<half(x)+2||abs(x+119)<5||abs(x-189)<3||abs(x)<6||x<-146||abs(x+141)<6||abs(z)>60)continue
 for(let l=0;l<6;l++){
 let xx=x+r(-.43,.43),zz=z+r(-.23,.23),h=r(.12,.36)
 for(let d of [-1,1])tri([xx,.006,zz],[xx+.07,.006,zz+.065],[xx+.14*d,h,zz+.143*d],pick(grass))
 }
}
for(let [x,z,a,s] of [[-23,11,0,1.06],[14,-17.5,0,1],[-6.2,23.5,0,1],[39,6,-.27,.92],[-69,6.28,-.38,1.18],[-205,-7,0,1.1],[-162,-7,0,1.2]]){
 group(x,0,z,a,s,()=>{
 post(0,0,0,5.41,.068,stain);rod(-.27,5.18,0,1.16,5.18,0,.053,stain)
 board(.611,3.67,0,1.043,pick(['香茶','茶酒','脚店','酒']),true,paper,pick([lac,blue,0xbb572c]))
 tri([0,5.43,0],[0,5.89,0],[1.96,5.39,.073],lac)
 })
}
flush();return stats
}

