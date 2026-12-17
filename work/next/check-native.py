import bpy
sc=bpy.context.scene
assert len(bpy.data.meshes)>1250
print('meshes',len(bpy.data.meshes),len(bpy.data.objects))
for label,count in [('建筑',126),('人物',799),('树木',366),('舟船',24),('牲畜',41)]:
 obs=[ob for ob in sc.objects if ob.type=='MESH' and ob.name.startswith(label+' ')]
 print(label,len(obs),obs[0].location[:])
 assert len(obs)==count
assert sum(1 for m in sc.timeline_markers if m.camera)==len(bpy.data.cameras)==8
assert len(bpy.data.materials)==2
assert all(m.cycles.emission_sampling=='NONE' for m in bpy.data.materials)
assert sc.cycles.samples>=96 and sc.cycles.adaptive_min_samples>=12
assert all(me.color_attributes.active_color for me in bpy.data.meshes)
nodetree=bpy.data.materials['汴水'].node_tree
surf=[n for n in nodetree.nodes if n.type=='TEX_NOISE']
d=lambda:tuple(round(q.inputs['W'].default_value,4) for q in surf)
assert sum(n.label.startswith('桨触水') for n in nodetree.nodes)==4
phase=next(n for n in nodetree.nodes if n.label=='水环相位').inputs[1]
phase_values=[]
waves=[]
for i in range(7):
 sc.frame_set(1+i*240);bpy.context.view_layer.update()
 c=sc.camera
 print(i,sc.frame_current,c.name,c.data.type,d(),flush=True)
 waves.append(d())
 phase_values.append(phase.default_value)
assert len(set(waves))==7 and len(surf)==2
assert all(not im.filepath or im.packed_file for im in bpy.data.images)
print('OK',sum(len(me.polygons) for me in bpy.data.meshes))
from pathlib import Path
import subprocess,json
from mathutils import Vector
data=json.loads(subprocess.check_output(['node','tourpath.cjs'],cwd=Path(__file__).resolve().parent))
cam=bpy.data.objects['08 · 全卷游览'];target=bpy.data.objects['游览 · 取景中心']
def curves(ob):
 return [ob.animation_data.action.fcurves.find('location',index=n) for n in range(3)]
path=curves(cam)+curves(target)
assert all(len(x.keyframe_points)==len(data['keys']) for x in path)
start=1681
assert sc.frame_end==start-1+len(data['samples']) and sc.render.fps==data['fps']
worst=0
for i,point in enumerate(data['samples']):
 err=max(abs(c.evaluate(start+i)-q) for c,q in zip(path,point))
 worst=max(worst,err)
assert worst<.005,worst
print('camera curve error',worst)
for i in sorted({0,1,*range(0,len(data['samples']),45),len(data['samples'])-1,*[t*24 for t in [73,157,164,177]]}):
 sc.frame_set(start+i);bpy.context.view_layer.update()
 assert sc.camera==cam,(i,sc.camera)
 point=data['samples'][i]
 v=Vector(point[3:6])-cam.matrix_world.translation
 forward=cam.matrix_world.to_quaternion()@Vector((0,0,-1))
 assert v.normalized().dot(forward)>.99999
 assert (cam.matrix_world.translation-Vector(point[:3])).length<.008
 waves.append(d())
 phase_values.append(phase.default_value)
 for m in bpy.data.materials:
  fog=next(n for n in m.node_tree.nodes if n.type=='MAP_RANGE')
  near=fog.inputs['From Min'].default_value
  far=fog.inputs['From Max'].default_value
  assert abs(near-.7*point[6])<3,(near,point[6])
  assert far-near>60
  assert abs(far-point[6]-max(64,1.38*point[6]))<4
assert len(set(waves))==len(waves)
assert len(set(phase_values))==len(phase_values)
sc.frame_set(1);bpy.context.view_layer.update()
assert sc.camera.name.startswith('01')
print('Flight validated',len(data['samples']),sc.frame_end,len(waves))
