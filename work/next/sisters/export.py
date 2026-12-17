from motion import *
import json,struct,sys,subprocess,hashlib
def export(g,to):
 doc={'asset':{'version':'2.0','generator':'Bian River / twin swords'},'scene':0,'scenes':[{'nodes':[0,1,2]}],'buffers':[]}
 data=bytearray()
 def put(k,v):
  a=doc.setdefault(k,[]);a.append(v);return len(a)-1
 def buf(b):
  while len(data)%4:data.append(0)
  d={'buffer':0,'byteOffset':len(data),'byteLength':len(b)};data.extend(b)
  return put('bufferViews',d)
 def acc(a,bounds=False):
  if a.ndim==1:a=a[:,None]
  a=np.ascontiguousarray(a)
  assert np.isfinite(a).all()
  d={'bufferView':buf(a.tobytes()),'componentType':{'float32':5126,'uint32':5125,'uint8':5121}[str(a.dtype)],'type':{1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[a.shape[1]],'count':len(a)}
  if bounds:d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
  return put('accessors',d)
 for i in range(3):
  put('images',{'bufferView':buf((cache/(g.name+str(i)+'.jpg')).read_bytes()),'mimeType':'image/jpeg'})
  put('textures',{'source':i})
 put('materials',{'name':'Silk','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicRoughnessTexture':{'index':1}},'normalTexture':{'index':2,'scale':.5}})
 for i,name in enumerate(['Skin','Gilt','Steel','Knot']):
  put('materials',{'name':name,'doubleSided':True,'pbrMetallicRoughness':{'metallicFactor':[0,.49,.44,.06][i],'roughnessFactor':[.64,.35,.21,.65][i]},'emissiveFactor':[.09,.12,.13] if i==2 else [0,0,0]})
 doc['materials'][1]['pbrMetallicRoughness']['baseColorFactor']=[.82,.9,.99,1] if g.q else [.84,.98,1,1]
 for j,(p,n,ix) in enumerate([(g.p,g.n,g.tri),(g.extraP,g.extraN,g.extraI)]):
  part=slice(len(g.p),None) if j else slice(0,len(g.p))
  attrs={'POSITION':acc((p*g.scale).astype(F),True),'NORMAL':acc(n),'JOINTS_0':acc(g.J[part]),'WEIGHTS_0':acc(g.W[part])}
  if j==0:
   attrs['TEXCOORD_0']=acc(g.uv)
   from ctypes import CDLL,c_void_p as V,c_int as Int
   f=CDLL(str(cache/'cluster.so')).tangents;f.argtypes=[Int,V,V,V,Int,V,V]
   tang=np.empty((len(p),4),'f4')
   f(len(p),p.ctypes.data,n.ctypes.data,g.uv.ctypes.data,len(ix),ix.ctypes.data,tang.ctypes.data)
   attrs['TANGENT']=acc(tang)
   primitives=[{'attributes':attrs,'indices':acc(ix),'material':0}]
  else:
   attrs['COLOR_0']=acc(np.clip(np.array(g.col,dtype=F)/255,0,1)**2.2)
   primitives=[]
   for tag in [1,2,3,4]:
    mask=np.array(g.tag)[ix[::3]]==tag
    primitives.append({'attributes':attrs,'indices':acc(ix.reshape(-1,3)[mask].ravel()),'material':tag})
  put('meshes',{'primitives':primitives});put('nodes',{'name':g.name+['Silk','Hands'][j],'mesh':j,'skin':0})
 for i,name in enumerate(g.names):
  d={'name':name,'translation':(g.local[i]*g.scale).tolist()}
  kids=[k+2 for k,y in enumerate(g.parent) if y==i]
  if kids:d['children']=kids
  put('nodes',d)
 for mesh in doc['meshes']:
  for prim in mesh['primitives']:
   for k in prim['attributes'].values():doc['bufferViews'][doc['accessors'][k]['bufferView']]['target']=34962
   doc['bufferViews'][doc['accessors'][prim['indices']]['bufferView']]['target']=34963
 inv=np.tile(np.eye(4,dtype=F),(len(g.names),1,1));inv[:,3,:3]=-g.rest*g.scale
 put('skins',{'inverseBindMatrices':acc(inv.reshape(-1,16)),'skeleton':2,'joints':list(range(2,len(g.names)+2))})
 for clip,length in durations.items():
  times=np.linspace(0,length,round(length*30)+1,dtype=F)
  p,m,e=zip(*(perform(g,clip,float(t)) for t in times))
  p=np.array(p)*g.scale;q=R.from_matrix(np.array(m).reshape(-1,3,3)).as_quat().reshape(len(p),-1,4)
  for j in range(1,len(q)):
   q[j,(q[j-1]*q[j]).sum(1)<0]*=-1
  a={'name':clip,'samplers':[],'channels':[]};alltime=acc(times,True);ends=acc(times[[0,-1]],True)
  for name,rows,default in [('rotation',q,np.tile([0,0,0,1],(len(g.names),1))),('translation',p,g.local*g.scale)]:
   for k in range(len(g.names)):
    vs=rows[:,k]
    if abs(vs-default[k]).max()<1e-7:continue
    const=abs(vs-vs[0]).max()<1e-7
    a['channels'].append({'sampler':len(a['samplers']),'target':{'node':k+2,'path':name}})
    a['samplers'].append({'input':ends if const else alltime,'output':acc((vs[[0,-1]] if const else vs).astype(F))})
  put('animations',a)
 while len(data)%4:data.append(0)
 doc['buffers']=[{'byteLength':len(data)}]
 b=json.dumps(doc,separators=(',',':')).encode();b+=b' '*(-len(b)%4)
 temp=to.with_suffix('.new');
 with temp.open('wb') as f:
  f.write(struct.pack('<4sIIII',b'glTF',2,28+len(data)+len(b),len(b),0x4e4f534a));f.write(b);f.write(struct.pack('<II',len(data),0x004e4942));f.write(data)
 temp.replace(to)
 print(to,to.stat().st_size,len(g.names),'joints',len(g.tri)//3+len(g.extraI)//3,'triangles')
if __name__=='__main__':
 for q in [1,0]:
  g=Rig(q);export(g,cache/(g.name+'.glb'))
