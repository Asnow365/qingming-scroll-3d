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
