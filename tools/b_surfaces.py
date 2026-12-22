"""Produce the packed 3-D sky visibility field and seamless detail textures."""
from pathlib import Path
import numpy as np, sys
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.qu2cuPen import Qu2CuPen
import json
game=Path(__file__).resolve().parents[1]
folder=game/'textures'
vol=np.fromfile(sys.argv[1],np.uint8).reshape(72,960,240)
# Rows in the file are horizontal slices, oriented without Y-flip.
# Pack in 8 x 3 sheets with three slices per pixel (no chroma subsampling).
im=Image.fromarray(vol.reshape(3,8,3,960,240).transpose(0,3,1,4,2).reshape(2880,1920,3))
im.save(folder/'b-light.jpg',quality=96,subsampling=0)
seed=np.random.default_rng(137)
n=1024
y,x=np.mgrid[0:n,0:n]/n
def grain(w,h=None):
    if h is None:h=w
    return map_coordinates(seed.standard_normal((h,w)),[y*h,x*w],mode='grid-wrap',order=3)
def fbm(octaves,stretch=1):
    return sum(grain(n,n//stretch)*s for n,s in octaves)
def scale(f):return (f-f.mean())/f.std()
def packed(fn,layers,q=94):
    tex=np.array([v.clip(0,255) for v in layers]).astype(np.uint8).transpose(1,2,0)
    Image.fromarray(tex).save(folder/fn,quality=q,subsampling=0)
sand=seed.standard_normal((n,n))
stria=scale(fbm([(28,1),(56,.65),(124,.65),(320,.5)],4))
base=scale(fbm([(6,1),(13,.76),(29,.8),(74,.6),(202,.58),(384,.4)]))
stucco=scale(.52*base+.23*stria+.37*grain(400)+.58*sand)
worn=scale(.31*stria+.6*base+.27*grain(230)+.16*sand)
mineral=gaussian_filter((worn<-1.27)*1.,.7)
packed('b-finish.jpg',[148+stucco*25-mineral*41,124+stria*41,138+worn*38+mineral*22],91)
# Pavement. Pattern cut into cement blocks with a chipped edge, aggregate and dirt.
e=8
u,v=x*e%1-.5,y*e%1-.5
edge=.5-np.maximum(abs(u),abs(v))+.002*stucco
a,b=np.maximum(abs(u),abs(v)),np.minimum(abs(u),abs(v))
cut=np.minimum(abs(np.hypot(a,b)-.095),abs(np.hypot(.5-a,.5-b)-.367))
cut=np.minimum(cut,abs(np.hypot((a-.306)*.586,b)-.104))+.0017*stucco
height=1-.78*np.clip((.016-edge)*55,0,1)-.38*np.clip((.013-cut)*97,0,1)
mix=seed.uniform(-9,10,(8,8))[(y*8).astype(int),(x*8).astype(int)]
color=height*59+mix+base*6+stucco*7-10*mineral
packed('b-pavers.jpg',[132+color,101+color*.97,91+color*.9],94)
dy,dx=np.gradient(gaussian_filter(height+stucco*.031,.59))
packed('b-paver-nr.jpg',[128-dx*322,128+dy*322,205+stucco*25-58*(edge<.007)],94)
# Accurate extruded blue/white letters from the packaged OFL font.
font=TTFont(game/'fonts/be-vietnam-pro-9.woff2')
glyphs=font.getGlyphSet()
out={}
for ch in 'IDThU':
 pen=DecomposingRecordingPen(glyphs)
 glyphs[font.getBestCmap()[ord(ch)]].draw(Qu2CuPen(pen,1.5,all_cubic=True))
 out[ch]=[[op]+[round(t,2) for pt in xy for t in pt] for op,xy in pen.value]
(game/'js/b-lettering.js').write_text('// Be Vietnam Pro. See fonts/OFL-BeVietnamPro.txt.\nexport const lettering='+json.dumps(out,separators=(',',':'))+';\n')
