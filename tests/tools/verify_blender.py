"""Run from Blender after opening the exported model."""
import bpy, json
from pathlib import Path
from math import isfinite
s=bpy.context.scene
m=[a for a in s.objects if a.type=='MESH']
images=[a for a in bpy.data.images if a.source=='FILE' and a.name!='Render Result']
assert len(m)>50 and all(isfinite(x) for ob in m for v in ob.data.vertices for x in v.co)
assert all(im.packed_file for im in images)
assert s.camera.name=='h1nguoc'
r={'version':bpy.app.version_string,'objects':len(s.objects),'meshes':len(m),'cameras':[a.name for a in s.objects if a.type=='CAMERA'],'triangles':sum(len(ob.data.loop_triangles) for ob in m),'packed':len(images),'materials':len(bpy.data.materials),'sections':[c.name for c in bpy.data.collections]}
print(json.dumps(r,ensure_ascii=False))
Path('air-blender.json').write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf8')
