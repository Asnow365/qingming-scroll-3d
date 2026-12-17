import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'

const {min,max,abs,sin,cos,PI}=Math
const sat=n=>min(1,max(0,n))
const ease=t=>sat(t)**2*(3-2*sat(t))

// Both the offline HTML and the network viewer read the exact same GLBs.
// Do not keep decoded buffers and blob URLs alive when the user just views the map.
export function modelBytes(name){
 const encoded=document.getElementById(name+'Data').textContent.trim()
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(encoded)
 const raw=atob(encoded),bytes=new Uint8Array(raw.length)
 for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
 return bytes
}

// Sample the real blade joint after the mixer. Each slice has a root, a tip and
// a timestamp. Slots are discarded, rather than bridged, after a cut or teleport.
function swordRibbon(joint,white){
 const count=36,horizon=white?.208:.174
 const position=new T.BufferAttribute(new Float32Array(count*6),3).setUsage(T.DynamicDrawUsage)
 const uv=new T.BufferAttribute(new Float32Array(count*4),2).setUsage(T.DynamicDrawUsage)
 const geo=new T.BufferGeometry(),index=[]
 for(let i=0;i<count-1;i++){
  const j=2*i
  index.push(j,j+1,j+2,j+1,j+3,j+2)
 }
 geo.setAttribute('position',position);geo.setAttribute('uv',uv);geo.setIndex(index)
 const ribbon=new T.Mesh(geo,new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{hue:{value:white?new T.Vector3(.60,.78,1):new T.Vector3(.1,.93,.73)}},
  vertexShader:`varying vec2 s;void main(){s=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 s;uniform vec3 hue;
    void main(){
     float age=1.-s.y,tip=s.x;
     float line=1.-smoothstep(.001,.018,abs(tip-.984));
     float silk=.5+.5*sin(tip*96.+age*3.);
     float fall=pow(age,1.6)*smoothstep(.0,.63,tip);
     gl_FragColor=vec4(mix(hue,vec3(1.,.995,.884),.83*line),fall*(.035+tip*tip*.45+silk*.05+.68*line));
    }`
 }))
 ribbon.name='流光';ribbon.frustumCulled=false;ribbon.visible=false
 const samples=[]
 let lastId=-1
 function update(t,cue){
  if(!joint||!cue||cue.id!==lastId||samples.length&&t-samples[0].t>.25)samples.length=0
  lastId=cue?.id
  if(!joint||!cue||!['Slash','Spin','Guard'].includes(cue.name)){ribbon.visible=false;return}
  const blade=joint.matrixWorld
  const root=new T.Vector3(0,0,.15).applyMatrix4(blade)
  const tip=new T.Vector3(0,0,1.016).applyMatrix4(blade)
  const prev=samples[0]
  if(!prev||t-prev.t>=1/150)samples.unshift({root,tip,t})
  if(samples.length>count)samples.pop()
  while(samples.length&&t-samples.at(-1).t>horizon)samples.pop()
  const active=samples.length>1&&tip.distanceToSquared(samples.at(-1).tip)>.013
  ribbon.visible=active
  if(!active)return
  for(let i=0;i<samples.length;i++){
   const p=samples[i],k=i*2,age=sat((t-p.t)/horizon)
   position.setXYZ(k,p.root.x,p.root.y,p.root.z)
   position.setXYZ(k+1,p.tip.x,p.tip.y,p.tip.z)
   uv.setXY(k,0,age);uv.setXY(k+1,1,age)
  }
  position.needsUpdate=uv.needsUpdate=true
  geo.setDrawRange(0,(samples.length-1)*6)
 }
 return {ribbon,update}
}

// The source textures are sRGB. Three samples them in linear space, but our
// city render target stores display RGB. Encode once before the common pass.
function dress(material,floor,u,shadow){
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{floorQ:floor.position,gradeQ:floor.grade})
  shader.vertexShader='uniform vec3 floorQ; uniform vec2 gradeQ; varying vec3 qWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   qWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   vec3 offset=qWorld-floorQ;
   qWorld.y+=dot(offset.xz,gradeQ)*(1.-smoothstep(.055,.64,offset.y));
   vec4 mvPosition=viewMatrix*vec4(qWorld,1.);
   gl_Position=projectionMatrix*mvPosition;
  `)
  if(!shadow){
   Object.assign(shader.uniforms,{nightQ:u.night,statSun:u.lightM,statDepth:u.depth,actorShadow:u.actorShadow,actorSun:u.actorSun})
   shader.fragmentShader=`
    uniform float nightQ;
    uniform mat4 statSun,actorSun;
    uniform sampler2D statDepth,actorShadow;
    varying vec3 qWorld;
   `+shader.fragmentShader.replace('#include <colorspace_fragment>',`
    vec3 s=(statSun*vec4(qWorld,1.)).xyz*.5+.5;
    float shade=step(texture2D(statDepth,s.xy).r,s.z-.00024);
    vec3 ac=(actorSun*vec4(qWorld,1.)).xyz*.5+.5;
    float cloth=0.;
    if(max(abs(ac.x-.5),abs(ac.y-.5))<.497){
     for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++)
      cloth+=step(texture2D(actorShadow,ac.xy+vec2(float(i),float(j))*.0014).r,ac.z-.00094);
    }
    gl_FragColor.rgb*=1.-shade*.26-cloth*.022;
    float rim=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.);
    gl_FragColor.rgb+=rim*mix(vec3(.067,.063,.046),vec3(.067,.168,.27),nightQ);
    gl_FragColor=sRGBTransferOETF(gl_FragColor);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(.97,.909,.81),vec3(.19,.313,.428),nightQ),.028+.38*smoothstep(9.,24.,length(vViewPosition)));
   `)
  }
 }
 material.customProgramCacheKey=()=>shadow?'blade-depth':'blade-silk'
}

// Crossfade clips in pose space. Sample walk/run at a common *distance* phase
// to keep the planted foot stable when the user changes speed mid-stride.
function animate(gltf,white,u){
 const pivot=new T.Group(),rig=gltf.scene
 pivot.name=white?'姐姐 · 小白':'妹妹 · 小青'
 pivot.add(rig);pivot.visible=false
 const floor={position:{value:pivot.position},grade:{value:new T.Vector2()}}
 const depth=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
 dress(depth,floor,u,true)
 const outfits=new Set()
 rig.traverse(o=>{
  if(!o.isMesh)return
  o.frustumCulled=false
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(outfits.has(m))continue
   outfits.add(m)
   if(m.map)m.map.anisotropy=4
   dress(m,floor,u,false)
  }
 })
 const sword=swordRibbon(rig.getObjectByName('Blade'),white)
 const mixer=new T.AnimationMixer(rig),clips={}
 for(const clip of gltf.animations){
  const key=clip.name.split(/\s+/).at(-1)
  const action=mixer.clipAction(clip)
  action.play();action.paused=true;clips[key]=action
 }
 for(const key of ['Idle','Walk','Run','Wave','Salute','Slash','Spin','Guard']){
  if(!clips[key])throw new Error(pivot.name+' 缺少骨骼动作 '+key)
 }
 function update(pose,t){
  pivot.position.set(pose.x,pose.y,pose.z)
  pivot.rotation.y=pose.dir
  floor.grade.value.set(pose.slopeX||0,pose.slopeZ||0)
  const phase=(pose.phase||0)/(2*PI),walking=pose.amount||0,running=pose.run||0
  const cue=pose.move
  let strength=0
  if(cue){
   const duration=clips[cue.name].getClip().duration
   strength=ease(min(cue.elapsed/.134,(duration-cue.elapsed)/.172))
  }
  for(const [name,motion] of Object.entries(clips)){
   const span=motion.getClip().duration
   let weight=0
   if(name==='Idle'){weight=1-walking;motion.time=(t+(white?1.31:0))%span}
   if(name==='Walk'){weight=walking*(1-running);motion.time=phase*span}
   if(name==='Run'){weight=walking*running;motion.time=phase*span}
   weight*=1-strength
   if(cue?.name===name){weight=strength;motion.time=min(span,cue.elapsed)}
   motion.setEffectiveWeight(weight)
  }
  mixer.update(0)
  pivot.updateMatrixWorld(true)
  sword.update(t,cue)
 }
 return {pivot,depth,update,sword}
}

export function sisters(u,target,notify){
 const cast=new T.Scene(),effects=new T.Scene()
 const hemi=new T.HemisphereLight(),key=new T.DirectionalLight(),rim=new T.DirectionalLight(),fill=new T.DirectionalLight()
 cast.add(hemi,key,rim,fill)
 key.position.copy(u.sunD.value);rim.position.set(.68,.48,-.96)
 const lamp=new T.OrthographicCamera(-4,4,4,-4,.1,26)
 const shade=target(768,768)
 u.actorShadow={value:shade.depthTexture}
 u.actorSun={value:new T.Matrix4()}
 const people={},loading=new Set()
 let current=null
 async function ensure(name){
  if(people[name]||loading.has(name))return
  loading.add(name)
  try{
   const gltf=await new GLTFLoader().parseAsync(modelBytes(name).buffer,'')
   const person=animate(gltf,name==='Xiaobai',u)
   people[name]=person
   cast.add(person.pivot);effects.add(person.sword.ribbon)
   step(current);notify()
  }catch(e){
   console.error('角色读取失败',name,e)
   notify((name==='Xiaobai'?'小白':'小青')+'载入失败，请刷新后重试')
  }
 }
 function step(pose){
  current=pose
  if(pose){ensure('Xiaoqing');if(pose.elder.distance<23)ensure('Xiaobai')}
  for(const [name,actor] of Object.entries(people)){
   const p=name==='Xiaoqing'?pose:pose?.elder
   actor.pivot.visible=!!p&&!(p.distance>22)
   if(actor.pivot.visible)actor.update(p,pose.time)
   else actor.sword.ribbon.visible=false
  }
 }
 function illuminate(night,camera){
  hemi.color.setHex(night?0xb4d4ff:0xfff9ee);hemi.groundColor.setHex(night?0xe4a984:0xdac0a9)
  hemi.intensity=night?1.27:1.61
  key.color.setHex(night?0xa0ceff:0xffefd6);key.intensity=night?1.76:1.93
  rim.intensity=night?2.61:1.11;rim.color.setHex(night?0x7dbbff:0xcbe4ff)
  fill.intensity=night?.84:.71;fill.color.setHex(night?0xffc189:0xfff8ef)
  fill.position.set(0,.22,1).applyQuaternion(camera.quaternion)
 }
 function project(R,center){
  lamp.position.copy(center).addScaledVector(u.sunD.value,13)
  lamp.lookAt(center);lamp.updateMatrixWorld()
  u.actorSun.value.multiplyMatrices(lamp.projectionMatrix,lamp.matrixWorldInverse)
  R.setRenderTarget(shade);R.clear();R.autoClear=false
  const present=Object.values(people).filter(x=>x.pivot.visible)
  for(const actor of present){
   for(const other of present)other.pivot.visible=other===actor
   cast.overrideMaterial=actor.depth
   R.render(cast,lamp)
  }
  for(const actor of present)actor.pivot.visible=true
  cast.overrideMaterial=null;R.autoClear=true
 }
 return {step,illuminate,project,cast,effects}
}

// Window and lantern positions are measured in the actual timber geometry.
// A small ground-plane irradiance map keeps their falloff independent of zoom.
export function festival(u){
 const w=1024,h=320,energy=new Float32Array(w*h)
 function glow(x,z,power){
  const a=x*2+w/2,b=z*2+h/2
  for(let j=max(0,Math.floor(b)-13);j<min(h,b+14);j++){
   for(let i=max(0,Math.floor(a)-13);i<min(w,a+14);i++){
    const d=(i+.5-a)**2+(j+.5-b)**2
    if(d<169)energy[j*w+i]+=power*(1-d/169)**2/(1+d*.09)
   }
  }
 }
 const silk=0xcb3921,ring=0xe45426,windows=new Set([0x533928,0x684b32,0xc79b60,0x48352b])
 function measure(p,c){
  for(let i=0,j=0;i<p.length;i+=9,j+=12){
   if(c[j+3]!==0)continue
   const color=(c[j]<<16)+(c[j+1]<<8)+c[j+2]
   const code=color===silk?12:color===ring?13:windows.has(color)?11:0
   if(!code)continue
   c[j+3]=c[j+7]=c[j+11]=code
   if(code===12)glow(p[i],p[i+2],.019)
   if(code===11)glow((p[i]+p[i+6])*.5,(p[i+2]+p[i+8])*.5,.092)
  }
 }
 function build(material){
  const p=[],c=[]
  // Spin a pleated paper shell, ferrules and hanging tassel about each post.
  function lathe(x,y,z,rows,scale=1){
   for(let j=1;j<rows.length;j++){
    const [a,r,code]=rows[j-1],[b,s]=rows[j]
    const edge=(i,q,v)=>[x+v*scale*cos(i*PI/8),y+q*scale,z+v*scale*sin(i*PI/8)]
    for(let i=0;i<16;i++){
     const L=edge(i,a,r),R=edge(i+1,a,r),H=edge(i,b,s),K=edge(i+1,b,s)
     p.push(...L,...H,...R,...R,...H,...K)
     const tint=code===14?[103,54,28]:code===13?[236,154,67]:[239,72+(i%2)*19,25]
     for(let k=0;k<6;k++)c.push(...tint,code)
    }
   }
  }
  function pendant(x,y,z,s,top){
   glow(x,z,1.06*s)
   lathe(x,y,z,[[-.52,.019,14],[-.324,.019,13],[-.311,.118,14],[-.27,.121,12],
    [-.204,.17,12],[-.117,.218,12],[0,.239,12],[.117,.218,12],[.204,.17,12],
    [.27,.121,14],[.312,.119,13],[.323,.011,14],[top/s,.011]],s)
  }
  for(const side of [-1,1]){
   for(let j=-7;j<=7;j+=2){
    const z=j*2.375,y=6.07-5.95*(z/19)**2
    const arch=x=>[.9492354*x*side-.3145666*z,.3145666*x*side+.9492354*z]
    const [x0,z0]=arch(4.33),[x1,z1]=arch(4.84),[x2,z2]=arch(5)
    lathe(x0,y,z0,[[1,.049,14],[2.23,.045]])
    for(const k of [2.11,-.26]){
     const h=y+k
     for(let i=0;i<8;i++){
      const tip=(x,z,t)=>[x+.31457*.054*cos(t*PI/4),h+.054*sin(t*PI/4),z-.94923*.054*cos(t*PI/4)]
      const a=tip(x0,z0,i),b=tip(x2,z2,i),d=tip(x0,z0,i+1),e=tip(x2,z2,i+1)
      p.push(...a,...b,...d,...d,...b,...e)
      for(let q=0;q<6;q++)c.push(103,54,28,14)
     }
    }
    pendant(x1,y+1.556,z1,1.063,.554)
    pendant(x1,y-.804,z1,.81,.544)
   }
   for(const j of [-1,1]){
    pendant(-141+7.61*side,6.13,3.25*j,1.65,1.52)
    pendant(-141+3.12*side,5.65,3.01*j,1.31,1.32)
   }
  }
  const tex=new T.DataTexture(Uint8Array.from(energy,e=>Math.round(255*e/(1+e))),w,h,T.RedFormat)
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  u.lampMap={value:tex}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('pigment',new T.Uint8BufferAttribute(c,4,true))
  g.setAttribute('coord',new T.BufferAttribute(new Int16Array(p.length/3*2),2))
  g.computeBoundingBox()
  const lamps=new T.Mesh(g,material)
  lamps.name='虹桥与城门 · 夜灯';lamps.visible=false
  return lamps
 }
 return {build,measure}
}

// The lunar disc and the distant clouds are fixed in world space. The same
// mesh is projected into the reflected view, so the moon also breaks on water.
export function sky(u){
 const m=new T.ShaderMaterial({depthWrite:false,side:T.DoubleSide,uniforms:u,
  vertexShader:`varying vec3 lineOfSight;
   void main(){
    lineOfSight=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
    gl_Position=vec4(position.xy,1.,1.);
   }`,
  fragmentShader:`
   uniform vec3 moonAxis,fog;
   varying vec3 lineOfSight;
   float hashSky(vec2 p){
    vec3 v=fract(vec3(p.xyx)*.1031);
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
   }
   float mist(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hashSky(i),hashSky(i+vec2(1.,0.)),f.x),mix(hashSky(i+vec2(0.,1.)),hashSky(i+1.),f.x),f.y);
   }
   void main(){
    vec3 v=normalize(lineOfSight);
    float r=distance(moonAxis,v);
    vec3 c=mix(fog,vec3(.022,.065,.151),smoothstep(-.04,.49,v.y));
    vec2 skyPlane=v.xz/(.73+abs(v.y));
    vec2 cell=skyPlane*144.;
    float star=smoothstep(.978,.999,hashSky(floor(cell)));
    c+=vec3(.75,.86,1.)*star*(1.-smoothstep(.012,.15,length(fract(cell)-.5)))*smoothstep(.025,.19,v.y);
    c+=vec3(.26,.50,.62)*(.6*exp(-r*4.9)+.72*exp(-r*20.));
    vec2 q=vec2(v.x+.33*v.z,v.y)*85.;
    float marble=mist(q)*.67+mist(q*2.7)*.22+mist(q*6.)*.11;
    float a=max(fwidth(r),.0003);
    c=mix(c,vec3(.899,.927,.934)+marble*.162,1.-smoothstep(.051-a,.051+a,r));
    vec2 cloud=skyPlane*vec2(4.,13.);
    float w=.61*mist(cloud)+.28*mist(cloud*2.4)+.11*mist(cloud*5.8);
    c=mix(c,vec3(.31,.449,.563)+.28*exp(-r*5.),.46*smoothstep(.43,.89,w)*smoothstep(-.02,.1,v.y));
    gl_FragColor=vec4(c,1.);
   }`
 })
 const dome=new T.Mesh(new T.PlaneGeometry(2,2),m)
 dome.frustumCulled=false;dome.visible=false;dome.renderOrder=99
 return dome
}
