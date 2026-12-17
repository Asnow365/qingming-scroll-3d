function city(){
  const darkred=0x8f3420,ash=0x53595a,awn=0xe0bc7d
  const ground=.055
  function wineJar(x,y,z,h=1,c=0x726548){
    group(x,y,z,0,h,()=>{
      for(let [y1,y2,r1,r2] of [[0,.074,.269,.292],[.074,.57,.292,.389],[.57,.777,.389,.355],[.777,.875,.355,.214],[.875,.93,.214,.214],[.93,.982,.24,.24]])
        post(0,y1,0,y2-y1,r1,c,r2,9)
      post(0,.973,0,.045,.234,0xc47b42,.16,8)
      for(let h of [.212,.656])post(0,h,0,.034,h>.5?.39:.331,0x534536,undefined,9)
      quad([-.083,.366,.349],[.083,.366,.349],[.083,.592,.391],[-.083,.592,.391],0xa9412c)
    })
  }
  function vat(x,y,z,s=1,c=tan){
    group(x,y,z,0,s,()=>{
      post(0,0,0,.925,.49,c,.511,12)
      post(0,.922,0,.032,.45,0x855033,.46,12)
      for(let i=0;i<12;i++){
        let a=i*T/12
        rod(.488*cos(a),.061,.488*sin(a),.514*cos(a),.932,.514*sin(a),.016,stain,.016,3)
      }
      for(let v of [.113,.583,.89])post(0,v,0,.055,.529,stain,.529,12)
      box(0,.968,0,.883,.042,.146,0xba8c53)
    })
  }
  function parcel(x,y,z,sz=1){
    group(x,y,z,0,sz,()=>{
      box(0,.243,0,1.119,.481,.786,pick([0xd5ad7c,0xdab67c,0xc2a271]))
      for(let j of [-1,1])box(j*.267,.243,0,.046,.495,.803,stain)
      box(0,.243,0,1.136,.502,.053,stain)
      box(0,.228,0,1.137,.054,.801,0x775032)
    })
  }
  function canvas(x,y,z,w,d,c,dh=.61){
    for(let j of [-1,1]){
      post(x+j*(w/2-.16),0,z+d*.43,y,.052,wood)
      rod(x+j*(w/2-.16),y,z+d*.5,x+j*(w/2-.16),y+dh,z-d*.5,.07,wood)
    }
    let N=round(w/.52)
    for(let k=0;k<N;k++){
      let l=x+w*(k/N-.5),v=l+w/N,u=tint(c,r(.968,1.04))
      quad([l,y+.01,z+d*.5],[v,y+.01,z+d*.5],[v,y+dh,z-d*.5],[l,y+dh,z-d*.5],u)
      quad([l,y+.01,z+d*.5],[v,y+.01,z+d*.5],[v,y-.19,z+d*.5+.018],[l,y-.19,z+d*.5+.018],u)
    }
    rod(x-w/2,y-.19,z+d*.5,x+w/2,y-.19,z+d*.5,.031,0x936335)
  }
  // Sunyang's painted timber gateway with two levels of silk fringe,
  // bamboo flower standards and pierced festival ornaments.
  function wineGate(){
    group(-185.1,0,-6.89,0,1,()=>{
      const silk=[0xa13c22,0x537068,0xc59145,0xa84b2e,0xe6bc79,0x5f8080]
      const lit=[0xe6b863,0xcc4f30,0xb74429,0xdd8d3a,0xe4ad6d,0xd05739]
      function foil(x,y,z,w,h,c){
        quad([x,y+h,z],[x+w,y,z],[x,y-h,z],[x-w,y,z],c)
      }
      function bloom(x,y,z,s){
        for(let i=0;i<8;i++){
          let a=i*T/8,b=(i+1)*T/8,m=(a+b)*.5
          quad([x,y,z],[x+s*.62*cos(a),y+s*.62*sin(a),z+.017],[x+s*cos(m),y+s*sin(m),z-.04],[x+s*.62*cos(b),y+s*.62*sin(b),z+.017],i%2?0xb82b1c:0xe36b3d)
        }
        orb(x,y,z+.034,s*.382,s*.384,s*.311,gold,6,3)
      }
      function spire(x,y,z,s){
        group(x,y,z,0,s,()=>{
          post(0,0,0,1.918,.033,stain,.026,5)
          for(let i of [-1,1]){
            rod(0,.376,0,i*.434,1.096,0,.032,gold)
            rod(i*.434,1.096,0,0,1.755,0,.032,gold)
            rod(0,.68,0,i*.276,1.094,0,.024,wood)
            rod(i*.276,1.094,0,0,1.527,0,.024,wood)
            for(let [x,y] of [[.25,.384],[.43,.661],[.556,.916]]){
              rod(0,0,0,x*i,y,.02,.03,0x597045,.014)
              foil(x*i,y,.03,.102,.187,0x667844)
              bloom(x*i,y+.15,.061,.092)
            }
          }
          bloom(0,1.065,.04,.251)
          bloom(0,1.734,.024,.166)
          orb(0,1.964,0,.068,.091,.066,gold,6,3)
        })
      }
      function apron(w,y,z,depth,h){
        // The upturned end panels return down both sides of the facade.
        let rows=[[-w-.87,y+.49,z-depth*.43],[-w,y,z],[w,y,z],[w+.87,y+.49,z-depth*.43]]
        for(let j=0;j<3;j++){
          let a=rows[j],b=rows[j+1]
          const pt=(q,t,d=0)=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q+t,a[2]+(b[2]-a[2])*q+d]
          for(let [y1,y2,c] of [[0,.13,darkred],[.13,.31,0x587267],[.31,.374,gold],[.374,.45,darkred]]){
            quad(pt(0,y1),pt(1,y1),pt(1,y2),pt(0,y2),c)
          }
          beam(pt(0,.463),pt(1,.463),.044,0xd69d54)
          const N=round((b[0]-a[0])/.301)
          for(let k=0;k<N;k++){
            let u=k/N,v=(k+1)/N,tc=silk[k%silk.length]
            quad(pt(u,0),pt(v,0),pt(v,-h,.012),pt(u,-h,.012),tc)
            tri(pt(u,-h,.012),pt(v,-h,.012),pt(.5*(u+v),-h-.073,.014),tc)
          }
          for(let k=0;k<N;++k)beam(pt(k/N,.098,.018),pt(k/N,.331,.018),.018,tan)
        }
        for(let i of [-1,1]){
          const x=i*(w+.87)
          beam([x,y+.987,z-depth*.43],[x+i*.653,y+1.363,z-depth*.5],.086,darkred,.024)
          for(let h of [.031,.445,.813])rod(i*w,y+h,z-.067,i*w,y+h+.142,z-depth,.072,wood)
          rod(i*w,y+.811,z-.067,i*w,y+.031,z-.067,.054,wood)
        }
      }
      for(let i of [-1,1]){
        for(let x of [2.449,5.666]){
          let u=i*x
          post(u,.011,.057,5.744,.143,darkred,.112,8)
          post(u,.011,.057,.322,.223,stone,.192,8)
          for(let h of [2.684,3.273,4.703,5.361])box(u,h,.057,.301,.145,.284,0xc28b49)
          rod(u,2.845,.057,u+.437*i,3.362,.057,.084,wood)
        }
        for(let h of [.336,.74])box(i*4.03,h,.134,3.262,.077,.101,wood)
        for(let k=0;k<17;k++)box(i*(2.524+k*.184),.41,.134,.049,.694,.05,tan)
        for(let h of [3.705,5.873])for(let l of [1,2,3]){
          let q=1.677*i*l
          spire(q,h,h>5?-.242:.273,l===2?.79:.667)
        }
        for(let j of [1,2]){
          let x=i*(j===1?2.965:5.11)
          rod(x,3.02,.177,x,2.755,.177,.022,stain)
          orb(x,2.51,.177,.189,.316,.185,lit[(j+2)%6],8,5)
          post(x,2.036,.177,.195,.058,0xbd3720,.044)
          for(let h of [2.253,2.734])post(x,h,.177,.044,.153,wood,undefined,7)
        }
        let u=i*4.113
        for(let q of [-1,1])rod(u+.25*q,3.05,.3,u+.25*q,2.84,.3,.025,stain)
        board(u,2.095,.30,.833,i<0?'正店':'香醪',true,0x422b1b,cream)
        for(let v of [-.29,-.15,0,.15,.29])post(u+v,1.096,.305,.25,.031,darkred)
      }
      for(let h of [3.31,4.02,5.374,5.84])box(0,h,-.041,11.595,.088,.112,wood)
      apron(5.733,3.315,.192,2.511,.29)
      apron(5.733,5.474,-.37,2.09,.29)
      apron(1.962,3.107,1.031,2.146,.258)
      for(let k=-3;k<=3;k++){
        let x=.579*k
        rod(x,3.65,.273,x,3.13,1.027,.058,stain)
        orb(x,3.83,.481,.222,.227,.179,k%2?0xcc5529:0xebbc62,8,4)
        bloom(x,3.831,.653,.093)
      }
      for(let i of [-1,1])for(let j of [0,1,2,3]){
        let x=i*(.771+j*1.379)
        rod(x,5.508,-.417,x,4.117,.024,.02,stain)
        for(let l=0;l<4;l++)foil(x,5.185-.23*l,-.312+.071*l,.142,.135,lit[(l+j)%6])
      }
      spire(0,5.863,-.25,.958)
      for(let i of [-1,1]){
        let u=i*2.81
        basket(u,.062,1.114,1.633)
        for(let k=0;k<23;k++){
          let a=k*T/23,h=r(.714,1.19)
          rod(u+.489*cos(a),.615,1.114+.469*sin(a),u+.773*cos(a),h,1.114+.737*sin(a),.023,0x774029,.01)
        }
      }
    })
  }
  house(-185.1,-14.846,15.42,8.91,0,{levels:2,landmark:true,fine:true,hip:.337,roof:0x505959,name:'孙羊正店'})
  wineGate()
  // The two low workshops next to the tower house tea scales, tied bales and wine vats.
  house(-154.18,-12.728,7.972,6.81,0,{name:'脚店',hip:0,roof:0x696352})
  house(-168.15,-13.063,10.756,6.51,0,{name:'酒',hip:0,roof:0x59564c})
  canvas(-154.34,2.292,-8.008,7.161,2.303,0xd9b471,.424)
  for(let j=0;j<2;j++)for(let k=0;k<3-j;k++)
    for(let l=0;l<2;l++)parcel(-152.492-l*1.077,.049+j*.484,-6.033+.841*k-.178*j,.96)
  for(let l=0;l<4;l++)vat(-171.36+l*1.103,.056,-7.567,.978,l%2?tan:0xb17b40)
  for(let l=0;l<3;l++)wineJar(-170.861+l*.951,.055,-8.667,.936,l%2?0x464e3d:0x723c23)
  tree(-161.51,-6.833,1.324,'bare')
  tree(-174.678,-10.011,1.113,'bare')
  for(let [x,z,a,m] of [[-151.26,-5.36,-1.56,'idle'],[-154.14,-4.37,1.438,'point'],[-155.54,-4.68,1.29,'merchant'],[-156.35,-5.721,.68,'bow'],[-155.02,-7.747,.25,'vendor'],[-156.18,-8.221,-.57,'merchant'],[-163.42,-5.2,.04,'look'],[-164.45,-6.25,.64,'fan'],[-168.82,-6.285,2.711,'merchant'],[-168.37,-5.17,2.938,'porter']])
    human(x,ground,z,a,m)
  animal(-165.67,ground,-5.213,1.36,false,.828,{donkey:true,pack:true})
  // Two porters share the shafts of a cargo barrow.
  group(-165.69,ground,-1.111,-1.41,1,()=>{
    wheel(0,.655,0,.664)
    for(let i of [-1,1]){
      box(.474*i,.844,0,.653,.112,2.041,wood)
      rod(.223*i,.77,-1.878,.231*i,.89,1.824,.055,stain)
      for(let j of [-1,1])orb(i*.523,1.171,j*.483,.401,.326,.575,reed,7,4)
    }
    human(0,0,-1.841,0,'pull')
    human(0,0,1.932,0,'porter')
    animal(.338,0,3.891,0,false,.841,{donkey:true,pack:true})
  })
  for(let [x,z,a,m] of [[-191.55,-5.82,-.41,'scholar'],[-190.77,-4.54,-1.76,'fan'],[-189.53,-5.36,.157,'woman'],[-186.72,-5.695,-.18,'merchant'],[-185.41,-6.585,1.37,'scholar'],[-184.467,-6.292,-1.867,'merchant'],[-185.846,-4.826,-.193,'woman'],[-185.116,-4.295,2.132,'child'],[-184.253,-4.456,-1.97,'woman'],[-182.077,-4.487,-1.273,'bow'],[-180.608,-5.284,.164,'fan'],[-186.736,-3.081,1.35,'porter'],[-187.953,-3.727,2.667,''],[-178.516,-6.173,-.21,'look'],[-179.566,-5.536,.328,'merchant']])
    human(x,ground,z,a,m)
  animal(-178.738,ground,-3.428,-1.57,false,.892,{ox:true,pack:true})
  animal(-175.019,ground,-3.366,-1.57,false,.921,{donkey:true,pack:true})
  human(-180.003,ground,-2.649,-1.29,'lead')
  human(-176.521,ground,-1.912,-1.156,'porter')
  // Two sedan chairs move in single file past the entrance.
  chair(-190.32,1.132,p/2)
  chair(-183.786,1.109,p/2+.046)
  human(-187.112,ground,2.193,1.026,'point')
  human(-194.08,ground,1.601,1.129,'fan')
  animal(-174.772,ground,2.532,-1.708,false,1.0,{rider:'scholar'})
  human(-171.84,ground,2.151,-1.594,'lead')
  human(-172.049,ground,3.57,-1.472,'porter')


  // A staggered cross street leads to the smaller businesses at the left end of the scroll.
  for(let [x,z,w,d,name,levels] of [[-208.42,-14.46,8.75,7.64,'刘家',1],[-219.85,-15.336,7.29,7.51,'香饮子',1],[-233,-15.1,12.81,9.28,'赵太丞家',2],[-239,14,8.64,6.7,'花果',1],[-226,14,11.79,7.31,'解库',1],[-206,14,8.87,6.76,'茶汤',1],[-194,15.46,11.08,8.1,'酒',1],[-181.3,14.86,10.31,8.41,'纸马',1],[-168.65,14.17,9.06,7.27,'杂货',1],[-152.97,15.2,6.76,6.68,'油糕',1]]){
    house(x,z,w,d,z>0?p:name==='刘家'?.205:0,{name,levels,fine:levels===2||name==='刘家',roof:pick([0x545753,0x5c5f59,0x625f58])})
  }
  residences()
  // Resume the original seeded street layout outside this block.
  seed=720123502
  let tables=[[-219.32,-6.391],[-211.91,-7.98],[-194.59,7.23],[-176.38,6.3],[-224,6.66],[-152,7.1],[-240,-7.41]]
  tables.forEach(([x,z],i)=>stall(x,.051,z,z<0?.03:p+.08,1.06,i%3))
  for(let [x,z,h,t] of [[-211,9.4,1.33,'bare'],[-201.65,-12.34,1.27,'pollard'],[-223.16,-10.605,1.41,'bare'],[-237,8.14,1.04,'pink'],[-188,9.16,1.12,'bare'],[-161,7.14,1.1,'pollard']])tree(x,z,h,t)
  waterMarket()
  cart(-218.2,-.56,-p/2,true,{ox:true});cart(-202.46,1.28,p/2,false)
  for(let i=0;i<64;i++){
    let x=-240.6+i*.789,j=i%2?1:-1,z=j*(r(2.73,5.34))
    human(x,.055,z,p*.5*j+r(-.81,.81),pick(['','scholar','farmer','vendor','woman','look','child','monk','pole','fan']))
  }
  for(let i=0;i<29;i++)human(-192+i*1.267,.052,4.22+r(-.85,.93)+(i===1?1.11:0),p*.5+r(-.49,.59),pick(['','look','farmer','woman','child']))
  for(let i=0;i<7;i++){
    let z=-15.54-i*2.01
    human(-200.49+r(-.43,.43),.045,z,i%2?p:0,'')
  }
  for(let [x,z] of [[-232.34,-7.21],[-205.01,-5.88],[-182.39,7.51],[-217,6.62]]){
    umbrella(x,0,z,1.49,pick([0xb87a3f,0xa5693b,0x88684c,0xc4a161]))
    for(let j=0;j<4;j++)human(x+1.24*cos(j*1.57),.047,z+1.24*sin(j*1.57),-p*.5-j*p*.5,j===0?'vendor':'look')
  }
  // Keep the remainder of the scroll independent of inner-city construction.
  seed=1370185163
}

