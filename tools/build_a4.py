"""blender -b -t 4 --factory-startup -P tools/build_a4.py
Metres, in the A4 frame. x follows the gallery, y is up, z faces the courtyard.
The game supplies interiors, interactive signage, props and world collision.
"""
from pathlib import Path
from math import sin,cos,sqrt,pi,atan2
import bpy,bmesh,numpy as np
from collections import defaultdict
base=Path(__file__).resolve().parents[1]
folder=base/'textures'/'a4'
folder.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
rng=np.random.default_rng(4217)
def noise(n,k,j=None):
    j=j or k
    v=rng.standard_normal((k,j))
    y,x=np.mgrid[:n,:n]*np.array([k/n,j/n])[:,None,None]
    u,w=y.astype(int),x.astype(int)
    a,b=y-u,x-w
    a,b=a*a*(3-2*a),b*b*(3-2*b)
    return sum((a if i else 1-a)*(b if l else 1-b)*v[(u+i)%k,(w+l)%j] for i in [0,1] for l in [0,1])
def tex(name,a):
    n=len(a)
    im=bpy.data.images.new(name,width=n,height=n,alpha=False)
    c=np.ones((n,n,4),np.float32)
    c[:,:,:3]=np.clip(a,0,255)/255
    im.pixels.foreach_set(c.ravel())
    im.filepath_raw=str(folder/(name+'.png'))
    im.file_format='PNG'
    im.save()
    return im
def surface(name,col,rough=.75,metal=0,pattern=None,period=1.):
    mat=bpy.data.materials.new('A4_'+name);mat.use_nodes=True
    mat.diffuse_color=(*[(i/255)**2.2 for i in col],1.)
    nd=mat.node_tree.nodes
    p=nd.get('Principled BSDF')
    p.inputs['Base Color'].default_value=mat.diffuse_color
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    if pattern:
        n=1024 if pattern=='concrete' else 512
        y,x=np.mgrid[:n,:n]/n
        val=noise(n,24)*3+noise(n,100)*3+rng.standard_normal((n,n))*5
        if pattern=='brick':
            row=np.floor(y*16);u=x*5+(row%2)*.5
            val+=rng.normal(0,9,(16,5))[row.astype(int),u.astype(int)%5]+noise(n,90,16)*4
            val-=np.clip(1.2-np.minimum((y*16)%1/.088,(u%1)/.027),0,1)*55
            val+=((y*16)%1>.94)*13
        if pattern=='stone':
            row=np.floor(y*7);u=x*4+(row%2)*.5
            val+=noise(n,12,7)*10+noise(n,225,73)*11+rng.normal(0,13,(7,4))[row.astype(int),u.astype(int)%4]
            val-=((y*7%1<.036)|(u%1<.02))*38
        if pattern=='tile':
            val=val*.25+noise(n,10)*2-((y*5%1<.012)|(x*5%1<.012))*36
        if pattern=='roof':
            val+=.84*np.cos(x*pi*28)*18+(y*6%1)*14-(y*6%1<.046)*36
        if pattern=='concrete':
            moss=noise(n,6)+noise(n,24)*.7+noise(n,78)*.4+noise(n,205)*.22
            val+=noise(n,8)*8+noise(n,60)*4-31*np.clip(moss*1.28-.82,0,1)+noise(n,3)*9
            val-=((x*2%1<.002)|(y*2%1<.002))*44
        if pattern=='rose':
            u,v=(x*4%1-.5),(y*4%1-.5)
            r=np.hypot(u,v);ang=np.arctan2(u,v)
            val-=np.logical_or.reduce([abs(r-.094)<.012,abs(r-.455)<.01,abs(r-(.25+.136*np.cos(ang*4)))<.012,abs(u)>.491,abs(v)>.491])*42
        t=nd.new('ShaderNodeTexImage');t.location=(-440,300)
        t.image=tex(name,np.array(col)+val[:,:,None])
        mat.node_tree.links.new(t.outputs[0],p.inputs['Base Color'])
    mat['period']=period
    return mat
white=surface('Men',(234,237,240),.34,0,'tile',2.1)
wall=surface('Son',(232,235,237))
brick=surface('Gach',(191,104,77),.91,0,'brick',1.16)
rock=surface('ChanTuong',(119,109,99),.9,0,'stone',1.6)
cream=surface('Bac',(204,193,184),.31,0,'tile',2)
steel=surface('Thep',(102,109,115),.39,.46)
silver=surface('Nhom',(207,210,202),.41,.22)
dark=surface('Lam',(80,83,82))
glass=surface('Kinh',(114,127,122),.21,.27)
sheet=surface('Ton don',(166,172,174),.61,.19)
tint=surface('Kinh phan xa',(78,91,82),.19,.23)
line=surface('Co bac',(146,131,121),.78,0,'stone',1.97)
roof=surface('Ngoi',(164,71,52),.84,0,'roof',1.8)
surface('BeTong',(137,127,116),.9,0,'concrete',6)
surface('ViaHe',(204,160,154),.81,0,'rose',1.6)
# A profile may be extruded along a straight or curved path. Each strip is capped.
def strip(name,mat,loops):
    verts,faces=chunks[(name,mat)]
    f=len(verts);n=len(loops[0])
    for i,loop in enumerate(loops):
        verts.extend((x,-z,y) for x,y,z in loop)
        if not i:continue
        for j in range(n):
            k=f+i*n+j;l=f+i*n+(j+1)%n
            faces.append((k-n,l-n,l,k))
    e=f+(len(loops)-1)*n
    faces.extend([tuple(range(f,f+n)),tuple(range(e,e+n))])
def box(a,m,x,y,z,l,h,d):
    strip(a,m,[[(x+i*l/2,y+j*h/2,z+k*d/2)for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for k in [-1,1]])
def post(a,m,x,z,y,t,r):
    n=[24,14,8][level]
    strip(a,m,[[(x+r*cos(i*2*pi/n),h,z+r*sin(i*2*pi/n))for i in range(n)]for h in (y,t)])
def arc(a,m,x,z,r,R,start,end,y,t,n=None):
    n=n or [40,20,10][level]
    strip(a,m,[[(x+s*sin(b),h,z+s*cos(b)) for s,h in [(r,y),(R,y),(R,t),(r,t)]] for b in np.linspace(start,end,n+1)])
def slope(a,m,A,B,z,d):
    strip(a,m,[[(x,y,z-d/2),(x,y,z+d/2),(x,h,z+d/2),(x,h,z-d/2)]for x,y,h in [A,B]])
def blade(a,m,x,y,z,w,l,h,t):
    strip(a,m,[[(xx,y,z),(xx,y+h,z+l),(xx,y+h+t,z+l),(xx,y+t,z)]for xx in [x-w/2,x+w/2]])
def window(x,y,z,w,door=False):
    a='Khung cua';h=2.4 if door else 1.58
    y+=h/2+(.02 if door else .91)
    box(a,glass,x,y,z,w,h,.052)
    if level==2:return
    for s in [-1,1]:
        box(a,silver,x+s*w/2,y,z+.036,.068,h+.08,.08)
        box(a,silver,x,y+s*h/2,z+.036,w,.075,.08)
    box(a,silver,x,y,z+.036,.06,h,.08)
    box(a,silver,x,y+.43,z+.034,w,.052,.09)
    if not level:
        box(a,wall,x,y-h/2-.066,z+.04,w+.17,.08,.18)
        if door:
            box(a,silver,x,y-.72,z+.01,w,.94,.06)
            for dx in [-.091,.091]:box(a,steel,x+dx,y,z+.12,.03,.3,.04)
def build():
    L=28.421;z=4.737
    for side in [-1,1]:
        box('Hoi nha',wall,side*(L/2-.12),4.18,0,.24,8.36,z*2)
        box('Mat tien',wall,side*(L/4+.65),4.18,z-.117,L/2-1.30,8.36,.234)
        box('Nen',rock,side*(L/4+1.64),.324,5.76,L/2-3.28,.648,2.03)
        box('Mai',wall,0,8.49,side*4.8,28.82,.41,.23)
        blade('Mai',roof,0,8.56,side*4.82,28.68,-side*4.82,1.38,.13)
    box('Mat tien',wall,0,5.58,z-.117,2.60,5.56,.234)
    box('Mai',wall,0,8.245,.94,L+.64,.34,12.08)
    box('Mai',roof,0,10.06,0,L+.34,.16,.24)
    box('Mai',wall,0,8.216,6.879,L+.625,.369,.156)
    for s in [-1,1]:
        # closing the two gables along the roof pitch
        strip('Hoi nha',wall,[[(x,8.4,-4.74),(x,9.94,0),(x,8.4,4.74)] for x in [s*14,s*14.21]])
    box('Lung',wall,0,4.18,-4.62,L-.48,8.36,.234)
    for k in range(9):
        x=(k-4)*3.5
        if k==4:continue
        box('Tru gach',brick,x,4.385,6.56,.534,7.543,.678)
        if level<2:
            box('Chan cot',rock,x,.582,6.56,.584,.148,.712)
            box('Mieng che',wall,x,8.038,6.56,.55,.077,.689)
        box('Tru gach',brick,x,4.25,-4.815,.3,8.21,.185)
        if not level:box('Tru gach',rock,x,.408,6.56,.59,.197,.715)
    for j in range(8):
        x=(j-3.5)*3.5
        if j not in (3,4):
            for y,h in [(1.058,.84),(4.84,1.02)]:
                box('Lan can',white,x,y,6.48,2.984,h,.18)
                if not level:box('Lan can',wall,x,y+h/2+.02,6.485,2.985,.04,.2)
        for f,b in enumerate([.64,4.33]):
            if abs(x)>2:
                window(x-.89,b,4.78,1.08,True)
                window(x+.67,b,4.78,1.4)
            else:window(x+(.48 if x>0 else -.48),b,4.78,1.247)
            box('O thoang',dark,x,b+2.85,4.755,2.72,.424,.03)
            if not level:
                for m in (-1,0,1):box('Do gio',wall,x+m*.68,b+2.85,4.792,.04,.428,.059)
                if abs(x)>2:
                    box('Chi chan',rock,x+.756,b+.079,4.776,1.846,.156,.069)
                box('Den',silver,x,b+3.289,5.42,.942,.077,.14)
                box('Ong den',white,x,b+3.238,5.42,.789,.028,.052)
            if level==0:
                for i in range(5):box('O thoang',steel,x,b+2.704+i*.083,4.776,2.72,.013,.04)
            box('Cua sau',glass,x,f*4.18+2.02,-4.76,2.5,1.87,.054)
            if level<2:
                for k in [-1,0,1]:box('Cua sau',silver,x+k*.625,f*4.18+2.02,-4.81,.045,1.87,.05)
                box('Cua sau',silver,x,f*4.18+2.5,-4.81,2.5,.055,.058)
    box('San tang tren',wall,0,4.15,5.71,L,.36,2.085)
    box('San duoi',cream,0,.59,5.664,L,.12,1.94)
    box('San duoi',rock,0,.325,5.64,6.56,.55,1.944)
    # Twin entrance leaves with aluminium lower panels, fixed transom and a pair of side lights.
    for s in [-1,1]:
        post('Cot sanh',wall,1.93*s,6.71,.634,4.05,.202)
        post('De cot tron',silver,1.93*s,6.71,.649,.675,.21)
        box('Cua chinh',silver,s*1.267,1.703,4.83,.079,2.27,.11)
        tag='CanhTrai' if s<0 else 'CanhPhai'
        box(tag+'Kinh',tint,s*.615,2.095,4.788,1.126,1.301,.049)
        box(tag+'Panel',silver,s*.615,1.068,4.788,1.126,.756,.061)
        for x in [.031,1.195]:
            box(tag+'Nhom',silver,s*x,1.719,4.791,.054,2.122,.078)
        for y in (.697,1.431,2.753):
            box(tag+'Nhom',silver,s*.615,y,4.798,1.127,.055,.084)
        if level<2:
            post(tag+'Tay',steel,s*.084,4.898,1.387,1.674,.015)
            for h in [1.429,1.633]:
                box(tag+'Tay',steel,s*.084,h,4.855,.03,.035,.074)
            for h in [.872,1.597,2.55]:post(tag+'Tay',steel,s*1.219,4.83,h,h+.112,.015)
    box('Khuon tren',silver,0,2.785,4.81,2.607,.067,.106)
    box('Khuon tren',wall,0,2.925,4.79,2.6,.208,.097)
    box('Nguong',silver,0,.634,4.69,2.458,.021,.154)
    # Four continuous curved treads, with independent nosings
    for j in range(4):
        r=4.235-.27*j;h=.336+.105*j
        arc('Tam cap',cream,0,4.67,.025,r,-1.078,1.078,h-.103,h)
        if level<2:arc('Co bac',line,0,4.67,r-.007,r+.004,-1.078,1.078,h-.104,h-.026)
        if not level:arc('Mui bac',cream,0,4.67,r-.012,r+.018,-1.078,1.078,h-.032,h+.002)
    arc('Sanh cong',white,0,4.67,.026,3.64,-1.086,1.086,3.974,4.33)
    arc('Sanh cong',white,0,4.67,3.466,3.646,-1.086,1.086,4.33,5.53)
    arc('Sanh cong',wall,0,4.67,.034,3.76,-1.086,1.086,8.09,8.42)
    # Radial cantilever brackets and a folded sheet over the round landing (229 at 0.35 s).
    span=.866
    arc('Mai don',sheet,0,4.67,3.56,4.545,-span,span,3.922,3.955)
    arc('Nep mai',silver,0,4.67,4.504,4.545,-span,span,3.895,3.922)
    for r in [3.662,4.45]:
        arc('Xa cong',steel,0,4.67,r,r+.038,-span,span,3.851,3.914)
    if level<2:
        for ang in np.linspace(-span+.012,span-.012,7):
            def member(r0,y0,r1,y1,d=.033):
                strip('Khung don',steel,[[(r*sin(ang)+p*cos(ang),y+q,4.67+r*cos(ang)-p*sin(ang)) for p,q in [(-d/2,0),(d/2,0),(d/2,d),(-d/2,d)]] for r,y in [(r0,y0),(r1,y1)]])
            member(3.48,3.583,4.372,3.583)
            member(3.48,3.881,4.529,3.881)
            member(4.372,3.583,4.52,3.89)
            member(3.56,3.583,3.56,3.89)
            member(3.946,3.583,3.946,3.89,.025)
            member(3.947,3.59,4.239,3.89,.024)
            member(4.239,3.591,4.239,3.89,.021)
            member(3.565,3.889,3.565,4.031,.052)
        if not level:
            for ang in np.linspace(-span+.019,span-.019,78):
                arc('Song ton',sheet,0,4.67,3.65,4.548,ang-.0042,ang+.0042,3.953,3.978,1)
            for s in [-1,1]:
                for x in (1.918,2.545):
                    box('Lam bien',silver,s*x,2.138,4.876,.034,1.36,.052)
                for h in (1.674,2.24):
                    box('Lam bien',silver,s*2.232,h,4.853,1.222,.033,.041)
    for i in range(3):
        box('Nguong cua',cream,0,.404-.081*i,4.47-.342*i,2.30,.45-.162*i,.341)
    # Right-hand ramp walls seen in the last half of 229
    for edge in (4.84,6.62):
        slope('Thanh hong',white,(14.24,.16,1.58),(15.93,.16,.98),edge,.17)
    box('Chi nghi',cream,14.437,.412,5.715,.46,.463,1.8)
    # small side stair
    for j in range(4):box('Bac hong',cream,14.8+.255*j,.389-.052*j,5.7,.26,.52-.104*j,1.93)

    if level<2:
        for x in (-13.72,13.72):
            post('Ong thoat',wall,x,6.173,.37,8.14,.046)
            for y in (.74,2.4,4.4,6.02,7.8):post('Dai om',silver,x,6.173,y,y+.033,.054)
        for x in [-9.71,-6.21,4.29,7.79]:
            box('Bang nho',white,x,1.972,4.804,.38,.236,.044)
        for edge in (4.84,6.62):
            slope('Dinh doc',cream,(14.22,1.568,1.61),(15.946,.971,1.013),edge,.181)
    # West return. A hollow tiled drum with a tall opening and a stone foot.
    X=-18.52;Z=4.72;r=2.04
    arc('De thang',rock,X,Z,r-.21,r+.012,-pi,0,.05,.56)
    arc('Vo thang',white,X,Z,r-.18,r,-pi,0,.56,4.24)
    for a,b in [(-pi,-1.839),(-.756,0)]:arc('Vo thang',white,X,Z,r-.18,r,a,b,4.24,7.58)
    arc('Dai mai',white,X,Z,.012,r+.018,-pi,0,7.58,8.56)
    arc('Chieu nghi',white,X,Z,.015,r-.165,-pi,0,2.127,2.49)
    arc('Lan can tang',white,X,Z,r-.167,r-.104,-1.839,-.756,4.24,4.45)
    box('Mai thang',white,-16.21,8.078,Z,4.62,.965,4.114)
    box('Chieu nghi',white,-18.12,2.31,Z,.8,.36,3.932)
    box('Lan can thang',white,-18.12,3.41,6.675,.80,2.17,.17)
    box('Lan can thang',white,-18.12,3.41,2.765,.80,2.17,.17)
    box('Lan can thang',white,-18.12,5.88,6.676,.80,2.942,.17)
    box('Lan can thang',white,-18.12,5.88,2.764,.80,2.942,.17)
    box('Chieu toi',white,-14.743,4.15,5.71,1.14,.36,2.01)
    box('Chieu toi',white,-14.746,4.8,6.62,1.1,.96,.156)
    box('De thang',cream,-14.75,.43,3.76,1.07,.44,1.87)
    for j in range(3):box('Loi vao thang',cream,-14.75,.36-j*.06,2.68-j*.29,1.07,.46-j*.12,.29)
    for z0 in [2.83,6.582]:
        box('Cot thang',white,-15.49 if z0<4 else -14.95,4.19,z0,.27,7.77,.27)
        box('Cot thang',white,-18.45,5.08,z0,.18,5.12,.22)
    for j in range(2):
        a,b=(-15.28,-17.72) if not j else (-17.72,-15.28)
        z0=3.75+1.94*j
        y=.65+j*1.84
        for t in range(10):
            box('Bac thang',cream,a+(t+.5)*(b-a)/10,y+(t+1)*.184-.085,z0,.245,.17,1.838)
        slope('Ban thang',wall,(a,y-.215,y+.018),(b,y+1.625,y+1.854),z0,1.85)
        edge=z0+(-.918 if not j else .918)
        slope('Ma thang',white,(a,y-.25,y+.98),(b,y+1.59,y+2.82),edge,.163)
        box('Ma thang',white,-18.12,2.793,edge,.812,1.354,.171)
        if level<2:
            for i in range(7):post('Tay vin',steel,a+i*(b-a)/6,4.721,y+1.84*i/6,y+1.84*i/6+.98,.024)
            for m in [.5,.92]:slope('Tay vin',steel,(a,y+m,y+m+.045),(b,y+m+1.84,y+m+1.885),4.721,.048)
        if level<2:
            slope('Tay op',cream,(a,y+.98,y+1.016),(b,y+2.82,y+2.856),edge,.178)
            for t in range(10):
                box('Chi bac',line,a+(t+.101)*(b-a)/10,y+(t+1)*.184+.001,z0,.022,.004,1.808)
    # Ground landing projects beyond the west end of the classroom
    box('Cot thang',white,-14.962,2.17,4.764,.215,3.72,.22)
    box('Tam cap hong',rock,-15.34,.19,5.59,2.24,.38,1.74)
    for xx in (-16.385,-14.295):
        strip('Ma bac hong',white,[[(x,.2,z),(x,h,z),(x+.125,h,z),(x+.125,.2,z)]for z,h in [(6.36,1.39),(7.525,.935)]])
        box('Thanh noi',white,xx+.063,.94,5.581,.125,.91,1.558)
    box('Ngoai sanh',white,-15.34,.497,5.57,2.24,.231,1.772)
    box('Ngoai sanh',wall,-14.244,1.52,3.85,.068,2.72,1.62)
    box('Ngoai sanh',glass,-14.298,1.89,3.91,.053,1.9,1.34)
    box('Ngoai sanh',silver,-14.327,2.22,3.91,.052,.037,1.35)
    for j in range(3):box('Tam cap hong',cream,-15.33,.36-j*.058,6.642+j*.28,2.24,.47-j*.116,.28)
for level in range(3):
    chunks=defaultdict(lambda:([],[]))
    build()
    par=bpy.data.objects.new('A4_LOD'+str(level),None)
    scene.collection.objects.link(par)
    for (name,mat),(v,f) in chunks.items():
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(v,[],f);mesh.update()
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        assert all(e.is_manifold for e in bm.edges),name
        bm.to_mesh(mesh);bm.free()
        ob=bpy.data.objects.new(name,mesh);scene.collection.objects.link(ob);ob.parent=par
        mesh.materials.append(mat)
        uv=mesh.uv_layers.new(name='Metre')
        for poly in mesh.polygons:
            axis=max(range(3),key=lambda k:abs(poly.normal[k]))
            for i in poly.loop_indices:
                x,y,h=mesh.vertices[mesh.loops[i].vertex_index].co
                u,v=((-y,h),(x,h),(x,-y))[axis]
                if name=='Sanh cong' and axis!=2:u=atan2(x,-y-4.67)*3.64
                if name in ['Vo thang','Dai mai','De thang'] and axis!=2:
                    u=(atan2(x+18.52,-y-4.72)%(2*pi))*2.04
                uv.data[i].uv=(u/mat['period'],v/mat['period'])
            if level==0:poly.use_smooth=True
        if not level and mat not in [glass,dark,steel,silver]:
            b=ob.modifiers.new('Bevel','BEVEL');b.width=.006;b.segments=2 if name in ('Sanh cong','Tam cap','Cot sanh','Vo thang') else 1;b.limit_method='ANGLE';b.angle_limit=.58;b.harden_normals=True
        if not level:
            mod=ob.modifiers.new('Weighted','WEIGHTED_NORMAL');mod.keep_sharp=True
    print('A4',level,len(chunks))
bpy.ops.export_scene.gltf(filepath=str(base/'models'/'a4.glb'),export_format='GLB',export_apply=True,export_yup=True,export_texcoords=True,export_normals=True)
for ob in scene.objects:
    if ob.parent and ob.parent.name!='A4_LOD0':
        ob.hide_render=True;ob.hide_set(True)
for s in bpy.context.screen.areas:
    if s.type=='VIEW_3D':
        s.spaces.active.region_3d.view_distance=39
        s.spaces.active.region_3d.view_location=(-2,-1.8,3.7)
        s.spaces.active.shading.color_type='MATERIAL'
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(base/'source'/'A4.blend'),compress=True)
