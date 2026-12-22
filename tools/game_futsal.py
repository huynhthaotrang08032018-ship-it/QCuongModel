"""Bake Blender's per-corner UVs and normals into the game's coordinate frame.
Run with blender -b FutsalB.blend -P game_futsal.py -- /path/to/workfolder.
Then run bake_futsal.py with the directory containing FutsalB.blend as argument.
"""
import bpy, numpy as np, sys
from pathlib import Path
from collections import defaultdict

out=Path(sys.argv[-1]);dest=defaultdict(list)
for ob in bpy.data.collections['00 • Futsal B | editable'].all_objects:
 name=ob.name;group=name[:2]
 if group not in ['02','05','06'] and name not in ['03_SlidingGate','04_NhaXe03','07_Basin','07_Dolphins','08_GuardHouse']:continue
 if name=='02_SportsHall':continue # use the live hall's interior & door instead of a solid mass
 mesh=ob.data;mesh.calc_loop_triangles()
 def read(buf,key,size,dtype='f'):
    arr=np.empty(size*len(buf),dtype=dtype);buf.foreach_get(key,arr);return arr.reshape((-1,size))
 pos=read(mesh.vertices,'co',3)[read(mesh.loops,'vertex_index',1,'i').ravel()]
 no=read(mesh.corner_normals,'vector',3)
 uv=read(mesh.uv_layers[0].data,'uv',2);uv[:,1]=1.-uv[:,1]
 faces=read(mesh.loop_triangles,'loops',3,'i');mt=read(mesh.loop_triangles,'material_index',1,'i').ravel()
 xyz=pos[faces].mean(axis=1);x,y,z=xyz.T
 take=np.ones(len(x),bool)
 # Offsets before swizzling from Z-up to Three Y-up. Each node has a local origin.
 if group=='02':
    k='Sports';offset=(0,27.85,-.098);scale=(1,1,1)
    if name=='02_Identity':take=y<10 # keep the end open to the pitch
    if name=='02_Pediments':
        # Increase the roof depth to cover both the original eave and the playable pitch.
        pos[:,1]+=np.maximum(0,pos[:,1]-12.12)*1.93/(41.6-12.12)
    if name=='02_SideAndBack':
        # side and back dressings follow the playable shell
        pos[:,1]=27.85+(pos[:,1]-26.86)*1.065
 elif group in ('05','06'):
    k='B1New';offset=(60,12.1,-.142);scale=(26.8/28,11.8/13.2,1)
 elif group=='03':
    k='GateSlide';offset=(-2.955,-17.72,0);scale=(4.8/5.897,1,.811);take=(x>-3)&(x<3)&(y<-17.4)&(z>.018)
 elif group=='04':
    k='Lot3';offset=(35,18.32,-.156);scale=(1,1,1)
    take=(z>1.5)|(np.abs(x-35)>4.65)|(np.abs(x-35)>3.4)&(z>1.12)
    take &= (z>.08)
 elif group=='07':
    k='Basin' if name.endswith('Basin') else 'Dolphins';offset=(63.24,0,-.086);scale=(1,1,1)
 else:
    k='Guard';offset=(93.48,-13.72,-.134);scale=(3.2/4.12,3.1/3.88,.872)
 p=(pos-offset)*scale;n=no/scale;n/=np.linalg.norm(n,axis=1)[:,None]
 raw=np.c_[p[:,0],p[:,2],-p[:,1],n[:,0],n[:,2],-n[:,1],uv].astype('<f4')
 for i,m in enumerate(mesh.materials):
    subset=faces[take&(mt==i)]
    if len(subset):dest[k+'_'+m.name[5:]].append(raw[subset.ravel()])
np.savez(out/'route-mesh.npz',**{k:np.concatenate(v) for k,v in dest.items()})
