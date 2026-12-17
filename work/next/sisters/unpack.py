"""Build the renderer's compact working meshes from the two published glTF assets."""
from pathlib import Path
import json
import numpy as np

def unpack(folder=Path('tests/rig')):
    folder.mkdir(parents=True,exist_ok=True)
    for name,scale in [('Xiaoqing',1.815/.979095),('Xiaobai',1.79/.9810485)]:
        data=Path(name+'.glb').read_bytes()
        size=int.from_bytes(data[12:16],'little')
        doc=json.loads(data[20:20+size])
        if data[:4]!=b'glTF' or len(doc['skins'][0]['joints'])!=106:
            raise ValueError('Expected a Twin Blades character')
        def view(i):
            v=doc['bufferViews'][i]
            if v.get('byteStride'):raise ValueError('Unexpected interleaved buffer')
            base=28+size+v.get('byteOffset',0)
            return memoryview(data)[base:base+v['byteLength']]
        def values(i):
            a=doc['accessors'][i]
            dim={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
            raw=np.frombuffer(view(a['bufferView']),dtype={5126:'<f4',5125:'<u4'}[a['componentType']],
                              offset=a.get('byteOffset',0),count=a['count']*dim)
            return raw.reshape(-1,dim) if dim>1 else raw
        mesh=doc['meshes'][0]['primitives'][0]
        attrs=mesh['attributes']
        p=values(attrs['POSITION'])/np.float32(scale)
        idx=values(mesh['indices'])
        assert idx.max()<len(p) and len(idx)%3==0 and np.isfinite(p).all()
        np.savez(folder/(name+'.npz'),p=p,n=values(attrs['NORMAL']),uv=values(attrs['TEXCOORD_0']),i=idx)
        for k,img in enumerate(doc['images']):
            assert img['mimeType']=='image/jpeg'
            (folder/(name+str(k)+'.jpg')).write_bytes(view(img['bufferView']))
        print(name,len(p),'costume vertices,',len(idx)//3,'triangles')
if __name__=='__main__':unpack()
