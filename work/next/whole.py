"""Bake the complete static Qingming.glb into one glTF node with one mesh.
Run from work/next with Python 3 + NumPy, SciPy and Pillow. The original is never modified.
"""
from pathlib import Path
import json,struct,hashlib,tempfile,os
import numpy as np
from river_surface import River,attributes,texture

ROOT=Path(__file__).resolve().parent
SOURCE=ROOT/'Qingming.glb'
TARGET=ROOT/'Qingming-Whole.glb'
TYPES={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}

def read(path):
 raw=path.read_bytes()
 magic,version,length,jlen,jtype=struct.unpack_from('<5I',raw)
 assert (magic,version,length,jtype)==(0x46546c67,2,len(raw),0x4e4f534a)
 d=json.loads(raw[20:20+jlen])
 size,tag=struct.unpack_from('<2I',raw,20+jlen)
 assert tag==0x004e4942 and size+28+jlen==length and d['buffers']==[{'byteLength':size}]
 def array(idx):
  a=d['accessors'][idx]
  b=d['bufferViews'][a['bufferView']]
  assert 'sparse' not in a and 'byteStride' not in b and b['buffer']==0 and not a.get('byteOffset',0)
  channels={'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
  t=np.dtype(TYPES[a['componentType']])
  assert b['byteLength']==t.itemsize*channels*a['count']
  return np.frombuffer(raw,dtype=t,offset=28+jlen+b.get('byteOffset',0),count=a['count']*channels).reshape(-1,channels)
 return d,array

def combine(src,dest):
 doc,array=read(src)
 assert doc['scene']==0 and len(doc['scenes'])==1 and len(doc['materials'])==2
 assert 'animations' not in doc and 'skins' not in doc and 'images' not in doc
 parts=[[],[]]
 seen=set();visited=set()
 def visit(j,offset,vessel=None):
  assert j not in visited
  visited.add(j)
  n=doc['nodes'][j]
  assert set(n)<={'name','children','translation','mesh'}
  origin=offset+np.asarray(n.get('translation',[0,0,0]),dtype=np.float64)
  # The segmented exporter flushes the boat hull around nested crew.
  # Later batches retain the vessel as parent, but have generic labels.
  if n['name'].startswith('舟船 '):vessel=n['name']
  if 'mesh' in n:
   i=n['mesh']
   assert i not in seen
   seen.add(i)
   for p in doc['meshes'][i]['primitives']:
    assert p.get('mode',4)==4 and set(p['attributes'])=={'POSITION','COLOR_0'}
    parts[p['material']].append((p,origin,vessel))
  for k in n.get('children',[]):visit(k,origin,vessel)
 for j in doc['scenes'][0]['nodes']:visit(j,np.zeros(3))
 assert len(visited)==len(doc['nodes']) and len(seen)==len(doc['meshes'])
 label='清明上河图 · 汴京全景'
 mesh={'name':label,'primitives':[]}
 data={'asset':{'version':'2.0','generator':'Qingming · Whole scroll'},'scene':0,
       'scenes':[{'name':label,'nodes':[0]}],'nodes':[{'name':label,'mesh':0}],'meshes':[mesh],
       'materials':doc['materials'],'extras':doc['extras'].copy(),'accessors':[],'bufferViews':[]}
 chunks=[];offset=0
 def add(a,component,kind,target=34962,**meta):
  nonlocal offset
  assert a.nbytes%4==0
  idx=len(chunks)
  data['bufferViews'].append(dict(buffer=0,byteOffset=offset,byteLength=a.nbytes,target=target))
  data['accessors'].append(dict(bufferView=idx,componentType=component,type=kind,count=len(a),**meta))
  chunks.append(a.tobytes());offset+=a.nbytes
  return idx
 assert len(parts[1])==1
 wet,where,_=parts[1][0]
 level=np.float32(array(wet['attributes']['POSITION'])[0,1]+where[1])
 water=River(level,json.loads((ROOT/'oars.json').read_text()))
 triangles=0;discarded=0;repeated=0;verts=0
 for material,group in enumerate(parts):
  points=[];colors=[];faces=[];start=0
  for p,origin,vessel in group:
   attr=p['attributes']
   assert doc['accessors'][attr['COLOR_0']]['normalized']
   xyz=(array(attr['POSITION'])+origin).astype('<f4')
   rgb=array(attr['COLOR_0'])
   idx=array(p['indices']).reshape(-1,3).astype('<u4')
   assert len(xyz)==len(rgb) and idx.max()<len(xyz) and np.isfinite(xyz).all()
   # Exclude only zero-area triangles. Check in double precision after baking.
   a,b,c=xyz.astype(np.float64)[idx].transpose(1,0,2)
   valid=np.any(np.cross(b-a,c-a)!=0,axis=1)
   discarded+=int((~valid).sum())
   # Double-sided primitives have no per-face normals. Repeated indices
   # draw the same triangle twice, even if the winding is reversed.
   idx=idx[valid]
   assert doc['materials'][material]['doubleSided']
   _,first=np.unique(np.sort(idx,axis=1),axis=0,return_index=True)
   repeated+=len(idx)-len(first)
   points.append(xyz);colors.append(rgb);faces.append(idx[np.sort(first)]+start)
   if material==0:water.sample(vessel,xyz,idx)
   start+=len(xyz)
  pos=np.concatenate(points);col=np.concatenate(colors);idx=np.concatenate(faces)
  assert idx.max()<start
  triangles+=len(idx);verts+=len(pos)
  v=add(pos,5126,'VEC3',min=pos.min(0).tolist(),max=pos.max(0).tolist())
  extras={}
  if material==1:
   col,fields=attributes(pos,col)
   extras={k:add(np.ascontiguousarray(a,dtype='<f4'),5126,'VEC'+str(a.shape[1])) for k,a in fields.items()}
   assert len(water.hulls)==doc['extras']['boats']
   color_map,normal_map=water.bake(pos,idx)
  c=add(col,5121,'VEC4',normalized=True)
  f=add(idx.ravel(),5125,'SCALAR',34963)
  mesh['primitives'].append({'attributes':{'POSITION':v,'COLOR_0':c,**extras},'indices':f,'material':material})
  print('Material',material,'input meshes',len(group),'vertices',len(pos),'triangles',len(idx),'bounds',pos.min(0),pos.max(0),flush=True)
 assert triangles+discarded+repeated==doc['extras']['triangles']
 data['extras']['triangles']=triangles
 # Embedded PNG payloads follow the 4-byte-aligned geometry accessors.
 data['images']=[];data['textures']=[]
 data['samplers']=[dict(wrapS=33071,wrapT=33071,minFilter=9987,magFilter=9729),
                   dict(wrapS=10497,wrapT=10497,minFilter=9987,magFilter=9729)]
 for i,(field,name) in enumerate(((color_map,'汴水 · 岸线与桨纹'),(normal_map,'汴水 · 风纹法线'))):
  raw=texture(field)
  index=len(data['bufferViews'])
  data['bufferViews'].append(dict(buffer=0,byteOffset=offset,byteLength=len(raw)))
  data['images'].append(dict(name=name,bufferView=index,mimeType='image/png'))
  data['textures'].append(dict(source=i,sampler=i))
  payload=raw+b'\x00'*(-len(raw)%4)
  chunks.append(payload);offset+=len(payload)
  print(name,field.shape,len(raw),flush=True)
 material=data['materials'][1]
 material['pbrMetallicRoughness']['baseColorTexture']=dict(index=0,texCoord=0)
 material['normalTexture']=dict(index=1,texCoord=1,scale=1.0)
 data['buffers']=[{'byteLength':offset}]
 text=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
 text+=b' '*(-len(text)%4)
 with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
  staged=Path(tmp)/dest.name
  with staged.open('wb') as f:
   f.write(struct.pack('<5I',0x46546c67,2,28+offset+len(text),len(text),0x4e4f534a));f.write(text)
   f.write(struct.pack('<2I',offset,0x004e4942))
   for chunk in chunks:f.write(chunk)
  fresh,arr=read(staged)
  assert fresh==data and len(fresh['meshes'])==len(fresh['scenes'])==len(fresh['nodes'])==1
  for i,chunk in enumerate(chunks[:len(data['accessors'])]):assert arr(i).tobytes()==chunk
  os.replace(staged,dest)
 print('vertices',verts,'zero-area faces omitted',discarded,'repeat faces omitted',repeated,data['extras'])
 print(dest.name,dest.stat().st_size,hashlib.sha256(dest.read_bytes()).hexdigest())
if __name__=='__main__':combine(SOURCE,TARGET)
