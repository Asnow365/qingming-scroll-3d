"""Render dual portraits and full-length costumes from the playable meshes."""
from pathlib import Path as P
import subprocess,random,base64,math
from playwright.sync_api import sync_playwright
from math import sin,cos
folder=P('tests/legend')
folder.mkdir(exist_ok=True,parents=True)
m=P('portraits.js').read_text()
mat=m[m.index('const mat='):m.index('const geom=')]
js="""
import * as T from 'three'
import {traveller} from '../../traveller.js'
"""+mat+"""
const star=traveller(),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true})
r.setSize(1872,1800,false)
function render(role,wide){
 const g=new T.BufferGeometry(),s=new T.Scene()
 const k=role===1?1:-1
 const q=star.pose({x:0,y:0,z:0,dir:wide?(role===2?.55:.691):k*.615,time:role===1?.71:.35,look:wide?(role===2?-.618:-.23):-k*.161,flat:true,blink:0,role,amount:wide?.23:0,phase:1.06})
 g.setAttribute('position',new T.BufferAttribute(q.pos.slice(0,q.n*3),3))
 g.setAttribute('pigment',new T.BufferAttribute(q.col.slice(0,q.n*4),4,true))
 const model=new T.Mesh(g,mat)
 s.add(model)
 const span=wide?2.009:.642,h=wide?.912:(role===1?1.466:1.482)
 const c=new T.OrthographicCamera(-span*.52,span*.52,span*.5,-span*.5,.1,60)
 c.position.set(0,h+(wide?1.21:.657),20);c.lookAt(0,h,0)
 r.render(s,c)
 const png=r.domElement.toDataURL('image/png')
 g.dispose()
 return png
}
window.draw=async wide=>{
 document.body.classList.toggle('wide',wide)
 await Promise.all(['qing','bai'].map(async (id,i)=>{
  const el=document.getElementById(id)
  el.src=render(i+1,wide);await el.decode()
 }))
 await document.fonts.ready
}
"""
(folder/'print.js').write_text(js)
subprocess.run(['../node_modules/.bin/esbuild',str(folder/'print.js'),'--bundle','--outfile=tests/legend/print.cjs'],check=True)
rng=random.Random(206)
r=rng.random
art=['<svg width="1600" height="900" viewBox="0 0 1600 900">']
art+=['''<defs>
<linearGradient id="mist" x2="0" y2="1"><stop stop-color="#40706e" stop-opacity=".6"/><stop offset=".87" stop-color="#99aaa1" stop-opacity=".02"/></linearGradient>
<linearGradient id="pool" x2="0" y2="1"><stop stop-color="#81998c" stop-opacity=".22"/><stop offset="1" stop-color="#ece7d2" stop-opacity=".02"/></linearGradient>
<linearGradient id="moon" x2=".4" y2=".96"><stop stop-color="#eeb679" stop-opacity=".35"/><stop offset="1" stop-color="#e0c295" stop-opacity=".033"/></linearGradient></defs>
<circle cx="800" cy="364" r="183" fill="url(#moon)"/>
<circle cx="800" cy="364" r="191" fill="none" stroke="#b1895d" stroke-width=".86" stroke-dasharray="140 18 6 22 50 10 205 149" opacity=".54"/>''']
for j in range(5):
 points=[]
 for x in range(0,1602,3):
  a=(x-800)/800
  y=536+56*j-320*a*a+51*sin(.007*x+j*2.3)+33*cos(.014*x+j*1.7)+9*sin(x*.047+j)+3*cos(x*.116+j)+5*r()
  points.append('%d,%.1f'%(x,y))
 art.append('<path d="M0,868 L'+' '.join(points)+' L1602,868Z" fill="url(#mist)" opacity="'+str(.47+j*.103)+'"/>')
art.append('<path fill="url(#pool)" d="M0,703 Q600 716 1600 703V900H0Z"/>')
for i in range(137):
 x=r()*1600;y=707+r()*188
 art.append(f'<path stroke="#fff9e7" opacity=".61" d="m{x},{y}h{12+88*r()}"/>')
for j in range(7):
 x=906+j*23;y=184-36*sin(.7*j)-13*r()
 w=6+6*r()
 art.append(f'<path fill="#3e5e60" opacity=".63" d="M{x-w} {y-w*.52}q{w*.74} 0 {w} {w*.52}q{w*.45} -6 {w*1.4} -7q{-w*.65} 3 {-w*1.4} 11z"/>')
# A distant stone arch and its rail.
art.append('''<g opacity=".53" fill="#4d6960"><path d="M587 706Q800 578 1013 706h-82C895 632 704 632 669 706Z"/><path d="M587 698Q800 570 1013 698" fill="none" stroke="#4d6960" stroke-width="2"/>''')
for j in range(39):
 t=j/38;x=587+426*t;y=698-256*t*(1-t)
 art.append(f'<rect x="{x}" y="{y-4}" width="2" height="15"/>')
art.append('</g>')
for i in range(94):
 x=r()*1600;y=r()*875
 art.append(f'<path transform="translate({x} {y}) rotate({110*r()}) scale({.3+r()*1.3})" opacity=".48" fill="{rng.choice(["#d6a161","#fff7da","#a3b2a0"])}" d="M-6 0Q-2 -5 7 0Q-1 4 -6 0"/>')
for i in range(14):
 x=1369+i*21;y=63+r()*208
 art.append(f'<path d="M{x+98},0 Q{x+14} 58 {x} {y}" stroke="#355d4e" fill="none" opacity=".26"/>')
 for k in range(6):
  t=k/6;px=x+98*(1-t)**2+28*t*(1-t);py=116*t*(1-t)+y*t*t;h=24+30*r()
  art.append(f'<path d="M{px} {py} q-5 23 -20 {h}q6 -27 20 -{h}" fill="#385c4a" opacity=".19"/>')
art.append('</svg>')
font=base64.b64encode(P('tests/portraits/letters.woff').read_bytes()).decode()
markup='''<!doctype html><meta charset=utf-8><style>
@font-face{font-family:brush;src:url(data:font/woff;base64,FONT)}
body{margin:0;width:1600px;height:900px;overflow:hidden;background:radial-gradient(ellipse at center,#fffcf0 5%,#eee9d1 61%,#b4c8bd)}
body:after{content:"";position:absolute;inset:21px;border:1px solid #85571c50;z-index:5}
img{position:absolute;width:936px;top:0;mask-image:linear-gradient(to right,transparent,#000 10%,#000 83%,transparent),linear-gradient(to bottom,#000 87%,#000b 96%,#0002);mask-composite:intersect}
#qing{left:-105px}#bai{right:-105px}
.wide img{mask:none}.wide #qing{left:-16px}.wide #bai{right:-16px}
i{display:none}.wide i{display:block;position:absolute;top:828px;left:244px;width:420px;height:42px;background:radial-gradient(ellipse,#422f20a2,#5f482e35 40%,transparent 68%);filter:blur(4px)}
.wide #two{left:auto;right:244px}
#name{position:absolute;top:218px;left:732px;writing-mode:vertical-rl;font:134px/1 brush;color:#164646;transform:rotate(-3deg);letter-spacing:.07em}
b{position:absolute;left:866px;top:452px;writing-mode:vertical-rl;font:23px/1 brush;padding:6px 4px;letter-spacing:.06em;transform:rotate(4deg);color:#fff7de;background:#943620;border-radius:4px;outline:1px solid #ffa98e;outline-offset:-3px}
</style>'''.replace('FONT',font)+''.join(art)+'''<i></i><i id="two"></i><img id="qing"><img id="bai"><div id="name">青白</div><b>白蛇传</b>'''
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1600,'height':900},device_scale_factor=2)
 p.set_default_timeout(150000);p.set_content(markup)
 p.add_script_tag(content=(folder/'print.cjs').read_text())
 for mode,name in [(False,'QingBai'),(True,'QingBai-full')]:
  p.evaluate('m=>draw(m)',mode)
  p.screenshot(path=name+'.jpg',quality=96)
  print(name,flush=True)
 b.close()
