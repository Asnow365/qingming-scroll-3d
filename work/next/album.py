"""Render selected full-resolution plates from the current geometry. Avoid touching the movie snapshot."""
import sys,base64,zipfile,time,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from film.shots import shots,pose
os.chdir(Path(__file__).resolve().parent)
photos=Path('album')
photos.mkdir(exist_ok=True)
frames={}
for i,(title,n,*_) in enumerate(shots):
 f=int(24*n*[.6,.55,.37,.71,.46,.62,.4,.53,.56,.42,.57,.58,.76,.7][i])
 t=1.37+sum(s[1] for s in shots[:i])+f/24
 frames[i+1]=(title,pose(i,f/(24*n-1)),round(t,6))
frames[1]=('春郊',[189.88,1.19,3.513,49,.248,.565],frames[1][2])
frames[2]=('踏青',[166.14,1.41,.41,17.8,.184,.306],frames[2][2])
frames[3]=('行旅',[136.4,1.34,11.93,17.81,.157,.26],frames[3][2])
frames[19]=('驮队',[205.53,1.26,.31,17.4,.405,.287],1.16)
frames[20]=('系舟',[189.82,.884,4.22,27,.032,.321],5.1)
frames[6]=('虹桥',[1.5,2.55,2.35,55.6,.788,.421],frames[6][2])
frames[7]=('落桅',[5.85,1.9,.69,31.1,.722,.41],frames[7][2])
frames[8]=('桥市',[.4,4.9,1.8,25,1.32,.754],frames[8][2])
frames[17]=('拱下',[2.82,1.97,2.31,28.39,1.027,.183],42.555)
frames[18]=('桥头',[-.9,3.298,14.68,28,.38,.483],38.34)
frames[15]=('巷口',[-199.47,1.91,-17.81,30,.191,.535],102.2)
frames[16]=('井市',[-225.57,1.43,-8.59,17,.143,.608],108.7)
todo=[int(a) for a in sys.argv[1:]]
if todo:
 with sync_playwright() as pl:
  b=pl.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
  p=b.new_page()
  p.set_content('<canvas></canvas>');p.evaluate('window.scrollPrint=true')
  p.add_script_tag(content=Path('test.bundle.js').read_text())
  for i in todo:
   name,cam,t=frames[i]
   path=photos/f'{i:02d} · {name}.jpg'
   clock=time.monotonic()
   data=p.evaluate(f'look({cam},3840,2160,0,{t})')
   raw=base64.b64decode(data.split(',')[1])
   assert raw.startswith(b'\xff\xd8') and len(raw)>750000
   path.write_bytes(raw)
   print(path,len(raw),round(time.monotonic()-clock,2),flush=True)
  b.close()
with zipfile.ZipFile(photos/'bundle.zip','w') as z:
 for i,(name,_,_) in sorted(frames.items()):
  file=f'{i:02d} · {name}.jpg'
  path=photos/file
  if not path.exists():path=Path('film/stills')/file
  assert path.stat().st_size>750000
  z.write(path,file)
with zipfile.ZipFile(photos/'bundle.zip') as z:assert not z.testzip() and len(z.namelist())==len(frames)
(photos/'bundle.zip').replace('Qingming-4K.zip')
print('ZIP',Path('Qingming-4K.zip').stat().st_size)
