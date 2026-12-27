"""Bring the H1, parking hall, stand, A4, learning center and B6 snapshot into Blender 4.3, at metre scale and with its view cameras."""
from pathlib import Path
from math import sin,cos,tan,radians,pi
from mathutils import Vector, Euler
import gzip, json, tempfile, base64, bpy
import numpy as np
base=Path(__file__).resolve().parents[1]
with gzip.open(base/'source'/'scene-nha-xe.json.gz','rt',encoding='utf8') as f: data=json.load(f)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'; scene.cycles.samples=32; scene.cycles.use_denoising=False
scene.render.resolution_x=2550;scene.render.resolution_y=1242;scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('Bầu trời')
scene.world.use_nodes=True
w=scene.world.node_tree.nodes.get('Background')
w.inputs[0].default_value=(.61,.78,1,1);w.inputs[1].default_value=.87
scene.view_settings.view_transform='AgX'
folders={}
def add(section,label,asset):
    if section not in folders:
        group=bpy.data.collections.new(section);scene.collection.children.link(group);folders[section]=group
    ob=bpy.data.objects.new(label,asset);folders[section].objects.link(ob);return ob
# Map world axes to (aisle width, aisle depth, elevation).
a=radians(54);s,c=sin(a),cos(a)
rot=np.array([[c,0,-s],[-s,0,-c],[0,1,0]])
origin=np.array([10.18+7.5*c,0,-70.35-7.5*s])
def place(p):return Vector(rot@(np.array(p)-origin))
images={}; mats={}
with tempfile.TemporaryDirectory() as d:
    for key,b in data['textures'].items():
        if b.startswith('local:'):
            f=base/'textures/nha-xe'/(b[6:]+'.jpg')
            im=bpy.data.images.load(str(f));im.pack();im.filepath='//../textures/nha-xe/'+f.name
            images[key]=im
            continue
        f=Path(d)/('Anh_NX_'+key+'.png')
        f.write_bytes(base64.b64decode(b.split(',')[1]))
        im=bpy.data.images.load(str(f));im.pack();im.filepath='//textures_baked/'+f.name
        images[key]=im
for key,m in data['materials'].items():
    mt=bpy.data.materials.new(m['name']);mt.use_nodes=True
    mt.diffuse_color=(*m['color'],1)
    nd=mt.node_tree.nodes; link=mt.node_tree.links.new
    bs=nd.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=m['rough'];bs.inputs['Metallic'].default_value=m['metal']
    col=nd.new('ShaderNodeVertexColor');col.layer_name='Teinte';col.location=(-810,90)
    mix=nd.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.location=(-570,90)
    mix.inputs[0].default_value=1;mix.inputs[2].default_value=(*m['color'],1)
    link(col.outputs[0],mix.inputs[1]);out=mix.outputs[0]
    if m['tex'] is not None:
        tex=nd.new('ShaderNodeTexImage');tex.image=images[str(m['tex'])];tex.location=(-580,-170)
        mul=nd.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.location=(-260,90);mul.inputs[0].default_value=1
        link(out,mul.inputs[1]);link(tex.outputs[0],mul.inputs[2]);out=mul.outputs[0]
        if m['alpha']:link(tex.outputs['Alpha'],bs.inputs['Alpha'])
    if m.get('normal') or m.get('roughMap'):
        for j,key2 in enumerate(['normal','roughMap']):
            if not m.get(key2):continue
            f=base/'textures/nha-xe'/(m[key2]+'.jpg')
            if not f.is_file():continue
            img=bpy.data.images.load(str(f));img.colorspace_settings.name='Non-Color';img.pack()
            img.filepath='//../textures/nha-xe/'+f.name
            sm=nd.new('ShaderNodeTexImage');sm.image=img;sm.location=(-900,-400-j*320)
            if j==0:
                nm=nd.new('ShaderNodeNormalMap');nm.location=(-445,-396)
                nm.inputs[0].default_value=.56;link(sm.outputs[0],nm.inputs[1]);link(nm.outputs[0],bs.inputs['Normal'])
            else:link(sm.outputs[0],bs.inputs['Roughness'])
    link(out,bs.inputs['Base Color']);mats[key]=mt
for batch in data['batches']:
    g=data['geometry'][str(batch['id'])]
    points=np.array(g['p'],dtype=float);n=len(points)
    if not n:continue
    index=np.array(g['indices'] if g['indices'] is not None else np.arange(n),dtype=np.int32).reshape(-1,3)
    uv=np.array(g['uv'] or [[0,0]]*n,dtype=float)
    mat=data['materials'][batch['mat'][0]]
    if mat.get('flip')==False:uv[:,1]=1-uv[:,1]
    uv*=mat.get('repeat',[1,1])
    raw=np.array(g['colors'] or [[1,1,1]]*n,dtype=float)
    slots=np.zeros(len(index),dtype=np.int32)
    if len(batch['mat'])>1:
        for k in g['groups']:
            slots[k['start']//3:(k['start']+k['count'])//3]=k['materialIndex']
    # Retain separate supports and editing pivots, batch the small fittings.
    src=batch['placement']
    separate=batch['name'] in ['Ống cột','Bệ cột','Thùng rác','Vách quét vôi','Thùng rác phân loại','Thép ống']
    for parts in ([[x] for x in src] if separate else [src]):
        transforms=np.array([p[0] for p in parts]).reshape(-1,4,4).transpose(0,2,1)
        tinted=np.array([p[1] for p in parts])[:,None,:]*raw[None,:,:]
        v=points@transforms[:,:3,:3].transpose(0,2,1)+transforms[:,None,:3,3]
        v=((v-origin)@rot.T).reshape(-1,3)
        center=(v.max(axis=0)+v.min(axis=0))*.5
        tris=(index[None,:,:]+np.arange(len(parts))[:,None,None]*n)
        mirrored=np.linalg.det(transforms[:,:3,:3])<0
        tris[mirrored]=tris[mirrored,:,::-1]
        tris=tris.reshape(-1,3)
        ok=np.linalg.norm(np.cross(v[tris[:,1]]-v[tris[:,0]],v[tris[:,2]]-v[tris[:,0]]),axis=1)>1e-10
        tris=tris[ok]
        if not len(tris):continue
        label=batch['name']
        geo=bpy.data.meshes.new(label)
        geo.from_pydata((v-center).tolist(),[],tris.tolist());geo.update()
        for k in batch['mat']:geo.materials.append(mats[k])
        if len(batch['mat'])>1:
            geo.polygons.foreach_set('material_index',np.tile(slots,len(parts))[ok].astype(np.int32))
        layer=geo.uv_layers.new(name='UVMap')
        layer.data.foreach_set('uv',uv[tris.ravel()%n].astype(np.float32).ravel())
        layer=geo.color_attributes.new('Teinte','FLOAT_COLOR','POINT')
        rgba=np.ones((len(v),4),dtype=np.float32);rgba[:,:3]=tinted.reshape(-1,3)
        layer.data.foreach_set('color',rgba.ravel())
        ob=add(batch['section'],label,geo);ob.location=center
        ob['Game material']=mat['name']
        if label in ['Ống cột','Thân, rễ nổi','Thanh giằng','Thép ống','Gân vỏ']:
            for poly in geo.polygons:poly.use_smooth=abs(poly.normal.z)<.93
        if label in ['Vách quét vôi','Bệ cột','Tường xanh','Thùng rác','Thùng rác phân loại']:
            import bmesh
            bm=bmesh.new();bm.from_mesh(geo)
            bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00002)
            bm.to_mesh(geo);bm.free();geo.update()
            bev=ob.modifiers.new('Vát cạnh','BEVEL');bev.width=.006;bev.segments=2;bev.limit_method='ANGLE'
            ob.modifiers.new('Pháp tuyến','WEIGHTED_NORMAL')
# Fill only the backdrop outside the road patch represented by the snapshot.
mesh=bpy.data.meshes.new('Mặt nền phụ')
mesh.from_pydata([(-60,-66,-.018),(79,-66,-.018),(79,68,-.018),(-60,68,-.018)],[],[(0,1,2,3)])
ground=bpy.data.materials.new('Nền xám');ground.diffuse_color=(.11,.124,.142,1);mesh.materials.append(ground)
add('14 · Bố cục','Mặt nền phụ',mesh)
for key,(p,t,fov,_) in data['cameras'].items():
    lens=bpy.data.cameras.new(key);lens.sensor_fit='VERTICAL';lens.clip_start=.06
    lens.lens=lens.sensor_height/(2*tan(radians(fov/2)))
    ob=add('14 · Bố cục',key,lens);ob.location=place(p)
    ob.rotation_euler=(place(t)-ob.location).to_track_quat('-Z','Y').to_euler()
    if key=='h1nguoc':scene.camera=ob
lamp=bpy.data.lights.new('Nắng sáng','SUN')
lamp.energy=1.87;lamp.angle=.118;lamp.color=(1,.955,.87)
ob=add('14 · Bố cục','Nắng sáng',lamp);ob.location=(16,8,28);ob.rotation_euler=Euler((.55,.36,.65))
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active;sp.overlay.show_extras=False;sp.overlay.show_floor=False;sp.overlay.show_relationship_lines=False
        sp.region_3d.view_location=(0,6,2.5);sp.region_3d.view_distance=39
        sp.region_3d.view_rotation=Vector((-25,28,-25)).to_track_quat('-Z','Y')
        sp.shading.color_type='MATERIAL'
print('Scene',len(folders),'collections',len(scene.objects),'objects',len(images),'images')
bpy.ops.wm.save_as_mainfile(filepath=str(base/'source'/'Nha-xe-1.blend'),compress=True)
