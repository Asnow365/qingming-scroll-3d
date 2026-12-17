# Native, editable camera and tracking target. All movement is stored in FCurves.
import bpy,math,json,subprocess
from pathlib import Path
src=Path(__file__).resolve().parent
path=json.loads(subprocess.check_output(['node','tourpath.cjs'],cwd=src))
first=1681
fps=path['fps']
last=first+fps*path['duration']-1
keys=path['keys']
assert keys[0]['f']==0 and keys[-1]['f']==last-first+1
def frame(n):
 return first+round(n*fps)
def make_curve(ob,n,i):
 a=ob.animation_data.action
 curve=a.fcurves.find('location',index=n)
 curve.keyframe_points.add(len(keys)-1)
 for j,(k,pt) in enumerate(zip(keys,curve.keyframe_points)):
  f=first+k['f']
  x=k['values'][i]
  slope=k['slopes'][i]
  h0=(f-(first+keys[j-1]['f']))/3. if j else 3.
  h1=(keys[j+1]['f']+first-f)/3. if j+1<len(keys) else 3.
  pt.co=f,x
  pt.interpolation='BEZIER'
  pt.handle_left_type='FREE'
  pt.handle_right_type='FREE'
  pt.handle_left=(f-h0,x-slope*h0)
  pt.handle_right=(f+h1,x+slope*h1)
 curve.update()
def rig(scene,add,collection):
 c=collection('镜头 ▸ 连续游览')
 data=bpy.data.cameras.new('全卷游览')
 data.clip_end=950;data.clip_start=.08
 data.lens=36/(2*(16/9)*math.tan(math.radians(16.5)))
 data.passepartout_alpha=1;data.display_size=.7
 cam=add('08 · 全卷游览',data,c)
 target=add('游览 · 取景中心',None,c)
 target.empty_display_type='SPHERE';target.empty_display_size=.33
 for ob,offset in [(cam,0),(target,3)]:
  ob.location=keys[0]['values'][offset:offset+3]
  ob.keyframe_insert(data_path='location',frame=first)
  for n in range(3):make_curve(ob,n,n+offset)
 tr=cam.constraints.new('TRACK_TO')
 tr.name='镜头朝向取景中心';tr.target=target
 tr.track_axis='TRACK_NEGATIVE_Z';tr.up_axis='UP_Y'
 scene.timeline_markers.new('全卷游览 · 春郊',frame=first).camera=cam
 for t,label in [(24,'行旅'),(47,'漕船'),(73,'虹桥'),(97,'河市'),(125,'城楼'),(150,'酒楼'),(157,'牛车巷口'),(164,'香铺'),(177,'井市')]:
  scene.timeline_markers.new('行卷 · '+label,frame=frame(t))
 scene.frame_end=last
 scene.render.fps=fps
 scene.sync_mode='FRAME_DROP'
def fog(node):
 for key in keys:
  d=key['values'][6]
  for name,v in [('From Min',d*.70),('From Max',d+max(64,d*1.38))]:
   sock=node.inputs[name]
   sock.default_value=v
   sock.keyframe_insert(data_path='default_value',frame=first+key['f'])
 for f in node.id_data.animation_data.action.fcurves:
  if node.name in f.data_path:
   for p in f.keyframe_points:
    if p.co.x<first:p.interpolation='CONSTANT'
    else:
     p.interpolation='BEZIER'
     p.handle_left_type='AUTO_CLAMPED';p.handle_right_type='AUTO_CLAMPED'
   f.update()
def guide(doc):
 doc.write(f'\n连续游览\n第 {first} 至 {last} 帧为完整路线，{fps} 帧每秒，共 {path["duration"]} 秒。前七个机位仍可单独出图。\n')
 doc.write('在时间轴定位至第 1681 帧，按空格播放。需要单独输出游览时，将起始帧设为 1681，结束帧保持不变。\n')
 doc.write('选择相机「08 · 全卷游览」编辑运镜，拖动「游览 · 取景中心」调整镜头朝向。两者均可直接修改关键帧。可在时间轴上找到牛车巷口、香铺和井市等段落。\n')
