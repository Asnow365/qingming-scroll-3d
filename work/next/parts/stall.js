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
