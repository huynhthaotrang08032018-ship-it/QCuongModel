"""Build a self-contained glTF 2 GLB with shared JPEG atlases, using NumPy & Pillow.
python bake_futsal.py <FutsalB> <workfolder>
"""
import sys,struct,json,io
import numpy as np
from pathlib import Path
from PIL import Image
a=np.load(Path(sys.argv[2])/'route-mesh.npz')
out=Path(__file__).resolve().parents[1]/'models'/'promenade.glb'
doc=dict(asset={'version':'2.0','generator':'DThU / Blender Futsal B'},scene=0,scenes=[{'nodes':[]}],nodes=[],meshes=[],materials=[],textures=[],accessors=[],bufferViews=[],images=[])
buf=bytearray()
def add(arr,key):
    doc[key].append(arr);return len(doc[key])-1
def view(data):
    while len(buf)%4:buf.append(0)
    i=add(dict(buffer=0,byteOffset=len(buf),byteLength=len(data)),'bufferViews')
    buf.extend(data);return i
def accessor(arr):
    arr=np.ascontiguousarray(arr)
    item=dict(bufferView=view(arr.tobytes()),componentType=5126 if arr.dtype.kind=='f' else 5123,count=len(arr),type='SCALAR' if arr.ndim==1 else 'VEC'+str(arr.shape[1]))
    if arr.ndim==2:
        item.update(min=arr.min(axis=0).tolist(),max=arr.max(axis=0).tolist())
    return add(item,'accessors')
names=list(dict.fromkeys(k.split('_')[1] for k in a.files))
for m in names:
    im=Image.open(Path(sys.argv[1])/'Textures'/('T_FB_'+m+'_BC.png'))
    im.thumbnail((4096,2048) if m=='Graphics' else (1024,1024),Image.Resampling.LANCZOS)
    data=io.BytesIO();im.save(data,format='JPEG',quality=93 if m=='Graphics' else 83,optimize=True,subsampling=0)
    tex=add(dict(source=add(dict(bufferView=view(data.getvalue()),mimeType='image/jpeg'),'images')),'textures')
    add(dict(name='FB_'+m,pbrMetallicRoughness={'baseColorTexture':{'index':tex},'roughnessFactor':.64 if m=='Trim' else .84,'metallicFactor':.02}),'materials')
total=0
for name in sorted(set(k.split('_')[0] for k in a.files)):
    prim=[]
    for key in a.files:
        if not key.startswith(name+'_'):continue
        arr=a[key];total+=len(arr)//3
        assert np.isfinite(arr).all()
        p,idx=np.unique(arr,axis=0,return_inverse=True)
        assert len(p)<65535
        prim.append(dict(indices=accessor(idx.ravel().astype('<u2')),attributes=dict(POSITION=accessor(p[:,:3]),NORMAL=accessor(p[:,3:6]),TEXCOORD_0=accessor(p[:,6:])),material=names.index(key.split('_')[1])))
    doc['scenes'][0]['nodes'].append(add(dict(name=name,mesh=add(dict(name=name,primitives=prim),'meshes')),'nodes'))
buf.extend(b'\0'*(-len(buf)%4))
doc['buffers']=[{'byteLength':len(buf)}]
meta=json.dumps(doc,separators=(',',':')).encode();meta+=b' '*(-len(meta)%4)
out.write_bytes(struct.pack('<4s4I',b'glTF',2,28+len(meta)+len(buf),len(meta),0x4e4f534a)+meta+struct.pack('<I4s',len(buf),b'BIN\x00')+buf)
print(total,'triangles',out.stat().st_size,'bytes',names)
