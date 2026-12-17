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
