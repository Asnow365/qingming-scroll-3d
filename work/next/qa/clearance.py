import numpy as np
from math import sin,cos,atan,sqrt
def ease(t):
 t=max(0,min(1,t));return t*t*(3-2*t)
def clearance(t):
 a=6.072389-atan(.0077*7.64+.064)
 side=np.array((cos(a),0,-sin(a)));axis=np.array((sin(a),0,cos(a)))
 center=np.array((7.64,-1.32,-2.216712))
 vert=np.array((0,1,0))
 L=18.66/14
 heel=(axis*3.51+side*.49+vert*2.15)*L
 tip=(-8.47*axis+side*.63+vert*6.27)*L
 angle=.342*(1-ease((t-15.17)/(20.32-15.17)))
 v=tip-heel;along=axis@v
 v=v+axis*(along*(cos(angle)-1)+v[1]*sin(angle))+vert*(v[1]*(cos(angle)-1)-along*sin(angle))
 line=heel[:,None]+v[:,None]*np.linspace(0,1,220)
 advance=np.clip((t-17)*.65,-1.65,2.77)
 turn=-.075-.839*ease((t-14.5)/(23.4-14.5))
 rot=np.array([[cos(turn),0,sin(turn)],[0,1,0],[-sin(turn),0,cos(turn)]])
 drift=-.32*np.clip(t-16.2,-3,5.8)
 x,y,z=(center+np.array([drift-advance*.8,.04*sin(t*2.7),advance*.36]))[:,None]+rot@line
 u=cos(-.32)*x-sin(-.32)*z;v=sin(-.32)*x+cos(-.32)*z
 delta=(6.07-5.95*(v/19)**2-1.2)-(y+.21)
 if np.any(abs(u)<4.69):return delta[abs(u)<4.69].min()
 return 990
samples=np.array([clearance(i/24) for i in range(270,528)])
print('Deck less 1.2 m and mast with 0.21 m margin, minimum clearance to analytic surface:',np.min(samples),'frame',np.argmin(samples)+270)
assert samples.min()>0
