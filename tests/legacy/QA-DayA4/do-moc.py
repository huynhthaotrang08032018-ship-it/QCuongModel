"""Run inside QA-DayA4. Reference points in pixels at the source resolution."""
import json, math, statistics
from math import sin,cos,tan,radians,hypot
from pathlib import Path
folder=Path(__file__).parent/'logs'
def project(view,xyz):
    x,z,y=xyz
    a=radians(35)
    u,v,w=93.158+cos(a)*x-sin(a)*z,y,-18.684+sin(a)*x+cos(a)*z
    ox,oy,oz=view['pos']
    dx,dy,dz=[t-p for t,p in zip(view['target'],view['pos'])]
    d=hypot(dx,dz);m=hypot(d,dy)
    u-=ox;v-=oy;w-=oz
    depth=(u*dx+v*dy+w*dz)/m
    scale=360/tan(radians(view['fov']/2))/depth
    return [640+scale*(dx*w-dz*u)/d,360+scale*(dy*(u*dx+w*dz)/d-d*v)/m]
def roof(x,z,r,edge,top,post,offset,base,ta,tb):
    return [[x-r,z,edge],[x,z,top],[x+r,z,edge],[x-post,z-offset,base],[x+post,z-offset,base],ta,tb]
canopyNames=['Bờ mái bên đường','Đỉnh cung ở mặt đầu','Bờ mái bên nhà','Đế cột gần','Đế cột xa','Gốc cây chẻ thân','Gốc cây kế tiếp']
oldroof=roof(35.64,1.97,4.255*sin(.75),.203-.43+4.255*cos(.75),4.028,2.67,.42,.203,[31.87,-1.66,.14],[31.58,-11.38,.14])
newroof=roof(37.91,-5.24,3.56,2.44,3.32,1.70,.105,.203,[31.91,-4.43,.16],[31.99,-19.25,.16])
A=['Tâm biển A4','Chân cột tròn trái','Chân cột tròn phải','Đầu cột phải','Đầu cột trái','Chân trụ gạch đầu tiên bên phải','Chân trụ thứ hai','Chân tường bậc bên','Mép trên tường bậc bên','Tâm bồn cây','Chân cau phía sau','Chân cau kế tiếp']
def hall(x,z,h,j,k):
    return [[0,8.344 if x<2 else 8.329,h],[-x,z,.65],[x,z,.65],[x,z,3.925],[-x,z,3.925],[3.5,6.89,.65],[7,6.89,.65],[15.93,6.62,.24],[15.93,6.62,.98],[j,k,.24],[17.47,13.27,.24],[17.47,18.96,.24]]
h0=hall(2.39,6.576,4.866,10.55,11.85);h1=hall(1.93,6.71,4.926,7.84,11.92)
def calc(old,new):
    out={}
    def sample(key,names,p0,p1,ref):
        pts=[]
        for n,s,t,r in zip(names,p0,p1,ref):
            if not r:continue
            a=project(old[key],s);b=project(new[key],t)
            pts.append(dict(name=n,ref=r,old=[round(v,1)for v in a],new=[round(v,1)for v in b],before=round(math.dist(r,a),2),after=round(math.dist(r,b),2)))
        out[key]=pts
    sample('ra4hien',canopyNames,oldroof,newroof,[[730,241],[831,207],[939,247],[789,351],[888,332],[652,364],[317,329]])
    sample('ra4che',canopyNames,oldroof,newroof,[[774,306],[887,267],[997,306],[844,412],[949,389],[702,439],[363,402]])
    sample('ra4dinh',canopyNames,oldroof,newroof,[None,[96,219],[216,262],[56,348],[170,344]])
    sample('a4sanh',A,h0,h1,[[394,61],[29,595],[291,539],[291,201],[30,61],[390,513],[459,497],[600,515],[600,470],[787,514],[673,491],[891,490]])
    sample('a4cao',A,h0,h1,[[653,172],None,None,[578,248],[487,198],[626,435],[680,426],[766,450],[766,414],[909,451],[827,432]])
    sample('a4cay',A,h0,h1,[None,None,None,None,None,[125,390],[271,366],[460,398],[460,344],[682,408],[551,372],[791,362]])
    return out
if __name__=='__main__':
    out=calc(*[json.loads((folder/(key+'.json')).read_text())['views'] for key in ['before','after']])
    (folder/'moc.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
    for k,v in out.items():
        print(k,len(v),[statistics.median(a[i] for a in v) for i in ['before','after']])
