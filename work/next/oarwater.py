"""Blender water. Objects remain static and the ring centres come from the four sculls."""
import math,json
def apply(wire,link,geometry,water,scene,root):
 hits=json.loads((root/'oars.json').read_text())
 assert len(hits)==4
 def mathop(x,y,op,A=None,B=None,name=''):
  out=wire('Math',x,y,name);out.operation=op
  for arg,k in ((A,0),(B,1)):
   if arg is None:continue
   if isinstance(arg,(float,int)):out.inputs[k].default_value=arg
   elif isinstance(arg,tuple):link(arg[0],out,arg[1],k)
   else:link(arg,out,0,k)
  return out
 coords=[]
 for i,(x,z,u,v) in enumerate(hits):
  q=wire('VectorMath',-2280,-1130-i*265,'桨触水 · '+str(i+1))
  q.operation='DISTANCE';link(geometry,q,'Position')
  q.inputs[1].default_value=(x,-z,-1.32)
  coords.append((q,'Value'))
 a=mathop(-2020,-1280,'MINIMUM',coords[0],coords[1])
 b=mathop(-2020,-1850,'MINIMUM',coords[2],coords[3])
 r=mathop(-1780,-1570,'MINIMUM',a,b,'最近的桨')
 d=mathop(-1550,-1180,'MULTIPLY',r,9.2)
 drift=mathop(-1330,-1190,'ADD',d,0,'水环相位')
 phase=drift.inputs[1]
 for frame in (1,scene.frame_end):
  phase.default_value=-(frame-1)/scene.render.fps*.57*2*math.pi
  phase.keyframe_insert(data_path='default_value',frame=frame)
 wave=mathop(-1090,-1180,'COSINE',drift)
 mask=mathop(-1550,-1540,'MULTIPLY',r,.594)
 fade=mathop(-1330,-1540,'SUBTRACT',1.06,mask,'涟漪渐隐')
 fade.use_clamp=True
 flute=mathop(-820,-1300,'MULTIPLY',wave,fade)
 lift=mathop(-580,-1300,'MULTIPLY',flute,.146)
 shape=mathop(-345,-1180,'ADD',water,lift,'桨下水纹')
 return shape
