from pathlib import Path
import base64,subprocess,re,json
from renderer import update_renderer
update_renderer()
if any(not Path('walkmap.json').exists() or Path(f).stat().st_mtime_ns>Path('walkmap.json').stat().st_mtime_ns for f in ['model.js','bake-paths.js','walkground.js']):
 Path('tests/walk').mkdir(exist_ok=True,parents=True)
 subprocess.run(['../node_modules/.bin/esbuild','bake-paths.js','--bundle','--platform=node','--outfile=tests/walk/bake-paths.cjs'],check=True)
 subprocess.run(['node','tests/walk/bake-paths.cjs'],check=True)
subprocess.run(['../node_modules/.bin/esbuild','app.js','--bundle','--minify','--outfile=bundle.js'],check=True)
h=Path("frame.html").read_text()
if not Path('Guibian.mp4').is_file():
 h=re.sub('<!-- SHORT_START -->.*?<!-- SHORT_END -->','',h,flags=re.S)
if not Path('Traveller.glb').is_file():h=re.sub('<a id="playerFile".*?</a>','',h)
if not Path('figures.html').is_file():h=re.sub('<a id="castFile".*?</a>','',h)
if not Path('Swordswoman.mp4').is_file():h=re.sub('<a id="reelFile".*?</a>','',h)
for link,file in [('reelFile','Swordswoman.mp4'),('shortFile','Guibian.mp4'),('playerFile','Traveller.glb'),('blendFile','Qingming.blend'),('modelFile','Qingming-Whole.glb'),('printFile','Qingming-32K.jpg'),('photosFile','Qingming-4K.zip'),('filmFile','Qingming.mp4')]:
 if not Path(file).is_file():continue
 size=round(Path(file).stat().st_size/1e6)
 h=re.sub('(<a id="'+link+'"[^\n]*?<small>[^\n<]*?· )[0-9]+ MB',lambda m:m[1]+str(size)+' MB',h)
for k,t in [('BRUSH','../head.ttf'),('POSTER','opening.jpg'),('PANO','full.jpg'),('ORIGINAL','../small.jpg')]:
 h=h.replace(k+"DATA",base64.b64encode(Path(t).read_bytes()).decode())
rural=[]
for row in json.loads(Path('details.json').read_text()):
 key=row['id']
 for slot in ['ref','shot']:
  name=Path('refs')/(('render-' if slot=='shot' else '')+key+'.jpg')
  url=base64.b64encode(name.read_bytes()).decode()
  rural.append(f'<img id="{slot}-{key}" alt="" loading="lazy" src="data:image/jpeg;base64,{url}">')
h=h.replace('RURALDATA',''.join(rural))
data=Path("bundle.js").read_text().replace('</script','<\\/script')
licenses='\n'.join(Path(file).read_text() for file in ['../node_modules/three/LICENSE','../node_modules/earcut/LICENSE','../OFL.txt'])
h=h.replace("APPDATA",data).replace('LICENSES',licenses.replace('--','- -'))
Path("index.html.tmp").write_text(h)
Path("index.html.tmp").replace("index.html")
