from motion import *
import os,sys,time
from ctypes import CDLL,c_int as ci,c_void_p as cp,c_float as cf
from PIL import Image
from tripo import Asset
def load(name):
 lib=CDLL(str((cache/(name+'.so')).absolute()))
 return lib
lib=load('skin')
for name,params in [('figure','iippippippipi'),('bindFace','iip'),('deform','ipppppp')]:
 func=getattr(lib,name);func.argtypes=[{'i':ci,'p':cp}[p] for p in params];func.restype=None
def ptr(a):
 assert a.flags.c_contiguous
 return a.ctypes.data
class Artist(Rig):
 def __init__(self,q):
  super().__init__(q)
  self.xyz=np.vstack([self.p,self.extraP]);self.norm=np.vstack([self.n,self.extraN]);self.tc=np.vstack([self.uv,np.zeros((len(self.v),2),F)])
  self.triangles=np.concatenate([self.tri,self.extraI+len(self.p)]).astype('u4')
  self.vertices=np.zeros((len(self.xyz),10),F);self.vertices[len(self.p):,6:9]=self.col;self.vertices[len(self.p):,9]=self.tag
  src=os.getenv('TRIPO_ASSETS')
  img=Asset(q,src).img(0).convert('RGB') if src else Image.open(cache/(self.name+'0.jpg')).resize((4096,4096),Image.Resampling.LANCZOS)
  self.tex=np.array(img)
  self.W=np.ascontiguousarray(self.W);self.J=np.ascontiguousarray(self.J)
  lib.bindFace(q,len(self.p),ptr(self.p))
 def forward(self,yaw,*args,**kw):
  pos,rot,energy=perform(self,*args,**kw)
  rot[0]=XYZ(y=yaw)@rot[0]
  mat=matrices(self,pos,rot)
  mat[:,:3,:]*=self.scale
  blade=mat[self.ind['Blade']]
  return mat,np.r_[blade[:3,3]+blade[:3,2]*(.102/self.scale),blade[:3,3]+blade[:3,2]*(1.016/self.scale),energy]
 def skinpose(self,mat):
  m=mat.copy()
  m[:,:3,3]-=np.einsum('ijk,ik->ij',m[:,:3,:3],self.rest)
  m=m.astype(F)
  lib.deform(len(self.xyz),ptr(self.xyz),ptr(self.norm),ptr(self.J),ptr(self.W),ptr(m),ptr(self.vertices))
 def draw(self,im,depth,camera,base,sh=0):
  cam=camera.copy().astype(F);cam[:3]-=base
  lib.figure(im.shape[1],im.shape[0],ptr(im),ptr(cam),len(self.xyz),ptr(self.vertices),ptr(self.tc),len(self.triangles)//3,ptr(self.triangles),ptr(self.tex),sh,ptr(depth),self.q)
def proof(g,clip,t,i,yaw,focus='',night=0):
 mat,blade=g.forward(yaw,clip,t);g.skinpose(mat)
 print(clip,t,blade.round(2),flush=True)
 if focus:
  center=mat[g.ind[focus]][:3,3]
  center=vec(0,g.eye*g.scale,.051) if focus=='Head' else center
  h=.45 if focus=='Head' else .4;W,H=620,600
 else:
  center=vec(0,1.,0);h=2.5;W,H=810,700
 cam=np.array([*center,h*2.5,0,.07,t,h*2.5,0,0,night,.35,.16,2.5,0],F)
 im=np.empty((H,W,3),'u1');im[:]=np.linspace([36,56,75],[169,174,149],H)[:,None]
 g.draw(im,np.zeros((H,W),F),cam,vec(0,0,0))
 Image.fromarray(im).save(cache/('test%d-%02d.jpg'%(g.q,i)),quality=94)
if __name__=='__main__':
 for q in [0,1]:
  g=Artist(q)
  for i,params in enumerate([('Idle',0,-.34),('Walk',.22,1.1),('Run',.49,1.36),('Wave',1,0),('Guard',.72,-.3),('Slash',.716,-.3),('Slash',.896,.48),('Spin',1.28,.81),('Idle',0,0,'Head'),('Idle',0,-1.21,'Blade'),('Wave',1,-.35,'Hand_L'),('Guard',.71,.03,'Head',1)]):
   proof(g,params[0],params[1],i,*params[2:])
