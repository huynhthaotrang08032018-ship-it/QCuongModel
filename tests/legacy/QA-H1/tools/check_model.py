"""Run with the gzip file and the captured desktop log. Verify the actual exported transforms."""
import gzip,sys,json,math
with gzip.open(sys.argv[1],'rt',encoding='utf8') as f: scene=json.load(f)
with open(sys.argv[2],encoding='utf8') as f: report=json.load(f)
def placements(label):
 return [m for b in scene['batches'] if b['name']==label for m,rgb in b['placement']]
def local(m):
 x,z=m[12]-10.18,m[14]+70.35
 a=math.radians(54)
 return [round(x*math.cos(a)-z*math.sin(a)-7.5,4),round(-x*math.sin(a)-z*math.cos(a),4)]
posts=placements('Ống cột')
pads=placements('Bệ cột')
assert len(posts)==len(pads)==28
assert sorted(map(local,pads))==sorted(map(local,posts))
feet=sorted(d for x,d in map(local,posts) if x==-1.90)
assert feet==[round(4.90+(j-3)*3.24,3) for j in range(9)]
joints=[local(m) for m in placements('Hộp và liên kết') if abs(m[13]-2.632)<.001]
assert all([-1.9,d] in joints for d in feet)
branches=[local(m) for m in placements('Thân, rễ nổi')]
trees=[[2.042,13.654],[1.347,20.28]]
assert all(a in branches for a in trees)
h1=placements('Thép ống')
assert len(report['h1Columns'])==27
assert all(any(math.hypot(m[12]-x,m[14]-z)<.0001 and m[13]>1 for m in h1)for x,z in report['h1Columns'])
assert len(scene['cameras'])==18
for k,(p,t,fov,name) in scene['cameras'].items():
 x=report['views'][k]
 assert abs(fov-x['fov'])<.001 and math.dist(p,x['pos'])<.001 and math.dist(t,x['target'])<.001,k
print(json.dumps({'mainPillars':len(posts),'footings':len(pads),'rows':feet,'jointHeight':2.632,'trees':trees,'H1':len(report['h1Columns']),'cameras':len(scene['cameras'])},indent=2))
