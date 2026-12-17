"""Render the actual exported Figures.glb meshes as a handscroll-format cast plate."""
from pathlib import Path
import base64,subprocess
from playwright.sync_api import sync_playwright
path=Path("tests/portraits")
path.mkdir(exist_ok=True,parents=True)
js=Path('portraits.js').read_text()
material=js[js.index('const mat='):js.index('const geom=')]

shadow=js[js.index('const ellipse='):js.index('let active=')]
source="""
import * as T from 'three'
import {traveller} from '../../traveller.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const s=new T.Scene()
const R=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,alpha:true,preserveDrawingBuffer:true})
R.setSize(3600,1240,false)
const extent=10.35,H=extent*620/1800
const camera=new T.OrthographicCamera(-extent/2,extent/2,H/2,-H/2,.01,60)
camera.position.set(0,2.79,18);camera.lookAt(0,1.23,0)
"""+material+"""
window.show=async function(data){
const file=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
const loaded=await new GLTFLoader().parseAsync(file.buffer,'')
const group=loaded.scene
s.add(group)
for(const m of group.children){
 const cx=m.position.x,cz=m.position.z
 m.material=mat
 const colors=m.geometry.attributes.color.clone()
 for(let j=0;j<colors.array.length;j++){
  const v=colors.array[j]
  colors.array[j]=v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055
 }
 const pigment=new Float32Array(colors.count*4)
 const tags=m.name==='青衣剑客'?traveller().pose({x:0,y:0,z:0,dir:0}).col:null
 for(let j=0;j<colors.count;j++){
  for(let h=0;h<3;h++)pigment[4*j+h]=colors.array[3*j+h]
  pigment[4*j+3]=tags?tags[4*j+3]/255:0
 }
 m.geometry.setAttribute('pigment', new T.BufferAttribute(pigment,4))
 """+shadow+"""
 ellipse.position.set(cx,-.003,cz)
 if(m.name==='挑夫'){
  for(const d of [-.8,.83]){
   const shade=ellipse.clone();shade.scale.set(.98,.71,1);shade.position.x+=d;s.add(shade)
  }
 }
 if(m.name==='童子')ellipse.scale.set(.68,.74,1)
 const caption=document.createElement('label')
 caption.textContent=m.name
 caption.style.left=(50+cx/extent*100)+'%'
 document.body.appendChild(caption)
}
 R.render(s,camera)
 await document.fonts.ready
 return group.children.length
}
"""
(path/'plate.js').write_text(source)
subprocess.run(['../node_modules/.bin/esbuild',str(path/'plate.js'),'--bundle','--outfile='+str(path/'plate.cjs')],check=True)
page=Path('figures.html').read_text().split('</style>')[0]+"""
html,body{width:1800px;height:620px}
body{background:radial-gradient(ellipse at 47% 47%,#fffdf3 8%,#f9f0db 65%,#ecdfc6)}
body:after{content:"";position:absolute;inset:15px;border:1px solid #a16c4533;pointer-events:none}
canvas{position:absolute;inset:0}
label{position:absolute;top:548px;transform:translateX(-50%);color:#523d2d;font:27px/1.3 calligraphy;letter-spacing:.12em;white-space:nowrap}
#brand{position:absolute;color:#2a433c;left:50%;transform:translateX(-50%);top:47px;font-size:51px;letter-spacing:.14em}
#brand:before,#brand:after{content:'';background:#a07f4a66;width:150px;height:1px;margin:0 24px}
b{font-size:16px}
</style></head><body><canvas></canvas><div id="brand">汴京人物<b>清明</b></div></body></html>"""
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=browser.new_page(viewport={'width':1800,'height':620},device_scale_factor=2)
 p.on('pageerror',lambda e:print(str(e)))
 p.set_content(page)
 p.add_script_tag(content=(path/'plate.cjs').read_text())
 assert p.evaluate('data=>show(data)',base64.b64encode(Path('Figures.glb').read_bytes()).decode())==8
 p.screenshot(path='cast.jpg',quality=96,timeout=120000)
 browser.close()
