"""Articulated costume, hands, jian and facial controls. Tripo coordinates are Y-up."""
from pathlib import Path
import numpy as np
from math import sin,cos,pi,sqrt
from scipy.spatial.transform import Rotation as R
from scipy.interpolate import PchipInterpolator
cache=Path('tests/rig')
F=np.float32
vec=lambda *a:np.array(a,float)
I=np.eye(3)
def sat(x):return min(1,max(0,x))
def ease(x):
 x=sat(x);return x*x*(3-2*x)
def smooth(a,b,v):
 x=np.clip((v-a)/(b-a),0,1);return x*x*(3-2*x)
def unit(v):return v/max(1e-9,np.linalg.norm(v))
def XYZ(x=0,y=0,z=0):
 a,b,c,d,e,f=cos(x),sin(x),cos(y),sin(y),cos(z),sin(z)
 return np.array([[e*c,e*d*b-f*a,e*d*a+f*b],[f*c,f*d*b+e*a,f*d*a-e*b],[-d,c*b,c*a]])
def basis(x,z):
 x=unit(x);y=unit(np.cross(z,x))
 return np.column_stack([x,y,np.cross(x,y)])
def blend(a,b,w):return a*(1-w)+b*w
def side(s):return '_L' if s>0 else '_R'
class Rig:
 def __init__(self,q):
  self.q=q;self.name='Xiaoqing' if q else 'Xiaobai'
  self.scale=1.815/.979095 if q else 1.79/.9810485
  self.sho=.743 if q else .765
  self.z=-.012 if q else -.001
  self.wrist=.310 if q else .315
  self.wy=.738 if q else .766
  self.wz=-.014 if q else .001
  self.eye=.845 if q else .876
  self.names=[];self.parent=[];self.rest=[]
  self.v=[];self.tris=[];self.col=[];self.tag=[];self.weight=[]
  self.bone('Root','',0,0,0)
  self.bone('Hips','Root',0,.481,.009)
  self.bone('Spine','Hips',0,.563,.012)
  self.bone('Chest','Spine',0,.665,.014)
  self.bone('Neck','Chest',0,self.sho+.025,.012)
  self.bone('Head','Neck',0,self.sho+.057,.016)
  self.bone('Jaw','Head',0,self.eye-.036,.068)
  self.bone('Ribbon','Head',0,self.eye+.018,-.039)
  for s in [1,-1]:
   t=side(s)
   for n,h in [('Brow',.012),('Lid',.002),('LowerLid',-.004),('Smile',-.039)]:
    self.bone(n+t,'Head',s*(.01 if n=='Smile' else .023),self.eye+h,.066)
   self.bone('Clavicle'+t,'Chest',s*.025,self.sho,.005)
   self.bone('UpperArm'+t,'Clavicle'+t,s*.077,self.sho,self.z)
   self.bone('Forearm'+t,'UpperArm'+t,s*.204,self.sho,self.z)
   self.bone('Twist'+t,'Forearm'+t,s*.264,self.wy,self.wz)
   self.bone('Hand'+t,'Twist'+t,s*self.wrist,self.wy,self.wz)
   for k,x in enumerate([.175,.228,.268,.302]):
    self.bone('Silk'+str(k)+t,('UpperArm' if k==0 else 'Forearm')+t,s*x,self.wy,self.wz)
   self.bone('Thigh'+t,'Hips',s*.047,.463,.016)
   self.bone('Shin'+t,'Thigh'+t,s*.047,.259,.022)
   self.bone('Foot'+t,'Shin'+t,s*.047,.042,.021)
   self.bone('Toe'+t,'Foot'+t,s*.049,.015,.085)
   for k,z in enumerate((.068,0,-.069)):
    self.bone('Skirt'+str(k)+t,'Hips',s*.049,.476,z*.56)
    self.bone('Hem'+str(k)+t,'Skirt'+str(k)+t,s*.081,.235,z)
   self.hand(s,t)
   self.sash(s,t)
  self.bone('Blade','Hand_R',-self.wrist-.034,self.wy-.015,self.wz)
  self.bone('Cord','Blade',-self.wrist-.034,self.wy-.015,self.wz-.069)
  self.sword()
  self.rest=np.array(self.rest)
  self.local=self.rest-self.rest[np.maximum(self.parent,0)]
  self.ind={n:j for j,n in enumerate(self.names)}
  self.extra()
  a=np.load(cache/(self.name+'.npz'))
  self.p=a['p'];self.n=a['n'];self.uv=a['uv'];self.tri=a['i']
  self.skin()
 def bone(self,n,p,x,y,z):
  self.parent.append(self.names.index(p) if p else -1)
  self.names.append(n);self.rest.append(vec(x,y,z))
 def loft(self,rings,N=16,tag=1,rev=False):
  start=len(self.v)
  for k,(center,a,b,col,w) in enumerate(rings):
   for j in range(N):
    u=2*pi*j/N
    self.v.append(center+a*cos(u)+b*sin(u));self.col.append(col)
    self.tag.append(tag);self.weight.append(w)
    if k:
     m=start+(k-1)*N+j;n=start+(k-1)*N+(j+1)%N
     for tri in [[m,n,m+N],[m+N,n,n+N]]:
      self.tris.append(tri[::-1] if rev else tri)
 def hand(self,s,t):
  # Elliptical thenar / hypothenar masses and four distinct knuckle arcs.
  palm='Hand'+t
  skin=vec(220,181,162) if not self.q else vec(210,166,148)
  def at(x,y,z):return vec(s*(self.wrist+x*.001),self.wy+y*.001,self.wz+z*.001)
  def ring(x,y,z,h,w,k=1.,weights=None):
   return (at(x,y,z),vec(0,h*.001,0),vec(0,0,w*.001),skin*k,weights or {palm:1})
  # Double-bound cuff seals the cut between silk and the reconstructed wrist.
  silk=vec(73,141,138) if self.q else vec(213,218,214)
  edge=vec(175,197,167) if self.q else vec(243,228,189)
  cuff=[]
  for x,h,w,col in [(-12,14.5,20,silk*.87),(-8,15.8,20.7,silk),(-4,16,20,edge),(-3,16.15,20.1,edge),(-1,16,19.5,silk),(4,15,18,silk),(5,15.3,18.15,edge),(6,15.4,18,edge),(6.6,14.9,17.7,silk),(6.7,11,13,silk*.7)]:
   c,a,b,_,_=ring(x,0,0,h,w)
   cuff.append((c,a,b,col,{palm:1}))
  self.loft(cuff,28,4,s<0)
  self.loft([ring(*a) for a in [(-6,-.2,0,8,11,.86),(0,0,0,10.9,13.7,.95),(6,.2,.2,10.8,14.3),(13,-.2,1,11,16.9),(21,-.6,.4,11.2,19.4),(28,-.3,.1,10.3,20.5),(35,.2,-.4,9.4,20.6),(40,.3,0,8.8,19.9),(44,1,1,7.6,18.1),(47,2,2,5.5,14),(49,2,2,1,5,.95),(49.2,2,2,.02,.02)]],24,1,s<0)
  lengths=[('Index',43.,14.4,39.2,4.88,2.15),('Middle',44.,4.6,43.4,4.9,.28),('Ring',42.,-5.3,40.4,4.67,-1.38),('Pinky',38.,-14.6,32.8,4.18,-3.15),('Thumb',15.,10.,43.5,6.1,21.)]
  for digit,x,z,L,r,fan in lengths:
   thumb=digit=='Thumb'
   names=[digit+str(k+1)+t for k in range(3)]
   def center(u):
    if thumb:return at(x+u*L*.757,-4-u*9+2*u*u,z+u*fan)
    return at(x+L*u,1.9+.7*cos(u*pi)-u*1.5,z+fan*u)
   for i,u in enumerate([0,.445,.746]):
    self.bone(names[i],palm if i==0 else names[i-1],*center(u))
   rows=[]
   for u,m in [(-.19,.36),(-.09,.99),(0,1.04),(.14,1.02),(.27,.923),(.38,.906),(.445,.98),(.49,.94),(.616,.844),(.71,.81),(.746,.849),(.8,.84),(.89,.793),(.94,.723),(.98,.48),(1,.23),(1.007,.01)]:
    w={}
    for j,joint in enumerate([0,.445,.746]):
     f=ease((u-joint+.18)/.36)
     w={b:g*(1-f) for b,g in w.items()};w[names[j]]=f
    w[palm]=1-sum(w.values())
    red=vec(1,.973,.974) if u>.8 else vec(1,1,1)
    shade=1-.067*max(0,1-abs(u-.04)*4)-.04*max(0,1-abs(u-.45)*15)
    axis=vec(-s*.54,0,.84) if thumb else vec(-s*fan/L,0,1)
    rows.append((center(u),vec(0,r*m*.00113,0),axis*(r*m*.001),skin*red*shade,w))
   self.loft(rows,14,1,s<0)
   # Tiny convex nail plates, attached to the distal phalanx only.
   nail=[]
   for u,w,h in [(.775,.04,.95),(.80,.53,.96),(.871,.6,.926),(.946,.52,.839),(.97,.24,.703),(.973,.01,.66)]:
    nail.append((center(u)+vec(0,r*h*.001,0),vec(0,.00031,0),axis*(w*r*.001),skin*vec(1.067,1.015,1.034),{names[-1]:1}))
   self.loft(nail,10,1,s<0)
 def sash(self,s,t):
  # Two narrow, edge-bound silk streamers, tied to the back of the waist sash.
  start=vec(.038*s,.567 if self.q else .58,-.037 if self.q else -.048)
  base=vec(43,116,124) if self.q else vec(204,220,225)
  edge=vec(153,207,187) if self.q else vec(255,238,202)
  names=['Sash'+str(i)+t for i in range(10)]
  length=(.41 if s==-1 else .358)*(1 if self.q else 1.14)
  for i,j in enumerate(names):
   self.bone(j,'Spine' if i==0 else names[i-1],*(start+vec(0,-length*i/10,0)))
  rows=[]
  for k in range(51):
   f=k/50;i=min(9,k//5);j=min(9,i+1)
   w={names[i]:1} if j==i else {names[i]:1-(k%5)/5,names[j]:(k%5)/5}
   v=start+vec(0,-length*f,0)
   width=.0081+.0046*f+.0014*sin(9*f)
   rows.append((v,vec(width,0,0),vec(0,0,.0011),(edge if k in [2,45,48] else base*(.9+.115*f)),w))
  self.loft(rows,8,4)
 def sword(self):
  # A lenticular double edge, layered guard, brass ferrules and silk-wound grip.
  root=self.rest[self.names.index('Blade')]
  gold=vec(217,170,92);jade=vec(32,94,85) if self.q else vec(95,137,144)
  silver=vec(167,219,232) if self.q else vec(232,231,213)
  def rail(rows,n=18,m=2):
   rr=[]
   for z,w,h,col in rows:
    rr.append((root+vec(0,0,z/self.scale),vec(w/self.scale,0,0),vec(0,h/self.scale,0),col,{'Blade':1}))
   self.loft(rr,n,m)
  rail([(-.144,.001,.001,gold),(-.139,.024,.024,gold),(-.128,.026,.026,jade),(-.11,.018,.018,gold),(-.103,.014,.014,gold),(-.098,.013,.013,jade),(.081,.013,.013,jade),(.085,.022,.022,gold),(.102,.024,.024,gold)],18)
  for k in range(12):
   z=-.093+.014*k
   rail([(z,.0131,.0131,jade*.55),(z+.004,.0142,.0142,jade*1.15),(z+.009,.013,.013,jade)],14,4)
  rail([(.074,.026,.022,gold*.63),(.087,.066,.027,gold),(.096,.103,.021,gold),(.103,.107,.019,jade),(.11,.097,.018,gold),(.116,.05,.018,gold*.76),(.139,.026,.013,gold),(.151,.023,.008,gold)],30)
  rail([(.142,.023,.007,gold),(.152,.023,.006,gold*.64),(.154,.023,.006,silver),(.218,.022,.006,silver),(.897,.015,.0045,silver),(.94,.012,.0037,silver*1.08),(1.016,.00012,.0001,vec(255,255,255))],4,3)
  for j in range(3):
   z=.159+j*.012;rail([(z,.023,.006,gold),(z+.003,.022,.0074,gold)],4,2)
  # Braided silk and jade pendent suspended under the pommel.
  rows=[]
  for d,r,c in [(0,.002,gold),(.048,.002,gold),(.051,.009,gold),(.063,.011,jade*1.65),(.075,.006,gold),(.08,.009,gold),(.085,.009,jade),(.145,.013,jade*1.45),(.18,.015,jade*1.9)]:
   rows.append((root+vec(0,-d,-.128)/self.scale,vec(r/self.scale,0,0),vec(0,0,r/self.scale),c,{'Cord':1}))
  self.loft(rows,14,4)
 def extra(self):
  v=np.array(self.v,F);idx=np.array(self.tris,dtype='u4');tri=v[idx]
  normals=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);normals/=np.maximum(np.linalg.norm(normals,axis=1,keepdims=True),1e-20)
  n=np.zeros_like(v)
  for i in range(3):np.add.at(n,idx[:,i],normals)
  mag=np.linalg.norm(n,axis=1);n[mag<1e-7]=[0,1,0];n/=np.linalg.norm(n,axis=1,keepdims=True)
  self.extraP=v;self.extraN=n;self.extraI=idx.ravel()
 def skin(self):
  x0,y,z=self.p.T;x=abs(x0);N=len(x)
  w=np.zeros((N+len(self.v),len(self.names)),F)
  def layer(b,a):
   a=np.clip(a,0,1);w[:N]*=(1-a[:,None]);w[:N,self.ind[b]]+=a
  w[:N,self.ind['Hips']]=1
  layer('Spine',smooth(.456,.596,y));layer('Chest',smooth(.59,.706,y))
  layer('Neck',smooth(self.sho-.016,self.sho+.037,y));layer('Head',smooth(self.sho+.018,self.sho+.066,y))
  layer('Ribbon',smooth(-.056,-.113,z)*smooth(self.eye+.035,self.eye-.066,y)*smooth(.4,.558,y))
  face=smooth(.04,.059,z)*smooth(.049,.036,x)
  layer('Jaw',face*smooth(self.eye-.037,self.eye-.052,y)*smooth(self.eye-.077,self.eye-.057,y))
  # Identify the two toes from welded geometry, not a cylinder through the train.
  from scipy.sparse import csr_matrix
  from scipy.sparse.csgraph import connected_components
  tri=self.tri.reshape(-1,3)
  tri=tri[y[tri].max(1)<(.106 if self.q else .0405)]
  _,idx=np.unique(self.p,axis=0,return_inverse=True);idx=idx.ravel()
  a,b=idx[tri].ravel(),idx[tri[:,[1,2,0]]].ravel()
  components=connected_components(csr_matrix((np.ones(len(a)),(a,b)),shape=(N,N)),directed=False)[1][idx]
  for s in [1,-1]:
   t=side(s);half=(s*x0>0)
   # Separate left and right facial masks, excluding the temples and hair.
   def region(cx,cy,rx,ry):
    return face*half*smooth(1.37,.32,((x-cx)/rx)**2+((y-cy)/ry)**2)
   layer('Smile'+t,region(.010,self.eye-.039,.009,.009)*smooth(0,.008,x))
   layer('Brow'+t,region(.021,self.eye+.012,.019,.0068))
   dy=y-(self.eye+.214*(x-.022));meter=region(.023,self.eye,.016,.009)
   layer('LowerLid'+t,meter*smooth(.0008,-.0033,dy)*smooth(-.010,-.0055,dy))
   layer('Lid'+t,meter*smooth(-.0016,.0026,dy)*smooth(.009,.0045,dy))
   arm=half*smooth(.054,.104,x)*smooth(.548,.592,y)*smooth(.818,.78,y)*smooth(.081,.045,abs(z-self.z))
   layer('Clavicle'+t,arm)
   layer('UpperArm'+t,arm*smooth(.062,.113,x))
   layer('Forearm'+t,arm*smooth(.179,.228,x))
   layer('Twist'+t,arm*smooth(.228,.301,x))
   cloth=half*smooth(.107,.174,x)*smooth(.53,.571,y)*smooth(.02,.078,self.wy-y)
   layer('Hand'+t,arm*smooth(self.wrist-.022,self.wrist+.005,x)*smooth(self.wy-.054,self.wy-.016,y))
   w[:N]*=(1-cloth[:,None])
   prev=np.ones(N,F)
   for k,limit in enumerate([(.175,.228),(.228,.268),(.268,.302),None]):
    nxt=smooth(*limit,x) if limit else 0
    w[:N,self.ind['Silk'+str(k)+t]]=cloth*(prev-nxt)
    prev=nxt
   # Skirts have six panels, each with an independent lower hem, and soft central seams.
   sideWeight=smooth(-.047,.047,x0*s)
   front=smooth(.0,.087,z);back=smooth(.0,-.083,z)
   for k,panel in enumerate((front,1-front-back,back)):
    a=sideWeight*smooth(.516,.233,y)*panel
    b=smooth(.295,.077,y)
    w[:N,self.ind['Skirt'+str(k)+t]]=a*(1-b)
    w[:N,self.ind['Hem'+str(k)+t]]=a*b
   marker=components[np.argmin((x0-s*.052)**2+(y-.008)**2+(z-.081)**2)]
   foot=(components==marker)*smooth(.106 if self.q else .043,.065 if self.q else .022,y)
   assert np.sum(foot)>110,(self.q,s,np.sum(foot))
   layer('Thigh'+t,half*smooth(.51,.445,y)*smooth(.218,.292,y)*.10)
   layer('Shin'+t,half*smooth(.26,.118,y)*smooth(.023,.069,y)*.05)
   layer('Foot'+t,foot)
   layer('Toe'+t,foot*smooth(.068,.098,z))
  mask=y<.516
  w[:N,self.ind['Hips']][mask]*=smooth(.204,.517,y[mask])
  for i,row in enumerate(self.weight):
   for b,a in row.items():w[i+N,self.ind[b]]=a
  self.J=np.argsort(-w,axis=1,kind='stable')[:,:4].astype('u1')
  self.W=np.take_along_axis(w,self.J,axis=1)
  assert self.W.sum(1).min()>.1
  self.W/=self.W.sum(1)[:,None];self.J[self.W==0]=0
