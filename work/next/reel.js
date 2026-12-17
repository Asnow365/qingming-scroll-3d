// A single continuous camera move for the character study, 12 seconds at 24 fps.
const W=1600,H=900, dest=document.createElement('canvas')
dest.width=W;dest.height=H
const ctx=dest.getContext('2d',{alpha:false,willReadFrequently:true})
const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
r.setSize(W,H,false)
const star=traveller(),scene=new T.Scene(),geo=new T.BufferGeometry()
const actor=new T.Mesh(geo,mat)
actor.frustumCulled=false
scene.add(actor)
geo.setAttribute('position',new T.BufferAttribute(star.pos,3).setUsage(T.DynamicDrawUsage))
geo.setAttribute('pigment',new T.BufferAttribute(star.col,4,true))
const camera=new T.OrthographicCamera()
const layer=document.createElement('canvas')
layer.width=W;layer.height=H
window.scenery=async uri=>{
 const img=new Image();img.src=uri
 await Promise.all([img.decode(),document.fonts.load('94px calligraphy','青衣剑客归汴')])
 const d=layer.getContext('2d')
 let g=d.createRadialGradient(750,360,82,770,390,1050)
 g.addColorStop(0,'#fffbea');g.addColorStop(.61,'#f4ead1');g.addColorStop(1,'#b5c9b7')
 d.fillStyle=g;d.fillRect(0,0,W,H)
 d.drawImage(img,0,0,W,H)
 d.fillStyle='#d09f6530';d.beginPath();d.arc(290,317,189,0,Math.PI*2);d.fill()
 d.save()
 d.translate(266,233);d.rotate(-.038)
 d.fillStyle='#153b3b';d.textAlign='center';d.font='101px calligraphy'
 for(let [i,c] of [...'青衣剑客'].entries())d.fillText(c,0,111*i)
 d.translate(84,301);d.rotate(.092)
 d.fillStyle='#923828';d.fillRect(-22,-17,44,78)
 d.strokeStyle='#fcefce';d.strokeRect(-19,-14,38,72)
 d.fillStyle='#fff8e1';d.font='28px calligraphy'
 d.fillText('归',0,15);d.fillText('汴',0,47)
 d.restore()
}
const {PI,sin,cos}=Math
function ease(x,a,b){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
window.take=f=>{
 const t=f/24
 const wide=ease(t,2.1,4.29)-ease(t,8.44,10.51)
 const yaw=-.97+.29*t+3.74*ease(t,3.42,9.26)
 const walk=ease(t,3.47,4.54)-ease(t,7.5,8.79)
 const wave=ease(t,9.48,10.4)-ease(t,11.1,11.95)
 const q=star.pose({x:0,y:0,z:0,dir:yaw,time:t,phase:t*7.66,amount:walk,flat:true,
  look:.09-.20*ease(t,1.32,2.7)+.25*ease(t,7.71,9.73)-.19*ease(t,9.8,11.9),wave})
 geo.setDrawRange(0,q.n)
 const a=geo.attributes.position
 a.clearUpdateRanges();a.addUpdateRange(0,q.n*3);a.needsUpdate=true
 const near=.534+.095*ease(t,0,2.53)+.178*ease(t,8,11)
 const span=near+(2.05-near)*wide,h=1.519-(1.519-.898)*wide-.106*ease(t,9,11)
 const p=.024+wide*.069,off=-(.23-.069*wide)*span
 camera.top=span*.5;camera.bottom=-camera.top
 camera.right=span*.5*W/H;camera.left=-camera.right
 camera.position.set(off,h+20*sin(p),20*cos(p))
 camera.lookAt(off,h,0);camera.near=.1;camera.far=60;camera.updateProjectionMatrix()
 r.render(scene,camera)
 ctx.drawImage(layer,0,0)
 ctx.save()
 ctx.translate(W*.5-off*H/span,H*.5+h*cos(p)*H/span)
 ctx.scale(333/span,61/span)
 const glow=ctx.createRadialGradient(0,0,.08,0,0,1)
 glow.addColorStop(0,'#402d1e7a');glow.addColorStop(.55,'#402d1e26');glow.addColorStop(1,'#402d1e00')
 ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2);ctx.restore()
 for(let j=0;j<51;j++){
  let x=(j*709.6+2040-t*(24+j%21)+sin(t*1.2+j)*41)%1810-90
  let y=(j*319.3+1080+t*(32+j%29)+30*sin(.57*t+2*j))%1080-90
  ctx.save();ctx.translate(x,y);ctx.rotate(sin(j+t*.87)*.8)
  ctx.fillStyle=['#b477484d','#fff6dbd8','#8ca77e73'][j%3]
  ctx.beginPath();ctx.ellipse(0,0,4+j%9,.9+2*Math.abs(sin(t*1.8+j)),0,0,PI*2);ctx.fill();ctx.restore()
 }
 ctx.drawImage(r.domElement,0,0)
 ctx.strokeStyle='#9f743c82';ctx.strokeRect(18,18,W-36,H-36)
 return dest.toDataURL('image/jpeg',.965).split(',')[1]
}
