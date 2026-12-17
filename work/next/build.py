from pathlib import Path
import base64,subprocess,re
subprocess.run(['../node_modules/.bin/esbuild','app.js','--bundle','--minify','--outfile=bundle.js'],check=True)
h=Path("frame.html").read_text()
for link,file in [('blendFile','Qingming.blend'),('modelFile','Qingming.glb'),('printFile','Qingming-32K.jpg'),('photosFile','Qingming-4K.zip'),('filmFile','Qingming.mp4')]:
 if not Path(file).is_file():continue
 size=round(Path(file).stat().st_size/1e6)
 h=re.sub('(<a id="'+link+'"[^\n]*?<small>[^\n<]*?· )[0-9]+ MB',lambda m:m[1]+str(size)+' MB',h)
for k,t in [('BRUSH','../head.ttf'),('POSTER','opening.jpg'),('PANO','full.jpg'),('ORIGINAL','../small.jpg')]:
 h=h.replace(k+"DATA",base64.b64encode(Path(t).read_bytes()).decode())
rural=[]
for i,key in enumerate(['caravan','ford','spring','riders']):
 for slot in ['ref','shot']:
  name=Path('refs')/(('render-' if slot=='shot' else '')+key+'.jpg')
  url=base64.b64encode(name.read_bytes()).decode()
  rural.append(f'<img id="{slot}-{key}" alt="" src="data:image/jpeg;base64,{url}">')
h=h.replace('RURALDATA',''.join(rural))
data=Path("bundle.js").read_text().replace('</script','<\\/script')
licenses='\n'.join(Path(file).read_text() for file in ['../node_modules/three/LICENSE','../node_modules/earcut/LICENSE','../OFL.txt'])
h=h.replace("APPDATA",data).replace('LICENSES',licenses.replace('--','- -'))
Path("index.html").write_text(h)
