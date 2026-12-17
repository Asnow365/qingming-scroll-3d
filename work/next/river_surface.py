"""Static glTF river material for the one-piece scroll, in scene metres.

UV0 is a unique contact and colour atlas. UV1 is a metric, periodic wave
normal field. No animation, lamps, environment or glTF extensions required.
"""
import io
import numpy as np
from scipy.ndimage import maximum_filter
from scipy.spatial import cKDTree
from PIL import Image

W,H=4096,2048
DENSITY=12.
OFFSET=np.array([1544.,1024.],dtype='f4')
TILE=24.

def coordinates(xz):
 return xz*DENSITY+OFFSET

def ramps(lo,hi,x):
 t=np.clip((x-lo)/(hi-lo),0,1)
 return t*t*(3-2*t)

def wet_edges(verts,faces,level):
 # Only triangles that straddle the plane contribute. Keep transition
 # positions in world space until after the cut, including tilted oars.
 h=verts[:,1]
 below=h[faces]<level
 active=below.any(1)&~below.all(1)
 f=faces[active]
 a,b,c=below[active].T
 i=np.where(a==b,2,np.where(b==c,0,1))
 order=(i[:,None]+np.arange(3))%3
 p,q,r=verts[np.take_along_axis(f,order,axis=1)].transpose(1,0,2)
 def hit(v):
  d=v-p
  return (p+d*((level-p[:,1])/d[:,1])[:,None])[:,[0,2]]
 return np.stack([hit(q),hit(r)],axis=1)

def edge_samples(edges):
 first=edges[:,0];v=edges[:,1]-first
 # 2 cm sample spacing limits distance error to 1 cm.
 steps=np.maximum(1,np.ceil(np.linalg.norm(v,axis=1)*50).astype(int))
 ids=np.repeat(np.arange(len(steps)),steps+1)
 u=(np.arange(len(ids))-np.repeat(np.cumsum(steps+1)-steps-1,steps+1))/steps[ids]
 return first[ids]+u[:,None]*v[ids]

def raster(xz,tri):
 # Allocate a gutter for bilinear and mip filtering around all three waterways.
 footprint=np.zeros((H,W),dtype=bool)
 for a,b,c in coordinates(xz)[tri]:
  lo=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)
  hi=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)
  x,z=lo;r,t=hi
  footprint[z:t,x:r]=True
 return maximum_filter(footprint,size=51)

def waves(n=1024):
 # A periodic surface slope spectrum. Long waves are nearly parallel;
 # short ripples spread across the wind. The derivatives are taken in metres.
 rng=np.random.default_rng(258)
 z=np.fft.fftfreq(n,d=TILE/n)[:,None]
 x=np.fft.rfftfreq(n,d=TILE/n)[None,:]
 r=np.hypot(x,z)
 source=np.fft.rfft2(rng.standard_normal((n,n)))
 long=np.exp(-.5*((r-1.28)/.69)**2-3.6*((x-.31*z)/(r+.01))**2)
 short=np.exp(-.5*((r-4.)/1.58)**2-1.8*((x+.16*z)/(r+.01))**2)
 cross=np.exp(-.5*((r-2.25)/1.05)**2-4.*((z+.7*x)/(r+.01))**2)
 spectrum=source*(long+.16*short+.34*cross)/(r+.25)
 sx,sz=[np.fft.irfft2(1j*axis*spectrum) for axis in (x,z)]
 gain=.137/np.sqrt(np.mean(sx*sx+sz*sz))
 normal=np.stack((-gain*sx,-gain*sz,np.ones_like(sx)),axis=-1)
 normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
 return np.uint8(np.clip(normal*127.5+128,0,255))

def texture(img):
 # Encode only the procedural material data into lossless glTF image buffers.
 stream=io.BytesIO()
 Image.fromarray(img).save(stream,format='PNG',compress_level=3)
 return stream.getvalue()

class River:
 def __init__(self,level,oars):
  self.level=level;self.oars=oars
  self.bank=[];self.hulls={}

 def sample(self,vessel,pts,indices):
  y=pts[:,1]
  if y.min()>=self.level or y.max()<self.level:return
  edges=wet_edges(pts,indices,self.level)
  if not len(edges):return
  if vessel:self.hulls.setdefault(vessel,[]).append(edges)
  else:self.bank.append(edges)

 def bake(self,points,indices):
  assert np.all(points[:,1]==self.level)
  xz=points[:,[0,2]]
  footprint=raster(xz,indices)
  bank=np.concatenate(self.bank);boats=np.concatenate([e for batch in self.hulls.values() for e in batch])
  print('Surface contacts',len(bank),'bank,',len(boats),'boat segments across',len(self.hulls),'boats;',len(self.oars),'oars',flush=True)
  rng=np.random.default_rng(1120)
  # Smooth noise lookup in world space, independent of the page edges.
  grid=rng.standard_normal((2048,2048),dtype=np.float32)
  def noise(x,z):
   i=np.floor(x).astype('i');j=np.floor(z).astype('i')
   u=(x-i).astype('f');v=(z-j).astype('f')
   u=u*u*(3-2*u);v=v*v*(3-2*v)
   row=lambda k:grid[k%2048,i%2048]*(1-u)+grid[k%2048,(i+1)%2048]*u
   return row(j)*(1-v)+row(j+1)*v
  trees=[]
  for segments in (bank,boats):
   samples=edge_samples(segments)
   trees.append(cKDTree(samples,leafsize=20))
  # A neutral fallback beyond the texture gutter is also a stable average
  # at the coarsest mip levels on a fully zoomed-out scroll.
  base=np.array([36/195,77/245,62/248],dtype='f')
  atlas=np.empty((H,W,3),dtype=np.uint8);atlas[:]=[119,152,137]
  for start in range(0,H,128):
   row,col=np.nonzero(footprint[start:start+128])
   if not len(row):continue
   row+=start
   x=(col.astype('f')+.5-OFFSET[0])/DENSITY
   z=(row.astype('f')+.5-OFFSET[1])/DENSITY
   pos=np.stack([x,z],axis=1)
   coast,hull=[np.minimum(t.query(pos,distance_upper_bound=1.68)[0],1.68).astype('f') for t in trees]
   d=np.minimum(coast,hull)
   # Flow along the river with weaker cross ripples in the creek and moat.
   along=np.where((x<-113)|(x>176),z,x)
   across=np.where((x<-113)|(x>176),x,z)
   roll=noise(.125*along,.32*across)
   chop=noise(.69*along,.91*across)
   wind=noise(1.32*along,3.7*across+.42*chop)
   fine=noise(2.8*along+.33*wind,5.1*across)
   pocket=noise(.246*along-.56*across,.308*across+.214*along)
   ribbon=across*12.3+.512*along+1.7*chop+.75*wind+.62*roll
   ripple=np.cos(ribbon)
   near=1-ramps(.024,.68,d)
   boat=ramps(-.18,.22,coast-hull)
   warm=(1-ramps(.12,1.43,coast))*(1-boat)
   hue=.033*chop+.042*wind+.024*fine+.044*ripple
   shade=1-near*(.188+.276*boat)
   tint=1+.076*roll+.109*pocket+hue
   rgb=base[None,:]*(tint*shade)[:,None]
   rgb+=np.stack([.042*warm+.009*roll,-.014*warm,-.047*warm-.011*roll],axis=1)
   # Break the narrow pale lines along the waterline. No speed wakes on
   # moored boats. Leave openings between the strokes like drawn ripples.
   flut=d+.036*wind+.025*chop+.032*roll
   gap=ramps(-.14,1.09,.62*chop+.72*wind+.28*fine)
   band=ramps(.66,.998,np.cos((flut-.145)*16.5))
   line=(1-ramps(.11,1.02,d))*band*(.13+.87*gap)*(.135+boat*.334)
   flecks=ramps(.61,1.62,.76*wind+.51*fine+.49*pocket)*ramps(.12,.97,ripple)
   second=ramps(.62,1.58,.66*fine-.62*wind+.42*roll)*ramps(.61,.998,np.cos(7.5*x+9.3*z+1.7*chop))
   light=(flecks*.57+second*.32)*ramps(.01,.55,d)
   # Four measured blade contacts, at the positions used by the WebGL rig.
   for ax,az,dx,dz in self.oars:
    if az<z.min()-2.5 or az>z.max()+2.5:continue
    rx=x-ax;rz=z-az
    r=np.hypot((rx*dx+rz*dz-.10)*.82,rx*dz-rz*dx)
    bend=r+.024*wind+.023*roll
    ring=ramps(.59,.991,np.cos(10.9*bend-1.58))
    line+=(1-ramps(.14,1.93,r))*ring*(.34+.66*gap)*.55
   glint=np.clip(light+line,0,.85)[:,None]
   rgb+=glint*(np.array([.94,.88,.631],dtype='f')-rgb)
   rgb=np.maximum(rgb,.025)
   atlas[row,col]=np.clip((1.055*np.power(rgb,1/2.4)-.055)*255+.5,0,255).astype('u1')
  return atlas,waves()

def attributes(points,colors):
 # Tint the common atlas by body of water. The river, creek and moat
 # retain their original relative hues. +U = +X, +V = +Z, outward = +Y.
 xz=points[:,[0,2]]
 ratio=colors[:,:3]/np.array([36,77,62],dtype='f')
 tint=np.empty_like(colors)
 tint[:,:3]=np.uint8(np.clip(np.rint(ratio*np.array([195,245,248])),0,255))
 tint[:,3]=255
 uv=coordinates(xz)/np.array([W,H],dtype='f')
 assert uv.min()>0 and uv.max()<1
 return tint,dict(TEXCOORD_0=uv,TEXCOORD_1=xz/TILE,
                  NORMAL=np.tile(np.array([0,1,0],dtype='f'),(len(xz),1)),
                  TANGENT=np.tile(np.array([1,0,0,-1],dtype='f'),(len(xz),1)))
