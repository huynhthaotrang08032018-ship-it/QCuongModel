from scipy.optimize import least_squares
import numpy as np
np.set_printoptions(precision=4,suppress=True)
# x,d,y in meters relative to floor. Pixel correspondences @ 960 by 720.
def proj(c,pts):
 x,d,h,a,b,f=c
 r=np.array([np.cos(a),-np.sin(a),0])
 z=np.array([np.sin(a)*np.cos(b),np.cos(a)*np.cos(b),np.sin(b)])
 t=np.cross(z,r)
 vec=pts-[x,d,h]
 return [480,360]+f*(vec@np.stack([r,t]).T)/(vec@z)[:,None]
bases=np.array([[[163,601],[375,455],[446,404],[482,379],[505,362],[521,352]],[[331,532],[493,436],[556,398],[591,376],[615,362],[632,351]]])
joints=np.array([[[139,119],[368,213],[443,244],[482,257]],[[325,151],[490,221],[555,247],[592,260]]])
trees=np.array([[[704,387],[639,342]],[[816,387],[751,342]]])
ex=np.array([[294,651],[684,488],[838,420],[922,393]])
def calc(k,printout=False,which=-1):
 c=k[:18].reshape(3,6);e,H,x1,d1,x2,d2,pitch,D=k[18:]
 Y=lambda d,y:[-1.9,d,y]
 B=np.array([Y(4.9+i*pitch,0) for i in range(6)])
 J=B[:4]+[0,0,e]
 T=np.array([[x1,d1,0],[x2,d2,0]])
 res=[]
 for i in range(2):
  pro=lambda P:proj(c[i],P)
  if printout: print(i,pro(B).round(1),pro(J).round(1),pro(T).round(1),pro(np.array([[0,10000,0]])).round(1),pro(np.array([[-1.9,4.9,H]])).round(1))
  res.extend([(pro(B)-bases[i]).flatten()/[2,3,2,3,2,3,3,3,3,4,4,4],(pro(J)-joints[i]).flatten()/6,(pro(T)-trees[i]).flatten()/3])
  res.extend([np.array([(c[i,5]-738)/55,(c[i,2]-1.56)/.08])])
 Bc=np.array([Y(4.9+(which+i)*pitch,0) for i in range(4)])
 cr=proj(c[2],Bc)
 if printout:print('cross',cr.round(1),proj(c[2],Bc+[0,0,e]).round(1))
 res+=[(cr-ex).flatten()/[3,5,3,6,3,5,5,6],np.array([(c[2,5]-730)/50,(c[2,2]-1.55)/.06,(c[1,5]-c[0,5])/10,(c[2,5]-c[0,5])/20,(pitch-3.24)/.001,(D-0)/.2,(d2-20.28)/.018,(H-3.2)/.15,(e-2.37)/.01])]
 return np.concatenate(res)
for which in [-1]:
 r=least_squares(lambda k:calc(k,False,which),np.array([.02,1.5,1.58,-.124,-.09,735, -.25,.62,1.59,-.3,-.096,735, -.42,-.35+3.45*(which+1),1.55,-.57,-.1,726, 2.49,3.2,2.1,13.53,1.77,19.94,3.45,0]))
 print(r.cost,r.x)
 calc(r.x,True,which)
for c in r.x[:18].reshape(3,6):
 x,d,y,a,b,f=c
 print('cam',np.array([x,d,y+.264,x+10*np.sin(a),d+10*np.cos(a),y+.264+10*np.tan(b),np.degrees(2*np.arctan(360/f))]))
