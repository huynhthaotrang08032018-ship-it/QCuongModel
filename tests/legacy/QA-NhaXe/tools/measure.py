"""Compare normalized reference locations to pinhole projections in nxin."""
from pathlib import Path
import math,json,sys
import numpy as np
m=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))['views']['nxin']
point=np.array(m['pos'])
def unit(v):return v/np.linalg.norm(v)
look=unit(np.array(m['target'])-point)
right=unit(np.cross(look,[0,1,0]))
up=unit(np.cross(right,look))
l=0.5/math.tan(math.radians(m['fov']/2))
a=math.radians(54)
def pix(x,d,y):
 p=np.array([10.18+math.cos(a)*(x+7.5)-math.sin(a)*d,y,-70.35-math.sin(a)*(x+7.5)-math.cos(a)*d])-point
 return [.5+.75*l*np.dot(p,right)/np.dot(p,look),.5-l*np.dot(p,up)/np.dot(p,look)]
# Approximate centres of visible contacts manually marked on 2048 × 1536.
refs=[('Chân cột 1',340,1278,(-1.90,4.9,.264)),('Chân cột 2',801,973,(-1.90,8.35,.264)),('Cây gần',1503,827,(2.121,13.53,.264)),('Cây xa',1364,730,(1.76,19.94,.264))]
for label,x,y,p in refs:
 mark=np.array([x/2048,y/1536]);render=np.array(pix(*p))
 print(label, *(f'{f*100:.1f}' for f in (*mark,*render,*abs(render-mark))))
