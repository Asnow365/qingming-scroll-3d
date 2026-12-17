// Extra pieces for the figure study. Coordinates are in metres relative to each actor.
function plumSilk(){
 // The visible silk sits just above the bamboo spindle. Paint one sprig on both faces.
 let x=.284+.058, y=1.007+.298, z=.31+.026
 for(const face of [-1,1]){
  const at=(a,b,d=0)=>[x+a,y+b,z+face*(.004+d)]
  const patch=(a,b,c,d,k)=>quad(a,b,c,d,k)
  const oval=(cx,cy,w,h,d,color,ang=0,n=9)=>{
   const pt=t=>at(cx+w*cos(t)*cos(ang)-h*sin(t)*sin(ang),cy+w*cos(t)*sin(ang)+h*sin(t)*cos(ang),d)
   for(let i=0;i<n;i++)tri(at(cx,cy,d),pt(T*i/n),pt(T*(i+1)/n),color)
  }
  const sprig=(a,b,c,d,r,s)=>{
   const u=Math.atan2(d-b,c-a),X=-sin(u),Y=cos(u)
   patch(at(a+r*X,b+r*Y,.001),at(c+s*X,d+s*Y,.001),at(c-s*X,d-s*Y,.001),at(a-r*X,b-r*Y,.001),0x79553e)
  }
  const flower=(a,b,r,k)=>{
   for(let i=0;i<5;i++){
    const t=T*i/5+.41
    oval(a+.49*r*cos(t),b+.49*r*sin(t),.55*r,.42*r,.002,k,t)
   }
   oval(a,b,.21*r,.21*r,.0028,0xeabd6d)
  }
  oval(0,0,.139,.165,0,0xffefc6,0,36)
  sprig(-.103,-.111,-.061,-.041,.006,.004)
  sprig(-.061,-.041,.007,.011,.004,.003)
  sprig(.007,.011,.034,.072,.003,.001)
  sprig(.034,.072,.079,.105,.0017,.0006)
  sprig(-.061,-.041,-.072,.041,.002,.001)
  sprig(-.016,-.008,.061,-.025,.002,.001)
  for(const [u,v,a] of [[-.092,-.061,-.5],[-.041,-.058,.6],[-.082,.002,-.95],[.004,.047,2.41],[.055,.07,.23],[.038,-.035,-1.04]])
    oval(u,v,.022,.007,.0014,0x7c9865,a)
  for(const p of [[.026,.064,.027,0xd46653],[-.014,-.007,.026,0xc75545],[-.07,.034,.021,0xe59478],[.066,-.024,.018,0xe18b77],[.079,.107,.012,0xc95a45]])flower(...p)
 }
 // A cord and two silk tassels at the butt of the handle.
 rod(.284,.948,.31,.301,.896,.327,.0038,0x9a4d3a)
 orb(.301,.896,.327,.011,.014,.011,0xc38b48)
 for(let s of [-1,1])rod(.301,.89,.327,.301+.012*s,.811,.339,.004,0xc35840,.009,6)
}
function scholarBook(){
 // Indigo paper cover, exposed folded pages and a small ivory title slip.
 const L=[-.165,1.061,.373],R=[.156,1.074,.363]
 function leaf(a,b,dy,dz,col){
  const A=[a[0],a[1]+dy,a[2]+dz],B=[b[0],b[1]+dy,b[2]+dz]
  quad(A,B,[B[0],B[1]+.131,B[2]-.077],[A[0],A[1]+.131,A[2]-.077],col)
 }
 const spine=[-.003,1.053,.417]
 leaf(L,spine,0,0,0x385665)
 leaf(spine,R,0,0,0x416777)
 for(const [u,v] of [[L,spine],[spine,R]]){
  const a=[u[0],u[1]+.131,u[2]-.077],b=[v[0],v[1]+.131,v[2]-.077]
  const offset=q=>[q[0],q[1]-.011,q[2]-.018]
  const inner=q=>[q[0],q[1]+.12,q[2]-.095]
  quad(a,b,offset(b),offset(a),0xf5deb2)
  quad(u,a,offset(a),offset(u),0xe1bd92)
  quad(v,b,offset(b),offset(v),0xe1bd92)
  quad(offset(u),offset(v),inner(v),inner(u),0xffefc4)
 }
 const mark=(t,v)=>[spine[0]+.159*t,spine[1]+.021*t+.131*v,spine[2]-.054*t-.077*v+.001]
 quad(mark(.59,.39),mark(.77,.39),mark(.77,.91),mark(.59,.91),0xffedbd)
 for(let i=0;i<4;i++)quad(mark(.63,.45+i*.11),mark(.73,.45+i*.11),mark(.73,.49+i*.11),mark(.63,.49+i*.11),0x513d32)
}
