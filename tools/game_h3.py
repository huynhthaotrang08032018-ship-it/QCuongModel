"""Blender 4.3: extract the editable H3, plus its two distant meshes, for the game.
blender -b ../KhatVong/KhatVong.blend --python-exit-code 1 -P tools/game_h3.py -- exports
"""
import bpy, sys
import numpy as np
from pathlib import Path
from collections import defaultdict
out=Path(sys.argv[-1])
out.mkdir(exist_ok=True,parents=True)
raw=defaultdict(list)
FRONT=12.50
def read(buf,key,size,dtype='f'):
    arr=np.empty(size*len(buf),dtype=dtype)
    buf.foreach_get(key,arr)
    return arr.reshape((-1,size))

def components(mesh,verts):
    """Connected solids are clipped as a unit, never by cutting individual triangles."""
    root=np.arange(len(verts))
    for edge in mesh.edges:
        a,b=edge.vertices
        while root[a]!=a:a=root[a]
        while root[b]!=b:b=root[b]
        root[b]=a
    while np.any(root[root]!=root):root=root[root]
    for k in np.unique(root):
        mask=root==k
        yield mask,verts[mask].min(0),verts[mask].max(0)

def ingest(ob,index):
    n=ob.name
    me=ob.data
    me.calc_loop_triangles()
    vs=read(me.vertices,'co',3)
    skip=np.zeros(len(vs),bool)
    vv=read(me.loops,'vertex_index',1,'i').ravel()
    if n in ('06_Core','07_Lobby_Beam','07_Lobby_Glass'):
        for sel,lo,hi in components(me,vs):
            if n=='06_Core' and hi[0]-lo[0]>25 and lo[1]>=4.10:
                # Lift the two concealed backing boxes to leave full headroom.
                vs[sel & (vs[:,2]<.01),2]=5.04
            if n=='07_Lobby_Beam' and lo[1]>.995:skip[sel]=True
            if n=='07_Lobby_Glass' and lo[0]>.98 and hi[0]<4.16 and lo[2]<3.58:
                # The middle glass leaves and their fittings are animated in JS.
                skip[sel]=True
    pos=vs[vv]
    norm=read(me.corner_normals,'vector',3)
    uv=read(me.uv_layers['UVMap'].data,'uv',2);uv[:,1]=1-uv[:,1]
    f=read(me.loop_triangles,'loops',3,'i')
    keep=~skip[vv[f[:,0]]]
    slot=read(me.loop_triangles,'material_index',1,'i').ravel()
    x,y,z=pos.T
    # Indirect shadow in recessed galleries; the outside edges keep their white finish.
    value=np.ones(len(vv))
    if index==0:
        if n.startswith('01_Wing') and ('Landing' in n or 'Services' in n):
            deep=np.clip((-6.66+.247*np.minimum(y,0)-x)/4,0,1)
            value-=deep*.45+.18*np.maximum(-norm[:,2],0)
        if n=='06_Core':
            atInside=(abs(x+11.13)<.01)&(y>-7.65)&(y<4.2)
            inBays=(abs(y-4.12)<.01)&(x>1.30)&(x<8.43)
            value[atInside|inBays]=.55
        if n.startswith('02_Loggia'):value-=np.clip(y/4.12,0,1)*.38
        if n.startswith('01_Tip') or n.startswith('02_East'):value*=.86
    data=np.c_[x,z,FRONT-y,norm[:,0],norm[:,2],-norm[:,1],uv,value].astype('<f4')
    node='H3_LOD'+str(index)
    if not index:
        if n.startswith('01_') or n in ('09_Crest','09_Wing_Front'):node='H3_Wing'
        elif n.startswith('07_'):node='H3_Entry'
        elif n.startswith(('08_','09_')):node='H3_Sign'
    for i,mat in enumerate(me.materials):
        tag=mat.name[5:]
        selected=f[(slot==i)&keep]
        if not len(selected):continue
        def put(faces,role):
            if len(faces):raw[node+'__'+role].append(data[faces.ravel()])
        if tag=='Graphics':
            panes=uv[selected,1].mean(1)>.5
            put(selected[panes],'Windows')
            put(selected[~panes],'Graphics')
        elif n=='07_Lobby_Glass':
            panes=np.floor(uv[selected,1].mean(1)*4)==2
            put(selected[panes],'Glass')
            put(selected[~panes],tag)
        else:put(selected,tag)

source=bpy.data.collections['00 • Khat Vong | editable']
for ob in source.all_objects:ingest(ob,0)
for index in (1,2):ingest(bpy.data.objects['SM_KhatVong_LOD'+str(index)],index)
arrays={k:np.concatenate(v) for k,v in raw.items()}
assert np.isclose(max(a[:,2].max() for k,a in arrays.items() if k=='H3_Wing__Facade' or k=='H3_LOD0__Facade'),21.9,.002)
for k,v in arrays.items():print(k,len(v)//3)
np.savez(out/'h3_mesh.npz',**arrays)
