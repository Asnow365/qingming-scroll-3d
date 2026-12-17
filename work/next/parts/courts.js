// Inner city. Coordinates are in the same space as the shop fronts and main street.
  function innerSite(label,x,z,draw){
    if(!hierarchy)return draw()
    flush(tag,iswet)
    hierarchy.enter(tag,label,[x,0,z])
    draw()
    flush(tag,iswet)
    hierarchy.leave()
  }
  function residences(){
    seed=605817
    // Surveyed street openings are retained at x=-199, -214 and -159.
    // The depths behind the visible roof ridges are an interpretation.
    const ashTile=[0x515453,0x55585a,0x676157,0x60605b,0x565250,0x706350]
    function coping(x,z,len,a,h=1.84){
      if(len<.18)return
      const col=pick([0xd4b484,0xd5b589,0xdab98c,0xcfaf88,0xceb28b])
      group(x,0,z,a,1,()=>{
        box(0,h*.5,0,len,h,.24,col)
        box(0,.155,0,len+.01,.31,.308,0x847662)
        for(let side of [-1,1]){
          let l=-len/2-.055,u=len/2+.055,v=side*.292
          kind=3
          quad([l,h+.161,0,l,0],[u,h+.161,0,u,0],[u,h,v,u,.298],[l,h,v,l,.298],0x53504a)
          kind=0
          box(0,h-.031,v,len+.1,.067,.044,0x564536)
        }
        box(0,h+.163,0,len+.12,.081,.092,0x49494a)
        let n=Math.ceil(len/4.5)
        for(let i=0;i<=n;i++){
          let u=len*(i/n-.5)
          box(u,h*.5,0,.157,h,.337,0x94664a)
          box(u,.223,0,.29,.448,.414,stone)
        }
      })
    }
    function lot(x0,x1,j,d,back,gx,sz){
      let mid=(x0+x1)/2,L=x1-x0,D=back-d,h=sz?1.94:1.66
      // Irregular yellow earth, tiled perimeter walls, sandstone thresholds.
      plate(mid,.015,(d+back)*j/2,L*.5,D*.5,pick([0xb99e74,0xc5a97d,0xc2a277]))
      for(let x of [x0,x1])coping(x,j*(d+back)*.5,D,p/2,h)
      coping(mid,j*back,L,0,h)
      let W=sz?3.15:2.31
      for(let [a,b] of [[x0,gx-W/2],[gx+W/2,x1]])coping((a+b)/2,j*d,b-a,0,h)
      group(gx,0,j*d,j>0?p:0,1,()=>{
        box(0,.073,0,W+.6,.14,1.46,0x9b896d)
        for(let k of [-1,1]){
          let px=k*W*.5
          post(px,0,0,2.43,.112,stain,.106,7)
          box(px,.18,0,.364,.36,.423,stone)
          box(px,2.309,0,.19,.162,1.032,wood)
          rod(px,1.914,0,px-k*.44,2.23,0,.063,cedar)
          box(px,1.17,.32,.182,2.25,.064,0x81442d)
          for(let n=0;n<5;n++)box(px,1.887-n*.309,.36,.084,.086,.015,reed)
        }
        box(0,2.331,0,W+.55,.286,.247,stain)
        box(0,2.34,.13,.712,.27,.048,0x704329)
        roof(2.51,W+1.03,1.73,.59,0x565657,.53,false,{far:true,wu:true})
        for(let n=0;n<5;n++)box(.05*sin(n*1.53),.033,-.95-n*.548,W*.732,.043,.494,tint(0xaf9b7e,r(.88,1.09)))
      })
    }
    // Each lot has its own facade, ridge direction and eave heights.
    const plans=[
     // Street side, inner and outer limits, passage x, gate size.
     [-245,-223,-1,22.7,58.6,-228.2,1],
     [-220,-203,-1,22,55,-216.65,0],
     [-195.3,-171.8,-1,24.1,58.7,-183.7,1],
     [-169.5,-149.15,-1,20.95,56.9,-162.1,0],
     [-245.4,-217.85,1,20.94,57.65,-232.3,0],
     [-211.2,-190.7,1,22.9,56.3,-197.4,1],
     [-187.55,-162.45,1,23.13,58.42,-177.8,1],
     [-156.65,-148.8,1,21.3,54.55,-152.65,0]]
    for(let [i,q] of plans.entries())innerSite('院墙与门楼 0'+(i+1),(q[1]+q[0])/2,(q[3]+q[4])*q[2]/2,()=>lot(...q))
    // [x,z,span,depth,quarter-turn,skew,storeys,roof form,wall height]
    const blocks=[
      [-234.1,-52.8,15.7,7.32,0,.012,1,.64,3.63],
      [-241.27,-39,11.61,4.54,1,.014,1,0,2.87],
      [-226.86,-39,11.8,4.31,-1,.015,1,.5,3.08],
      [-238.1,-27.27,9.91,5.53,2,.045,1,0,3.04],
      [-228.37,-27.76,5.58,3.43,-1,.011,1,0,2.8],
      [-210.87,-49.63,11.12,6.64,0,-.038,2,.71,3.35],
      [-216.41,-37.8,10.38,4.02,1,.028,1,0,2.9],
      [-206.6,-38.12,9.46,4.16,-1,-.043,1,.65,3.48],
      [-209.66,-27.23,7.63,4.98,-1,.04,1,0,3.26],
      [-183.71,-52.67,17.24,7.82,0,.003,2,.75,3.34],
      [-191.29,-40.14,11.03,5.03,1,0,1,.49,3.42],
      [-175.9,-40.16,10.53,4.93,-1,0,1,.49,3.42],
      [-190.56,-29.12,6.63,5.07,0,0,1,0,2.86],
      [-176.56,-29.12,6.56,5.09,0,0,1,0,2.86],
      [-159.77,-51.4,15.29,6.71,0,.021,1,0,3.26],
      [-165.82,-40.76,8.03,4.32,1,.013,1,0,3.02],
      [-153.35,-39.91,10.72,5.3,-1,.051,1,.65,3.51],
      [-165.72,-28.34,9.44,4.32,1,-.064,1,0,2.83],
      [-155.38,-26.73,8.91,6.68,0,-.015,1,.72,3.31],
      [-237.35,51.95,11.52,6.21,2,.09,2,.62,3.26],
      [-224.33,52.41,9.89,6.22,2,.002,1,.64,3.38],
      [-241.21,38.11,11.83,4.94,1,-.056,1,0,3.27],
      [-230.73,40.89,9.38,4.56,2,.054,1,0,2.85],
      [-221.69,37.21,11.16,4.31,-1,.0,1,.55,3.15],
      [-239.46,25.49,8.04,5.36,0,-.043,1,.55,3.11],
      [-225.99,25.26,9.72,5.21,0,.07,1,.48,3.34],
      [-200.74,50.5,14.91,6.3,2,.016,1,.76,3.26],
      [-207.94,37.63,9.69,3.44,1,0,1,0,2.83],
      [-194.43,39.4,9.26,4.63,-1,.009,2,.65,3.07],
      [-204.09,27.39,10.65,5.45,0,-.017,1,.67,3.57],
      [-194.24,29.27,5.89,4.1,-1,-.035,1,0,2.86],
      [-175.35,52.55,18.33,7.56,2,-.014,1,.69,3.82],
      [-183.34,40.28,10.66,4.97,1,-.037,1,0,3.07],
      [-166.73,40.16,9.83,5.12,-1,.034,1,0,3.22],
      [-183.3,28.33,6.72,5.26,0,.06,1,.52,2.87],
      [-170.36,28.71,10.14,6.49,0,-.038,2,.74,3.12],
      [-152.72,26.64,6.32,4.64,-1,0,1,0,2.87],
      [-152.57,38.14,9.79,4.13,1,-.012,1,.41,3.03],
      [-152.92,49.35,6.63,4.28,1,0,1,0,3.16]
    ]
    for(let [i,[x,z,w,d,k,turn,levels,hip,hh]] of blocks.entries()){
      let tc=ashTile[(i*7+Math.floor(i/4))%ashTile.length]
      let carved=[0,5,9,19,26,31,35].includes(i)
      house(x,z,w,d,k*p/2+turn,{levels,court:true,shallow:!carved,storey:hh,hip,wu:i===31||i===0,roof:tc,wood:pick([0x785137,0x815237,0x6e4333,0x824934]),wall:pick([0xe0c399,0xd7b587,0xe8c699,0xdec39c])})
    }
    // Three shops turn a corner instead of extending the same facade.
    for(let [x,z,w,d,a,h] of [[-199.08,-46.39,8.1,4.46,1.566,3.16],[-215.12,45.51,9.33,3.66,1.565,2.79],[-159.44,49.59,7.54,3.58,1.58,2.96]])
     house(x,z,w,d,a,{court:true,shallow:true,hip:0,storey:h,roof:0x65594a})
    for(let [x,z,s,t] of [[-231.72,-41.7,.94,'pink'],[-236,-34.05,.86,'bare'],[-212.92,-42.8,.87,'pollard'],[-185.71,-37.54,1.05,'bare'],[-180.43,-42.68,.78,'plum'],[-160.56,-31.52,.91,'pink'],[-157.9,-43.51,.8,'bare'],[-234.58,33.41,1.15,'bare'],[-226.35,46.28,.88,'plum'],[-202.45,38.42,.79,'plum'],[-197.77,44.29,.88,'bare'],[-177.56,44.47,.92,'pink'],[-173.16,36.57,.95,'bare'],[-151.44,32.06,.62,'pollard']])tree(x,z,s,t)
    for(let [i,[x,z]] of [[-234.25,-39.85],[-211.98,-35.46],[-182.64,-38],[-160.39,-38.8],[-231.89,34.95],[-200.65,35.24],[-176.48,40.13]].entries()){
      box(x,.76,z,2.47,.131,.918,tint(tan,.918))
      for(let j of [-1,1])for(let k of [-1,1])post(x+1.01*j,.026,z+.332*k,.717,.057,wood)
      if(i%3===0)for(let l of [-1,0,1])wineJar(x+l*.718,.826,z,.63,0x665144)
      else for(let j of [-1,1])basket(x+.63*j,.82,z,.73,0xc99853)
      for(let j of [-1,1])human(x+.475*j,.031,z+1.13*j,j<0?.19:3.3,i%2===0?j<0?'bow':'vendor':j<0?'woman':'look')
    }
  }

  function waterMarket(){
    // A continuous stone apron and four square curbs, as in the street detail.
    const save=seed;seed=6287641
    function pail(x,y,z,s=1,c=0x936541){
      group(x,y,z,0,s,()=>{
        post(0,0,0,.513,.241,c,.298,12)
        post(0,.514,0,.012,.253,0x4b6860,.253,12)
        for(let h of [.082,.422])post(0,h,0,.047,.264+.086*h,0x524239,.266+.086*h,12)
        for(let m=0;m<12;m++){
          const a=m*p/6
          rod(.24*cos(a),.055,.24*sin(a),.302*cos(a),.517,.302*sin(a),.011,0x69432c)
        }
        for(let k of [-1,1])rod(.264*k,.44,0,.211*k,.808,0,.027,stain)
        rod(-.227,.811,0,.227,.811,0,.043,tan)
      })
    }
    innerSite('街角 · 四眼井',-226.54,-8.61,()=>group(-226.54,0,-8.61,-.042,1,()=>{
      box(0,.088,0,5.53,.124,3.97,0x968060)
      for(let i=0;i<8;i++)for(let j=0;j<6;j++)box((i-3.5)*.683,.161,(j-2.5)*.655,.671,.086,.642,tint(0xbca789,r(.878,1.068)))
      for(let i of [-1,1])for(let j of [-1,1]){
        let x=.761*i,z=.748*j
        box(x,.212,z,1.079,.022,1.067,0x383126)
        box(x,.226,z,.944,.016,.941,0x314239)
        for(let l of [-1,1]){
          box(x+l*.593,.315,z,.21,.244,1.378,0x866a4d)
          box(x,.315,z+l*.592,.976,.244,.203,0x916e46)
          box(x+l*.59,.461,z,.231,.065,1.395,tint(0xbca379,r(.941,1.084)))
          box(x,.461,z+l*.59,.932,.066,.236,tint(0xb9a384,r(.941,1.081)))
          for(let k of [-1,1])post(x+.587*l,.493,z+.571*k,.014,.027,stain)
        }
      }
      // Sling, metal hoops, dark wet stones and a drawn rope.
      pail(-2.32,.216,1.26,1.18);pail(-2.46,.216,.412,.88)
      pail(2.27,.216,-.91,.94);pail(2.23,.216,.46,.86)
      for(let k=0;k<3;k++){
        for(let j=0;j<15;j++){
          const h=j*T/15,a=h+T/15,s=.221+k*.028
          rod(-2.161+s*cos(h),.231,-1.35+s*sin(h),-2.161+s*cos(a),.231,-1.35+s*sin(a),.016,0xad8650)
        }
      }
      let h=human(1.868,.207,1.164,-1.99,'kneel',0xb28257,{lean:.21})
      if(h)beam(h[0],[.798,.248,.776],.012,stain)
      let g=human(-1.947,.208,-.578,1.579,'bow',0x807361)
      if(g)beam(g[1],[-.757,.243,-.734],.014,wood)
      rod(-2.28,.729,1.23,-2.18,.753,.421,.033,stain)
    }))
    human(-229.61,.04,-8.86,1.82,'look',0xd5b784)
    human(-224.06,.045,-6.04,1.56,'pole',0x957958)
    human(-222.92,.043,-8.26,-.684,'woman',0xb06b4a)
    // Overlapping oil-paper shades and porcelain cups east of the wells.
    for(let [x,z,s,c] of [[-221.67,-7.22,1.433,0x98613b],[-220.32,-9.19,1.637,0x956240],[-216.45,-7.32,1.44,0x946243]]){
      umbrella(x,.045,z,s,c)
      box(x,.746,z+.479,1.56,.106,.736,0xb07c4a)
      for(let i of [-1,1])for(let j of [-1,1])box(x+.633*i,.392,z+.479+.245*j,.094,.701,.094,wood)
      for(let i of [-1,0,1]){
        post(x+.439*i,.809,z+.478,.148,.061,cream,.123,9)
        post(x+.439*i,.96,z+.478,.005,.107,0x77502e,undefined,9)
      }
    }
    human(-221.64,.051,-7.847,.45,'vendor',0x677362)
    human(-217.34,.05,-5.85,-2.883,'merchant',0x967354)
    human(-216.25,.049,-8.27,.19,'scholar',0xd3b986)
    // Projecting canopy and a vertical incense sign facing the junction.
    group(-206.12,0,-10.1,.213,1,()=>{
      canvas(-.526,2.326,1.333,5.34,2.47,0xc9a164,.76)
      post(2.262,0,2.124,4.165,.066,dark)
      rod(1.792,4.088,2.121,2.757,4.088,2.121,.045,tan)
      board(2.268,2.404,2.23,.385,'刘家上色沉檀拣香',true,0x3e3022,0xe3cb9c)
      for(let j=0;j<2;j++){
        let u=-1.26+2.24*j
        box(u,.785,1.41,2.15,.104,.866,0x976645)
        for(let i of [-1,1])for(let k of [-1,1])box(u+i*.893,.397,1.409+.308*k,.105,.761,.105,wood)
        for(let i of [-1,0,1]){
          let x=u+.582*i
          box(x,.936,1.406,.487,.212,.448,0x744830)
          for(let k=0;k<7;k++)rod(x-.172+.052*k,.996,1.4,x-.16+k*.06,1.472+.032*((i+k)%4),1.369,.025,k%3===1?0xc8a269:0x92623b)
        }
      }
    })
    // Ox traffic enters the side lane behind the crowd.
    cart(-197.46,-18.77,-.136,false,{ox:true,size:1.04,tandem:true})
    cart(-200.2,-31.49,.137,true,{ox:true,size:.948})
    for(let [x,z,a,m] of [[-200.96,-9.52,.38,'woman'],[-200.24,-8.87,2.45,'merchant'],[-197.98,-12.51,-1.836,'porter'],[-196.45,-10.16,-1.55,'pole'],[-201.35,-22.57,.216,'porter'],[-197.56,-25.14,.136,'look'],[-197.72,-34.56,-2.42,'scholar']])
      human(x,.041,z,a,m)
    seed=save
  }
