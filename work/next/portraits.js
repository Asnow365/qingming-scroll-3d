import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'

const people = {
  qing: {name:'小青', file:'Xiaoqing.glb', route:'walk-qing', enter:'小青登桥',
    line:'青衣拂水，剑尖先挑起一线月光。小青侧过脸，等姐姐出招。'},
  bai: {name:'小白', file:'Xiaobai.glb', route:'reunion', enter:'姐妹重逢',
    line:'白袖轻垂，长剑横在身前。小白向妹妹一颔首，便是约定的起手式。'}
}
const actions = [
  ['Idle','静立'], ['Walk','缓行'], ['Run','疾跑'], ['Wave','挥手'],
  ['Salute','行礼'], ['Guard','守势'], ['Slash','斩击'], ['Spin','回旋']
]
const $ = id => document.getElementById(id)
const all = sel => Array.from(document.querySelectorAll(sel))
const stage=$('stage'), viewport=$('viewport'), scrub=$('scrub')
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const local=['file:','blob:'].includes(location.protocol)
const objects=new Map(), requests=new Map(), files=new Map()
let renderer,scene,camera,control,shadow,software=false
let current,selected,action,shot='wide',clip='Idle',playing=!reduce,rotating=false,rate=1
let seq=0,queued=0,previous=0,needsFit=true,lost=false
let width=0,height=0,blinkTime=Infinity
// Preview overrides are transient. The mixer owns the actual animated pose.
const digits=['Index','Middle','Ring','Pinky','Thumb']
const savedPosition=new T.Vector3(),rotationTarget=new T.Quaternion(),axisZ=new T.Vector3(0,0,1)
const digitAngle=new T.Euler(0,0,0,'ZYX')
function prepareDetails(bones){
  const rests={}
  for(const [name,bone] of Object.entries(bones)){
    if(!/^(Brow|Smile|Lid|LowerLid|Index|Middle|Ring|Pinky|Thumb)/.test(name))continue
    rests[name]={rest:bone.position.clone(),position:new T.Vector3(),quaternion:new T.Quaternion()}
  }
  return rests
}
function customPose(actor,smile,frown,blink,curl,hand){
  const {bones,rests,unit}=actor
  const changed=[]
  function edit(key){
    const bone=bones[key],slot=rests[key]
    slot.position.copy(bone.position);slot.quaternion.copy(bone.quaternion)
    changed.push(key)
    return bone
  }
  function move(key,x,y,z,blend){
    const b=edit(key),rest=rests[key].rest
    b.position.lerp(savedPosition.set(x,y,z).multiplyScalar(unit).add(rest),blend)
    return b
  }
  // Interpolate toward the same maximum excursions used in the film. Do not double
  // up an eyelid closure or a brow contraction already present in an action clip.
  for(const [suffix,s] of [['_L',1],['_R',-1]]){
    if(smile)move('Smile'+suffix,s*.00104,.0027,.00041,smile)
    if(smile||frown){
      const k=Math.max(smile*.7,frown)
      const tension=(.143*frown-.035*smile)/Math.max(.001,k)
      const b=move('Brow'+suffix,0,(.0014*smile-.0019*frown)/Math.max(.001,k),-.00028*frown,k)
      b.quaternion.slerp(rotationTarget.setFromAxisAngle(axisZ,s*tension),k)
    }
    if(blink){
      move('Lid'+suffix,0,-.0047,.00031,blink)
      move('LowerLid'+suffix,0,.00275,.00024,blink)
    }
  }
  if(curl){
    const closed=curl>0,right=hand==='sword',suffix=right?'_R':'_L'
    for(let i=0;i<digits.length;i++){
      const thumb=i===4
      for(let j=0;j<3;j++){
        const key=digits[i]+(j+1)+suffix
        const b=edit(key)
        // Keep the wrist, blade, palm and thumb base attached. The sword hand only
        // varies pressure. The free hand can open or form a rounded fist.
        if(right){
          const offset=thumb?[.064,.088,.082]:[.056,.125,.09]
          b.rotateZ(offset[j]*curl*(closed?.77:1.36))
        }else{
          digitAngle.setFromQuaternion(b.quaternion,'ZYX')
          const target=closed?
            (thumb?[.32,.49,.49]:[.94+.044*i,1.19+.017*i,.74+.02*i]):
            (thumb?[.07,.064,.048]:[.02,.026,.017])
          digitAngle.z=-target[j]
          if(j===0)digitAngle.y=thumb?(closed?.31:-.045):(i-1.4)*(closed?.008:.088)
          b.quaternion.slerp(rotationTarget.setFromEuler(digitAngle),Math.abs(curl))
        }
      }
    }
  }
  return ()=>{
    for(const key of changed){
      const slot=rests[key],b=bones[key]
      b.position.copy(slot.position);b.quaternion.copy(slot.quaternion)
    }
  }
}
function clearDetails(){
  blinkTime=Infinity
  for(const id of ['smile','frown','curl'])$(id).value='0'
}
function details(){
  clearDetails()
  const face=shot==='face',wide=shot==='wide',right=shot==='sword'
  document.body.classList.toggle('detail',!wide)
  $('expression').hidden=wide;$('verse').hidden=!wide
  $('cheek').hidden=$('brows').hidden=!face
  $('palm').hidden=$('directions').hidden=face
  $('gripName').textContent=right?'握剑':'左手'
  $('directions').textContent=right?'向左放松手指，向右握紧剑柄。':'向左舒展五指，向右收拢掌心。'
}
const anchor=new T.Vector3(),ref=new T.Vector3(),difference=new T.Vector3()
const title=(id,name)=>{$(id).title=name;$(id).setAttribute('aria-label',name)}
const press=(key,value)=>all('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)))
function notice(text='',retry=false,browse=false){
  $('load').hidden=!text
  $('msg').textContent=text
  $('retry').hidden=!retry
  $('browse').hidden=!browse
}
function enabled(ok){
  for(const el of all('.actions button,.deck button,.views button,#expression button,#expression input,#orbit,#reset,#scrub'))el.disabled=!ok
}
function response(){
  title('pause',playing?'暂停动作':'播放动作')
  $('pause').querySelector('path').setAttribute('d',playing?'M5 4h5v16H5zm9 0h5v16h-5z':'M4 2L22 12 4 22Z')
  $('orbit').setAttribute('aria-pressed',String(rotating))
}
function timing(){
  if(!action)return
  const t=action.time,d=action.getClip().duration
  scrub.max=String(d)
  scrub.value=String(t)
  scrub.style.setProperty('--p',String(100*t/d)+'%')
  $('clock').textContent=t.toFixed(2)+' / '+d.toFixed(2)
}
function dust(){
  let seed=12461
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const frag=document.createDocumentFragment()
  for(let i=0;i<63;i++){
    const star=document.createElement('i')
    const size=1.1+1.4*random()
    Object.assign(star.style,{width:size+'px',height:size+'px',opacity:.14+random()*.56,left:1+98*random()+'%',top:3+91*random()+'%'})
    frag.append(star)
  }
  document.querySelector('.dust').append(frag)
}
function setup(){
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.setClearColor(0,0)
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
  software=!!debug&&/swiftshader|llvmpipe|software|lavapipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  renderer.domElement.setAttribute('aria-label','可旋转三维人物，拖动旋转，双指或滚轮缩放')
  viewport.append(renderer.domElement)
  scene=new T.Scene()
  camera=new T.PerspectiveCamera(29,1,.022,36)
  control=new OrbitControls(camera,renderer.domElement)
  control.enablePan=false
  control.minPolarAngle=.18;control.maxPolarAngle=Math.PI-.18
  control.zoomSpeed=.78
  control.addEventListener('start',()=>{rotating=false;response()})
  control.addEventListener('change',request)
  scene.add(new T.HemisphereLight(0xfffaf4,0xd6aa88,1.54))
  const light=(c,p,...xyz)=>{
    const d=new T.DirectionalLight(c,p)
    d.position.set(...xyz);scene.add(d)
  }
  light(0xffefd9,1.63,-1.7,2.5,3.7)
  light(0xc1eaff,2.36,1.25,2.3,-2.4)
  light(0x9ddace,.46,1.7,.2,1.25)
  const softness=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){float r=dot(v,v);gl_FragColor=vec4(.01,.044,.055,.39*exp(-6.*r)+.4*exp(-33.*r));}'
  })
  shadow=new T.Mesh(new T.PlaneGeometry(2.16,1.55),softness)
  shadow.rotation.x=-Math.PI*.5
  scene.add(shadow)
  new ResizeObserver(resize).observe(viewport)
  renderer.domElement.addEventListener('webglcontextlost',e=>{
    e.preventDefault();lost=true;enabled(false)
    notice('三维画面已暂停，重新载入后可继续观看。',true)
  })
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
    lost=false;notice();enabled(!!current);request()
  })
  resize()
}
function resize(){
  width=viewport.clientWidth;height=viewport.clientHeight
  if(!width||!height)return
  const ratio=Math.min(devicePixelRatio,2,Math.sqrt((software?460000:1810000)/(width*height)))
  renderer.setPixelRatio(ratio)
  renderer.setSize(width,height,false)
  camera.aspect=width/height
  // Place the character a little higher than centre, keeping the feet clear of the controls.
  const lift=Math.min(height*.07,width>650?32:22)
  camera.setViewOffset(width,height,0,lift,width,height)
  needsFit=true
  request()
}
function request(){
  if(!queued&&!lost&&!document.hidden)queued=requestAnimationFrame(draw)
}
function frameTarget(){
  const b=current.bones
  if(shot==='face'){
    b.Lid_L.getWorldPosition(anchor)
    b.Lid_R.getWorldPosition(ref)
    anchor.lerp(ref,.5);anchor.y-=.012
  }else if(shot==='sword'){
    b.Blade.getWorldPosition(anchor)
  }else if(shot==='free'){
    b.Middle2_L.getWorldPosition(anchor);b.Hand_L.getWorldPosition(ref)
    anchor.lerp(ref,.37)
  }else{
    const centre={Salute:1.14,Slash:1.24,Spin:1.05,Guard:1.1}[clip]||.915
    anchor.set(0,centre,0)
  }
}
function compose(){
  frameTarget()
  if(needsFit){
    const wide=shot==='wide', face=shot==='face'
    shadow.visible=wide
    const [h,w]=({Salute:[2.52,2.55],Slash:[2.83,3.1],Spin:[2.52,3.17],Guard:[2.58,3.25]})[clip]||[2.03,1.93]
    const extra=Math.min(.32,(width>650?92:76)/height)
    const size=wide?Math.max(h/(1-extra),w/camera.aspect):
      face?Math.max(.616,.47/camera.aspect):Math.max(.46,.47/camera.aspect)
    const distance=size/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)))
    control.minDistance=wide?.55:.3
    control.maxDistance=14
    control.target.copy(anchor)
    // A slightly raised three-quarter view keeps the blade's edge and the guard visible.
    if(shot==='sword'){
      // Approach from the outside of the right wrist so the guard doesn't hide the fingers.
      const blade=current.bones.Blade.getWorldDirection(ref)
      camera.position.crossVectors(blade,camera.up)
      if(camera.position.x>0)camera.position.negate()
      if(camera.position.lengthSq()<.08||camera.position.x>-.20)camera.position.set(-1,0,.16)
      camera.position.normalize().addScaledVector(blade,.13)
      camera.position.y+=.13
    }else camera.position.set(wide?.13:face?.2:.67,wide?.075:face?.055:.26,1)
    camera.position.normalize().multiplyScalar(distance).add(anchor)
    needsFit=false
  }else{
    difference.subVectors(anchor,control.target)
    camera.position.add(difference)
    control.target.copy(anchor)
  }
}
function draw(ms){
  queued=0
  if(!renderer||!current||!action||lost||document.hidden)return
  const dt=previous?Math.max(0,Math.min(.12,(ms-previous)*.001)):0
  previous=ms
  if(playing&&dt)current.mixer.update(dt*rate)
  compose()
  control.autoRotate=rotating
  control.autoRotateSpeed=1.74
  control.update(dt)
  blinkTime+=Math.min(.05,dt)
  const blink=blinkTime<.27?Math.sin(Math.PI*blinkTime/.27)**2:0
  const restore=customPose(current,+$('smile').value*.01,+$('frown').value*.01,
    blink,+$('curl').value*.01,shot)
  try{renderer.render(scene,camera)}finally{restore()}
  timing()
  if(playing||rotating||blinkTime<.27)request()
}
function act(name,manual=false){
  if(!current||!current.clips.has(name))return
  const next=current.clips.get(name)
  if(action&&action!==next)action.stop()
  clearDetails()
  const switched=clip!==name
  clip=name;action=next.reset().play()
  if(manual&&!playing)action.time=action.getClip().duration*.46
  current.mixer.update(0)
  press('clip',name)
  if(shot==='wide'&&switched)needsFit=true
  previous=0;timing();request()
}
function view(name){
  shot=name;press('view',name);details()
  needsFit=true;rotating=false;previous=0
  response();request()
}
async function fetchActor(key){
  if(objects.has(key))return objects.get(key)
  if(requests.has(key))return requests.get(key)
  const actor=people[key],loader=new GLTFLoader()
  const acquire=async()=>{
    const raw=files.get(key)
    const model=raw?await loader.parseAsync(await raw.arrayBuffer(),''):
      await loader.loadAsync(actor.file,e=>{
        if(e.total&&selected===key)notice('正在载入'+actor.name+'　'+Math.round(e.loaded/e.total*100)+'%')
      })
    const group=model.scene,bones={}
    group.traverse(o=>{
      if(o.isBone)bones[o.name]=o
      if(o.isSkinnedMesh)o.frustumCulled=false
    })
    if(['Hand_R','Hand_L','Blade','Middle2_L',...['_L','_R'].flatMap(side=>['Lid','LowerLid','Brow','Smile',...digits.flatMap(name=>[1,2,3].map(n=>name+n))].map(n=>n+side))].some(n=>!bones[n]))
      throw new Error('Incomplete rig')
    const mixer=new T.AnimationMixer(group)
    const clips=new Map(model.animations.map(clip=>[clip.name,mixer.clipAction(clip)]))
    if(actions.some(([name])=>!clips.has(name)))throw new Error('Incomplete animation set')
    const bundle={group,mixer,bones,clips,rests:prepareDetails(bones),unit:key==='qing'?1.815/.979095:1.79/.9810485}
    objects.set(key,bundle)
    return bundle
  }
  requests.set(key,acquire())
  try{return await requests.get(key)}finally{requests.delete(key)}
}
async function choose(key){
  const id=++seq,person=people[key]
  selected=key
  press('id',key)
  document.body.dataset.role=key
  document.title=person.name+' · 汴京人物'
  $('verse').textContent=person.line
  $('clip').href=person.file;$('clip').download=person.name+'.glb'
  $('clip').setAttribute('aria-label','下载'+person.name+'的骨骼动画模型 GLB')
  $('enter').href='index.html#'+person.route
  $('enter').querySelector('span').textContent=person.enter
  enabled(false)
  if(current){
    current.mixer.stopAllAction();scene.remove(current.group)
    current=null;action=null
    renderer.clear()
  }
  if(!renderer||lost){
    notice('此设备暂时不能显示 WebGL 2，可直接下载人物模型。');return
  }
  if(local&&!files.has(key)&&!objects.has(key)){
    notice('请从同一目录选择 '+person.file+'，也可同时选取两位角色。',false,true);return
  }
  notice('正在载入'+person.name+'…')
  try{
    const obj=await fetchActor(key)
    if(id!==seq)return
    current=obj;scene.add(obj.group)
    enabled(true);notice()
    view(shot);act(clip)
  }catch{
    if(id!==seq)return
    if(local)files.delete(key)
    notice('未能载入'+person.file+'，请选择带剑的骨骼动画版。',!local,true)
  }
}
function route(){
  const key=location.hash==='#bai'?'bai':'qing'
  if(location.hash==='#face')view('face')
  if(key!==selected)choose(key)
}
function connect(){
  for(const [name,label] of actions){
    const b=document.createElement('button')
    b.textContent=label;b.dataset.clip=name;b.setAttribute('aria-pressed',String(clip===name))
    b.onclick=()=>act(name,true)
    document.querySelector('.actions').append(b)
  }
  all('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view))
  all('[data-id]').forEach(b=>b.onclick=()=>{if(selected!==b.dataset.id)location.hash=b.dataset.id})
  for(const id of ['smile','frown','curl'])$(id).oninput=request
  $('blink').onclick=()=>{blinkTime=0;previous=0;request()}
  $('restore').onclick=()=>{clearDetails();request()}
  $('pause').onclick=()=>{playing=!playing;previous=0;response();request()}
  $('orbit').onclick=()=>{rotating=!rotating;previous=0;response();request()}
  $('reset').onclick=()=>view('wide')
  $('retry').onclick=()=>lost?location.reload():choose(selected)
  $('browse').onclick=()=>$('local').click()
  $('local').onchange=()=>{
    for(const f of $('local').files){
      const key=Object.keys(people).find(k=>f.name.toLowerCase()===people[k].file.toLowerCase()||f.name===people[k].name+'.glb')
      if(key)files.set(key,f)
    }
    $('local').value=''
    if(files.has(selected))choose(selected)
    else notice('请选择 '+people[selected].file+'。',false,true)
  }
  $('rate').onclick=()=>{
    const speeds=[1,.5,.25,1.5]
    rate=speeds[(speeds.indexOf(rate)+1)%speeds.length]
    $('rate').textContent=rate+'×'
    title('rate','当前速度 '+rate+' 倍，点击切换')
  }
  scrub.oninput=()=>{
    if(!action)return
    playing=false;rotating=false
    // Keep the time just inside the last key to avoid wrapping when scrubbing to the end.
    action.time=Math.min(+scrub.value,action.getClip().duration-1e-6)
    current.mixer.update(0)
    previous=0;timing();response();request()
  }
  if(!stage.requestFullscreen)$('full').hidden=true
  $('full').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await stage.requestFullscreen()
    }catch{title('full','当前设备不支持全屏')}
  }
  document.addEventListener('fullscreenchange',()=>title('full',document.fullscreenElement?'退出全屏':'全屏查看'))
  document.addEventListener('visibilitychange',()=>{previous=0;if(!document.hidden)request()})
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!current||e.target.matches('input'))return
    if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();$('pause').click()}
    if(/^[1-8]$/.test(e.key))act(actions[+e.key-1][0],true)
    if(e.code==='KeyR')view('wide')
    if(e.key==='+'||e.key==='-'||e.key==='='){
      e.preventDefault()
      const change=e.key==='-'?1.14:1/1.14
      camera.position.sub(control.target).multiplyScalar(change).add(control.target)
      request()
    }
  })
  addEventListener('hashchange',route)
}
dust();connect();response()
try{setup()}catch{renderer=null}
route()
