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
