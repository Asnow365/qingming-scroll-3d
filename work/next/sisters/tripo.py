from pathlib import Path as P
import json,struct,numpy as np,io
from PIL import Image
class Asset:
 def __init__(s,q,folder):
  s.p=P(folder)/('female warrior 3d model.glb' if q else 'female character 3d model.glb')
  with s.p.open('rb') as f:
   f.seek(12);n=struct.unpack('<I',f.read(4))[0];f.seek(20)
   s.g=json.loads(f.read(n));s.base=28+n
  s.acc=s.g['accessors'];s.views=s.g['bufferViews']
  s.pos=s.attr(0);s.nor=s.attr(1);s.uv=s.attr(3);s.ind=s.attr(4)
 def view(s,i):
  v=s.views[i];return s.base+v.get('byteOffset',0),v['byteLength']
 def attr(s,i):
  a=s.acc[i]
  return np.memmap(s.p,mode='r',dtype={5126:'<f4',5125:'<u4'}[a['componentType']],offset=s.view(a['bufferView'])[0]+a.get('byteOffset',0),shape=(a['count'],{'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]))
 def img(s,i):
  with s.p.open('rb') as f:
   off,sz=s.view(s.g['images'][i]['bufferView']);f.seek(off);return Image.open(io.BytesIO(f.read(sz)))
