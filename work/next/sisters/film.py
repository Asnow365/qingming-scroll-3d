"""Offline CPU render. All action, particles and lens changes share a 72 Hz timeline."""
from stage import *
from choreography import *
import subprocess
from pathlib import Path
from functools import lru_cache
class Film:
 def __init__(self,W,H):
  self.H=H;self.W=W
  self.g=[Artist(0),Artist(1)]
  city=load('city');self.city=city
  city.startCity.argtypes=[ci,ci];city.cityFrame.argtypes=[cp]*3
  city.exposeCity.argtypes=[cp,cp];city.exposeCity.restype=None
  city.startCity.restype=city.cityFrame.restype=None
  aura=load('aura');self.aura=aura.aura;self.aura.argtypes=[ci,ci,cp,cp,cp,cp,ci,cf,cf];self.aura.restype=None
  wd=os.getcwd()
  os.chdir(os.getenv('BIAN_SET','.'))
  assert Path('demo/cache/land.bin').is_file()
  city.startCity(W,H)
  os.chdir(wd)
 @lru_cache(maxsize=325)
 def rig(self,q,it):
  t=it/72
  point=cast(t,q)
  if point is None:return None
  base,yaw,sh,kw=point
  m,edge=self.g[q].forward(yaw,**kw)
  edge[:3]+=base;edge[3:6]+=base
  return base,m,edge,sh
 def render(self,frame,sub=0,expose=False,samples=1):
  tick=frame*3+sub;t=tick/72;cam,delta,force=lens(t);W,H=self.W,self.H
  image=np.empty((H,W,3),'u1');depth=np.empty((H,W),F)
  self.city.cityFrame(ptr(cam),ptr(image),ptr(depth))
  if expose:
   other=lens((frame*3+1-sub)/72)[0]
   self.city.exposeCity(ptr(other),ptr(image))
  if 21.82<t<23.52:
   # Dim the distant bridge during the dodge. Keep the fighters and the steel at full exposure.
   iris=ease((t-21.82)/.49)*(1-ease((t-22.86)/.66))
   lut=np.uint8((1-.42*iris)*np.arange(256))
   image=lut[image]
  if samples==1:return self.foreground(image,depth,tick)
  # Re-pose the actual skinned geometry inside each half of the shutter.
  # Reuse the depth-aware city integral, never mix images from different cuts.
  pixels=np.zeros_like(image,dtype='u2')
  for index in range(samples):
   offset=.5*sub+(index+.5)*(.5/samples)
   pixels+=self.foreground(image.copy(),depth.copy(),frame*3+offset)
  return ((pixels+samples//2)//samples).astype('u1')
 def foreground(self,image,depth,tick):
  W,H=self.W,self.H
  t=tick/72;cam,delta,force=lens(t)
  N=132 if 28<=t<=30 else 32
  history=np.full((2,N,7),-1,F)
  for q in (1,0):
   here=self.rig(q,tick)
   if here is None:continue
   base,m,edge,sh=here
   model=self.g[q];model.skinpose(m);model.draw(image,depth,cam,base,sh)
   for i in range(N):
    it=tick-i
    if shot(it/72)!=shot(t) and not (14<=shot(it/72)<=shot(t)<=16):break
    if i==0:
     history[1-q,i]=edge
     continue
    lo=int(it)
    last=self.rig(q,lo)
    if last is None:break
    sample=last[2]
    if it!=lo:
     later=self.rig(q,lo+1)
     if later is not None:sample=blend(sample,later[2],it-lo)
    history[1-q,i]=sample
  self.aura(W,H,ptr(image),ptr(depth),ptr(cam),ptr(history),N,delta,force)
  return image
def frames():
 folder=cache/'rush';folder.mkdir(exist_ok=True)
 width=int(os.getenv('WIDTH',724));height=round(width*.425)
 movie=Film(width,height)
 for v in sys.argv[2:]:
  fr=round(float(v)*24);t0=time.monotonic()
  im=movie.render(fr)
  Image.fromarray(im).save(folder/('%04d.jpg'%fr),quality=94)
  print(fr,fr/24,round(time.monotonic()-t0,3),flush=True)
if __name__=='__main__' and sys.argv[1]=='test':frames()
