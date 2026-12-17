import bpy,math,os,sys
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
os.chdir(root)
sys.path.insert(0,str(root))
import tourrig
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.import_scene.gltf(filepath=str(root/'Qingming.glb'))
scene=bpy.context.scene
scene.name='清明上河图 · 北宋汴京'
scene.render.engine='CYCLES'
scene.cycles.samples=96;scene.cycles.use_denoising=False;scene.cycles.max_bounces=4
scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=2
scene.cycles.sample_clamp_indirect=4
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.022
scene.cycles.adaptive_min_samples=12
scene.view_settings.view_transform='Standard'
scene.render.resolution_x=2560;scene.render.resolution_y=1440
scene.render.resolution_percentage=100
scene.frame_start=1;scene.frame_end=1680;scene.render.fps=24
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//画面/汴京-'
def collection(name):
 c=bpy.data.collections.new(name)
 scene.collection.children.link(c)
 return c
def add(name,data,c):
 o=bpy.data.objects.new(name,data);c.objects.link(o);return o
for j,parent in enumerate([o for o in scene.objects if o.type=='EMPTY' and o.parent is None]):
 c=collection('景物 ▸ '+parent.name)
 parent.empty_display_size=.04
 for ob in [parent,*list(parent.children_recursive)]:
  for old in list(ob.users_collection):old.objects.unlink(ob)
  c.objects.link(ob);ob.select_set(False)
c=collection('光照 ▸ 斜阳')
sun=add('春日',bpy.data.lights.new('朝晖','SUN'),c)
sun.data.energy=2.4;sun.data.angle=.085
sun.data.color=(1.0,.886,.72)
sun.location=(-37,-31,56)
sun.rotation_euler=Vector((.79,.52,-1.21)).to_track_quat('-Z','Y').to_euler()
# Upward normals on soil, road, water polygons. Lift overlapping wheel-worn paths.
import bmesh
for ob in scene.objects:
 if ob.type!='MESH' or not ob.name.startswith(('大地 ','汴河 · 水面 ')):continue
 bm=bmesh.new()
 bm.from_mesh(ob.data)
 for face in bm.faces:
  if face.normal.z<-.64 and max(z.co.z for z in face.verts)-min(z.co.z for z in face.verts)<.036:face.normal_flip()
 for vertex in bm.verts:
  if abs(vertex.co.z-.032)<1.e-5:vertex.co.z+=math.sin(vertex.co.x*3.5+vertex.co.y*8.3)*.0011
 bm.to_mesh(ob.data);bm.free()
cams=collection('镜头 ▸ 七景')
shots=[('虹桥争渡',1.5,2.55,2.35,55.6,.788,.421),('全卷鸟瞰',0,3,0,330,0,.65),('郊野踏青',166,1.52,.8,32,.23,.43),('汴河漕运',66,2,14,60,.469,.442),('沿河市集',-40,2.21,12,38,-.44,.669),('城门驼队',-139,6.77,0,64,.89,.418),('闹市酒楼',-184,2.85,-4,37,.535,.41)]
for i,(name,x,y,z,d,a,b) in enumerate(shots):
 data=bpy.data.cameras.new(name)
 data.clip_end=950;data.clip_start=.08
 data.lens=36/(2*(16/9)*math.tan(math.radians(16.5)))
 if i==1:data.type='ORTHO';data.ortho_scale=514
 data.passepartout_alpha=1;data.display_size=.63
 o=add(f'{i+1:02d} · {name}',data,cams)
 vec=Vector((d*math.sin(a)*math.cos(b),-d*math.cos(a)*(1 if i==0 else math.cos(b)),d*math.sin(b)))
 o.location=Vector((x,-z,y))+vec;o.rotation_euler=(-vec).to_track_quat('-Z','Y').to_euler()
 scene.timeline_markers.new(name,frame=1+240*i).camera=o
 if not i:scene.camera=o
tourrig.rig(scene,add,collection)
def config(t):
 global nodes,wire,link
 nodes=t.nodes;nodes.clear()
 def wire(n,x,y,name=''):
  node=nodes.new('ShaderNode'+n);node.location=(x,y)
  if name:node.label=name
  return node
 def link(a,b,index=0,socket=0):t.links.new(a.outputs[index],b.inputs[socket])
paper=(.978,.866,.671,1)
w=scene.world=bpy.data.worlds.new('淡设色 · 绢底')
w.use_nodes=True;config(w.node_tree)
out=wire('OutputWorld',180,0);bg=wire('Background',-40,0)
path=wire('LightPath',-660,0)
mix=wire('MixRGB',-320,0);mix.inputs[1].default_value=(.545,.618,.703,1);mix.inputs[2].default_value=paper
link(path,mix,'Is Camera Ray');link(mix,bg);link(bg,out)
def atmosphere(t,p):
 out=wire('OutputMaterial',1570,200)
 mix=wire('MixShader',1350,200,'远山淡墨')
 link(p,mix,0,1);link(mix,out)
 silk=wire('Emission',1100,-130,'绢本');silk.inputs[0].default_value=paper
 link(silk,mix,0,2)
 eye=wire('CameraData',75,810)
 depth=wire('MapRange',350,810,'镜头雾距');depth.interpolation_type='SMOOTHERSTEP'
 link(eye,depth,'View Z Depth')
 depth.inputs['To Min'].default_value=.026;depth.inputs['To Max'].default_value=.993
 for i,sh in enumerate(shots):
  key=240*i+1;d=sh[4]
  for name,v in [('From Min',d*.70),('From Max',d+max(64,d*1.38))]:
   p0=depth.inputs[name];p0.default_value= v if i!=1 else 800
   if i==1 and name=='From Max':p0.default_value=920
   p0.keyframe_insert(data_path='default_value',frame=key)
 for f in t.animation_data.action.fcurves:
  for k in f.keyframe_points:k.interpolation='CONSTANT' if 'Map Range' in f.data_path else 'LINEAR'
 tourrig.fog(depth)
 rays=wire('LightPath',640,845)
 factor=wire('Math',1000,800);factor.operation='MULTIPLY'
 link(rays,factor,'Is Camera Ray');link(depth,factor,0,1);link(factor,mix)
def lin(t):
 for f in t.animation_data.action.fcurves:
  for k in f.keyframe_points:k.interpolation='LINEAR'
m=bpy.data.materials['宋 · 汴京'];config(m.node_tree)
color=wire('VertexColor',-600,100,'彩绘');color.layer_name='Color'
g=wire('NewGeometry',-1190,-240)
stone=wire('TexNoise',-850,-240,'木石颗粒');stone.inputs['Scale'].default_value=10.7;stone.inputs['Detail'].default_value=2.15
link(g,stone,'Position')
bump=wire('Bump',-310,-400);bump.inputs['Strength'].default_value=.17;bump.inputs['Distance'].default_value=.014
link(stone,bump,'Fac','Height')
tex=wire('MixRGB',-300,100,'淡赭');tex.blend_type='MULTIPLY';tex.inputs[0].default_value=.091
link(color,tex,'Color',1);link(stone,tex,'Fac',2)
bs=wire('BsdfPrincipled',620,250,'木作与设色')
link(tex,bs,0,'Base Color');link(tex,bs,0,'Emission Color')
bs.inputs['Emission Strength'].default_value=.115
bs.inputs['Roughness'].default_value=.82;bs.inputs['Specular IOR Level'].default_value=.11
link(bump,bs,0,'Normal')
atmosphere(m.node_tree,bs)
m=bpy.data.materials['汴水'];config(m.node_tree)
g=wire('NewGeometry',-1250,0)
def ripples(y,scale,seed,speed):
 q=wire('VectorMath',-1030,y);q.operation='MULTIPLY'
 q.inputs[1].default_value=scale;link(g,q,'Position')
 noise=wire('TexNoise',-775,y,'流动的波形')
 noise.noise_dimensions='4D'
 noise.inputs['Scale'].default_value=1
 noise.inputs['Detail'].default_value=2.36
 noise.inputs['Roughness'].default_value=.55
 noise.inputs['Distortion'].default_value=.24
 s=noise.inputs['W']
 for t in [1,scene.frame_end]:
  s.default_value=seed+t*speed;s.keyframe_insert(data_path='default_value',frame=t)
 link(q,noise);return noise
a=ripples(320,(1.7,5.85,.3),.48,.021);b=ripples(-305,(.54,1.07,1.2),1.442,-.011)
lin(m.node_tree)
weight=wire('MixRGB',-480,170,'风纹');weight.inputs[0].default_value=.34
link(a,weight,0,1);link(b,weight,0,2)
import oarwater
weight=oarwater.apply(wire,link,g,weight,scene,root)
bp=wire('Bump',-230,-250,'碎波');bp.inputs['Strength'].default_value=.74;bp.inputs['Distance'].default_value=.142
link(weight,bp,0,'Height')
lake=wire('ValToRGB',-200,280,'水色')
lake.color_ramp.elements[0].position=.22;lake.color_ramp.elements[0].color=(.035,.119,.115,1)
lake.color_ramp.elements[1].position=.71;lake.color_ramp.elements[1].color=(.113,.29,.247,1)
link(weight,lake)
bs=wire('BsdfPrincipled',690,300,'汴河')
bs.inputs['Roughness'].default_value=.094;bs.inputs['IOR'].default_value=1.36;bs.inputs['Metallic'].default_value=.12
link(bp,bs,'Normal','Normal');link(lake,bs,0,'Base Color')
high=wire('ValToRGB',100,-150,'波光')
high.color_ramp.elements[0].position=.597;high.color_ramp.elements[0].color=(0,0,0,1)
high.color_ramp.elements[1].position=.703;high.color_ramp.elements[1].color=(1,.94,.76,1)
link(weight,high);link(high,bs,0,'Emission Color');bs.inputs['Emission Strength'].default_value=1.34
atmosphere(m.node_tree,bs)
# The silk haze and water sheen are visual accents, not area lights.
# Preserve the shader emission on hit while avoiding a light tree with 1.55M triangles.
for m in bpy.data.materials:m.cycles.emission_sampling='NONE'
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   space=area.spaces.active
   space.clip_end=1400;space.overlay.show_overlays=False
   space.region_3d.view_perspective='CAMERA';space.region_3d.view_camera_zoom=7
   space.region_3d.view_location=(0,0,2);space.region_3d.view_distance=68
   space.shading.type='SOLID';space.shading.color_type='VERTEX';space.shading.light='STUDIO'
   space.shading.show_cavity=True
bpy.context.view_layer.objects.active=scene.camera
scene.frame_set(1)
doc=bpy.data.texts.new('阅卷说明')
doc.write('清明上河图 · 三维长卷\n\n参考北宋张择端《清明上河图》全卷。物件纵深、不可见的街院和人物布局为艺术推演。\n全景和六段近景共享单一世界空间。房屋、船只、行人、车马、树木和摊铺可分别选中，骑手和船夫等跟随其父级。在时间轴中切换镜头，使用 F12 渲染。\n')
for n,shot in enumerate(shots):doc.write(f'第 {1+n*240} 帧　{shot[0]}\n')
doc.write('全景建议输出 8000 × 1696，近景建议 16∶9。汴水使用随时间变化的波纹材质，请在渲染模式下观看。人物、建筑和船只为静态。\n')
tourrig.guide(doc)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Qingming.blend'),compress=True)
if 'testshot' in sys.argv:
 scene.render.resolution_x=960;scene.render.resolution_y=540
 scene.cycles.samples=6
 scene.render.filepath=str(root/'tests/blend.png')
 bpy.ops.render.render(write_still=True)
