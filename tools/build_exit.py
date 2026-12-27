"""Blender 4.3 · frontage furniture from clips 254 / 268. Units in metres."""
from pathlib import Path
from math import pi,sin,cos,sqrt
from collections import defaultdict
from mathutils import Vector
import numpy as np, bpy, bmesh
base=Path(__file__).resolve().parents[1]
folder=base/'textures'/'loi-ra'
folder.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
rng=np.random.default_rng(268254)
def noise(n,s):
    y,x=np.mgrid[:n,:n]/n*s
    u,v=x.astype(int),y.astype(int)
    a,b=x-u,y-v
    a,b=a*a*(3-2*a),b*b*(3-2*b)
    f=rng.normal(0,1,(s,s))
    return sum((a if i else 1-a)*(b if j else 1-b)*f[(v+j)%s,(u+i)%s] for i in range(2) for j in range(2))
def bitmap(tag,rgb):
    n=len(rgb)
    im=bpy.data.images.new(tag,width=n,height=n,alpha=False)
    c=np.ones((n,n,4),np.float32)
    c[:,:,:3]=np.clip(rgb/255,0,1)
    im.pixels.foreach_set(c.ravel());im.filepath_raw=str(folder/(tag+'.png'));im.file_format='PNG';im.save()
    return im
def pattern():
    n=1024
    y,x=np.mgrid[:n,:n]/n*8
    a,b=x%1,y%1
    ring=np.abs(np.hypot(np.minimum(a,1-a),np.minimum(b,1-b))-.494)
    noise1=noise(n,29)*.001+noise(n,182)*.003
    joint=np.minimum.reduce([ring,a,1-a,b,1-b])+noise1
    grooves=np.clip((.012-joint)*82,0,1)
    edge=np.clip((.029-joint)*64,0,1)-grooves
    shade=rng.normal(0,3.5,(8,8))[y.astype(int),x.astype(int)]
    grains=noise(n,91)*3.43+noise(n,17)*3.4+noise(n,4)*3.5+rng.normal(0,7,(n,n))
    bitmap('DaViaHe',np.array([192,190,185])+(shade+grains-82*grooves+edge*14)[:,:,None])
    bitmap('RanhGach',np.array([143]*3)+(grains*.56-82*grooves+edge*7)[:,:,None])
    n=512
    a=noise(n,16)*4+noise(n,74)*5+rng.normal(0,14,(n,n))+rng.choice([0,-40,27],(n,n),p=[.935,.03,.035])
    return bitmap('DaChau',np.array([167,175,179])+a[:,:,None])
stone=pattern()
def mat(name,color,rough=.7,metal=0,img=None):
    m=bpy.data.materials.new(name);m.use_nodes=True
    m.diffuse_color=(*(pow(i/255,2.2)for i in color),1)
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=m.diffuse_color
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if img:
        tx=m.node_tree.nodes.new('ShaderNodeTexImage');tx.image=img;tx.location=(-420,250)
        m.node_tree.links.new(tx.outputs[0],p.inputs[0])
    return m
granite=mat('Da xam',(167,175,179),.66,0,stone)
gold=mat('Nhu vang',(236,204,111),.43,.32)
black=mat('Phu dieu den',(24,29,34),.56)
soil=mat('Dat trong',(76,62,45),1.)
# Subtle weather streaks, faded seams and a matte, moss-green top coat.
v,u0=np.mgrid[:512,:512]/512
stripe=noise(512,31)*2.73+noise(512,7)*2.74+noise(512,89)*1.86+2*np.sin(2*pi*v*26)
stripe-=6.3*np.clip(1-abs((v*10)%1-.5)*37,0,1)
green=bitmap('TonVom',np.array([112,148,125])+stripe[:,:,None])
zinc=mat('Ton xanh',(112,148,125),.71,.11,green)
steel=mat('Thep son',(72,81,81),.53,.27)
# Geometry built in game axes (+Y up), mapped to Blender Z up.
def add(key,m,verts,faces):
    v,f=chunks[(key,m)]
    off=len(v)
    v.extend((x,-z,y)for x,y,z in verts)
    f.extend(tuple(off+i for i in a)for a in faces)
def sweep(key,m,rings,closed=False):
    n=len(rings[0]);k=len(rings)
    f=[(j*n+i,j*n+(i+1)%n,((j+1)%k)*n+(i+1)%n,((j+1)%k)*n+i) for j in range(k if closed else k-1) for i in range(n)]
    if not closed:f.extend([tuple(reversed(range(n))),tuple(range((k-1)*n,k*n))])
    add(key,m,[v for r in rings for v in r],f)
def tube(key,m,a,b,r,r2=None,n=6):
    start,end=Vector(a),Vector(b)
    a=(end-start).normalized();u=a.orthogonal().normalized();v=a.cross(u)
    sweep(key,m,[[p+sz*(cos(i*pi*2/n)*u+sin(i*pi*2/n)*v)for i in range(n)] for p,sz in [(start,r),(end,r2 or r)]])
def point(alpha,x,y,z):
    return (x*cos(alpha)+z*sin(alpha),y,z*cos(alpha)-x*sin(alpha))
def vessel(l):
    def band(key,m,profile):
        sweep(key,m,[[point((i+.5)*pi/3,0,y,r)for i in range(6)] for y,r in profile])
    # Feet taper inward, turn out and end in a rounded toe.
    for i in range(6):
        a=(i+.5)*pi/3
        rings=[(0,.073,.364),(.015,.091,.382),(.046,.097,.387),(.076,.088,.377),(.106,.07,.349),(.143,.074,.338),(.19,.104,.339),(.236,.11,.332),(.268,.087,.322)]
        n=[12,8,6][l]
        sweep('Chan quy',granite,[[point(a,r*cos(t*pi*2/n),y,d+r*sin(t*pi*2/n)) for t in range(n)]for y,r,d in (rings[::1<<l])])
    band('De',granite,[(.113,.315),(.131,.39),(.191,.429),(.238,.413),(.253,.411),(.267,.437),(.282,.442),(.293,.431),(.304,.432)] if not l else [(.113,.318),(.19,.426),(.304,.427)])
    profile=[(.293,.437),(.309,.464),(.332,.483),(.663,.617),(.689,.622),(.699,.644),(.711,.65),(.744,.65),(.755,.639),(.755,.57),(.741,.557),(.696,.553),(.455,.433)]
    band('Than',granite,profile if l==0 else [profile[i]for i in [0,2,3,6,8,9,12]])
    band('Dat',soil,[(.66,.511),(.69,.536)])
    for i in range(6):
        a=i*pi/3
        def p(x,y,off=0):
            return point(a,x,y,(.483+(y-.332)*.134/.331)*.866025+.001+off)
        def decal(d):
            corners=[]
            for j,(cx,cy)in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
                N=4 if l==0 else 1
                for k in range(N+1):
                    ang=(j+k/N)*pi/2
                    y=.492+.094*cy+.047*sin(ang)
                    corners.append(p(.164*cx+.047*cos(ang),y,d))
            return corners
        sweep('O men',black,[decal(off)for off in [-.006,.004]])
        def rod(x,y,u,v,r,s=None):
            tube('Tung va chim',gold,p(x,y,.011),p(u,v,.011),r,s,5)
        if l<2:
            for path in [[(-.034,.354,.024),(-.047,.404,.019),(-.088,.43,.011),(-.091,.461,.011),(-.04,.492,.007),(-.052,.522,.005),(-.1,.558,.004),(-.078,.592,.002)],
                         [(-.049,.503,.005),(.017,.491,.004),(.062,.531,.002)], [(-.052,.41,.007),(-.003,.444,.004),(.002,.492,.003)],
                         [(-.107,.366,.008),(-.035,.38,.015),(.047,.37,.012),(.12,.354,.006)],
                         [(-.066,.421,.005),(-.126,.413,.004),(-.166,.433,.002)]]:
                for (x,y,r),(u,v,r2)in zip(path,path[1:]):rod(x,y,u,v,r,r2)
            for j,(x,y)in enumerate([(-.136,.436),(-.153,.5),(-.083,.54),(-.059,.588),(-.022,.555),(.067,.545),(.021,.476),(-.128,.577)]):
                rod(x-.02,y-.009,x+.019,y+.002,.009,.005)
                if not l:
                    for t in range(4):
                        s=(t-1.5)*.013
                        rod(x+s*.54,y-.009,x+s*1.69,y+.009-abs(s)*.4,.0095,.002)
            # A flying bird on the right, rock at the lower edge.
            rod(.123,.529,.178,.526,.008,.003)
            for sign in [-1,1]:rod(.147,.527,.138+.013*sign,.553+.006*sign,.009,.001)
            rod(.187,.38,.196,.437,.01,.008)
            if not l:
                rod(.196,.437,.202,.467,.009,.003)
                for t in range(4):rod(.026*t,.36,.014+.026*t,.366,.008,.002)
        else:rod(-.1,.401,.025,.554,.031,.016)
        def button(r,u,z,thick):
            tube('Huy hieu',gold,point(a,u,z,.332),point(a,u,z,.374+thick),r,n=12 if l<2 else 6)
        button(.067,0,.189,.002)
        if not l:
            for j in range(10):
                t=j*pi/5
                button(.018,.062*cos(t),.189+.05*sin(t),.006)
            for j in range(8):
                a1=j*pi/4
                tube('Huy hieu',gold,point(a,.01*cos(a1),.189+.01*sin(a1),.382),point(a,.044*cos(a1),.189+.035*sin(a1),.38),.006,.011,5)
            button(.017,0,.189,.015)
def shelter(l):
    # Measured chord / sagitta, with flared tubular forks at both shoulders.
    import json
    a=json.loads((base/'js'/'mai-a4.js').read_text().split('export const maiA4=')[1].strip().rstrip(';'))
    w,L,h,H,u,n=a['half'],a['length']/2,a['h'],a['rise'],a['post'],a['bays']
    R=(w*w+H*H)/(2*H)
    def arch(x,z,offset=0):
        return (x,h+H-R+sqrt(R*R-x*x)+offset,z)
    def hoop(name,x0,x1,z,offset,r,count):
        last=arch(x0,z,offset)
        for i in range(count):
            p=arch(x0+(x1-x0)*(i+1)/count,z,offset)
            tube(name,steel,last,p,r);last=p
    N=[42,28,14][l]
    sweep('Mai cuon',zinc,[[arch(-w+2*w*i/N,z,f)for z,f in [(-L,0),(L,0),(L,.037),(-L,.037)]]for i in range(N+1)])
    for side in (-1,1):
        tube('Nep bien',steel,(side*w,h-.02,-L),(side*w,h-.02,L),.049,n=8)
    # Ridge and purlins terminate behind both fascia hoops, never outside the arc.
    if l<2:
        for i in range(-4,5):
            x=i*w*.21 if abs(i)!=2 else i*u*.5
            tube('Xa go',steel,arch(x,-L+.071,-.028),arch(x,L-.071,-.028),.029)
    for j in range(n+1):
        z=(L-a['inset'])*(1-2*j/n)
        end=j in [0,n]
        if end or l<2:
            hoop('Vi vom',-w,w,z,-.064,.037,[24,16,12][l])
            tube('Giang chan cung',steel,(-w,h-.069,z),(w,h-.069,z),.032)
        for s in (-1,1):
            x=s*u
            tube('Tru thep',steel,(x,0,z),arch(x,z,-.063),.048,n=[10,8,6][l])
            tube('Ban de',steel,(x,0,z),(x,.045,z),.095,n=8)
            if l==0:
                for f in [-1,1]:
                    tube('Bu long',steel,(x+.073*f,.04,z),(x+.073*f,.068,z),.013)
                tube('Dai cot',steel,(x,1.46,z),(x,1.546,z),.062,n=9)
            for i,dx in enumerate([s*(w-u-.06),-s*1.21,s*.49,-s*.57]):
                if (l==2 and i>1)or(l==1 and not end and i>1):continue
                tube('Nhanh xoè',steel,(x,[1.45,1.46,.98,1.08][i],z),arch(x+dx,z,-.066),.025 if i<2 else .021)
            if l<2:
                for direction in (-1,1):
                    if abs(z+direction*1.12)<L:
                        tube('Chong doc',steel,(x,1.69,z),arch(x,z+direction*1.12,-.044),.024)
                if end or not l:
                    for t in [.55,1.07,2.31,2.99]:
                        tube('Thanh dung',steel,(t*s,h-.068,z),arch(t*s,z,-.069),.016)
        if end:
            hoop('Nep dau vom',-w,w,z+(L-abs(z)-.025)*(1 if z>0 else -1),.001,.033,N)
            tube('Khoa vom',steel,(0,h-.068,z),arch(0,z,-.065),.021)
    if not l:
        # Low rolled seams follow the actual arc and meet the outer sheet.
        for j in range(110):
            z=(j+.5)*2*L/110-L
            sweep('Gan ton',zinc,[[arch(-w+2*w*i/28,z+d,y)for d,y in [(-.021,.027),(-.009,.057),(.009,.057),(.021,.027)]] for i in range(29)])
for kind,build in [('Chau',vessel),('Mai',shelter)]:
    for l in range(3):
        chunks=defaultdict(lambda:([],[]))
        build(l)
        par=bpy.data.objects.new(kind+'_LOD'+str(l),None);scene.collection.objects.link(par)
        for (name,m),(v,f) in chunks.items():
            mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],f);mesh.update()
            bm=bmesh.new();bm.from_mesh(mesh)
            bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
            assert all(e.is_manifold for e in bm.edges)
            bm.to_mesh(mesh);bm.free()
            ob=bpy.data.objects.new(name,mesh);scene.collection.objects.link(ob);ob.parent=par
            mesh.materials.append(m);uv=mesh.uv_layers.new(name='Metres')
            for face in mesh.polygons:
                ax=max(range(3),key=lambda a:abs(face.normal[a]))
                for i in face.loop_indices:
                    x,y,z=mesh.vertices[mesh.loops[i].vertex_index].co
                    uv.data[i].uv=(x/2.8,y/2.4) if m==zinc else [(y,z),(x,z),(x,y)][ax]
                if name=='Mai cuon' or (not l and name in ['Than','De','Chan quy','Tru thep']):face.use_smooth=True
            if l==0 and name in ['Chan quy','De','Than','O men','Mai cuon']:
                b=ob.modifiers.new('Bo mep','BEVEL');b.width=.004 if m==granite else .0017;b.segments=2;b.angle_limit=.49;b.harden_normals=True
                n=ob.modifiers.new('Phap tuyen','WEIGHTED_NORMAL');n.keep_sharp=True
out=base/'models'/'loi-ra.glb'
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_apply=True,export_yup=True)
for ob in scene.objects:
    if ob.parent and not ob.parent.name.endswith('LOD0'):
        ob.hide_render=True;ob.hide_set(True)
    elif not ob.parent and ob.name.startswith('Chau'):ob.location=(4.2,-11.2,0)
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.region_3d.view_distance=17
        a.spaces.active.region_3d.view_location=(1,-8,1.6)
        a.spaces.active.shading.color_type='MATERIAL'
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(base/'source'/'Loi-ra-A4.blend'),compress=True)
