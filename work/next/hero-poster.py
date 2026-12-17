"""Two orthographic views of the live heroine, lit with the same shader as the gallery."""
from pathlib import Path as P
from playwright.sync_api import sync_playwright
import base64,subprocess,math,random,sys,time
from math import sin,cos
tmp=P('tests/portraits')
tmp.mkdir(exist_ok=True,parents=True)
s=P('portraits.js').read_text()
mat=s[s.index('const mat='):s.index('const geom=')]
src="""
import * as T from 'three'
import {traveller} from '../../traveller.js'
"""+mat+"""
const star=traveller(),r=new T.WebGLRenderer({canvas:document.querySelector('canvas'),preserveDrawingBuffer:true,antialias:true,alpha:true})
const scene=new T.Scene()
function place(span,ratio,x,y,yaw,look,pose,pitch){
 let g=new T.BufferGeometry()
 const q=star.pose({x:0,y:0,z:0,dir:0,time:.79,look,flat:true,blink:0,...pose})
 g.setAttribute('position',new T.BufferAttribute(q.pos.slice(0,q.n*3),3))
 g.setAttribute('pigment',new T.BufferAttribute(q.col.slice(0,q.n*4),4,true))
 const m=new T.Mesh(g,mat)
 const c=new T.OrthographicCamera(-span*ratio/2,span*ratio/2,span/2,-span/2,.1,80)
 m.rotation.y=yaw
 scene.add(m)
 c.position.set(x,y+20*Math.sin(pitch),20*Math.cos(pitch));c.lookAt(x,y,0)
 r.setSize(1560*ratio,1560,false);r.render(scene,c)
 scene.remove(m)
 return r.domElement.toDataURL('image/png')
}
window.compose=async ()=>{
 let a=document.getElementById('closeup'),b=document.getElementById('sword')
 a.src=place(.565,1,-.007,1.503,.455,-.105,{},.034)
 b.src=place(1.993,.799,-.048,.895,.731,-.24,{amount:.21,phase:.56},.041)
 await Promise.all([a.decode(),b.decode(),document.fonts.ready])
}
"""
study='--film' in sys.argv or '--proof' in sys.argv
if study:
 src=src[:src.index('const star=')]+P('reel.js').read_text()
(tmp/'hero.js').write_text(src)
subprocess.run(['../node_modules/.bin/esbuild',str(tmp/'hero.js'),'--bundle','--outfile='+str(tmp/'hero.cjs')],check=True)
rng=random.Random(1171)
r=rng.random
# Landscape layers and suspended leaves are original vector scenery behind the camera views.
art=['<svg width="1440" height="780" xmlns="http://www.w3.org/2000/svg">']
art+=['<defs><linearGradient id="haze" x2="0" y2="1"><stop stop-color="#40726d" stop-opacity=".33"/><stop offset=".72" stop-color="#6a9390" stop-opacity=".012"/></linearGradient></defs>']
art.append('<circle cx="746" cy="282" r="159" fill="#d98c5d" opacity=".193"/>')
for n in range(4):
 points=[]
 for x in range(0,1450,3):
  a=(x-730)/700
  y=494+n*56-293*a*a+56*sin(.0074*x+n*2.67)+30*cos(.011*x-n)+8*sin(x*.074+n)+5*sin(x*.037)+r()*4
  points.append('%d,%.2f'%(x,y))
 art.append('<path d="M0,800L'+' '.join(points)+'L1440 800Z" fill="url(#haze)" opacity="'+str(.45+.13*n)+'"/>')
for j in range(6):
 x=862+j*17
 y=146-r()*47
 f=6+8*r()
 art.append(f'<path d="M{x-f} {y-3}q{f*.5} 0 {f} 4q{f*.45} -6 {f*1.2} -8q{-f*.65} 5 {-f*1.2} 11z" fill="#315d60" opacity=".5"/>')
for i in range(135):
 x=r()*1440;y=r()*780
 scale=.42+r()**4*1.55
 col=rng.choice(['#af6749','#fdeac4','#fff4de','#ce9060','#88a981'])
 art.append(f'<path transform="translate({x} {y}) rotate({r()*110-23}) scale({scale})" d="M-6 0Q-2 -5 5 0Q-1 4 -6 0" fill="{col}" opacity="{.18+r()*.49}"/>')
for k in range(10):
 x=1434-k*23;y=93+5*k+76*r()
 art.append(f'<path d="M{x+84},0 Q{x-17} {y*.42} {x} {y}" fill="none" stroke="#325e54" opacity=".3"/>')
 for i in range(6):
  t=i/6
  px=x+84*(1-t)**2-34*t*(1-t)
  py=y*(t*t+.84*t*(1-t))
  h=12+22*r()
  art.append(f'<path d="M{px} {py} q-4 17 -19 {h} q6 -17 19 -{h}" fill="#476552" opacity=".21"/>')
art.append('</svg>')
markup=P('figures.html').read_text().split('</style>')[0]+"""
html,body{height:780px;width:1440px}
body{background:radial-gradient(ellipse at 54% 40%,#fffbe9 4%,#f0e6cd 57%,#acc7b4 104%)}
body:before{z-index:5;opacity:.051}
body:after{content:"";position:absolute;inset:17px;border:1px solid #76593045;pointer-events:none}
canvas{display:none}
#closeup{position:absolute;inset:0 auto auto -54px;height:780px;mask-image:linear-gradient(to right,#000 79%,transparent 100%),linear-gradient(to bottom,#000 83%,#000b 94%,#0002 100%);mask-composite:intersect}
#sword{position:absolute;right:55px;top:0;height:780px}
#ground{position:absolute;transform:rotate(1deg);background:radial-gradient(ellipse,#3a2c1fc4,transparent 65%);width:437px;height:39px;right:124px;top:716px;filter:blur(4px)}
#name{position:absolute;left:698px;top:132px;color:#193e40;writing-mode:vertical-rl;font:92px/1.22 calligraphy;letter-spacing:.037em;transform:rotate(-3deg)}
#seal{position:absolute;left:805px;top:482px;transform:rotate(3deg);font-size:20px;padding:7px 5px}
#hairline{position:absolute;left:772px;top:564px;height:110px;width:1px;background:linear-gradient(#9e6a36,#ab885300)}
</style></head><body>
"""+''.join(art)+"""
<div id="ground"></div><img id="closeup"><img id="sword"><div id="name">青衣剑客</div><b id="seal">归汴</b><div id="hairline"></div><canvas></canvas></body></html>"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1440,'height':780},device_scale_factor=2)
 p.set_default_timeout(180000)
 p.on('pageerror',lambda msg:print(msg))
 p.set_content(markup)
 p.add_script_tag(content=(tmp/'hero.cjs').read_text())
 if not study:
  p.evaluate('compose()')
  p.screenshot(path='hero.jpg',quality=97)
 else:
  svg=''.join(a for a in art if not a.startswith('<circle')).replace('<svg width=', '<svg xmlns="http://www.w3.org/2000/svg" width=')
  p.evaluate('url => scenery(url)','data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode())
  proof='--proof' in sys.argv
  if not proof:
   video=subprocess.Popen(['ffmpeg','-v','error','-nostdin','-y','-threads','1','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','-','-i','demo/score.wav','-t','12','-filter_threads','1','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','2','-preset','fast','-crf','15','-g','48','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-af','afade=t=out:st=10.35:d=1.65','-ac','2','-c:a','aac','-b:a','192k','-movflags','+faststart',tmp/'Swordswoman.mp4'],stdin=subprocess.PIPE)
  start=time.time()
  for n in ([0,60,83,118,159,202,226,255,286] if proof else range(288)):
   frame=base64.b64decode(p.evaluate('i=>take(i)',n))
   if proof:(tmp/('look%d.jpg'%n)).write_bytes(frame)
   else:video.stdin.write(frame)
   if n%24==0 or proof:print(n,round(time.time()-start,2),flush=True)
  if not proof:
   video.stdin.close()
   if video.wait():raise RuntimeError('Video encode failed')
   (tmp/'Swordswoman.mp4').replace('Swordswoman.mp4')
 b.close()
