"""Pack H3 surface maps and three detail levels into one game-ready GLB.
python tools/bake_h3.py ../KhatVong exports
"""
import io, json, struct, sys, hashlib
from pathlib import Path
from PIL import Image,ImageOps
import numpy as np
base=Path(sys.argv[1]); data=np.load(Path(sys.argv[2])/'h3_mesh.npz')
dst=Path(__file__).resolve().parents[1]/'models'/'h3.glb'
doc={'asset':{'version':'2.0','generator':'DThU | KhatVong.blend','extras':{'sha256':hashlib.sha256((base/'KhatVong.blend').read_bytes()).hexdigest(),'projection_m':9.4}},'scene':0,'scenes':[{'nodes':[]}]}
for key in ['nodes','materials','textures','images','meshes','accessors','bufferViews']:doc[key]=[]
buf=bytearray()
def add(key,v):
    doc[key].append(v)
    return len(doc[key])-1
def view(v):
    buf.extend(bytes(-len(buf)%4))
    i=add('bufferViews',{'buffer':0,'byteOffset':len(buf),'byteLength':len(v)})
    buf.extend(v)
    return i
def accessor(a):
    a=np.ascontiguousarray(a)
    attr={'bufferView':view(a.tobytes()),'componentType':{'f':5126,'B':5121,'H':5123,'I':5125}[a.dtype.char],'count':len(a),'type':'SCALAR' if a.ndim==1 else 'VEC'+str(a.shape[1])}
    if a.dtype.char=='B':attr['normalized']=True
    if a.ndim==2 and a.dtype.char=='f':attr.update(min=a.min(0).tolist(),max=a.max(0).tolist())
    return add('accessors',attr)
cache={}
def texture(name,suffix):
    if (name,suffix) in cache:return cache[name,suffix]
    im=Image.open(base/'Textures'/('T_KV_'+name+'_'+suffix+'.png')).convert('RGB')
    sz=2048 if suffix=='BC' and name in ['Graphics','Trim'] else 1024 if suffix=='BC' else 512
    im.thumbnail((sz,sz),Image.Resampling.LANCZOS)
    if suffix=='N_DX':
        r,g,b=im.split();im=Image.merge('RGB',(r,ImageOps.invert(g),b))
    out=io.BytesIO()
    im.save(out,format='JPEG',quality=94 if suffix=='BC' else 88,subsampling=0,optimize=True)
    image=add('images',{'mimeType':'image/jpeg','bufferView':view(out.getvalue())})
    cache[name,suffix]={'index':add('textures',{'source':image})}
    return cache[name,suffix]
materials={}
for tag in sorted(set(k.split('__')[1] for k in data.files)):
    name={'Glass':'Trim','Canopy':'Trim','Windows':'Graphics'}.get(tag,tag)
    pbr={'baseColorTexture':texture(name,'BC'),'metallicRoughnessTexture':texture(name,'ORM')}
    mat={'name':'H3_'+tag,'pbrMetallicRoughness':pbr}
    if tag in ['Granite','Terrace','Facade','Trim']:
        mat['normalTexture']={**texture(name,'N_DX'),'scale':.6}
    if tag in ('Canopy','Glass'):
        pbr['baseColorFactor']=[1.,1.,1.,.36 if tag=='Canopy' else .71]
        mat['alphaMode']='BLEND'
    materials[tag]=add('materials',mat)
counts=[0,0,0]
for node in sorted(set(k.split('__')[0] for k in data.files)):
    primitives=[]
    for key in data.files:
        if not key.startswith(node+'__'):continue
        tag=key.split('__')[1]
        a=data[key];assert np.isfinite(a).all() and len(a)%3==0
        p,idx=np.unique(a,axis=0,return_inverse=True)
        attrs={'POSITION':accessor(p[:,:3]),'NORMAL':accessor(p[:,3:6]),'TEXCOORD_0':accessor(p[:,6:8])}
        if p[:,8].min()<.999:
            colors=np.tile(p[:,8,None],(1,4));colors[:,3]=1
            attrs['COLOR_0']=accessor(np.rint(colors*255).astype('u1'))
        primitives.append({'attributes':attrs,'indices':accessor(idx.ravel().astype('<u2' if len(p)<65535 else '<u4')),'material':materials[tag]})
        counts[int(node[-1]) if 'LOD' in node else 0]+=len(a)//3
    index=add('meshes',{'primitives':primitives,'name':node+'Asset'})
    doc['scenes'][0]['nodes'].append(add('nodes',{'name':node,'mesh':index}))
buf.extend(bytes(-len(buf)%4))
doc['buffers']=[{'byteLength':len(buf)}]
meta=json.dumps(doc,separators=(',',':')).encode();meta+=b' '*(-len(meta)%4)
dst.write_bytes(struct.pack('<4s4I',b'glTF',2,28+len(meta)+len(buf),len(meta),0x4e4f534a)+meta+struct.pack('<I4s',len(buf),b'BIN\x00')+buf)
print(dst,counts,dst.stat().st_size)
