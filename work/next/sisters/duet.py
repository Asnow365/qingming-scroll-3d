"""Bake the simultaneous sword performance and a tracked camera into a portable glTF.
Run from work/next after unpack.py. --city includes the static, continuous city.
"""
from choreography import *
import json,struct,sys

def read(path):
    with open(path,'rb') as f:
        magic,v,size,lenjs,kind=struct.unpack('<4s4I',f.read(20))
        assert (magic,v,kind)==(b'glTF',2,0x4e4f534a)
        doc=json.loads(f.read(lenjs))
        n,kind=struct.unpack('<I4s',f.read(8))
        assert kind==b'BIN\0' and n+28+lenjs==size
        return doc,bytearray(f.read(n))

def remap(doc,data,g):
    src,raw=read(g.name+'.glb')
    # All geometry and skinning accessors precede the eight solo animation clips.
    skin=src['skins'][0]
    last=skin['inverseBindMatrices']
    views=src['accessors'][last]['bufferView']+1
    base={key:len(doc.setdefault(key,[])) for key in
          ['nodes','meshes','materials','accessors','bufferViews','skins','textures','images']}
    end=0
    for v in src['bufferViews'][:views]:
        end=max(end,v['byteOffset']+v['byteLength'])
        v['byteOffset']+=len(data)
        doc['bufferViews'].append(v)
    data.extend(raw[:end])
    data.extend(b'\0'*(-len(data)%4))
    for a in src['accessors'][:last+1]:
        a['bufferView']+=base['bufferViews']
        doc['accessors'].append(a)
    for im in src['images']:
        im['bufferView']+=base['bufferViews']
        doc['images'].append(im)
    for tex in src['textures']:
        tex['source']+=base['images']
        doc['textures'].append(tex)
    for m in src['materials']:
        for block in [m,m['pbrMetallicRoughness']]:
            for key in ['baseColorTexture','normalTexture','metallicRoughnessTexture']:
                if key in block:block[key]['index']+=base['textures']
        m['name']=g.name+'_'+m['name']
        doc['materials'].append(m)
    for mesh in src['meshes']:
        for prim in mesh['primitives']:
            prim['indices']+=base['accessors']
            prim['material']+=base['materials']
            for a in prim['attributes']:prim['attributes'][a]+=base['accessors']
        doc['meshes'].append(mesh)
    for node in src['nodes']:
        if not node['name'].startswith(g.name):node['name']=g.name+'_'+node['name']
        if 'children' in node:node['children']=[n+base['nodes'] for n in node['children']]
        if 'mesh' in node:
            node['skin']+=base['skins']
            node['mesh']+=base['meshes']
        doc['nodes'].append(node)
    skin['name']=g.name
    skin['skeleton']+=base['nodes']
    skin['inverseBindMatrices']+=base['accessors']
    skin['joints']=[j+base['nodes'] for j in skin['joints']]
    doc['skins'].append(skin)
    # Keep the armatures distinct in DCC importers. The skinned meshes remain root nodes.
    parent=len(doc['nodes'])
    doc['nodes'].append(dict(name=g.name,children=[skin['skeleton']]))
    doc['scenes'][0]['nodes']+=[parent if i+base['nodes']==skin['skeleton']
                                else i+base['nodes'] for i in src['scenes'][0]['nodes']]
    assert [doc['nodes'][n]['name'] for n in skin['joints']]==[g.name+'_'+s for s in g.names]
    return skin['joints']

def bake(include_city):
    if include_city:
        doc,data=read('Qingming-Whole.glb')
        origin=vec(0,0,0)
    else:
        doc={'scene':0,'scenes':[{'nodes':[]}]}
        data=bytearray()
        origin=vec(0,10.5,0)
    doc['asset']={'version':'2.0','generator':'Bian Moon | Twin Blades'}
    doc['scenes'][0]['name']='汴月双锋'
    act={'name':'Twin Blades','samplers':[],'channels':[]}
    doc['animations']=[act]
    def accessor(a):
        a=np.asarray(a,dtype='<f4')
        assert a.ndim==2 and np.isfinite(a).all()
        group=doc.setdefault('bufferViews',[])
        off=len(data)
        data.extend(a.tobytes())
        group.append(dict(buffer=0,byteOffset=off,byteLength=a.nbytes))
        desc={'bufferView':len(group)-1,'componentType':5126,'count':len(a),
              'type':{1:'SCALAR',3:'VEC3',4:'VEC4'}[a.shape[1]]}
        if a.shape[1]==1:desc.update(min=[float(a.min())],max=[float(a.max())])
        doc.setdefault('accessors',[]).append(desc)
        return len(doc['accessors'])-1
    # Sample each frame at twice delivery rate. Keep editorial changes instantaneous.
    sample=np.arange(984,1361,dtype=float)/48
    tc=accessor((sample-sample[0])[:,None])
    def channel(node,kind,values,timeline=tc):
        if kind=='rotation':
            values=R.from_matrix(values).as_quat()
            neg=(values[1:]*values[:-1]).sum(axis=1)<0
            values[1:]*=np.cumprod(np.where(neg,-1,1))[:,None]
        doc['nodes'][node][kind]=values[0].tolist()
        if np.max(np.abs(values-values[:1]))<1e-7:return
        act['channels'].append({'sampler':len(act['samplers']),'target':dict(node=node,path=kind)})
        act['samplers'].append({'input':timeline,'output':accessor(values)})
    for q in (1,0):
        g=Rig(q)
        ids=remap(doc,data,g)
        def pose(t):
            pos,yaw,_,kw=cast(t,q)
            p,r,_=perform(g,**kw)
            r[0]=XYZ(y=yaw)@r[0]
            p=p*g.scale
            p[0]+=pos-origin
            return p,r
        pos,rot=map(np.array,zip(*(pose(t) for t in sample)))
        for i,node in enumerate(ids):
            channel(node,'translation',pos[:,i])
            channel(node,'rotation',rot[:,i])
    # glTF does not animate field of view. Compensate focal changes with the dolly.
    cut=[613,635,656,674]
    ct=np.sort(np.r_[sample,np.array(cut)/24-.0001])
    focal=1.5
    def camera(t):
        x,y,z,d,r,p,_,_,_,_,_,_,_,f,_=lens(t)[0]
        mat=XYZ(y=r)@XYZ(x=-p)
        return vec(x,y,z)-origin+mat[:,2]*(d*focal/f),mat
    pos,rot=map(np.array,zip(*(camera(t) for t in ct)))
    doc['cameras']=[dict(name='Bian River',type='perspective',
        perspective=dict(yfov=2*np.arctan(.5/focal),znear=.045,zfar=980,aspectRatio=1920/816))]
    node=len(doc['nodes'])
    doc['scenes'][0]['nodes'].append(node)
    doc['nodes'].append(dict(name='Dolly',camera=0))
    ct=accessor((ct-ct[0])[:,None])
    channel(node,'translation',pos,ct)
    channel(node,'rotation',rot,ct)
    doc['buffers']=[dict(byteLength=len(data))]
    js=json.dumps(doc,separators=(',',':'),allow_nan=False).encode()
    js+=b' '*(-len(js)%4)
    dst=Path('TwinBlades-City.glb' if include_city else 'TwinBlades.glb')
    tmp=dst.with_suffix('.partial')
    with open(tmp,'wb') as f:
        f.write(struct.pack('<4sIIII',b'glTF',2,len(js)+len(data)+28,len(js),0x4e4f534a))
        f.write(js)
        f.write(struct.pack('<I4s',len(data),b'BIN\0'))
        f.write(data)
    tmp.replace(dst)
    print(dst,dst.stat().st_size,'bytes,',len(act['channels']),'animated channels')
if __name__=='__main__':bake('--city' in sys.argv)
