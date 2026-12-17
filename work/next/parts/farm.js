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
