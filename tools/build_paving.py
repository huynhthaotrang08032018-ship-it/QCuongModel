"""Rebuild js/paving-data.js after changing road() coordinates. Needs Shapely 2."""
import json, re, math
from pathlib import Path
from shapely.geometry import box, LineString, Polygon, Point
from shapely.affinity import rotate
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
code = (ROOT / 'js/main.js').read_text()
roads = [list(map(float, r.split(','))) for r in re.findall(r'\broad\(([\d., ]+)\)', code)]
flats = [list(map(float, r.split(','))) for r in re.findall(r"rflat\('asphalt',flat\(([\d., ]+),0x", code)]
assert len(roads) >= 19 and len(flats) == 5
asphalt, walk = [], []
for x, y, u, v, width in roads:
    line = LineString([(x,y),(u,v)])
    (asphalt if width >= 10 else walk).append(line.buffer(width*.85,quad_segs=8))
for x,y,w,h,a in flats:
    tile = rotate(box(x-w/2,y-h/2,x+w/2,y+h/2),a)
    asphalt.append(tile)
# Derive the occupied rectangles from the very same campus plan used by
# bldIn. Keep wheels away from verandas and stop paving at the threshold.
plan=code.split('const B=[')[1].split('];')[0]
blocks=[]
for obj in re.findall(r'\{[^{}]+\}',plan):
    data={key:float(val) for key,val in re.findall(r'(?:^|[,{])([axywh]):(-?[0-9.]+)',obj)}
    x,y,w,h=(data[k] for k in 'xywh')
    blocks.append(rotate(box(x-w/2,y-h/2,x+w/2,y+h/2),data.get('a',0)))
assert len(blocks)>20
blocks.extend([box(823,813.5,925,858.5),box(1131,479.5,1243,590.5),Point(1307,653).buffer(21.6)])
built=unary_union(blocks)
# Aprons across the pavement at the campus entrances.
for x,half in [(635,11.9),(975,15.3),(1655,10.2)]:
    asphalt.append(box(x-half,917,x+half,957))
def smooth(g, radius):
    return g.buffer(radius,quad_segs=6).buffer(-radius,quad_segs=6).simplify(.12)
# Tiled courts are kept clear of traffic. Leave pockets in the paving at each
# surveyed planting bed, so curbs and the minimap follow the same footprints.
def hall(u,v):
    return 1632+.819152*u-.573576*v,586+.573576*u+.819152*v
sports=box(611,816.5,659,836)
porch=Polygon([hall(x,y) for x,y in [(-30.8,-16.35),(30.8,-16.35),(30.8,69),(-30.8,69)]])
east=rotate(box(1747,578,1881,674),-53)
# Internal garden. Stop the vehicle plaza at the outside edge of the A4 gallery.
gallery = LineString([(1244,557),(1278,557),(1324,519)])
garden=unary_union([gallery.buffer(10.9),box(1243,482,1254,600),
    rotate(box(1324,511,1432,562),35,origin=(1378,529)),Point(1278,557).buffer(15.5),
    LineString([(1288,549),(1316,525),(1408,587)]).buffer(9.8),
    LineString([(1254,552),(1254,602),(1300,602),(1348,563)]).buffer(7.8),
    LineString([(1241,602),(1090,602)]).buffer(7.45)])
# Continuous pedestrian mall, bicycle shed and western stair of B1.
walk += [box(635,887,961,907),box(737,769,813,901),box(742,743,798,777),
         box(788,813,952,897),box(858,897,957,924)]
walk += [sports,porch,east,garden,box(813,354,962,898)]
# H1 and A1. Walk through the arch, past the mural and into the covered passage.
walk += [box(1002,587,1097,613.45),box(1064,600,1096,669.68),box(997,657,1077,669.8),
         box(1095,658,1295,671),box(1084,483,1132,575),box(1055,460,1067,578),
         box(1000,516,1022,552),box(1014,487,1058,496),box(1089,595,1132,606)]
# Exclude both the covered passage and the inner court from the driveway.
inside = Polygon([(1268,523),(1321,502),(1420,570),(1403,586),(1310,604),(1248,604),(1248,540)])

islands=[(*hall(-18.2,33),6.3),(*hall(18.2,41),6.1),
         (1354,654,3.9),(1372,636,3.9),(1390,618,3.9),(1408,600,3.9),
         (1443,644,4.3),(1457,626,4.3),(1471,608,4.3),(1485,590,4.3),
         (1539,518,9.8),(1577,481,8.6),(1412,483,7.2)]
# Apron and the pedestrian shelter along the end of the pitch. Match plan axes in khat-vong.js.
def kv(u,v):
    a=math.radians(40)
    return 1542+3.8*(math.cos(a)*u-math.sin(a)*v),380+3.8*(math.sin(a)*u+math.cos(a)*v)
asphalt.append(Polygon([kv(u,v) for u,v in [(-21,12.32),(21,12.32),(21,29),(-21,29)]]))
walk.append(Polygon([kv(u,v) for u,v in [(-24.6,-13),(-18.95,-13),(-18.95,30),(-24.6,30)]]))
soil=unary_union([Point(a,b).buffer(r,quad_segs=6) for a,b,r in islands])
vehicle = smooth(unary_union(asphalt).difference(inside),6).difference(soil.buffer(1.15)).difference(built.buffer(8.4,quad_segs=4))
# Wide avenues get a deeper promenade. Narrow side roads retain a walking strip.
promenades = [LineString([(x,y),(u,v)]).buffer(width*.85+9.7,quad_segs=8)
              for x,y,u,v,width in roads if width>=28]
walk += [vehicle.intersection(box(0,0,2048,937)).buffer(7.5,quad_segs=5),
         box(0,937,2048,950), box(0,1050,2048,1060),*promenades]
all_paved = smooth(unary_union([vehicle,*walk]),3.3).intersection(box(0,0,2048,1060)).difference(soil).difference(built)
def pieces(g):
    if g.geom_type == 'Polygon':
        if g.area>1: yield g
    elif hasattr(g,'geoms'):
        for geom in g.geoms: yield from pieces(geom)
def rings(g):
    for p in pieces(g):
        yield [[[round(x,3),round(y,3)] for x,y in r.coords[:-1]]
               for r in [p.exterior,*p.interiors]]
# Separate, non-overlapping polygons avoid depth sorting and full-map alpha masks.
court = unary_union([east,porch,sports,garden]).intersection(all_paved).difference(vehicle)
pedestrian = all_paved.difference(vehicle).difference(court)
data = {name:list(rings(geom)) for name,geom in [
    ('asphalt',vehicle),('sidewalk',pedestrian),('court',court),('outer',all_paved)]}
text = '// Generated by tools/build_paving.py. Coordinates use the campus plan.\n'
for name, paths in data.items():
    text += 'export const '+name+' = '+json.dumps(paths,separators=(',',':'))+';\n'
text += 'export const islands = '+json.dumps(islands)+';\n'
(ROOT/'js/paving-data.js').write_text(text)
print(len(roads),'road segments,',len(text),'bytes')
