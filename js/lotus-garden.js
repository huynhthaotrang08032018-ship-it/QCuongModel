// West court. World coordinates are shared with the pedestrian network.
// The two straight paths alongside the pond remain open for the player.
import * as T from 'three';
import {batches,attach,map,spot,plank,pi} from './court-craft.js';
import {randomSource} from './garden-utils.js';
import {leafSpray,bark} from './foliage.js';
const sin=Math.sin,cos=Math.cos,tau=pi*2;
function greenShell(kind){
 const geom=new T.SphereGeometry(1,22,14),p=geom.attributes.position;
 const colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const ripple=1+.032*sin(16*x+27*z)*sin(y*19)+.019*sin(49*x-y*25);
  const r=ripple*(kind===1?(1-y*.64)*.87:1);
  const h=kind===2&&y<0?.215*y:y;
  p.setXYZ(i,r*x,h*ripple,r*z);
  const light=.55+.45*y+.042*sin(48*x+49*y);
  colors.push(light*.911,light,light*.81);
 }
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geom.computeVertexNormals();return geom;
}
function foliage(rnd){
 const texture=map(384,384,(c,w,h)=>{
  plank(c,0,0,w,h,0,'#455a35');
  for(let i=0;i<5100;i++){
   const x=rnd()*w,y=rnd()*h,t=rnd()*pi,r=3+rnd()*3.2;
   const l=26+53*rnd();spot(c,x,y,r,'hsl('+(65+27*rnd())+' 40% '+l+'%)',r*.49,t);
   if(i%3===0)spot(c,x,y-1,r*.77,'#fafcbd70',.69,t);
  }
 });
 texture.wrapT=texture.wrapS=T.RepeatWrapping;texture.repeat.set(3,1.36);
 return new T.MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.022,vertexColors:true});
}
function bladeGeo(){
 const geo=new T.PlaneGeometry(1,1,1,5),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  const t=p.getY(i)+.5;
  p.setXYZ(i,p.getX(i)*(.05+.95*sin(t*pi)**.63),t*2.31-1.85*t*t,t*t);
 }
 geo.computeVertexNormals();return geo;
}
function lathe(a){return new T.LatheGeometry(a.map(([x,y])=>new T.Vector2(x,y)),24)}
function pool(g,ctx,rnd,clump,col){
 const {batch,beam,ball}=ctx,x=3.85,z=-18.68,rx=3.68,rz=4.53;
 function point(t,s=1){
  const bite=Math.max(0,cos(t))**10;
  return [x+s*(rx*cos(t)-1.72*bite),z+s*rz*sin(t)];
 }
 // Continuous tiled retaining wall and a wider rim of cut stone.
 function band(w,lo,hi,mat){
  const path=[],uv=[],idx=[];
  for(let i=0;i<=100;i++){
   const t=tau*i/100;
   for(const [s,y,j] of [[1-w,lo,0],[1+w,lo,1],[1+w,hi,2],[1-w,hi,3],[1-w,lo,4]]){
    const [u,v]=point(t,s);path.push(u,y,v);uv.push(i*.36,j*.5);
   }
   if(i<100)for(let j=0;j<4;j++){const p=i*5+j;idx.push(p,p+1,p+5,p+5,p+1,p+6)}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(path,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  attach(g,geo,mat,0,0,0);
 }
 const tile=map(128,128,c=>{
  plank(c,0,0,128,128,0,'#407977');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)plank(c,i*32+1,j*32+1,31,31,0,i%2?'#4eb0b7':'#5baeb5');
 });
 tile.wrapS=tile.wrapT=T.RepeatWrapping;
 const rock=map(256,256,c=>{
  plank(c,0,0,256,256,0,'#c9b9a4');
  for(let i=0;i<7500;i++)spot(c,rnd()*256,rnd()*256,rnd()*1.26,i%2?'#44352a45':'#ffffee5e');
 });
 rock.wrapS=rock.wrapT=T.RepeatWrapping;
 band(.022,.008,.514,new T.MeshStandardMaterial({map:tile,side:T.DoubleSide}));
 band(.045,.503,.617,new T.MeshStandardMaterial({map:rock,side:T.DoubleSide,roughness:.53}));
 const surf=new T.Shape();
 for(let i=0;i<=100;i++){
  const [u,v]=point(tau*i/100);
  if(!i)surf.moveTo(u,-v);else surf.lineTo(u,-v);
  if(i%4===0&&i<100)col(u,v,.53,.53);
 }
 col(x-.71,z,1.94,3.48);
 const water=map(256,256,c=>{
  plank(c,0,0,256,256,0,'#325e57');
  for(let i=0;i<779;i++)spot(c,rnd()*256,rnd()*256,4+rnd()*27,i%2?'#9ab1b330':'#20323633',.21+rnd(),-.35);
 });
 water.wrapS=water.wrapT=T.RepeatWrapping;water.repeat.setScalar(.53);
 attach(g,new T.ShapeGeometry(surf).rotateX(-pi/2),new T.MeshStandardMaterial({map:water,bumpMap:water,bumpScale:.039,roughness:.24,metalness:.26}),0,.442,0,0,false);
 // Ridges are modelled, so the crags also cast broken silhouettes.
 const crags=[];
 for(let k=0;k<3;k++){
  const geo=new T.CylinderGeometry(.21,1,1,19,14);
  const p=geo.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){
   const t=p.getY(i)+.5,q=Math.atan2(p.getX(i),p.getZ(i)),v=.78+.16*sin(q*11+k)+.194*sin(q*7+t*2.3+k)+.256*rnd();
   p.setXYZ(i,p.getX(i)*v+.17*sin(t*6),t+(.097*rnd()-.04),p.getZ(i)*v+.21*t);
   const d=(.54+.59*rnd())*v;colors.push(d,d,d*.94);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();geo.computeBoundingSphere();
  crags.push(batch(geo,new T.MeshStandardMaterial({flatShading:true,vertexColors:true,roughness:.97,map:rock})));
 }
 for(const [u,v,h,r] of [[0,-.37,2.95,.79],[-.5,.09,1.93,.491],[.5,1.46,1.55,.51],[-.21,-1.71,1.84,.49],[.321,-2.256,1.32,.38],[-.44,2.46,1.22,.52],[.87,-.833,1.04,.444],[-1.35,.72,1.05,.4]]){
  for(let i=0;i<5;i++){
   const d=i?.45+.44*rnd():1,s=i?r*.48:r;
   crags[i%3](x+u+(i?cos(i*2.4)*r*.6:0),.32,z+v+(i?sin(i*2.4)*r*.61:0),s,d*h,s,i,sin(i)>0?0xc4c5c0:0xadaea6);
  }
  clump(x+u,.44,z+v,.76);
  if(h>1.7)clump(x+u-.15,.29+h*.77,z+v,.43);
 }
 const lilypad=batch(new T.CylinderGeometry(.994,.952,.038,16,1,false,.11,6.06),new T.MeshStandardMaterial({side:T.DoubleSide}));
 const petal=batch(new T.SphereGeometry(1,6,4));
 for(let i=0;i<87;i++){
  const a=i*2.39996,[u,v]=point(a,.58+rnd()*.326),y=.47+rnd()*.547;
  const r=.094+rnd()*.161;
  beam([u-.08,.42,v+.046],[u,y,v],.009,0x6c8a46);
  lilypad(u,y,v,r,r,r,4*a,[0x628a45,0x70aa62,0x719848,0x608558][i%4],rnd()*.95-.28,rnd()*.85-.41);
  if(i%5)continue;
  const h=y+.19;beam([u,.45,v],[u,h,v],.009,0x539f39);
  ball(u,h+.038,v,.049,.034,.049,0,0xffd548);
  for(let j=0;j<10;j++){
   const t=j*2.4,k=j<5?.083:.046;
   petal(u+sin(t)*k,h+(j<5?.038:.076),v+cos(t)*k,.044,.092,.027,t,i%3?(j<5?0xf06088:0xffb1be):0xffdddc,j<5?1.094:.563);
  }
 }
 for(let i=0;i<62;i++){
  const t=i*tau/62,[u,v]=point(t,1.089);
  if(cos(t)<.76)clump(u,.008,v,.478+rnd()*.46);
 }
}

function crane(ctx,x,z,a,s,open){
 const {ball,beam}=ctx,blue=0x74c8da;
 const p=(u,v,h)=>[x+(u*cos(a)+h*sin(a))*s,.043+s*v,z+(h*cos(a)-u*sin(a))*s];
 const oval=(u,v,h,w,l,d,color,t=0)=>ball(...p(u,v,h),s*w,s*l,s*d,a,color,0,t);
 for(const side of [-1,1]){
  beam(p(-.084,.02,.087*side),p(.003,.81,.084*side),.021,0x64605b);
  oval(.026,.047,.084*side,.176,.02,.05,0x625c4e);
  if(open)for(let i=0;i<8;i++){
   const t=i/7;
   ball(...p(-.1-.22*t,1.049+.23*sin(t*pi),side*(.117+.617*t)),.22*s,.075*s,.24*s,a,0x84d4e4,side*(t-.5)*1.81,-.446);
  }
 }
 oval(0,.875,0,.385,.163,.164,blue,.15);oval(-.26,.76,0,.33,.101,.136,0x5096aa,.41);
 let last=p(.23,.893,0);
 for(let i=1;i<=15;i++){
  const t=i/15,q=p(.23+.145*sin(t*pi*2.13)+.169*t,.893+.875*t,0);
  beam(last,q,(.062-.021*t)*s,blue);last=q;
 }
 oval(.462,1.77,0,.125,.088,.089,blue);
 oval(.451,1.829,0,.09,.045,.078,0xc74230);
 for(const k of [-1,1])oval(.513,1.79,k*.074,.021,.022,.013,0x17262b);
 oval(.694,1.746,0,.189,.034,.046,0xf8a318,-.148);
}

export function plantCourt(scene,colliders,paving){
 const g=new T.Group();g.name='Vườn sen và non bộ trước H1';scene.add(g);
 const ctx=batches(g,32),{box,beam,batch,rod,ball}=ctx,rnd=randomSource(231229);
 const col=(x,z,hw,hd)=>colliders.push({x,z,hw,hd,r:0,garden:true});
 const floor=(x,z)=>paving.paved(x*3.8+1024,z*3.8+600)?.196:0;
 const canopy=foliage(rnd);
 const crown=batch(greenShell(2),canopy),sphere=batch(greenShell(0),canopy),cone=batch(greenShell(1),canopy);
 const sprig=batch(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:leafSpray(T,'bush'),side:T.DoubleSide,alphaTest:.344}),false);
 const branch=batch(new T.CylinderGeometry(.578,1,1,8),bark(T));
 const blade=batch(bladeGeo(),new T.MeshStandardMaterial({side:T.DoubleSide}),false);
 const pot=batch(lathe([[.001,0],[.31,0],[.31,.09],[.25,.124],[.247,.165],[.441,.211],[.572,.386],[.63,.541],[.689,.568],[.691,.637],[.596,.648],[.576,.54],[.446,.352],[.001,.34]]));
 const rim=batch(new T.TorusGeometry(.623,.032,5,27).rotateX(-pi/2));
 const square=batch(new T.CylinderGeometry(.57,.394,.416,4).rotateY(pi/4));
 const shadeTex=map(128,128,c=>{
  const f=c.createRadialGradient(64,64,0,64,64,64);
  f.addColorStop(0,'#201e25a9');f.addColorStop(.52,'#19191c64');f.addColorStop(1,'#15151b00');plank(c,0,0,128,128,0,f);
 });
 const shade=batch(new T.PlaneGeometry(1,1).rotateX(-pi/2),new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),false);
 function shadow(x,z,d){shade(x,floor(x,z)+.017,z,d,1,d)}
 function clump(x,y,z,s){
  for(let i=0;i<17;i++){
   const t=i*2.4,h=.47+rnd()*.76;
   blade(x+.11*sin(t),y,z+.098*cos(t),s*(.045+rnd()*.081),s*h,s*(1.46-h)*.633,t,[0x446f20,0x8aa544,0x386027,0x669134][i%4]);
  }
 }
 function trim(x,y,z,r,h,kind=0,color=0x83af55){
  const body=[sphere,cone,crown][kind];body(x,y,z,r,h,r,rnd()*pi,color);
  const n=kind===2?34:15;
  for(let i=0;i<n;i++){
   const t=2.4*i,v=kind===2?rnd()*.84:rnd()*1.64-.82;
   const u=Math.sqrt(1-v*v)*(kind===1?.847*(1-v*.64):.994),w=(kind===2?.43:.557)*r;
   sprig(x+sin(t)*r*u,y+h*v,z+cos(t)*r*u,w,h*.483,w,t,0xa7c386,-v*.78,rnd()*.69-.24);
  }
 }
 g.userData.plants=[];
 function topiary(x,z,s,type='tree'){
  g.userData.plants.push({x,z,s,type});
  const y=floor(x,z);
  if(type==='tree'){
   for(let i=0;i<6;i++){
    const a=i*2.4,v=[x+cos(a)*.534*s,y+s*(.85+.61*rnd()),z+sin(a)*.53*s];
    beam([x+cos(a)*s*.21,y-.083,z+sin(a)*s*.21],v,s*.17,0xbba88f,branch);
    beam(v,[x+cos(a)*1.226*s,y+2.229*s,z+sin(a)*1.223*s],s*.116,0xc8bbaa,branch);
    for(let j=0;j<2;j++){
     const t=a+j*.6;
     beam(v,[x+cos(t)*1.502*s,y+2.053*s,z+sin(t)*1.503*s],s*.051,0xb4a590,branch);
    }
   }
   trim(x,y+s*2.062,z,s*2.112,s*1.688,2,0x669447);
   for(let k=0;k<6;k++)crown(x+s*1.21*sin(k*pi/3),y+2.03*s,z+s*1.21*cos(k*pi/3),1.155*s,(1.148+rnd()*.223)*s,1.181*s,k,k%2?0x7aaa49:0x6a9f43);
   col(x,z,.411*s,.411*s);shadow(x,z,4.95*s);
  }else if(type==='bonsai'){
   beam([x,y,z],[x+.095*s,y+2.04*s,z],.098*s,0xc8b09a,branch);
   for(let j=0;j<13;j++){
    const w=s*(.906-j*.06),a=2.4*j;
    const p=[x+w*cos(a),y+s*(.519+.123*j),z+w*sin(a)];
    beam([x,y+s*(.33+.11*j),z],p,.035*s,0x956e53,branch);
    sphere(...p,.428*s,.22*s,.428*s,a,0x7db44e);
   }
   trim(x,y+2.116*s,z,.361*s,.622*s,1);
   col(x,z,.56*s,.56*s);shadow(x,z,s*2.3);
  }else{
   const urn=type==='urn',base=urn?.446:.56;
   if(urn){
    square(x,y+.261*s,z,s,s,s,0,0xb9c2bc);box(x,y+.459*s,z,.841*s,.074*s,.841*s,0,0xe9e6d5);
    box(x,y+.066*s,z,.58*s,.126*s,.58*s,0,0xe0dacc);
   }else{
    pot(x,y,z,s,s,s,0,0x9b4937);rim(x,y+.599*s,z,s,s,s,0,0xba6043);
   }
   rod(x,y+base*s,z,.536*s,.02,.536*s,0,0x4d3829);
   beam([x,y+.416*s,z],[x+.053*s,y+1.106*s,z],.075*s,0xdec4a3,branch);
   trim(x,y+1.286*s,z,(urn?.481:.716)*s,(urn?.729:.72)*s,urn?1:0,urn?0x98b751:0x609245);
   col(x,z,s*(urn?.414:.633),s*(urn?.414:.633));shadow(x,z,2*s);
  }
 }
 pool(g,ctx,rnd,clump,col);
 // Keep rounded figs clear of the palm stems and below the sight lines
 // from the library walk. The two central footways stay unobstructed.
 for(const [x,z,s] of [[12.64,-11.79,.88],[12.55,-24.08,.864],[17.06,-26.68,.83],[2.74,-27.39,.775],[-2.04,-7.97,.81],
 [18.73,-5.26,.83],[4.72,9.49,.862],[-1.34,8.91,.938],[23.39,-28.71,.94],[23.57,-5.39,.928]])topiary(x,z,s);
 for(const [x,z,s] of [[7.032,-12.76,.83],[.112,-13.276,.92],[3.37,-24.79,.788],[12.39,-20.94,.831],[-2.16,-15.66,.892],[10.985,5.29,.955],[21.46,28.11,1.023],[34.51,28.14,1.007],[41.38,28.21,.935],[52.3,27.89,1.089],[59.2,28.31,.873]])topiary(x,z,s,'pot');
 for(const [x,z] of [[16.29,-11.79],[16.29,-14.97],[16.29,-19.43],[16.29,-22.49],[6.47,-29.03],[11.54,-29.03],[7.65,-22.67],[21.59,-9.62],[21.57,-22.95]])topiary(x,z,.914,'urn');
 for(const [x,z,s] of [[23.69,-23.67,1.07],[24.12,-10,.916],[6.02,-33.18,.884],[13.41,-33.29,.83],[26.25,-25.55,.826]])topiary(x,z,s,'bonsai');
 for(const [x,z,yaw,s,spread] of [[.083,-25.661,-.917,1.077,false],[-1.501,-24.248,.739,.958,true],[-2.748,-21.41,-1.66,1.12,true],[-2.865,-18.97,1.728,.978,false]]){
  crane(ctx,x,z,yaw,s,spread);col(x,z,.241,.241);shadow(x,z,1.06);
 }
 for(let i=0;i<22;i++)trim(18.033,.831,4.06+.407*i,.399,.449,0,0x739941);
 col(18,8.647,.368,4.79);col(19.85,18.387,1.772,.28);
 for(const x of [24.857,30.83,37.16,42.12,48.58,55.61,61.55,66.15]){
  const y=floor(x,17.921);
  box(x,y+.08,17.877,1.48,.16,1.091,0,0xbeb6a5);
  box(x,y+.157,17.877,1.351,.035,.94,0,0x648039);
  const h=[30.83,37.16,48.58].includes(x) ? .81 : 1.05+.16*sin(x);
  trim(x,y+.18+h,17.873,.653+.084*sin(x),h,1,x<36?0x7da54d:0x77a344);
  col(x,17.873,.538,.407);shadow(x,17.889,1.74);
 }
 for(let j=0;j<21;j++)clump(10.71+j*.691,.031,27.953+.44*sin(j*.614),.86+.41*rnd());
 for(let j=0;j<13;j++)clump(13.65+.414*sin(j*.72),.03,4.98+j*.67,.783);
 for(let j=0;j<9;j++)clump(22.86+.246*cos(j),.23,-24.32-.393*j,.815);
 for(const [x,z] of [[11.54,-16.02],[22.53,-10.58],[22.33,-23.8],[6.89,-25.53],[14.85,-13.37]]){
  rod(x,.386,z,.022,.62,.022,0,0x434841);
  box(x,.693,z,.31,.19,.07,0,0x374343,-.58);box(x,.704,z+.04,.286,.149,.035,0,0xffedcc,-.58);
 }
 ctx.finish();
}
