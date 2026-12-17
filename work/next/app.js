import fieldViews from './details.json'
import {controls,reunion} from './controls.js'
import {modelBytes} from './sisters/game.js'
import {studio} from './render.js'
import {serialize} from './exporter.js'
const $=id=>document.getElementById(id),el=$('scene'),tau=2*Math.PI
const stops=[
 ['郊野踏青','郊野',[166,1.52,.8,32,.23,.43],.805,'M2 31q8-3 20-1l7 2h23M11 29v-9l9-6 9 6v10M6 22l14-10 14 10-5-1M16 29v-6h5v6M25 24h1M41 31q1-9-1-18M35 18l6 6 5-9M37 8q-5-1-6 5t6 5M36 9q2-9 8-5 4 2 3 5 9 3 3 8l-7 2M32 26q9-3 20 1M3 15q3-2 6 0'],
 ['汴河漕运','漕运',[66,2,14,60,.469,.442],.666,'M5 23q21 4 45-1l-7 7H13zM27 25V2l7 1-7 2M24 6q-12 2-12 16l12-2zM30 7q9 1 11 13l-11-1zM15 14l9-2M30 13l8 2M2 32h14m6 0h15m4 0h10M44 22l3-5'],
 ['虹桥争渡','虹桥',[1.5,2.55,2.35,55.6,.788,.421],.508,'M2 25q25-35 50 0M2 20q25-35 50 0M4 26q23-28 46 0M4 23v-8m5 1v-5m6 2V7m6 3V4m6 5V2m6 8V4m6 9V7m6 9v-5m5 12v-8M3 30h15m2 3h11m4-3h15M23 24h12l-3 3h-6z'],
 ['沿河市集','河市',[-40,2.21,12,38,-.44,.669],.389,'M5 13l5-8h34l5 8q-3 6-9 0-4 6-9 0-4 6-8 0-4 6-9 0-4 6-9 0ZM5 13h44M14 13l3-8m6 8 1-8m7 8-1-8m10 8-3-8M11 16v15m32-15v15M8 22h38v3H8zM3 31h48M15 25v6m24-6v6M16 22v-3h7v3m8 0q0-7 7 0'],
 ['城门驼队','城门',[-139,6.77,0,64,.89,.418],.185,'M3 31h19v-6q5-6 10 0v6h19M6 31l2-11H3v-4h4v2h5v-2h4v2h22v-2h4v2h5v-2h4v4h-5l2 11M15 17v-6m24 6v-6M7 8q8 2 12-5h16q4 7 12 5l-6 3H13zM20 11v6m5-6v6m5-6v6m5-6v6M19 3l-3-2m19 2 3-2'],
 ['闹市酒楼','街市',[-184,2.85,-4,37,.535,.41],.089,'M4 31h46M10 31V20M44 31V20M16 15V9m22 6V9M5 18q7 1 11-4h22q5 5 11 4l-4 3H9zM8 7q9 1 11-4h16q2 5 11 4l-4 3H12zM17 21v10m20-10v10M23 31v-7h8v7M22 10v4m10-4v4M13 22v4m28-4v4M18 3l-2-2m20 2 2-2']
]
const $all=s=>[...document.querySelectorAll(s)]
let cur=2,st,paused=false,slow=false,tween,tour,press=false,dragging=false,selected,until=0,request=0,clean=true,stamp=0,locked=false
let aspect=()=>innerWidth/innerHeight
const view=i=>{let v=stops[i][2].slice();if(aspect()<1.22){v[3]*=Math.min(1.58,(1.22/aspect())**.435);if(i===2){v[4]=.765;v[5]=.59;v[3]*=1.066}}return v}
let now=view(2)
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
for(let [i,[name,label,v,g,path]] of stops.entries()){
 let b=document.createElement('button')
 b.innerHTML='<svg viewBox="0 0 54 36"><path d="'+path+'"/></svg><span class="desktop">'+name+'</span><span class="mobile">'+label+'</span>';b.ariaLabel=name
 b.onclick=()=>{stop();go(i)};$('route').append(b)
}
let mapMode=false,atlasWidth=0,returnCam,waterTimer,pin,held=false
const atlasCam=()=>[0,3,0,330,0,.65]
const mapMax=()=>Math.max(518,137*aspect())
const mapReset=()=>{
 atlasWidth=aspect()<.95?Math.max(86,158*aspect()):mapMax()
 now=atlasCam();if(aspect()<.95)now[0]=returnCam[0];mapBound()
}
const mapPoint=(x,y)=>[now[0]+(x-innerWidth/2)*atlasWidth/innerWidth,now[2]+((y-innerHeight/2)*atlasWidth/innerWidth-3*Math.cos(.65))/Math.sin(.65)]
function mapBound(){
 const w=Math.max(0,254-atlasWidth*.49),z=Math.max(0,75-atlasWidth*.5/aspect()/Math.sin(.65))
 now[0]=clamp(now[0],-w,w);now[2]=clamp(now[2],-z,z)
 $('locator').style.width=Math.min(100,atlasWidth/5.02)+'%'
 $('locator').style.left=clamp(50+(now[0]-.5*atlasWidth)/5.02,0,100)+'%'
 $('mini').hidden=atlasWidth>440
 document.body.classList.toggle('titles',atlasWidth>471&&Math.abs(now[0])<6)
 if(atlasWidth>471)[...$('placenames').children].forEach((b,i)=>b.style.left=50+100*(stops[i][2][0]-now[0])/atlasWidth+'%')
 $('ratio').textContent=(mapMax()/atlasWidth).toFixed(1)+' 倍'
}
function mapZoom(q,x,y){
 let [u,v]=mapPoint(x,y)
 atlasWidth=clamp(atlasWidth*q,18,mapMax())
 let [a,b]=mapPoint(x,y)
 now[0]+=u-a;now[2]+=v-b
}
function setMap(want){
 if(want)stopWalk()
 if(want===mapMode)return
 stop();mapMode=want
 document.body.classList.toggle('atlas',want)
 $('atlas').setAttribute('aria-pressed',String(want))
 const name=want?'返回漫游':'全城鸟瞰'
 $('atlas').querySelector('span').textContent=$('atlas').title=$('atlas').ariaLabel=name
 $('reset').title=$('reset').ariaLabel=want?'重置鸟瞰':'回到本景'
 if(want){returnCam=now.slice();mapReset()}
 else{now=returnCam.slice();dragTarget()}
 locked=true;until=0;requestDraw()
}
function enterPoint(x,y){
 const [a,b]=mapPoint(x,y)
 if(Math.abs(a)>248||Math.abs(b)>84)return
 setMap(false)
 now=[clamp(a,-227,227),2.1,clamp(b,-56,56),aspect()<1?49:36,.31,.60]
 dragTarget()
}
$('atlas').onclick=()=>setMap(!mapMode)
$('mini').onclick=e=>{
 if(!mapMode)return
 if(!e.detail){mapReset();edited();return}
 const rect=e.currentTarget.getBoundingClientRect()
 now[0]=502*((e.clientX-rect.left)/rect.width-.5)
 now[2]=(106.4*((e.clientY-rect.top)/rect.height-.5)-3*Math.cos(.65))/Math.sin(.65)
 edited()
}

for(let [i,name] of ['郊野','漕运','虹桥','河市','城门','酒楼'].entries()){
 const b=document.createElement('button')
 b.textContent=name;b.ariaLabel='前往'+stops[i][0];b.onclick=()=>{stop();go(i)}
 $('placenames').append(b)
}
let timer
function tell(t){$('notice').textContent=t;$('notice').style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>$('notice').style.opacity=0,2700)}
function active(i){cur=i;[...$('route').children].forEach((b,j)=>b.setAttribute('aria-current',i===j))}
function playUI(){
 $('trip').hidden=!tour&&!resume
 $('play').querySelector('i').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(tour?'M6 5h4v14H6zM14 5h4v14h-4z':'M6 3v18l15-9z')+'"/></svg>'
 $('play').querySelector('span').textContent=tour?'暂停游览':resume?'继续游览':'自动游览'
 $('play').title=tour?'暂停游览':resume?'继续游览':'从郊野开始自动游览';$('play').ariaLabel=$('play').title
}
function stop(){resume=null;tour=null;tween=null;playUI();$('tip').style.opacity=0}
const walker=controls(()=>{locked=true;requestDraw()},tell)
const walks=['walk','walk-qing','walk-bai','reunion','moon']
let night=false,walkHome=null,walkArea=2,viewOrigin=null
function replaceAnchor(key){
 if(location.hash===(key?'#'+key:''))return
 try{history.replaceState(null,'',key?'#'+key:location.pathname+location.search)}catch{}
}
function rememberWalk(){
 const place=walkHome?'/'+walkHome.id:walkArea===2?'':'/'+(walkArea+1)
 replaceAnchor(night?'moon'+place:walkHome===reunion?'reunion':'walk-qing'+place)
}
function atView(row){
 const pos=tween?.goal||now
 const near=c=>c&&Math.abs(c[0]-pos[0])<.07&&Math.abs(c[2]-pos[2])<.07
 return row&&!mapMode&&(near(row.camera)||near(row.waterCamera)||near(row.waterPortrait))
}
const moveButtons=$all('#roles button[data-key]')
for(const b of moveButtons)b.onclick=()=>walker.key(b.dataset.key,true)
$('reunion').onclick=()=>walkHome===reunion?startWalk(2):startWalk(5,reunion)
function dayNight(value,changeView=true){
 if(!st||night===value)return
 night=value;st.setNight(night)
 document.body.classList.toggle('night',night)
 const b=$('night')
 b.title=b.ariaLabel=night?'切换到白昼 · N':'切换到月夜 · N'
 b.setAttribute('aria-pressed',String(night))
 if(changeView&&walker.active){walker.moon(night);rememberWalk()}
 locked=true;requestDraw()
}
$('night').onclick=()=>dayNight(!night)
function walkUI(){
 const on=walker.active,name=on?'退出行走':'操控小青'
 $('reunion').querySelector('span').textContent=walkHome===reunion?'回虹桥':'找姐姐'
 $('reunion').title=walkHome===reunion?'返回虹桥 · C':'去街市找小白 · C'
 document.body.classList.toggle('walking',on)
 const b=$('walk')
 b.title=b.ariaLabel=b.querySelector('span').textContent=name
 b.setAttribute('aria-pressed',String(on))
 $('reset').title=$('reset').ariaLabel=on?'回到出发点':'回到本景'
}
function startWalk(i=cur,origin=null){
 stop();setMap(false)
 active(i);walkArea=i;walkHome=origin;viewOrigin=null
 walker.enter(i,origin?.walk);if(night)walker.moon(true);now=walker.focus();walkUI()
 rememberWalk()
 const touch=matchMedia('(pointer:coarse)').matches||innerWidth<680
 const hint=origin===reunion?(touch?'轻触小白回礼，或与她一起练剑':'按 E 回礼　·　J K L 与小白对练'):
  (origin?origin.title+'　·　':'')+(touch?'左侧摇杆控制小青，拖动转向':'W A S D 控制小青　·　Shift 快跑　·　点击路面前往')
 tell(hint)
}
function stopWalk(){
 if(!walker.active)return
 if(walks.includes(location.hash.slice(1).split('/')[0]))replaceAnchor(walkHome&&walkHome!==reunion?walkHome.id:'city')
 walkHome=null
 walker.leave();st.player(null);walkUI()
 clearTimeout(timer);$('notice').style.opacity=0
 now[3]=maxView();now[5]=.56
 locked=true;requestDraw()
}
function maxView(){return aspect()<.92?38:26}
$('walk').onclick=()=>{
 if(walker.active){stopWalk();return}
 if(atView(viewOrigin)){startWalk(viewOrigin.section,viewOrigin);return}
 startWalk()
}
addEventListener('blur',()=>{if(walker.active){walker.cancel();locked=true;requestDraw()}})
addEventListener('keyup',e=>walker.key(e.key.toLowerCase(),false))
function go(i,ms){
 viewOrigin=null
 if(walker.active){startWalk(i);return}
 setMap(false);active(i);let goal=view(i)
 let d=Math.abs(goal[0]-now[0])
 fly(goal,ms??clamp(790+d*7.8,870,2200),Math.min(d*.39,41))
}
function fly(goal,ms,lift=0){
 let start=now.slice()
 start[4]=goal[4]+Math.atan2(Math.sin(start[4]-goal[4]),Math.cos(start[4]-goal[4]))
 locked=true;tween={start,goal,time:performance.now(),ms:slow?0:ms,lift}
 requestDraw()
}
// One path through a single coordinate system. Keep the sight lines above roofs.
const pathKeys=[
 [0,222,2.4,-3,67,.14,.6],[8,189.88,1.19,3.513,49,.248,.565],[16,166,1.52,.8,32,.23,.43],
 [24,135,1.4,13,42,.175,.445],[32,108,3,22,75,.54,.637],[39,84,3.4,27,82,.67,.58],
 [47,63,2.5,15,61,.47,.438],[53,42,2.1,9,49,.33,.434],
 [61,14,3.1,1,62,.53,.56],[67,.94,3.33,7.13,43,.539,.561],
 [73,1.5,2.55,2.35,55.6,.788,.421],[79,5.85,1.9,.69,31.1,.722,.41],
 [83,-1.911,3.4,1,46,.842,.539],[89,-22,2.9,10,62,.17,.664],
 [97,-44,2.1,12,40,-.35,.684],[103,-67,2.45,3,53,-.24,.632],
 [110,-93,3.1,.8,69,.37,.59],[117,-117,3.81,0,70,.98,.52],
 [125,-138,6.93,0,65,1.14,.413],[131,-141,6.5,0,68,.83,.5],
 [138,-156,5.44,0,63,.415,.619],[144,-174,3.92,-3,51,.296,.485],
 [150,-185,2.72,-4,37,.26,.374],[157,-199.47,1.91,-17.81,32,.191,.535],
 [164,-205.21,1.92,-9.87,19.7,.318,.409],
 [170,-216.44,1.84,-6.51,25,.272,.514],
 [177,-225.57,1.43,-8.59,17,.143,.608],
 [181,-226.54,1.49,-8.08,18,-.112,.539],
 [191,-217,4.1,0,86,-.513,.77]
]
const duration=pathKeys.at(-1)[0]
function riverCam(t){
 let i=0
 while(i<pathKeys.length-2&&pathKeys[i+1][0]<t)i++
 const a=pathKeys[i],b=pathKeys[i+1],len=b[0]-a[0],s=clamp((t-a[0])/len,0,1)
 const slope=(j,k)=>{
  const v=pathKeys[j],l=pathKeys[j-1],r=pathKeys[j+1]
  if(!l||!r)return 0
  let u=(v[k]-l[k])/(v[0]-l[0]),w=(r[k]-v[k])/(r[0]-v[0])
  return u*w>0?2*u*w/(u+w):0
 }
 let v=a.map((p,k)=>p+(b[k]-p)*s*s*(3-2*s)+len*s*(1-s)*((1-s)*slope(i,k)-s*slope(i+1,k))).slice(1)
 if(aspect()<1.22){v[3]*=Math.min(1.59,(1.22/aspect())**.435);v[5]+=.105}
 return v
}
let resume=null
function seekTrip(seconds){
 if(mapMode){
  now=atlasCam()
  let w=clamp(aspect()*100,75,175)
  let fade=Math.min(1,seconds/7,(duration-seconds)/7)
  let full=aspect()<.95?Math.max(86,158*aspect()):mapMax()
  if(aspect()>=.95)atlasWidth=full+(w-full)*fade*fade*(3-2*fade)
  else atlasWidth=w
  let range=248-w*.48
  now[0]=range*(1-2*seconds/duration)
  if(aspect()>=.95)now[0]*=(1-(atlasWidth-w)/(full-w))
  mapBound()
 }else now=riverCam(seconds)
 dragTarget();$('trip').value=seconds;locked=true
}
function updateTrip(){
 const elapsed=performance.now()
 if(tour.last!=null)tour.sec=Math.min(duration,tour.sec+Math.min(slow?7000:185,elapsed-tour.last)*.001)
 tour.last=elapsed
 if(!slow||tour.sec>=tour.next||tour.sec>=duration){
  seekTrip(tour.sec)
  tour.next=tour.sec+4
 }
 if(tour.sec>=duration)stop()
}
$('play').onclick=()=>{
 stopWalk()
 if(tour){
  const old=tour
  stop();resume=old;playUI();locked=true;requestDraw();return
 }
 let sec=resume?.sec||0
 stop()
 tour={sec,last:null,next:sec};seekTrip(sec);playUI();requestDraw()
}
$('trip').oninput=()=>{
 const t=+$('trip').value
 if(tour){tour.sec=t;tour.last=performance.now();tour.next=t+4}else resume={sec:t}
 seekTrip(t);until=performance.now()+137;requestDraw()
}
$('trip').onkeydown=e=>e.stopPropagation()
function resize(fast){
 let density=Math.min(devicePixelRatio||1,2)
 let factor=Math.min(Math.max(1.37,density),Math.sqrt((slow?1870000:4090000)/(innerWidth*innerHeight)))
 if(fast)factor=Math.min(factor,slow?.63:1.05)
 if(fast&&slow&&walker.active)factor=Math.min(factor,Math.sqrt(330000/(innerWidth*innerHeight)))
 st.size(Math.max(1,Math.round(innerWidth*factor)),Math.max(1,Math.round(innerHeight*factor)))
}
function requestDraw(){
 if(!request&&!paused)request=requestAnimationFrame(frame)
}
function frame(time){
 request=0
 if(paused||!st)return
 let dt=time-stamp;let traveling=!!tween
 if(tween){
  let {start,goal,ms,lift}=tween
  let k=ms?clamp((time-tween.time)/ms,0,1):1
  k=k*k*(3-2*k);now=start.map((v,i)=>v+(goal[i]-v)*k)
  now[3]+=Math.sin(Math.PI*k)*lift;now[5]+=.17*Math.sin(Math.PI*k)*Math.min(1,lift/24)
  if(k>=1){tween=null;dragTarget()}
 }
 if(tour&&!tween)updateTrip()
 const walking=walker.active
 const onFoot=walking&&walker.drive(time)
 if(walking){now=walker.focus();dragTarget()}
 let motion=Boolean(tween||tour&&!slow||time<until||onFoot)
 let update=traveling||motion||!clean||locked||!stamp||dt>(slow?690:41)
 if(update){
  if(walking){
   const pose=walker.pose()
   st.player(pose,walker.goal)
   for(const b of moveButtons)b.toggleAttribute('data-acting',b.dataset.move===pose.move?.name)
  }
  resize(motion);st.draw(now,time*.001,mapMode?atlasWidth:0);stamp=time;clean=!motion;locked=false
  el.style.opacity=1
 }
 clearTimeout(waterTimer)
 if(motion||!slow||tween)requestDraw()
 else waterTimer=setTimeout(requestDraw,760)
}
function edited(){
 if(walker.active){now=walker.focus();until=performance.now()+125;locked=true;requestDraw();return}
 if(mapMode){mapBound();dragTarget();until=performance.now()+125;locked=true;requestDraw();return}
 now[0]=clamp(now[0],-237,237);now[2]=clamp(now[2],-63,63);now[5]=clamp(now[5],.127,1.48);now[3]=clamp(now[3],8.5,230)
 dragTarget();until=performance.now()+135;locked=true;requestDraw()
}
function dragTarget(){
 let near=stops.map(t=>Math.abs(t[2][0]-now[0]))
 let i=near.indexOf(Math.min(...near));if(cur!==i)active(i)
}
function pan(dx,dy){
 if(mapMode){now[0]-=dx*atlasWidth/innerWidth;now[2]-=dy*atlasWidth/(innerWidth*Math.sin(.65));return}
 let d=.596*now[3]/innerHeight,a=now[4]
 now[0]+=d*(-dx*Math.cos(a)-dy*Math.sin(a));now[2]+=d*(dx*Math.sin(a)-dy*Math.cos(a))
}
function zoom(q,x=innerWidth/2,y=innerHeight/2){stop();if(walker.active)walker.zoom(q);else if(mapMode)mapZoom(q,x,y);else now[3]*=q;edited()}
let points=new Map()
const metrics=()=>{
 let [a,b]=[...points.values()]
 if(!a)return null
 if(!b)return [a[0],a[1],0]
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(.5,Math.hypot(a[0]-b[0],a[1]-b[1]))]
}
el.onpointerdown=e=>{stop();el.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);press=e.button!==0||e.shiftKey;pin=[e.clientX,e.clientY];held=points.size>1;dragging=held}
el.onpointermove=e=>{
 if(!points.has(e.pointerId))return
 let [x,y,z]=metrics();points.set(e.pointerId,[e.clientX,e.clientY])
 let [X,Y,Z]=metrics(),dx=X-x,dy=Y-y
 if(walker.active)walker.rotate(dx,dy)
 else if(mapMode||press||z||e.shiftKey)pan(dx,dy)
 else {now[4]-=dx*.0059;now[5]+=dy*.0045}
 if(z&&Z){if(walker.active)walker.zoom(z/Z);else if(mapMode)mapZoom(z/Z,X,Y);else now[3]*=z/Z}
 if(pin&&Math.hypot(pin[0]-X,pin[1]-Y)>5)dragging=true
 edited()
}
el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
 if(!points.delete(e.pointerId))return
 if(e.type==='pointerup'&&walker.active&&!press&&!held&&!dragging)walker.tap(st.camera,e.clientX,e.clientY)
 if(e.type==='pointerup'&&mapMode&&!press&&!held&&!dragging){
  enterPoint(e.clientX,e.clientY)
 }
}
el.oncontextmenu=e=>e.preventDefault()
el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?.032:.0012),-.52,.52)),e.clientX,e.clientY)},{passive:false})
el.ondblclick=e=>{
 if(dragging||!st||mapMode||walker.active)return
 stop()
 let cam=st.camera,X=cam.position.clone(),D=X.clone().set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight,.45).unproject(cam).sub(X)
 if(D.y>-.001)return
 let m=X.addScaledVector(D,(now[1]*.61-X.y)/D.y)
 fly([clamp(m.x,-236,236),now[1]*.72,clamp(m.z,-64,64),Math.max(11,now[3]*.55),now[4],now[5]],670)
}
$('plus').onclick=()=>zoom(.78);$('minus').onclick=()=>zoom(1.28)
$('reset').onclick=()=>{
 stop()
 if(walker.active)startWalk(walkArea,walkHome)
 else if(mapMode){mapReset();edited()}
 else go(cur)
}
$('expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tell('当前浏览器不支持全屏')}
}
if(!document.fullscreenEnabled)$('expand').style.display='none'
document.onfullscreenchange=()=>{$('expand').title=document.fullscreenElement?'退出全屏':'全屏';$('expand').ariaLabel=$('expand').title}
let lastAspect=aspect()
addEventListener('resize',()=>{
 if(mapMode)mapReset()
 else if(!walker.active&&(lastAspect>1)!==(aspect()>1)){
  // The orientation change can arrive after a link opened a detail. Reframe
  // the same target in that case instead of returning to the regional view.
  const target=tween?.goal||now
  const near=(cam)=>Math.abs(cam[0]-target[0])<.025&&Math.abs(cam[2]-target[2])<.025
  const row=fieldViews.find(v=>near(v.camera))
  const dock=fieldViews.find(v=>v.waterCamera&&(near(v.waterCamera)||(v.waterPortrait&&near(v.waterPortrait))))
  const region=stops.findIndex(v=>near(v[2]))
  tween=null
  if(tour)seekTrip(tour.sec)
  else if(dock)now=waterView(dock)
  else if(row)now=frameDetail(row.camera)
  else if(region!==-1){active(region);now=view(region)}
  else now=target.slice()
 }
 lastAspect=aspect();locked=true;requestDraw()
})
addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey)return
 let k=e.key.toLowerCase(),m={arrowup:[0,63],arrowdown:[0,-63],arrowleft:[65,0],arrowright:[-65,0],w:[0,63],s:[0,-63],a:[65,0],d:[-65,0]}
 if(k==='g'&&!e.repeat){$('walk').click();return}
 if(k==='n'&&!e.repeat){$('night').click();return}
 if(walker.active){
  if(k==='c'&&!e.repeat){$('reunion').click();return}
  if(k==='escape'){stopWalk();return}
  if(walker.key(k,true,e.repeat)){e.preventDefault();return}
 }
 if(m[k]){stop();pan(...m[k]);edited();e.preventDefault()}
 if(k==='m'||(k==='escape'&&mapMode))setMap(!mapMode)
 if(k==='r')$('reset').click()
 if(k==='+'||k==='=')zoom(.86)
 if(k==='-')zoom(1.16)
 if(k>='1'&&k<='6'&&k.length===1){stop();go(+k-1)}
 if(k===' '&&e.target===document.body){e.preventDefault();$('play').click()}
})
for(let d of $all('dialog')){
 let btn=d.querySelector('.close')
 btn.ariaLabel="关闭";btn.innerHTML='<svg viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg>';btn.onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d)d.close()}
 d.onclose=()=>{paused=!!document.querySelector('dialog[open]');locked=true;requestDraw()}
}
function show(d){stop();if(walker.active)walker.cancel();paused=true;$(d).showModal()}
$('about').onclick=()=>show('help');$('get').onclick=()=>show('save')
const track=$('painting')
const strip=$('strip'),pins=$('pins'),picker=$('ruralPick')
const scrollW=38414,scrollH=1800
const paperCenter=({rect:[x,,w]})=>(x+w/2)/scrollW
const paperNote=$('compare').querySelector('footer .note')
const paperDefault=paperNote.textContent
let detail=null,located=null,scrollFocus=.5
// Each marker belongs to a source crop. Its 3D target can be well away from
// a linear projection of the scroll, especially at the river bend and gate.
function indicate(row){
 const box=$('paperMark')
 box.hidden=!row
 if(row){
  const [x,y,w,h]=row.rect
  Object.assign(box.style,{left:x/scrollW*100+'%',width:w/scrollW*100+'%',top:y/scrollH*100+'%',height:h/scrollH*100+'%'})
 }
 for(const b of pins.children)b.setAttribute('aria-pressed',b.dataset.id===row?.id)
}
const byX=fieldViews.slice().sort((a,b)=>paperCenter(a)-paperCenter(b))
for(const row of byX){
 const button=document.createElement('button')
 button.dataset.id=row.id;button.textContent=row.label;button.ariaLabel='对照'+row.title
 button.onpointerenter=()=>indicate(row)
 button.onfocus=()=>indicate(row)
 button.onpointerleave=button.onblur=()=>indicate(located)
 button.onclick=()=>{select(row.section,row);picker.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 pins.append(button)
}
function layoutPins(){
 if(track.hidden||!track.clientWidth)return
 const w=strip.clientWidth
 // Stagger captions below the image, leaving the entire painting visible.
 const last=[-100,-100]
 byX.forEach((row,i)=>{
  const x=paperCenter(row)*w,lane=last[0]+54<=x?0:1
  last[lane]=Math.max(x,last[lane]+54)
  const b=pins.children[i]
  b.style.left=last[lane]+'px';b.style.top=lane*31+3+'px'
 })
 track.scrollLeft=w*scrollFocus-track.clientWidth/2
}
new ResizeObserver(layoutPins).observe(strip)
$('scrollImage').onload=layoutPins
function frameDetail(view){
 const cam=view.slice()
 if(aspect()<1.22){cam[3]*=Math.min(1.53,(1.22/aspect())**.43);cam[5]+=.092}
 return cam
}
function waterView(row){
 if(!row.waterPortrait||aspect()>1)return frameDetail(row.waterCamera)
 const cam=row.waterPortrait.slice()
 cam[3]*=clamp(.5/aspect(),.84,1.23)
 return cam
}
function chooseDetail(row,focus=null){
 detail=row||null;located=focus
 $('pair').hidden=!row
 track.hidden=!!row
 for(const button of picker.children)button.setAttribute('aria-pressed',button.dataset.id===(row?.id||''))
 const mid=((row||focus)?.camera[0]??stops[selected][2][0])/502+.5
 const w=(row||focus)?clamp((row||focus).camera[3]*.0023,.04,.22):.13
 $('mark').style.width=w*100+'%'
 $('mark').style.left=clamp(mid-w/2,0,1-w)*100+'%'
 $('region').textContent=row?row.title:stops[selected][0]
 paperNote.textContent=row?row.note:focus?'红框标出「'+focus.title+'」在原卷中的位置。':paperDefault
 $('visit').textContent=st?'前往此景　→':'返回'
 const site=row||focus
 $('onFoot').hidden=!st||!site
 $('waterside').hidden=!st||!row?.waterCamera
 if(row?.waterCamera)$('waterside').ariaLabel='临水近看'+row.title
 if(site)$('onFoot').ariaLabel='从「'+site.title+'」附近步行'
 if(!row){
  scrollFocus=focus?paperCenter(focus):stops[selected][3]
  indicate(focus);layoutPins();return
 }
 $('locate').ariaLabel='在原卷上定位'+row.title
 for(const [out,src] of [['paperView','ref'],['liveView','shot']]){
  $(out).src=$(src+'-'+row.id).src
  $(out).alt=row.title+(src==='ref'?'原卷局部':'三维复原')
 }
}
$('locate').onclick=()=>{
 chooseDetail(null,detail)
 const target=pins.querySelector('[aria-pressed=true]')
 target?.focus({preventScroll:true})
}
$('enterDetail').onclick=()=>$('visit').click()
function select(i,row=null){
 selected=(i+stops.length)%stops.length
 picker.replaceChildren()
 picker.ariaLabel=stops[selected][1]+'分景'
 for(const part of [null,...fieldViews.filter(v=>v.section===selected)]){
  const b=document.createElement('button')
  b.dataset.id=part?.id||'';b.textContent=part?.label||'全段'
  b.onclick=()=>chooseDetail(part)
  picker.append(b)
 }
 chooseDetail(row)
}
function compareAt(i,row){
 if(!$('compare').open)show('compare')
 select(i,row)
}
$('overview').onclick=()=>{
 const nearStart=walker.active&&walkHome&&walkHome!==reunion&&Math.hypot(now[0]-walkHome.walk[0],now[2]-walkHome.walk[1])<8
 const row=nearStart?walkHome:fieldViews.find(q=>q.section===cur&&atView(q))
 compareAt(row?.section??cur,row||null)
}
$('prev').onclick=()=>select(selected-1);$('next').onclick=()=>select(selected+1)
$('models').onclick=e=>{
 let rect=$('models').getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width
 if(!e.detail)x=stops[(selected+1)%6][2][0]/500+.5
 let v=stops.map(s=>Math.abs(s[2][0]/500+.5-x))
 select(v.indexOf(Math.min(...v)))
}
let prevX
track.onpointerdown=e=>{if(e.pointerType!=='mouse'||e.target.closest('button'))return;track.setPointerCapture(e.pointerId);prevX=e.clientX}
track.onpointermove=e=>{if(track.hasPointerCapture(e.pointerId)&&e.pointerType==='mouse'){track.scrollLeft-=e.clientX-prevX;prevX=e.clientX}}
$('onFoot').onclick=()=>{
 const site=detail||located
 if(!st||!site)return
 $('compare').close()
 startWalk(site.section,site)
}
$('visit').onclick=()=>visit(false)
$('waterside').onclick=()=>visit(true)
function visit(closeWater){
 if(closeWater&&!detail?.waterCamera)return
 $('compare').close();stopWalk()
 const goal=detail||located
 if(!goal){go(selected);return}
 stop();setMap(false);active(goal.section);viewOrigin=goal;replaceAnchor((closeWater?'water/':'')+goal.id)
 const cam=closeWater?waterView(goal):frameDetail(goal.camera),dist=Math.abs(cam[0]-now[0])
 fly(cam,clamp(810+dist*7,870,2200),Math.min(33,dist*.37))
}
function save(blob,name){
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),45000)
}
for(let a of $all('#save a:not(.viewLink),#capture'))a.insertAdjacentHTML('beforeend',$('get').querySelector('svg').outerHTML)
$('scrollFile').href=$('models').querySelector('img').src
$('htmlFile').href=location.href.split('#')[0]
$('mini').querySelector('img').src=$('scrollFile').href
if(location.protocol==='file:'||location.protocol==='blob:')for(let k of ['printFile','blendFile','photosFile','filmFile','shortFile','sourceFile','watchFile','castFile','duelWatch','duelFile','cinema'])$(k)?.remove()
// The served viewer downloads the finished mesh. A standalone offline
// HTML can still export its source geometry without a neighbouring GLB.
if(location.protocol==='file:'||location.protocol==='blob:'){
 for(const [id,name] of [['playerFile','Xiaoqing'],['sisterFile','Xiaobai']]){
  $(id).onclick=e=>{
   e.preventDefault()
   save(new Blob([modelBytes(name)],{type:'model/gltf-binary'}),$(id).download)
  }
 }
 const link=$('modelFile')
 link.querySelector('strong').textContent='本地导出场景'
 link.querySelector('small').textContent='GLB · 分件模型，保留原始顶点色'
 link.onclick=e=>{e.preventDefault();save(serialize(),'清明上河图.glb')}
}
$('capture').onclick=()=>{if(!st)return;resize(false);st.draw(now,stamp*.001,mapMode?atlasWidth:0);el.toBlob(blob=>{if(blob)save(blob,(mapMode?'全城鸟瞰':stops[cur][0])+'.png')});$('save').close()}
function init(){
 active(cur);playUI()
 try{
 let context=el.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 if(!context)throw Error('WebGL 2')
 let info=context.getExtension('WEBGL_debug_renderer_info')
 slow=info&&/swiftshader|llvmpipe|software|lavapipe/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL))
 st=studio(el,message=>{
  if(message)tell(message)
  locked=true;requestDraw()
 })
 $('trip').max=duration
 function openDetail(){
  if($('compare').open&&!location.hash.startsWith('#compare-'))$('compare').close()
  const [roleKey,site]=location.hash.slice(1).split('/')
  if(!roleKey||walks.includes(roleKey)){
   dayNight(roleKey==='moon',false)
   const meet=roleKey==='reunion'||roleKey==='walk-bai'||site==='reunion'
   const origin=meet?reunion:fieldViews.find(v=>v.id===site)
   const area=origin?.section??(/^[1-6]$/.test(site)?Number(site)-1:2)
   startWalk(area,origin);return
  }
  stopWalk()
  if(location.hash==='#all'){if(mapMode)mapReset();else setMap(true);locked=true;requestDraw();return}
  const compare=location.hash.startsWith('#compare-')
  const waterside=roleKey==='water'&&site
  const id=waterside||location.hash.slice(compare?9:1)
  const row=fieldViews.find(q=>q.id===id)
  const sideView=(waterside&&row?.waterCamera)||row?.camera||(id==='bridgewalk'?[-3.4,3.413,12.53,27,.605,.614]:null)
  if(sideView){
   stop();setMap(false);viewOrigin=row||null;now=waterside&&row?.waterCamera?waterView(row):frameDetail(sideView)
   dragTarget();locked=true;requestDraw()
   if(compare&&row)compareAt(row.section,row)
   return
  }
  const key={'#rescue':79,'#alley':157,'#incense':164,'#wells':177}[location.hash]
  if(key!=null){
   stop();setMap(false);now=riverCam(key);dragTarget();locked=true;requestDraw()
  }else if(location.hash==='#city'){stop();setMap(false);now=view(2);active(2);locked=true;requestDraw()}
 }
 openDetail();addEventListener('hashchange',openDetail);requestDraw()
 setTimeout(()=>{if(!tour&&!tween&&!mapMode&&!walker.active&&!paused)$('tip').style.opacity=1},900)
 setTimeout(()=>$('tip').style.opacity=0,6500)
 }catch(e){
 console.error(e);$('tip').textContent='请开启 WebGL 2 体验三维游览';$('tip').style.opacity=1
 $('night').style.display=$('walk').style.display=$('atlas').style.display=$('dock').style.display=$('tools').style.display=$('capture').style.display='none'
 $('visit').textContent='返回';$('visit').onclick=()=>$('compare').close()
 $('enterDetail').ariaLabel='关闭对照';$('enterCaption').textContent='关闭对照'
 function staticDetail(){
  const row=fieldViews.find(q=>'#compare-'+q.id===location.hash||'#water/'+q.id===location.hash)
  if(row)compareAt(row.section,row)
 }
 staticDetail();addEventListener('hashchange',staticDetail)
 }
}
init()

