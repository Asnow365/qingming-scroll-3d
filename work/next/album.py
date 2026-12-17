"""Render selected full-resolution plates from the current geometry. Avoid touching the movie snapshot."""
import sys,base64,zipfile,time,os
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
os.chdir(Path(__file__).resolve().parent)
photos=Path('album')
photos.mkdir(exist_ok=True)
views=json.loads(Path('details.json').read_text())
frames={v['plate']:(v['name'],v['camera'],v['time']) for v in views}
assert sorted(frames)==list(range(1,21))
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
