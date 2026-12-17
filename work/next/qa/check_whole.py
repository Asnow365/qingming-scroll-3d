"""Verify the single-mesh GLB against the segmented authoring model."""
from pathlib import Path
import sys,json,io
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
from whole import read,SOURCE,TARGET
from river_surface import W,H,DENSITY,TILE,OFFSET

def verify(path):
 base,src=read(SOURCE)
 model,out=read(path)
 assert len(model['meshes'])==len(model['nodes'])==len(model['scenes'])==1
 assert model['scenes'][0]['nodes']==[0] and model['nodes'][0]['mesh']==0
 assert not any('uri' in x for x in model['images']+model['buffers'])
 assert len(model['materials'])==2 and model['materials'][0]==base['materials'][0]
 assert len(model['meshes'][0]['primitives'])==2
 water=model['materials'][1]
 assert water['pbrMetallicRoughness']['baseColorTexture']==dict(index=0,texCoord=0)
 assert water['normalTexture']['index']==water['normalTexture']['texCoord']==1
 assert len(model['images'])==2
 raw=path.read_bytes()
 start=len(raw)-model['buffers'][0]['byteLength']
 def map_data(k):
  tex=model['textures'][k]
  pic=model['images'][tex['source']]
  view=model['bufferViews'][pic['bufferView']]
  assert view['byteOffset']%4==0 and pic['mimeType']=='image/png'
  i=start+view['byteOffset']
  with Image.open(io.BytesIO(raw[i:i+view['byteLength']])) as im:return np.array(im)
 color,normal=map_data(0),map_data(1)
 assert color.shape==(H,W,3) and normal.shape==(1024,1024,3)
 n=normal.astype('f')/127.5-1
 assert np.max(np.abs(np.linalg.norm(n,axis=2)-1))<.008
 assert np.min(n[:,:,2])>.65 and .04<np.std(n[:,:,:2])<.16
 # The tangent-normal field must be as continuous across tile borders as inside.
 for axis in (0,1):
  diff=np.abs(np.roll(n,1,axis=axis)-n)
  ratio=np.mean(np.take(diff,0,axis=axis))/np.mean(diff)
  assert .65<ratio<1.4
  print('Tiled normal seam / average absolute difference',round(float(ratio),4))
 anchors=json.loads((root/'oars.json').read_text())
 for x,z,_,_ in anchors:
  i,j=np.int32(np.array([x,z])*DENSITY+OFFSET)
  patch=color[j-13:j+14,i-13:i+14]
  assert np.ptp(patch[:,:,1])>35
 offsets={}
 def visit(i,parent):
  a=base['nodes'][i];here=parent+np.array(a.get('translation',[0.,0.,0.]))
  if 'mesh' in a:offsets[a['mesh']]=here
  for c in a.get('children',[]):visit(c,here)
 for i in base['scenes'][0]['nodes']:visit(i,np.zeros(3))
 assert len(offsets)==len(base['meshes'])
 total=0;common=0
 for mat,p in enumerate(model['meshes'][0]['primitives']):
  att=p['attributes'];xyz=out(att['POSITION']);rgb=out(att['COLOR_0'])
  assert len(xyz)==len(rgb) and np.isfinite(xyz).all()
  tri=out(p['indices']).reshape(-1,3)
  assert tri.max()<len(xyz) and p['material']==mat
  if mat==1:
   assert np.all(out(att['NORMAL'])==[0,1,0])
   assert np.all(out(att['TANGENT'])==[1,0,0,-1])
   assert np.allclose(out(att['TEXCOORD_0'])*[W,H],xyz[:,[0,2]]*DENSITY+OFFSET,atol=.0005,rtol=0)
   assert np.allclose(out(att['TEXCOORD_1'])*TILE,xyz[:,[0,2]],atol=.00003,rtol=0)
   # Shared world positions cannot acquire different UVs at panel boundaries.
   for uv in ('TEXCOORD_0','TEXCOORD_1'):
    assert len(np.unique(np.column_stack((xyz,out(att[uv]))),axis=0))==len(np.unique(xyz,axis=0))
  end=0;faces=0;error=0
  for i,origin in offsets.items():
   piece=base['meshes'][i]['primitives'][0]
   if piece['material']!=mat:continue
   vertices=src(piece['attributes']['POSITION'])+origin
   count=len(vertices);actual=xyz[end:end+count]
   error=max(error,np.max(np.abs(actual-vertices)))
   assert np.array_equal(vertices.astype('f'),actual)
   if mat==0:assert np.array_equal(src(piece['attributes']['COLOR_0']),rgb[end:end+count])
   a=src(piece['indices']).reshape(-1,3).astype('u4')
   key=np.sort(a.astype('u8'),axis=1)
   assert np.max(key)<2**21
   _,first=np.unique((key[:,0]<<42)|(key[:,1]<<21)|key[:,2],return_index=True)
   common+=len(a)-len(first)
   a=a[np.sort(first)]
   assert np.array_equal(tri[faces:faces+len(a)],a+end)
   end+=count;faces+=len(a)
  assert end==len(xyz) and faces==len(tri)
  total+=faces
  print('Material',mat,'vertices',end,'faces',faces,'max world offset',error)
 assert total==model['extras']['triangles']==base['extras']['triangles']-common
 for key in ('people','boats','houses','animals','trees'):assert model['extras'][key]==base['extras'][key]
 print('Single scene, node and mesh, 2 packed textures and all indexed surfaces verified.',model['extras'])
if __name__=='__main__':verify(Path(sys.argv[1]) if len(sys.argv)>1 else TARGET)
