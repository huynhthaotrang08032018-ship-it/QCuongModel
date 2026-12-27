"""Reproject manually picked 960 x 720 landmarks. Uses camera data captured at runtime."""
import json, math, sys
from pathlib import Path
import numpy as np
bases=np.array([[[163,601],[375,455],[446,404],[482,379],[505,362],[521,352]],[[331,532],[493,436],[556,398],[591,376],[615,362],[632,351]]])
joints=np.array([[[139,119],[368,213],[443,244],[482,257]],[[325,151],[490,221],[555,247],[592,260]]])
trees=np.array([[[704,387],[639,342]],[[816,387],[751,342]]])
ex=np.array([[294,651],[684,488],[838,420],[922,393]])

def project(cam,p):
    x,d,y=p
    a=math.radians(54)
    pos=np.array(cam['pos'])
    unit=lambda v:v/np.linalg.norm(v)
    fwd=unit(np.array(cam['target'])-pos)
    right=unit(np.cross(fwd,[0.,1.,0.]))
    up=np.cross(right,fwd)
    ray=np.array([10.18+math.cos(a)*(x+7.5)-math.sin(a)*d,y,-70.35-math.sin(a)*(x+7.5)-math.cos(a)*d])-pos
    k=360/math.tan(math.radians(cam['fov']/2))/np.dot(fwd,ray)
    return np.array([480+k*np.dot(ray,right),360-k*np.dot(ray,up)])

def mark(source,old=False):
    doc=json.loads(Path(source).read_text(encoding='utf8'))
    assert doc['size']==[960,720]
    output=[]
    for i,key in enumerate(['nxin','nxwide','nxcross']):
        cam=doc['views'][key]
        d=[4.9+(j-(i==2))*(3.45 if old else 3.24)for j in range(6)]
        if old and i!=2:d[-1]=21.24
        def add(points,coords,label):
            for j,(p,q) in enumerate(zip(points,coords)):
                pixel=project(cam,q)
                output.append(dict(view=key,group=label,number=j+1,model=list(q),pick=p.tolist(),uv=pixel.round(3).tolist(),error=round(float(np.linalg.norm(p-pixel)),3)))
        add(ex if i==2 else bases[i],[(-1.90,z,.264)for z in d],'foot')
        if i==2:continue
        add(joints[i],[(-1.90,z,3.054 if old else 2.632)for z in d[:4]],'joint')
        t=[(2.121,13.53),(1.76,19.94)] if old else [(2.042,13.654),(1.347,20.28)]
        add(trees[i],[(x,z,.264)for x,z in t],'tree')
    assert len(output)==28
    return output

if __name__=='__main__':
    rows=mark(sys.argv[1],'--old' in sys.argv)
    print(json.dumps(rows,indent=1))
    for g in ['foot','joint','tree','all']:
        e=[r['error']for r in rows if g=='all'or r['group']==g]
        print(g,len(e),f'mean {np.mean(e):.2f}, max {max(e):.2f} px',file=sys.stderr)
