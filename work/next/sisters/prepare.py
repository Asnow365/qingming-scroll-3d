"""Prepare UV-preserving game meshes from the two user-supplied Tripo T poses."""
from tripo import *
from ctypes import CDLL,byref,c_int as I,c_float as F,c_void_p as V
import subprocess,sys
cache=P('tests/rig')
cache.mkdir(exist_ok=True,parents=True)
subprocess.run(['g++','-O3','-shared','-fPIC','-std=c++17','sisters/cluster.cpp','-o',cache/'cluster.so'],check=True)
lib=CDLL(str(cache/'cluster.so'))
lib.compact.argtypes=[I,V,V,V,I,V,F,V,V,V,V,V]
def extract(q):
 a=Asset(q,sys.argv[1]);name=['Xiaobai','Xiaoqing'][q]
 p=np.empty((900000,3),'f4');n=np.empty_like(p);uv=np.empty((len(p),2),'f4');i=np.empty(4800000,'u4');total=I()
 v=lib.compact(len(a.pos),a.pos.ctypes.data,a.nor.ctypes.data,a.uv.ctypes.data,len(a.ind),a.ind.ctypes.data,150,p.ctypes.data,n.ctypes.data,uv.ctypes.data,i.ctypes.data,byref(total))
 assert 0<v<len(p)
 p,n,uv,i=p[:v],n[:v],uv[:v],i[:total.value].reshape(-1,3)
 # The scan has fused and duplicated digits. Retain the cuff and the inside of the wrist.
 cut=(abs(p[:,0])>(.316 if q else .321))&(p[:,1]>(.706 if q else .736))
 use,idx=np.unique(i[~cut[i].any(1)].ravel(),return_inverse=True)
 p=p[use];uv=uv[use];n=n[use]
 print(name,len(p),len(idx)//3,flush=True)
 np.savez(cache/(name+'.npz'),p=p,n=n,uv=uv,i=idx.astype('u4'))
 for k,size in enumerate([2048,1024,1024]):
  im=a.img(k).convert('RGB').resize((size,size),Image.Resampling.LANCZOS)
  im.save(cache/(name+str(k)+'.jpg'),quality=[95,82,88][k],subsampling=0)
for q in (1,0):extract(q)
