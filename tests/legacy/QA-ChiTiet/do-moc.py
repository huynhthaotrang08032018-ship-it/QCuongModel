"""Sai số chiếu điểm trên nền 1280 × 720. Chạy từ thư mục QA-ChiTiet."""
import math,json,statistics,sys,csv
from pathlib import Path
from math import sin,cos,pi,radians,tan
root=Path(__file__).resolve().parent if len(sys.argv)==1 else Path(sys.argv[1])
logs=root/'logs'
a,b=[json.load(open(logs/(p+'.json'),encoding='utf8')) for p in ('before','after')]
def pt(q):
 x,h,z=q;x-=93.158;z+=18.684
 return (x*.819152+z*.573576,z*.819152-x*.573576,h)
def project(view,obj):
 x,z,h=pt(view['pos']);X,Z,H=pt(view['target'])
 yaw=math.atan2(X-x,Z-z)
 pitch=math.atan2(H-h,math.hypot(X-x,Z-z))
 u,v,y=obj;u-=x;v-=z;y-=h
 along=sin(yaw)*u+cos(yaw)*v
 depth=cos(pitch)*along+sin(pitch)*y
 assert depth>.08
 f=360/tan(radians(view['fov']/2))
 return (round(640+f*(-cos(yaw)*u+sin(yaw)*v)/depth,1),round(360+f*(along*sin(pitch)-y*cos(pitch))/depth,1))
def landmarks(old):
 P,Q,R=([17.84,18.96],[17.84,25.41],[17.84,31.44]) if old else ([17.47,18.96],[17.47,23.99],[17.47,29.61])
 U,V,W=([18.79,18.95],[18.79,25.41],[18.79,31.42]) if old else ([18.60,19.24],[18.59,24.27],[18.55,29.89])
 w=.68 if old else .726
 sx,sz,sw,sh=(14.84,17.61,.575,.7) if old else (15.08,19.17,.675,.574)
 A={}
 def pot(id,p,angle):
  def fp(x,z,h):
   s=.86 if old else 1
   return p[0]+s*(x*cos(angle)+z*sin(angle)),p[1]+s*(-x*sin(angle)+z*cos(angle)),.237+h*s
  A['Vành '+id]=fp(0,0,.735)
  A['Vành trái '+id]=fp(.65,0,.735)
  A['Vành phải '+id]=fp(-.65,0,.735)
  A['Đế '+id]=fp(0,0,0)
  if id=='I':
   A['Men trái']=fp(.204,-.517,.59);A['Men phải']=fp(-.204,-.517,.59);A['Góc miệng']=fp(-.325,-.563,.74);A['Huy hiệu']=fp(0,-.39,.185)
 pot('I',U,-.075 if old else .005);pot('II',V,.135 if old else -.489);pot('III',W,-.075)
 A.update({'Cau I':(*P,.237),'Cau II':(*Q,.237),'Cau III':(*R,.237),
 'Ô cau gần trái':(P[0]+w,P[1]-.75,.237),'Ô cau gần phải':(P[0]-w,P[1]-.75,.237),'Ô cau xa phải':(P[0]-w,P[1]+.75,.237),'Ô cau xa trái':(P[0]+w,P[1]+.75,.237),
 'Gốc cây nhỏ':(14.84,17.61,.22) if old else (15.39,19.17,.22),
 'Điểm chụm cọc':(14.84,17.61,1.32) if old else (15.442,19.114,1.056),
 'Ô cây gần trái':(sx+sw,sz-sh,.237),'Ô cây gần phải':(sx-sw,sz-sh,.237),
 'Ô cây xa trái':(sx+sw,sz+sh,.237),'Ô cây xa phải':(sx-sw,sz+sh,.237),
 'Góc hành lang':(13.706,15.96 if old else 19.397,.237),
 'Chân đèn':(18.86,32.35,.237) if old else (20.43,31.87,.237),
 'Miệng chậu đỏ':(17.52,33.54,.84) if old else (18.91,32.59,.84),
 'Mảnh kê trên':(P[0]-.298,P[1]-.23,.263) if old else (P[0]+.048,P[1]-.212,.28),
 'Mảnh kê dưới':(P[0]-.298,P[1]-.433,.271) if old else (P[0]+.101,P[1]-.308,.254)})
 return A
refs={
 'ra4phai':{'Cau I':[330,697],'Vành I':[148,593],'Vành trái I':[57,592],'Vành phải I':[237,592],'Điểm chụm cọc':[615,567],'Gốc cây nhỏ':[619,673],'Ô cây gần trái':[575,706],'Ô cây gần phải':[772,705],'Cau II':[377,605],'Vành II':[270,545],'Cau III':[410,568],'Góc hành lang':[835,667]},
 'ra4cau':{'Cau I':[568,596],'Vành trái I':[211,436],'Vành phải I':[449,437],'Điểm chụm cọc':[989,430],'Gốc cây nhỏ':[1001,594],'Ô cây gần trái':[923,639],'Ô cây gần phải':[1255,665],'Ô cây xa trái':[919,560],'Ô cây xa phải':[1197,578],'Ô cau gần phải':[695,656],'Ô cau xa phải':[713,561],'Ô cau gần trái':[353,648],'Cau II':[659,432],'Vành II':[535,359],'Cau III':[705,384],'Đế II':[535,441],'Chân đèn':[515,366]},
 'ra4goc':{'Mảnh kê trên':[562,343],'Mảnh kê dưới':[525,380],'Ô cau gần trái':[83,537],'Ô cau gần phải':[1017,596],'Ô cau xa trái':[349,131],'Ô cau xa phải':[894,168],'Cau I':[624,304]},
 'ra4chau':{'Men trái':[73,454],'Men phải':[450,451],'Cau I':[1046,704],'Góc miệng':[554,349],'Vành phải I':[710,182],'Huy hiệu':[295,710]},
 'ra4thap':{'Cau II':[986,674],'Vành II':[740,511],'Vành III':[597,422],'Đế III':[598,502],'Chân đèn':[391,461],'Miệng chậu đỏ':[518,416]}}
result={}
for key,land in refs.items():
 result[key]=[]
 for name,ref in land.items():
  xyz=[landmarks(k)[name] for k in [True,False]]
  xy=[project(m['views'][key],p) for m,p in zip([a,b],xyz)]
  dist=[round(math.dist(p,ref),1) for p in xy]
  result[key].append(dict(name=name,ref=ref,old=xy[0],new=xy[1],before=dist[0],after=dist[1]))
def show(rows):
 return [len(rows)]+[round(func([p[k] for p in rows]),1) for k in ['before','after'] for func in [statistics.median,max]]
for k,r in result.items():print(k,show(r))
print('ALL',show(sum(result.values(),[])))
for k,ref in [('Mảnh kê trên',[562,343]),('Mảnh kê dưới',[525,380])]:
 pos=project(b['views']['ra4goc'],landmarks(False)[k]);print(k,ref,pos,math.dist(ref,pos))
(logs/'moc.json').write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf8')
