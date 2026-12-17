function gate(){
  const Y=9.56, e=13.65, tY=Y+2.55
  const buff=0xb69469,coping=0xa18a68,redWood=0x803922,ground=0xb19a77
  // The north and south retaining walls of the gate slope in as they rise,
  // leaving the throat rectangular, as in the painting.
  group(-141,0,0,0,1,()=>{
    const xAt=h=>7.65-1.31*h/Y
    function dressedSide(i,j,z1,z2,y0,y1,base,sz=1) {
      const pt=(h,z,o=0)=>[i*(xAt(h)+o),h,j*z]
      quad(pt(y0,z1),pt(y0,z2),pt(y1,z2),pt(y1,z1),base)
      let nH=round((y1-y0)/(.164*sz))
      for(let m=0;m<nH;m++){
        let hy=y0+(y1-y0)*m/nH,dh=(y1-y0)/nH
        let z=z1
        const cc=tint(base,r(.947,1.055))
        let yb=hy+dh-.015
        quad(pt(hy,z1,.018),pt(hy,z2,.018),pt(yb,z2,.018),pt(yb,z1,.018),cc)
        while(z<z2){
          let zE=min(z2,z+r(.85,2.3)*sz)
          if(zE-z>.15){
            const tc=tint(cc,r(.95,1.052))
            quad(pt(hy,z,.031),pt(hy,zE-.036,.031),pt(yb,zE-.036,.031),pt(yb,z,.031),tc)
          }
          z=zE
        }
      }
    }
    const u=4.36
    for(let j of [-1,1]){
      for(let i of [-1,1]){
        dressedSide(i,j,u,e,0,Y,buff)
        dressedSide(i,j,0,u,7.22,Y,buff)
        quad([i*xAt(0),0,e*j],[i*xAt(Y),Y,e*j],[0,Y,e*j],[0,0,e*j],buff)
      }
      quad([-xAt(0),0,u*j],[xAt(0),0,u*j],[xAt(7.22),7.22,u*j],[-xAt(7.22),7.22,u*j],0x896444)
      for(let k=0;k<9;k++){
        let x=1.56*(k-4)
        box(x,3.55,4.22*j,.27,7.10,.31,stain)
        box(x,.21,4.21*j,.38,.45,.45,stone)
        box(x,6.83,4.18*j,.46,.27,.55,wood)
      }
      for(let a of [-1,1]){
        // Fixed-open doors backed by the side walls. Nail heads sit on the exposed face.
        let mid=a*3.78
        for(let k=0;k<11;k++)box(mid+(k-5)*.336,3.34,j*3.949,.33,6.62,.16,k%2?0x78331f:0x71321f)
        for(let h of [.43,2.26,4.51,6.26]){
          box(mid,h,j*3.823,3.768,.17,.121,0x4b3024)
          for(let k=0;k<7;k++)orb(mid+(k-3)*.528,h,j*3.754,.051,.055,.059,0xbb8f4f,5,2)
        }
        box(mid+a*1.83,3.35,j*3.925,.25,6.77,.34,0x462f23)
        box(mid-a*1.83,3.35,j*3.925,.21,6.77,.27,redWood)
      }
      for(let h of [.23,.64])rod(-xAt(h),h,e*j,xAt(h),h,e*j,.1,0x987e5c)
    }
    box(0,7.265,0,13.21,.18,8.79,stain)
    for(let k=-4;k<=4;k++)box(k*1.56,7.003,0,.38,.44,8.55,stain)
    for(let j of [-1,1]){
      // Door frames are square, with a narrow strip of vertical boards above the lintel.
      for(let i of [-1,1]){
        box(j*6.73,3.584,i*4.225,.48,7.18,.45,0x60321f)
        rod(j*7.74,0,i*4.52,j*6.61,7.47,i*4.52,.213,0xc4a376)
        box(j*6.745,.287,i*4.24,.63,.61,.61,stone)
        rod(j*6.91,6.36,i*4.26,j*6.81,7.043,i*3.62,.126,wood)
      }
      box(j*6.695,7.477,0,.161,.81,8.865,stain)
      for(let k=-20;k<=20;k++)box(j*6.805,7.48,k*.205,.102,.638,.088,tan)
      for(let h of [7.032,7.821]){
        box(j*(xAt(h)+.261),h,0,.407,.24,9.346,0xa7774d)
        box(j*(xAt(h)+.348),h+.148,0,.35,.062,9.538,0x67432b)
      }
      for(let i of [-1,1]){
        box(j*6.82,7.412,i*4.398,.45,1.202,.212,tan)
        rod(j*6.792,7.96,i*4.3,j*6.841,7.79,i*5.01,.104,stain)
        for(let h of [.292,.61])box(j*xAt(h),h,i*(e+u)*.5,.3,.22,e-u,0x86735f)
      }
    }
    box(0,Y-.22,0,12.98,.31,2*e+.12,0x8e795b)
    box(0,Y-.047,0,13.37,.094,2*e+.37,ground)
    for(let k=-6;k<=6;k++){
      box(k*.979,Y+.009,0,.949,.018,2*e-.18,tint(0xb49d78,r(.95,1.07)))
    }
    for(let i of [-1,1]){
      group(i*6.39,Y,0,p/2,1,()=>rail(0,.013,0,2*e,wood,1.055))
      for(let k=-6;k<=6;k++)box(i*6.53,Y-.257,k*2.065,.422,.2,.198,stain)
    }
    house(0,0,13.44,8.16,p/2,{base:Y,tower:true,levels:2,fine:true,roof:0x535955})
    // A narrower flight links the flat terrace to the central doorway above.
    function stairs(z,y,run,rise,count,half,signum,high=false){
      let f=signum,dr=run/count,dh=rise/count
      for(let k=0;k<count;k++){
        let top=y-dh*k,h=high?.203:top
        box(0,top-.5*h,f*(z+(k+.5)*dr),half*2,h,dr+.006,high?wood:(k%2?0xaf8c60:0xa8865e))
        box(0,top+.012,f*(z+(k+.5)*dr),2*half+.027,.046,dr-.01,tint(high?0xb98953:0xc2a173,r(.956,1.045)))
      }
      for(let i of [-1,1]){
        let xx=i*(half-.06),end=z+run
        rod(xx,y-.092,z*f,xx,y-rise-.092,end*f,.176,high?stain:0x877156)
        for(let h of [.264,.872])rod(xx,y+h,z*f,xx,y-rise+h,end*f,h>.6?.078:.062,wood)
        for(let k=0;k<=count;k++){
          let h=y-k*dh
          if(k%3===0||k===count){
            box(xx,h+.452,f*(z+k*dr),.104,1.096,.112,stain)
            box(xx,h+1.04,f*(z+k*dr),.17,.078,.17,tan)
          }
        }
        if(!high){
          let x=i*(half+.009)
          quad([x,y-.054,z*f],[x,y-rise,end*f],[x,-.008,end*f],[x,-.008,z*f],0xa18762)
        }
      }
    }
    for(let j of [-1,1]){
      stairs(7.96,tY,3.998,2.55,14,1.108,j,true)
      stairs(e,Y,15.69,Y,49,1.498,j)
      rail(3.96,Y+.01,j*e,4.87,wood,1.066)
      rail(-5.957,Y+.01,j*e,.86,wood,1.066)
      // Earthen city walls are substantially lower than the stone-faced gate.
      // They join the platform beside the stair, leaving a continuous footway.
      let last
      for(let l=0;l<=34;l++){
        let z=e+2.054*l,k=max(0,1-l/8),h=5.04+(Y-5.04)*k
        const row=[
          [-6.72,0,j*z],[-5.47,h,j*z],[-2.11,h,j*z],[-1.63,0,j*z]
        ]
        if(last){
          for(let i=0;i<3;i++)quad(last[i],last[i+1],row[i+1],row[i],i===1?0xb89f76:0xab8d62)
          for(let a of [1,2]){
            let b=last[a],c=row[a]
            for(let q of [0,.41,.82]){
              rod(b[0],b[1]+q,b[2],c[0],c[1]+q,c[2],q>.6?.26:.308,q>.6?0x867353:0x9c7d59)
            }
            for(let q=0;q<7;q++){
              let y=.037+q*.109+r(-.018,.036),t=a===1?0:3
              let pt=(v,u,d)=>[(1-u)*v[t][0]+u*v[a][0]+(a===1?-.01:.01),u*v[a][1],v[t][2]+d]
              quad(pt(last,y,0),pt(row,y,0),pt(row,y+.084,0),pt(last,y+.084,0),tint(0xab8d62,r(.95,1.04)))
            }
          }
        }
        last=row
      }
      quad(...last,0x967954)
    }
  })
  // The wooden crossing has two pier pairs and a smooth raised carriageway.
  function deck(u){return .06+.26*(1-(u/6.36)**2)}
  group(-119,0,0,0,1,()=>{
    for(let i of [-1,1]){
      let x=3.21*i
      for(let z of [-4,-2,0,2,4]){
        post(x,-1.535,z,1.58,.187,stain,.182,7)
        for(let j of [-1,1])rod(x,-1.01,z,x+j*.914,-.109,z,.087,wood)
      }
      box(x,-.118,0,.28,.279,9.41,wood)
    }
    for(let k=0;k<32;k++){
      let x=(k-16)*.4,u=x+.393,y=deck(x),v=deck(u)
      quad([x,y,-4.62],[u,v,-4.62],[u,v,4.62],[x,y,4.62],tint(0xb48756,r(.915,1.066)))
      for(let j of [-1,1])box(x+.2,(v+y)/2-.068,j*4.61,.387,.136,.075,0x775137)
    }
    for(let z of [-4.2,-2.5,0,2.5,4.2]){
      for(let k=0;k<8;k++){
        let x=1.6*(k-4),n=x+1.6
        rod(x,deck(x)-.192,z,n,deck(n)-.192,z,.189,stain)
        if(abs(z)<4)continue
        for(let h of [.22,.84])rod(x,deck(x)+h,z,n,deck(n)+h,z,.077,wood)
        rod(x,deck(x)+.21,z,x+.47,deck(x)+.84,z,.055,cedar)
        rod(n,deck(n)+.21,z,n-.47,deck(n)+.84,z,.055,cedar)
      }
      if(abs(z)>4)for(let k=-4;k<=4;k++){
        let x=1.6*k
        box(x,deck(x)+.522,z,.145,1.108,.146,stain)
        box(x,deck(x)+1.058,z,.19,.082,.19,cedar)
      }
    }
  })
  for(let i of [-1,1]){
    for(let [x,z,s,type] of [[-130.65,12.96,1.21,'bare'],[-129.54,22,1.43,'willow'],[-132.5,35,1.56,''],[-126.95,31,1.05,'bare'],[-128.7,47,1.57,'willow'],[-138.15,29.5,1.22,'bare'],[-138.68,35,1.3,''],[-142.07,41,1.15,'willow'],[-110.03,14,.97,'bare'],[-111.2,27,1.05,'willow']])
      tree(x+r(-.48,.48),z*i,s,type)
    for(let x of [-125.24,-112.67]){
      for(let k=0;k<20;k++){
        let z=i*(6.39+r(.35,48)),u=x+r(-.287,.238)
        for(let t=0;t<12;t++){
          let a=r(0,T),m=r(.074,.48),b=sin(a)*m,c=cos(a)*m
          tri([u+b,.004,z+c],[u+b+.071,.004,z+c+.073],[u+2*b,r(.28,.79),z+1.5*c],pick(grass))
        }
      }
    }
  }
  // Camels head out of the city. The nearest camel is already clear of the lintel.
  let muzzles=[],gait=[]
  for(let l=0;l<6;l++){
    let x=-156.63+l*4.154,z=.264+.394*sin(l*.935)
    const head=animal(x,.06,z,p/2+.059*sin(l),true,1.03+.04*cos(l),{pack:true})
    muzzles.push(head||[x+1.522,2.45,z]);gait.push([x,1.965,z+.54])
  }
  for(let l=0;l<5;l++){
    let a=muzzles[l],b=gait[l+1],m=[(a[0]+b[0])/2,1.912,b[2]]
    beam(a,m,.018,dark);beam(m,b,.018,dark)
  }
  let leader=human(-133.27,.05,-1.11,p/2-.291,'lead',blue)
  if(leader)beam(muzzles[5],leader[1],.019,stain)
  let rear=human(-158.54,.05,1.11,p/2,'lead',0x78513c)
  if(rear)beam(gait[0],rear[0],.021,stain)
  for(let [x,z,a,m] of [
    [-154.48,-2.2,-1.2,'porter'],[-151.85,2.25,2.7,'look'],[-149.62,3.12,-1,'scholar'],
    [-146.5,-2.5,1,''],[-142.32,2.47,1.6,'pole'],[-138.08,-2.52,-1.67,'woman'],[-136.82,-2.369,-1.4,'child'],
    [-132.52,2.44,-2.257,'monk'],[-131.56,1.84,-1.31,'look'],[-130.373,-3.23,-.23,'vendor'],[-130.86,-2.18,2.61,'merchant'],
    [-128.98,-4.76,1.1,'farmer'],[-128.07,.524,1.57,'pole'],[-127.56,3.72,3.15,'woman'],
    [-125.38,-3.25,-1.43,'bow'],[-124.38,3.16,.04,'look'],[-123.53,3.37,.6,'point'],
    [-122.05,-3.46,3.14,'look'],[-121.184,-3.51,-2.76,'scholar'],[-120.47,3.4,.35,'woman'],
    [-118.99,2.47,1.53,'pole'],[-117.91,-3.56,3.03,'look'],[-116.573,3.46,.25,'look'],[-115.67,2.646,-1.1,'child'],
    [-115.233,-2.87,-1.58,'bow'],[-111.07,3.11,-.13,'umbrella'],[-110.177,3.18,.82,'merchant']
  ])human(x,abs(x+119)<6.4?deck(x+119):.05,z,a,m)
  group(-123.44,deck(-4.44),-.663,0,1,()=>cart(0,0,p/2,true,{ox:true}))
  animal(-128.44,.055,-2.2,-p/2,false,.86,{donkey:true,pack:true})
  animal(-114.56,deck(4.44),.26,-p/2,false,1.044,{rider:'scholar'})
  for(let k=0;k<3;k++)basket(-130.53+k*.736,.057,-4.139,.886)
}
