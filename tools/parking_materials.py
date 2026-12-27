"""Generate surface maps in metres from the parking plan. Python + NumPy, SciPy, Pillow."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
out=Path(__file__).resolve().parents[1]/'textures/nha-xe'
out.mkdir(exist_ok=True,parents=True)
rng=np.random.default_rng(771503)
def grid(n):
 global N,R,U
 N=n
 R,U=np.mgrid[0:n,0:n].astype('f')/n
def noise(n,m=None):
 m=m or n
 if n==N and m==N:return rng.standard_normal((N,N),dtype='f')
 return map_coordinates(rng.standard_normal((n,m),dtype='f'),[R*n,U*m],order=1,mode='grid-wrap')
def store(name,arr):
 Image.fromarray(np.clip(arr,0,255).astype('uint8')).save(out/(name+'.jpg'),quality=93,subsampling=0)
def normal(name,z,strength):
 v=np.dstack([(np.roll(z,1,1)-np.roll(z,-1,1))*strength,(np.roll(z,-1,0)-np.roll(z,1,0))*strength,np.ones_like(z)])
 store(name,v*127/np.linalg.norm(v,axis=2,keepdims=True)+128)
sat=lambda x:np.clip(x,0,1)
grid(2048)
# D increases towards the top of the map. x=-13..17, d=-10..22.
x=U*30-13;d=22-32*R
dust=noise(150)+.78*noise(39)+.52*noise(771)
grit=noise(N)
b=146+noise(7)*6+noise(21)*5+noise(92)*3+noise(380)*3.6+grit*5.8
b-=sat((noise(6,55)+noise(43,211)-1.3)*.68)*12
b-=24*sat(dust-1.8)
b-=5*sat((-1.4-x)*2)*sat((d-3)*.5)
# Soft daylight near the two open faces, guard office and expansion joints.
b+=46*sat((x-1.1)*.29)+53*sat((d-14)*.17)+22*sat((-d-1)*.22)
b+=30*sat((-x-2)*.22)*sat((10-d)*.18)
b-=sat((.63-np.abs(x+7.16))*1.45)*sat((d-9.1)*3.)*44
for u in [-2.34,-.48,.48,2.56]:
 b-=9*np.exp(-((x-u-.05*dust)/.13)**2)
for u in [-7.86,-4.79,-1.79,1.48,4.66,7.84,11.04]:
 b-=sat((.021-np.abs(x-u+.003*dust))*61)*36
for t in [-6.6,-2.41,1.75,5.5,9,12.52,16.24,19.59]:
 b-=sat((.027-np.abs(d-t+.005*dust))*54)*(19+grit*5)
for u,t,w in [(2.042,13.654,.78),(1.347,20.28,.93)]+[(u,4.9+(i-3)*3.24,.43) for i in range(9) for u in [-5.29,-1.90,5.32] if (u!=-5.29 or i>=4) and (u!=5.32 or i!=6)]:
 r=np.hypot(x-u,d-t)
 b*=(1-.33*np.exp(-(r/w)**2)-.26*np.exp(-(r/(w*.4))**2))
# The uneven dark patch sits just left of the direction line. It isn't a step.
a=x+.786+.038*np.sin(d*1.3)+.032*noise(74,2)+.013*noise(391,12)+.009*grit
edge=np.abs(a)-(.045+.021*noise(23,4)+.017*dust)
w=sat((d+3.1)*2)*sat((14-d)*1.35)
b-=w*(sat((.028-edge)*41)*53+sat((.24-edge)*4)*24)
b+=w*np.exp(-((edge-.025)/.025)**2)*(11+grit*17)
rgb=np.dstack([b+12,b+6,b-5])
def paint(mask,clr,k):
 global rgb
 w=(mask*sat(.79-dust*.124-grit*.073)*k)[...,None]
 rgb=rgb*(1-w)+(np.array(clr,'f')+grit[...,None]*11)*w
for u in [-1.90,-.052,1.04,3.73]:
 paint(sat((.037-np.abs(x-u+.004*grit))*97)*(d>-4.6)*(d<20.35),[215,192,99] if u!=1.04 else [226,221,190],.98 if u==-.052 else .71)
for u in [-7.41,-6.26,-5.19,-4.14,-3.12]:
 paint(sat((.038-np.abs(x-u))*96)*(d>5.97)*(d<20.35),[233,228,205],.65)
for xx,dd in [(2.042,13.654),(1.347,20.28)]:
 dist=np.maximum(np.abs(x-xx),np.abs(d-dd))
 rgb*=(1-.34*sat((.61-dist)*18))[...,None]
store('be-tong',rgb)
store('nham',np.clip(210+12*grit+8*dust-29*sat(-edge*34),110,251))
normal('be-tong-n',.16*grit+.18*dust-.63*sat(-edge*34)*w,.48)
grid(512)
b=206+noise(4)*6+noise(28)*3+noise(98)*4+noise(N)*8
store('ma-kem',np.dstack([b-5,b-1,b]))
b=126+noise(4,41)*21+noise(7,103)*14+noise(33,92)*9+noise(512)*10
store('vo-cay',np.dstack([b,b*.90,b*.79]))
normal('vo-cay-n',b,.018)
# Pink 40 cm cement tiles, four identical round-quadrant stamps per slab
grid(1024)
u=U*4;v=R*4
dx=np.abs(u%1-.5);dy=np.abs(v%1-.5)
r=np.hypot(dx-.25,dy-.25)
lines=np.minimum(np.abs(r-.065),np.abs(r-.154))
lines=np.minimum(lines,np.minimum(np.abs(dx-.25),np.abs(dy-.25)))
lines=np.minimum(lines,np.minimum(np.abs(dx-.096),np.abs(dy-.096))*1.09+.1*((dx>.25)&(dy>.25)))
lines=np.minimum(lines,np.minimum(np.abs(dx-.404),np.abs(dy-.404)))
joint=sat((.012-lines)*164)*.7+sat((np.maximum(dx,dy)-.49)*143)
v=178+noise(7)*4+noise(41)*5+noise(270)*3+noise(N)*7-73*joint
store('gach',np.dstack([v+18,v-11,v-13]))
normal('gach-n',v,.005)
