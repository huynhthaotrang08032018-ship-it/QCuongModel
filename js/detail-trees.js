import * as T from 'three';
import {map} from './court-craft.js';
import {randomSource} from './garden-utils.js';
const pi=Math.PI, {sin,cos,sqrt}=Math;
// Each spray has a centre stem and its own taper. No reference image is pasted into the scene.
export function spray(seed,grassy=false){
 const r=randomSource(seed);
 return map(512,512,c=>{
  function leaf(x,y,a,len,w,green){
   c.save();c.translate(x,y);c.rotate(a);
   const curl=(r()-.5)*w*.82;
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(w*.5,-len*.21,w,-len*.42,curl,-len);
   c.bezierCurveTo(-w*.88,-len*.68,-w*.7,-len*.38,0,0);
   const tone=green+(r()-.5)*8,hue=78+r()*26;
   const grad=c.createLinearGradient(0,0,0,-len);
   grad.addColorStop(0,'hsl('+hue+',34%,'+(tone*.65)+'%)');
   grad.addColorStop(.5,'hsl('+hue+',45%,'+tone+'%)');
   grad.addColorStop(1,'hsl('+(hue-12)+',51%,'+(tone+7)+'%)');
   c.fillStyle=grad;c.fill();
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.11*w,-.53*len,curl,-len);
   c.strokeStyle='#e9ef9b71';c.lineWidth=1.7;c.stroke();
   c.restore()
  }
  if(grassy){
   for(let i=0;i<31;i++){
    const x=122+r()*264,slant=.83*(x-256)/137;
    leaf(x,515,slant+r()*.29-.146,124+r()*(327-197*Math.abs(slant)),6+10*r(),34+r()*22)
   }return
  }
  const tips=[];
  for(let j=0;j<9;j++){
   const t=j/9,k=[1,-1][j%2],x=258+8*sin(7*t),y=479-t*378;
   const endX=j===8?264:x+k*(118+65*sin(pi*t))*(1-.53*t),endY=y-(96+r()*63)*(1-.53*t);
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(endX-x)*.45,y-42,endX,endY);
   c.strokeStyle='#71643c';c.lineWidth=3.6-1.7*t;c.stroke();
   for(let i=1;i<6;i++){
    const s=i*.173;
    const a=x+(endX-x)*s,b=y+(endY-y)*s+(endY-y+84)*(s*s-s);
    for(const sign of [-1,1]){
     const angle=Math.atan2(endX-x,y-endY)+sign*(.46+r()*.75);
     tips.push([a,b,angle,(47+r()*45)*(1-.4*t),16+r()*16,28+r()*20+9*t])
    }
   }
   tips.push([endX,endY,Math.atan2(endX-x,y-endY),48,18,34+r()*19])
  }
  c.beginPath();c.moveTo(256,512);c.quadraticCurveTo(264,310,252,133);c.strokeStyle='#60543c';c.lineWidth=5;c.stroke();
  for(const o of tips)leaf(...o)
 })
}
export function detailTrees(B,col,pots,shadeBeds,palms){
 const r=randomSource(9761);
 const foliage=spray(726);
 const leaves=B.batch(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({name:'Lá kép · chồi non',map:foliage,emissiveMap:foliage,emissive:0x4f544b,alphaTest:.31,side:T.DoubleSide}));
 const grass=B.batch(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({name:'Cỏ gốc cau',map:spray(177,true),alphaTest:.31,side:T.DoubleSide}),false);
 const bark=map(256,512,c=>{
  c.fillStyle='#a5967e';c.fillRect(0,0,256,512);
  for(let i=0;i<4200;i++){
   c.fillStyle=['#57463466','#dfd8bd55','#3d3c3445'][i%3];c.fillRect(256*r(),512*r(),r()*4,r()*59)
  }
 });
 const stem=B.batch(new T.CylinderGeometry(.69,1,1,8),new T.MeshStandardMaterial({name:'Vỏ thân cây',map:bark,bumpMap:bark,bumpScale:.006,roughness:.92}));
 const twig=B.batch(new T.CylinderGeometry(.42,1,1,5,1,true));
 const branch=(a,b,w,color=0xb4aba1)=>B.beam(a,b,w,w>.013?color:0x65543d,w>.013?stem:twig);
 const offset=([x,y,z],a,h,b)=>[x+a,y+h,z+b];
 function patch(P,w,h,d,n,tint,droop=false){
  for(let k=0;k<n;k++){
   const a=k*2.4+.25*r(),t=2*(k+.5)/n-1,rad=sqrt(1-t*t)*(.39+.47*r()),s=.65+.47*r();
   const H=Math.max(.19,h)*s;
   const V=offset(P,rad*w*cos(a),t*h*.76,rad*d*sin(a));
   const col=new T.Color(tint).multiplyScalar((.89+.46*t)*(.74+r()*.64));
   leaves(...V,Math.max(w*.76,.23)*s,H,1,pi*.5-a+.9*(r()-.5),col,droop?.02+r()*.54:-.26+r()*1.42,droop?pi+1.17*(r()-.5):.9*(r()-.5))
  }
 }
 // The first supported sapling and the deep green tree behind it are separate.
 const x=15.424,z=19.17;
 const nodes=[[x-.034,.204,z],[x+.019,.66,z-.032],[x+.024,1.056,z-.05],[x-.032,1.643,z],[x-.097,2.075,z-.039],[x-.045,2.53,z+.027],[x-.179,3.06,z+.054]];
 for(let k=1;k<nodes.length;k++)branch(nodes[k-1],nodes[k],.031-k*.0034,0xcecdc3);
 col(x,z,.17,.19);
 for(const [u,v,w,t] of [[.159,-.514,-.009,.12],[-.022,-.523,.036,.13],[-.112,.32,.056,-.12]]){
  const base=[x+u,.204,z+v];
  B.beam(base,[x+w,1.235,z+t],.011,0xbbac95);col(base[0],base[2],.021,.021)
 }
 for(let j=0;j<3;j++)B.rod(x+.018,1.039+.017*j,z-.056,.053,.012,.049,0,0x302c2a);
 // Hooked branch on the left, high bifurcation on the right, a few bare leaders.
 for(const [i,u,h,v,w]of [[3,.8,2.11,.09,.3],[3,-.7,2.25,.19,.26],[4,.59,2.69,-.25,.28],[4,-.92,3.18,-.16,.29],[5,.87,3.42,.08,.38],[5,-.29,3.24,.21,.09],[3,.19,2.32,-.63,.1],[4,.29,2.86,.69,.19],[4,-.49,2.72,-.29,.12],[5,.12,3.12,-.21,.13]]){
  const tip=[x+u,h,z+v];let p=nodes[i];
  for(let j=1;j<=4;j++){
   const t=j/4,Y=p[1]+(h-p[1])/(5-j),q=j===4?tip:[nodes[i][0]+(tip[0]-nodes[i][0])*t+.076*sin(8*t),Y+.08*sin(t*6),z+t*v+r()*.088];
   branch(p,q,.014-.0027*j,0xc7c3b2);
   for(const sign of [-1,1]){
    const end=offset(q,(.08+r()*.12)*sign,.09+.16*r(),.23*r()-.12);branch(q,end,.0034);
    if(j>1&&r()<w*1.6)leaves(...offset(end,.018*sign,.053,0),.15+r()*.13,.215,1,r()*pi,0xd6dea6,.15,-sign*.63)
   }
   p=q
  }
  if(w>.2)patch(tip,w,.176,w*.64,7,0xc5dea9)
 }
 for(let i=1;i<shadeBeds.length;i++){
  const [u,v]=shadeBeds[i],base=[u,.207,v],s=i===1?1:.91;
  col(u,v,.152,.154);
  const joint=offset(base,.05,.79,0);
  branch(base,joint,.084);
  branch(joint,offset(base,-.084,2.53,.08),.063);
  for(let j=0;j<18;j++){
   const a=j*2.4,t=j/17,rad=(.207+Math.pow(1-(2*t-1)**2,.323)*.669)*s;
   const pos=offset(base,rad*cos(a)+.08,(i===1?.676:1.04)+t*2.18*s+.109*sin(a),rad*sin(a));
   const fork=offset(joint,.31*cos(a),t*1.35,.31*sin(a));
   branch(offset(joint,0,t*.58,0),fork,.031);
   branch(fork,pos,.019);
   patch(pos,.682*s,.667*s,.594*s,22,j%4?0x80b896:0xb9cb85,true)
  }
 }
 // Low spreading branches and individual horizontal pads. The third pot
 // has a low fork and exposed roots. The fourth has a taller, open leader.
 for(const [i,[u,v]]of pots.entries()){
  const tall=i===3,s=(i===0?.86:i<5?1:.95),base=[u,.237+.664*s,v];
  const drift=[-.05,.043,-.045,.072,.01,.044,-.1,.093][i];
  const h=tall?1.487:i===2?.865:.85+.35*r();
  let prev=base;
  for(let j=0;j<7;j++){
   const t=j/6;
   const p=offset(base,.047*sin(t*8)+drift*t,.055+t*h,.051*sin(t*9));
   branch(prev,p,.066-.009*j,0x958671);prev=p;
   const a=(i*.07+j*2.69+.56*r()),L=(.417-.29*t)*(tall?1.19:1);
   for(let k=0;k<(j<4?2:1);k++){
    const b=a+k*pi,q=offset(p,.48*L*cos(b),.053+.055*r(),.54*L*sin(b));
    const tip=offset(p,L*cos(b),.043+.087*r(),L*sin(b));
    branch(p,q,.021-.0021*j);branch(q,tip,.014-.001*j);
    for(let m=0;m<3;m++){
     const o=offset(tip,.142*sin(b+.9*m),.014+r()*.063,.136*cos(b+.9*m));
     branch(q,o,.009);patch(o,.205+.049*r(),.109,.215,9,m===0?0xe9e19e:0xb7ce8a);
     if(!m)patch(q,.183,.125,.192,7,0x98bc7d)
    }
   }
  }
  for(let j=0;j<6;j++){
   const a=1.047*j+.26,p=offset(base,.146*cos(a),.098*r()+.04,.151*sin(a));
   branch(offset(base,0,.105,0),p,.034);branch(p,offset(base,.241*cos(a),.013,.218*sin(a)),.022)
  }
  for(let j=0;j<46;j++){
   const a=j*2.4,d=.118+.31*r(),h=.054+.156*r();grass(u+d*cos(a),base[1]+h*.48+.018,v+d*sin(a),.13+r()*.18,h,1,r()*pi,j%3?0x929451:0xf4df96)
  }
 }
 // Low weeds beside the support and thin pale ties visible behind the palms.
 for(let i=0;i<4;i++){
  const o=[15.26-i*.145,.22,19.17-.079*r()];
  const tip=offset(o,.067*r(),.31+.14*r(),.05);
  branch(o,tip,.005);
  for(let k=0;k<8;k++){
   const b=offset(o,.018,.08+.031*k,.035),end=offset(o,(.049+r()*.078)*(k%2?1:-1),.155+.033*k,.112*r());
   B.beam(b,end,.0035,0x47542b)
  }
  grass(...offset(o,0,.113,0),.25,.23,1,i*.932,0xc3c696)
 }
 for(const [u,v,x,y,z] of [[17.45,18.95,17.47,6.2,23.99],[17.63,23.68,17.47,5.79,29.61],[17.47,29.61,13.52,5.09,26.87]]){
  B.beam([u,y===5.09?5.8:.33,v],[x,y,z],.0054,0xd8d6c8)
 }
 const red=[18.91,.835,32.59],fork=offset(red,.02,.26,.012);
 branch(red,fork,.081);
 for(let i=0;i<9;i++){
  const a=i*2.4,end=offset(fork,.504*cos(a),.32+r()*.12,.504*sin(a));
  branch(fork,end,.033);patch(end,.498,.39,.49,31,0x8ca679)
 }
 patch(offset(fork,0,.75,0),.677,.399,.68,58,0xbad278);
 for(const [i,[u,v]]of [...palms,...shadeBeds].entries()){
  const green=i===3;
  for(let j=0;j<(green?154:i===2?237:53);j++){
   let x=(r()-.5)*1.29,z=(r()-.5)*(i>=9?1.06:1.33);
   if(Math.hypot(x,z)<.164||(i===2&&z<-.06&&z>-.613&&x>-.158&&x<.388))continue;
   const h=(green?.155:.112)*(.38+r());
   grass(u+x,.216+h*.5,v+z,.104+.197*r(),h,1,r()*pi,green?0xadd282:[0xab9b51,0xcaab68,0x929454,0xcbd086][j%4])
  }
 }
}
