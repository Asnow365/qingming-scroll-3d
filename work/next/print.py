import base64,time,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
Path('tiles').mkdir(exist_ok=True)
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page()
 p.on('console',lambda msg:print(msg.text[:300],flush=True))
 p.on('pageerror',lambda e:print(e,flush=True))
 p.set_content('<canvas></canvas>');p.evaluate('window.scrollPrint=true'); p.add_script_tag(content=open('test.bundle.js').read())
 for col in (4,5,3,6,2,7,1,8,0,9):
  for row in range(2):
   out=Path('tiles/%02d.jpg'%(10*row+col))
   if out.exists() and out.stat().st_size>215000:continue
   t=time.time()
   u=((col+.5)*3200-16000)*502/32000; v=(3392-(row+.5)*3392)*502/32000
   data=p.evaluate(f'look([0,3,0,330,0,.65],3500,3692,{502*3500/32000},1.2,[{u},{v}])')
   out.write_bytes(base64.b64decode(data.split(',')[1]));print(out,time.time()-t,out.stat().st_size,flush=True)
   assert out.stat().st_size>215000
 b.close()
