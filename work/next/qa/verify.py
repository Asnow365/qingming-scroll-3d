"""Verify exported assets without requiring a GPU or importing the scene into Blender."""
from pathlib import Path as P
from zipfile import ZipFile
from io import BytesIO
import json,math,struct,subprocess,sys
import os,base64
os.chdir(P(__file__).resolve().parent.parent)

def load_scene(path):
    with open(path,'rb') as f:
        magic,version,size,n,chunk=struct.unpack('<4s4I',f.read(20))
        assert magic==b'glTF' and version==2 and size==P(path).stat().st_size
        assert chunk==0x4e4f534a
        doc=json.loads(f.read(n))
        binary,kind=struct.unpack('<I4s',f.read(8))
        assert kind==b'BIN\x00' and f.tell()+binary==size
        assert all(v.get('byteOffset',0)+v['byteLength']<=binary for v in doc['bufferViews'])
        for accessor in doc['accessors']:
            assert all(math.isfinite(x) for x in accessor.get('min',[])+accessor.get('max',[]))
        return doc

def dimensions(stream):
    assert stream.read(2)==b'\xff\xd8'
    while True:
        assert stream.read(1)==b'\xff'
        code=stream.read(1)
        while code==b'\xff':code=stream.read(1)
        n=int.from_bytes(stream.read(2),'big')
        assert n>1
        if code in (b'\xc0',b'\xc1',b'\xc2'):
            _,h,w=struct.unpack('>BHH',stream.read(5))
            return w,h
        stream.read(n-2)

city=load_scene('Qingming.glb')
# Grass on the banks must stay clear of the wooden bridge and its abutments.
def check_crossing(doc):
    ground=next(m for m in doc['meshes'] if m['name']=='大地 · 1')['primitives'][0]
    with open('Qingming.glb','rb') as f:
        start=28+struct.unpack_from('<I',f.read(20),12)[0]
        def field(i,fmt):
            accessor=doc['accessors'][i]
            view=doc['bufferViews'][accessor['bufferView']]
            f.seek(start+view.get('byteOffset',0)+accessor.get('byteOffset',0))
            return list(struct.iter_unpack(fmt,f.read(accessor['count']*struct.calcsize(fmt))))
        verts=field(ground['attributes']['POSITION'],'<3f')
        idx=ground['indices']
        faces=field(idx,'<I' if doc['accessors'][idx]['componentType']==5125 else '<H')
        nearby=0
        for i in range(0,len(faces),3):
            x,y,z=verts[faces[i][0]]
            if abs(y+.91)>1e-4 or abs(x-189)>7 or abs(z-2.720833152)>8:continue
            nearby+=1
            for j in range(i,i+3):
                a,b,c=verts[faces[j][0]]
                assert abs(c-2.720833152)>1.85 or abs(a-189)>5.6,('reed under bridge',i,a,b,c)
        assert nearby>25
        print('Creek bridge clear, bank reeds checked',nearby)
check_crossing(city)
stats=city['extras']
for label,expected in [('人物',stats['people']),('建筑',stats['houses']),('树木',stats['trees']),('牲畜',stats['animals']),('舟船',stats['boats'])]:
    n=sum(m['name'].startswith(label+' ') for m in city['meshes'])
    assert n==expected,(label,n,expected)
figures=load_scene('Figures.glb')
assert len(figures['meshes'])==len(figures['nodes'])==8
assert len({n['name'] for n in figures['nodes']})==8
assert all('COLOR_0' in m['primitives'][0]['attributes'] for m in figures['meshes'])
actor=load_scene('Traveller.glb')
assert len(actor['animations'])==4
assert all(a['channels'][0]['target']['path']=='weights' for a in actor['animations'])
main=actor['meshes'][0]['primitives'][0]
assert len(main['targets'])==68
assert actor['accessors'][main['indices']]['count']==60905*3
assert actor['accessors'][main['attributes']['POSITION']]['count']==38192
def verify_rig(filename,triangles):
    model=load_scene(filename)
    assert len(model['skins'])==1 and len(model['meshes'])==2
    skin=model['skins'][0]
    names=[model['nodes'][i]['name'] for i in skin['joints']]
    assert len(set(names))==len(names)==model['accessors'][skin['inverseBindMatrices']]['count']==106
    assert {'Blade','Cord','Hips','Spine','Chest','Neck','Head','Jaw'}<=set(names)
    for hand in ('_L','_R'):
        assert {k+hand for k in ['Brow','Lid','LowerLid','Smile','Twist','Hand','Foot','Toe']}<=set(names)
        for digit in ['Pinky','Ring','Middle','Index','Thumb']:
            assert {digit+str(i)+hand for i in range(1,4)}<=set(names)
    assert len(model['images'])==3 and len(model['textures'])==3
    total=0
    for body in model['meshes']:
        for prim in body['primitives']:
            total+=model['accessors'][prim['indices']]['count']
            fields=prim['attributes']
            assert {'POSITION','NORMAL','JOINTS_0','WEIGHTS_0'}<=fields.keys()
            assert len({model['accessors'][v]['count'] for v in fields.values()})==1
    assert total==triangles*3
    assert {a['name'] for a in model['animations']}=={'Idle','Walk','Run','Wave','Salute','Slash','Spin','Guard'}
    assert all(c['target']['path'] in ('rotation','translation') for a in model['animations'] for c in a['channels'])
    print(filename,len(names),'joints and',triangles,'triangles')
verify_rig('Xiaoqing.glb',119055)
verify_rig('Xiaobai.glb',119790)
for f in ["TwinBlades.glb","TwinBlades-City.glb"]:
    duet=load_scene(f)
    assert len(duet["scenes"])==len(duet["animations"])==len(duet["cameras"])==1
    assert [len(k["joints"]) for k in duet["skins"]]==[106,106]
    assert len(duet["meshes"])==(5 if "-City" in f else 4)
print('Scene',stats,'clips',[a['name'] for a in actor['animations']])
for path,size in [('Qingming-32K.jpg',(32000,6784)),('full.jpg',(8000,1696)),('poster.jpg',(1920,816)),('TwinBlades.jpg',(1920,816)),('QingBai.jpg',(3200,1800)),('QingBai-full.jpg',(3200,1800)),('hero.jpg',(2880,1560)),('cast.jpg',(3600,1240))]:
    with open(path,'rb') as f:assert dimensions(f)==size,path
with ZipFile('Qingming-4K.zip') as album:
    assert len(album.namelist())==20 and not album.testzip()
    for name in album.namelist():
        with album.open(name) as f:
            assert dimensions(f)==(3840,2160),name
print('Long scroll and all twenty plates passed')
html=P('index.html').read_text()
views=json.loads(P('details.json').read_text())
assert sorted(v['plate'] for v in views)==list(range(1,21))
assert len({v['id'] for v in views})==20
assert {v['section'] for v in views}==set(range(6))
water_views={v['id'] for v in views if 'waterCamera' in v}
assert water_views=={'ford','quay','cargo','mast','riverside','moat'}
assert 'id="waterside"' in html and 'waterlineMap' in html
for v in views:
    if v['id'] not in water_views:continue
    cam=v['waterCamera']
    assert len(cam)==6 and all(math.isfinite(q) for q in cam)
    assert 8.5<=cam[3]<=32 and .16<=cam[5]<=.82 and cam[1]+cam[3]*math.sin(cam[5])>0
print('Six waterside cameras passed')
with ZipFile('Qingming-4K.zip') as album:
    for v in views:
        key=v['id']
        assert f"{v['plate']:02d} · {v['name']}.jpg" in album.namelist()
        assert len(v['camera'])==6 and all(math.isfinite(t) for t in v['camera'])
        assert len(v['walk'])==5 and all(math.isfinite(t) for t in v['walk'])
        assert .06<=v['walk'][3]<=1.28 and 5.2<=v['walk'][4]<=18
        x,y,w,h=v['rect']
        assert 0<=x<x+w<=38414 and 0<=y<y+h<=1800
        for slot,prefix in [('shot','render-'),('ref','')]:
            image=P('refs',prefix+key+'.jpg').read_bytes()
            width,height=dimensions(BytesIO(image))
            assert width>=940 and abs(width/height-(16/9 if slot=='shot' else w/h))<.006
            tag=html.split(f'id="{slot}-{key}"',1)[1].split('>',1)[0]
            assert base64.b64encode(image).decode() in tag,key
print('Six sections, twenty cameras and forty embedded images passed')
assert 'APPDATA' not in html and 'LICENSES -->' not in html
for key in ['id="onFoot"','walk-qing','reunion','id="roles"']:
    assert key in html
gallery=P('figures.html').read_text()
for path in ['Xiaoqing.glb','Xiaobai.glb']:
    assert path in gallery
for route in ['TwinBlades.mp4','figures.html#qing','watch.html','Guibian.mp4','Xiaoqing.glb','Xiaobai.glb','Qingming.blend','Qingming-32K.jpg','Qingming-4K.zip','Qingming-Whole.glb']:
    assert route in html and P(route.split('#')[0]).stat().st_size>0,route
for route in ['TwinBlades.jpg','TwinBlades.mp4','poster.jpg','Guibian.mp4','figures.html','index.html#walk-qing']:
    assert route in P('watch.html').read_text() and P(route.split('#')[0]).is_file()
assert 'id="modelFile" href="Qingming-Whole.glb"' in html
print('Viewer and screening links passed')
for film in ['TwinBlades.mp4','Guibian.mp4']:
    v,a=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',film]))['streams']
    assert (v['codec_name'],v['width'],v['height'],v['r_frame_rate'],v['nb_frames'],v['pix_fmt'])==('h264',1920,816,'24/1','864','yuv420p')
    assert (a['codec_name'],a['channels'],a['sample_rate'])==('aac',2,'48000')
    assert all(abs(float(d['duration'])-36)<.025 and abs(float(d['start_time']))<.025 for d in [v,a])
    if '--decode' in sys.argv:
        subprocess.run(['ffmpeg','-loglevel','error','-xerror','-threads','1','-i',film,'-f','null','-'],check=True)
    print(film,'36 s MP4 passed')

v,a=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json','Swordswoman.mp4']))['streams']
assert (v['codec_name'],v['width'],v['height'],v['r_frame_rate'],v['nb_frames'],v['pix_fmt'])==('h264',1600,900,'24/1','288','yuv420p')
assert (a['codec_name'],a['channels'],a['sample_rate'])==('aac',2,'48000')
assert all(abs(float(d['duration'])-12)<.025 and abs(float(d['start_time']))<.025 for d in [v,a])
if '--decode' in sys.argv:
    subprocess.run(['ffmpeg','-loglevel','error','-xerror','-threads','1','-i','Swordswoman.mp4','-f','null','-'],check=True)
print('12 s character study passed')
