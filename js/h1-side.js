// Side exit opposite the tiled aisle. World coordinates align with the walkable H1 interior.
import * as T from 'three';
import {batches,attach,face,map,letter,plank} from './court-craft.js';
import {leafSpray} from './foliage.js';
import {randomSource,instances} from './garden-utils.js';
import {gateNX} from './parking-plan.js?v=26';
const pi=Math.PI,sin=Math.sin,cos=Math.cos;
const m=(name,color,extra={})=>new T.MeshStandardMaterial({name,color,roughness:.79,...extra});
const group=(scene,name)=>{const g=new T.Group;g.name=name;scene.add(g);return g};
const gray=0x3d4248,bright=0xdce5e8,iron=0x596065,light=0x9eabae;
function trees(g,b,maps,addCol){
 const rng=randomSource(77613),leaves=instances(T,g,new T.PlaneGeometry(),new T.MeshLambertMaterial({name:'Tán lá',map:leafSpray(T,'leaf'),alphaTest:.46,side:T.DoubleSide}),{cast:true,cell:12,leaves:true,name:'Cụm lá · H1 và trạm',onCreate:o=>{
  const counts=[o.count,Math.ceil(o.count*.78),Math.ceil(o.count*.57)],p=new T.Vector3();
  o.userData.rangeCounts=counts;
  o.userData.adjust=cam=>{
   p.copy(o.boundingSphere.center).applyMatrix4(o.matrixWorld);
   const d=p.distanceTo(cam.position);o.count=counts[d>83?2:d>43?1:0];
  }
 }});
 g.userData.flushLeaves=()=>{leaves.finish();const a=g.children.filter(o=>o.userData.adjust);g.userData.setLeaves=cam=>{for(const o of a)o.userData.adjust(cam)}};
 const bark=m('Gân vỏ',0xffffff,{map:maps[6],normalMap:maps[7],normalScale:new T.Vector2(.82,.82)});
 const trunk=b.batch(new T.CylinderGeometry(.68,1,1,9,2),bark),blade=b.batch(new T.OctahedronGeometry(1,0));
 function spray(x,y,z,r,n,colors=[0xa5b298,0xc2c69f,0x99af83,0x99a787]){
  for(let i=0;i<n;i++){
   const a=i*2.399,v=r*Math.sqrt(rng()),k=r*(r>1?.7:.48)+r*rng()*(r>1?.62:.51);
   leaves(x+cos(a)*v,y+r*(rng()-.5)*.87,z+sin(a)*v,k,k,1,new T.Quaternion().setFromEuler(new T.Euler(.12+1.64*rng(),a,1.94*rng())),colors[i%colors.length]);
  }
 }
 function ficus(x,z,y,r,height,span,rooted=false){
  addCol(g,x,z,r*1.08,r*1.08,{fig:true});
  const base=[x,y,z],hub=[x+.09,y+height*.54,z+.12];
  b.beam(base,hub,r*.78,0xa78c72,trunk);
  for(let i=0;i<15;i++){
   const a=2.399*i,dx=cos(a),dz=sin(a),h=y+height*.48;
   const foot=[x+r*dx*(1.25+rng()*.4),y+.017,z+r*dz*(1.27+rng()*.4)];
   let prev=foot;
   for(let j=0;j<6;j++){
    const t=[.069,.17,.38,.61,.8,1][j],k=r*(.55+.23*rng()+.13*sin(6*t+a)+(j===0?.38:0));
    const tip=[x+k*cos(a+.26*t)+.14*t,y+(h-y)*t,z+k*sin(a+.26*t)+.12*t];
    b.beam(prev,tip,r*(.29+.06*sin(a)+.18*(1-t)),i%2?0xb49c82:0x967f67,trunk);prev=tip
   }
  }
  for(let i=0;i<8;i++){
   const a=i*2.399,k=span*(.44+.27*rng()),mx=x+cos(a)*k*.55,mz=z+sin(a)*k*.55;
   const mid=[mx,y+height*(.64+.08*rng()),mz],tip=[x+cos(a)*k,y+height*(.84+.18*rng()),z+sin(a)*k];
   b.beam([x,y+height*.39,z],mid,r*.45,0x998069,trunk);
   b.beam(mid,tip,r*.24,0x94745c,trunk);
   for(let j=-1;j<=1;j++){
    const [u,h,v]=tip,xx=u+.17*span*j*sin(a),yy=h+.26*rng(),zz=v-.17*span*j*cos(a);
    b.beam(mid,[xx,yy,zz],r*.09,0x887460,trunk);
    spray(xx,yy,zz,.39*span,15)
    if(rooted)for(let l=0;l<4;l++){
     const p=sin(a+l)*.23,q=cos(a+l)*.28;
     b.beam([xx+p,yy-.08,zz+q],[xx+p+.04,Math.max(y+3.17,yy-.9-rng()*2.51),zz+q-.02],.008,0x574735)
    }
   }
  }
  spray(x,y+height,z,span*.46,37);
  if(rooted){
   for(let j=0;j<24;j++){
    const a=j*2.399,qx=cos(a),qz=sin(a),d=r*(.89+rng()*.31),u=x+d*qx,v=z+d*qz;
    const p=[u+.22*qx,y+height*.638,v+.24*qz];
    b.beam([x+.09,y+height*.51,z+.075],p,.042,0x887059,trunk);
    b.beam(p,[u,y+.26+rng()*1.4,v],.011+rng()*.023,0x957962,trunk);
    if(j%2===0)spray(x+span*.656*qx,y+height*(.787+rng()*.122),z+span*.656*qz,span*.373,21);
   }
  }
  for(let j=0;j<12;j++){
   const a=j*2.399;spray(x+r*1.19*cos(a),y+.18,z+r*1.19*sin(a),.203,6)
  }
 }
 function palm(x,z,h){
   addCol(g,x,z,.146,.146,{h1tree:true});
   for(let i=0;i<16;i++){
    const y=.32+(i+.5)*(h-.32)/16;
    b.rod(x,y,z,.121-.0021*i,(h-.32)/16+.004,.122-.0021*i,0,i<2?0xe1e1d6:i>12?0x7a9151:0xa9a48b);
    if(i>1)b.rod(x,y-.48*(h-.32)/16,z,.125-.0021*i,.019,.125-.0021*i,0,0x817863)
   }
   for(let i=0;i<12;i++){
    const a=2.399*i,u=cos(a),v=sin(a)*.66,k=1.28+.53*rng(),up=.23+.49*rng();
    const p=t=>[x+u*k*t,h+up*4*t*(1-t)-t*t*.51,z+v*k*t];
    for(let j=0;j<12;j++){
     const t=j/12,len=(.115+.24*sin(t*pi))*(.81+.3*rng()),[xx,y,zz]=p(t);
     b.beam([xx,y,zz],p(t+.085),.014,0x727440);
     for(let s of [-1,1])b.beam([xx,y,zz],[xx+u*.19-v*len*s,y-.147-t*.167,zz+v*.19+u*len*s],.048,i%3?0x527132:0x6b8a43,blade)
    }
   }
 }
 return {spray,ficus,palm}
}
export function sideH1(scene,{maps,addCol,addWalk}){
 const g=group(scene,'H1 · Mặt bên nhà xe'),b=batches(g),{box,beam,rod}=b;
 const glass=b.batch(new T.BoxGeometry(),m('Kính và rèm',0xffffff,{roughness:.26,metalness:.21}));
 const {ficus,palm,spray}=trees(g,b,maps,addCol);
 const axis=49.379,front=-31.7105;
 const col=(x,z,w,d)=>addCol(g,x,z,w/2,d/2,{h1side:true});
 const walk=(x,z,w,d,y)=>addWalk(g,x,z,w/2,d/2,y);
 const deck=(x,z,w,d,h,color)=>{box(x,h-.047,z,w,.094,d,0,color);walk(x,z,w,d,h)};
 // Porch on the existing lateral corridor, five low risers. Opposite sides stay open.
 const black=0x343638,stone=0x72777d;
 box(42.894,4.48,front-.253,29.77,.31,.35,0,0x894b47);
 box(42.894,4.265,front-.226,29.81,.094,.389,0,0x5e3734);
 box(axis,3.913,front-.22,6.97,.622,.359,0,black);
 for(let [x1,x2,bays] of [[28.19,46.34,4],[52.419,57.61,1]]){
  const span=(x2-x1)/bays;
  for(let i=0;i<bays;i++){
   const x=x1+span*(i+.5),w=span-.48;
   box(x,2.235,front-.154,span,3.994,.193,0,black);
   box(x,.484,front-.289,span,.49,.16,0,stone);
   for(let j=-1;j<=1;j++){
    const u=x+j*w/3;
    glass(u,3.285,front-.303,w/3-.047,.59,.073,0,j===1?0x9ebcc1:0xaacccf);
    glass(u,1.844,front-.309,w/3-.046,2.232,.073,0,x>49?0x75c3bc:0x56737e);
    if(x>49||i===3&&j===0){
     for(let k=0;k<16;k++)box(u+w/3*((k+.5)/16-.5),1.844,front-.351,.026,2.214,.011,0,k%3?0x70b7b6:0xa0dbcf)
    }else if(j!==0&&i===3)box(u,1.56,front-.35,w/3-.17,1.69,.018,0,0xc7a564);
    box(u-w/6,2.12,front-.36,.046,2.954,.058,0,bright)
   }
   for(const h of [.719,2.988,3.61])box(x,h,front-.366,w,.055,.055,0,bright);
   box(x+w/2,2.12,front-.36,.045,2.948,.057,0,bright)
  }
  for(let i=0;i<=bays;i++){
    const x=x1+span*i;
    box(x,2.185,front-.36,.496,4.102,.29,0,0x3e3839);
    box(x,2.16,front-.521,.281,3.467,.048,0,0x887575)
  }
 }
 // A lintel and glazing surround a clear passage into the real H1 lobby.
 for(const s of [-1,1]){
  box(axis+s*2.727,2.124,front-.38,.702,3.812,.41,0,black);
  box(axis+s*2.657,2.127,front-.597,.328,3.678,.043,0,0x967774);
  glass(axis+s*1.657,1.697,front-.326,1.34,2.386,.062,0,0x435256);
  for(let dx of [.962,1.698,2.357])box(axis+s*dx,1.931,front-.388,.064,2.985,.105,0,bright);
  box(axis+s*1.66,.566,front-.377,1.354,.181,.112,0,bright);
  box(axis+s*1.045,1.618,front-.455,.034,.466,.052,0,0xdeccab);
  col(axis+s*1.998,front-.364,2.105,.571)
 }
 for(const h of [2.86,3.495])box(axis,h,front-.383,4.798,.077,.105,0,bright);
 glass(axis,3.18,front-.32,4.78,.554,.083,0,0x596869);
 // Steel rafter ends, glass canopy and thin red fascia.
 glass(axis,4.086,front-1.257,7.05,.064,2.433,0,0x739f9d);
 for(let i=-3;i<=3;i++)box(axis+i*1.139,4.012,front-1.27,.087,.138,2.683,0,0x5a777a);
 for(let k=0;k<4;k++)box(axis,4.078,front-.21-.76*k,7.118,.094,.066,0,0x556e77);
 deck(axis,front-.52,5.94,1.071,.454,0x55565a);
 for(let i=0;i<5;i++){
  const z=front-1.17-.243*i,h=.454-.055*i;
  deck(axis,z,4.632,.247,h,0x52565c);
  box(axis,h-.02,z-.123,4.65,.032,.022,0,0x858b8e)
 }
 for(let s of [-1,1]){
   deck(axis+s*2.702,front-1.722,.774,1.333,.477,0x97939a);
   box(axis+s*2.702,.324,front-1.719,.77,.237,1.328,0,stone);
 }
 // Curb, grass strip and low flowering shrub at the turn.
 for(let [l,r] of [[28.88,46.252],[52.517,56.863]]){
  box((l+r)/2,.212,-32.829,r-l,.203,1.48,0,0x697e3c);
  box((l+r)/2,.192,-33.59,r-l,.228,.131,0,0x80817e);
  for(let x=l+.125;x<r-.125;x+=.312)box(x,.295,-33.598,.298,.04,.161,0,0x999994);
 }
 for(let s of [-1,1]){
  const x0=s<0?28.88:56.863;
  for(let i=0;i<14;i++){
   const a=(i+.5)*pi/28;
   box(x0+s*.776*sin(a),.2,-32.82-.775*cos(a),.096,.229,.14,-s*a,0x85878a);
   box(x0+s*.361*sin(a),.196,-32.82-.354*cos(a),.079,.212,.699,-s*a,0x728348)
  }
 }
 for(let [x,h] of [[54.961,3.42],[44.167,3.316],[39.826,3.277]])palm(x,-32.975,h);
 for(let x of [41.877,34.81]){
  spray(x,1.032,-32.965,.883,134);col(x,-32.959,1.35,1.14);
  for(let i=0;i<34;i++){
   const a=i*2.4; b.ball(x+.773*cos(a),1.017+.533*sin(i*1.713),-32.97+.677*sin(a),.049,.032,.054,0,0xd7bf44)
  }
 }
 const screen=b.batch(new T.CylinderGeometry(1,1,1,22),m('Lưới dàn nóng',0xffffff));
 for(let [x,z,y]of [[46.651,-33.314,.823],[39.279,-32.382,.72],[34.17,-32.393,.72]]){
   box(x,y,z,.846,.678,.391,0,0xe2e3db);
   screen(x+.06,y,z-.221,.237,.034,.237,0,0x383f43,pi/2);
   for(let j=-6;j<=6;j++)box(x+.06,y+.033*j,z-.245,.46*Math.sqrt(1-(j/7)**2),.014,.024,0,0xa7a89c);
   col(x,z,.864,.459)
 }
 // Concrete strip across the front. The arc near the tree keeps the exit open.
 const road=m('Bê tông lối bên',0xc3c0b8,{map:maps[5],roughness:.91});
 const paving=m('Gạch lối bên',0xffe6d1,{map:maps[3],normalMap:maps[4],normalScale:new T.Vector2(.46,.46)});
 function surface(x0,x1,z0,z1,h,mat,scale){
  const geo=new T.PlaneGeometry(x1-x0,z1-z0);geo.rotateX(-pi/2);
  const p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+(x1+x0)/2)/scale,(p.getZ(i)+(z1+z0)/2)/scale);
  attach(g,geo,mat,(x1+x0)/2,h,(z1+z0)/2,0,false);
  walk((x0+x1)*.5,(z0+z1)*.5,x1-x0,z1-z0,h)
 }
 surface(28.234,58.24,-38.119,-32.21,.226,road,4.4);
 surface(29.85,54.96,-42.423,-38.119,.238,paving,1.6);
 surface(29.85,45.16,-46.636,-42.423,.223,road,4.19);
 box(42.405,.201,-38.105,25.11,.084,.131,0,0xd2ba97);
 box(42.39,.227,-42.346,25.07,.029,.144,0,0xd7c9b1);
 for(let i=0;i<18;i++)box(30.2+i*.81,.23,-42.646,.811,.008,.061,0,0xc9ab4f);
 for(const h of [-37.075,-35.09])box(42.885,.228,h,29.18,.003,.019,0,0x9e9a91);
 box(51.66,.231,-36.133,.792,.016,.847,.235,0xb8b4ad);
 for(let i=0;i<33;i++){
  const pt=k=>[51.22-.029*k+.033*sin(k*2),.23,-36.31-.067*k];
  beam(pt(i),pt(i+1),.008,0x635e51)
 }
 // The narrow roof is arched. Brackets spring from collars on the column, not a flat tie.
 const frame=group(scene,'H1 · Hành lang mái cong'),fb=batches(frame);
 const posts=fb.batch(new T.CylinderGeometry(1,1,1,12),m('Thép ống',0xffffff,{metalness:.19,roughness:.5}));
 const pul=m('Mái tôn sáng',0xaabfc1,{side:T.DoubleSide,metalness:.14,roughness:.61});
 const ys=z=>z<=-42.393?3.06+.35*sin((-z-42.393)*pi/4.36):3.06+.63*(1-((z+40.194)/2.199)**2);
 const hoops=[30.36,33.675,36.99,40.305,43.62,46.82,51.615,53.746];
 const axisZ=-38.21;
 const columns=[];
 function post(x,z){
   const h=ys(z)-.071;
   posts(x,(h+.207)*.5,z,.051,h-.207,.051,0,0x838c89);posts(x,2.364,z,.072,.131,.072,0,iron);
   posts(x,.247,z,.086,.066,.086,0,0x585b59);addCol(frame,x,z,.087,.087,{h1post:true});columns.push([x,z])
 }
 function rib(x,z1,z2,n){
   for(let k=0;k<n;k++){
    const a=z1+(z2-z1)*k/n,b=z1+(z2-z1)*(k+1)/n;
    fb.beam([x,ys(a)-.094,a],[x,ys(b)-.094,b],.039,iron)
   }
 }
 for(let [j,x] of hoops.entries()){
   rib(x,-42.393,-38.012,12);
   for(const z of [-42.393,axisZ]){
    post(x,z);
    for(const s of [-1,1]){
     if(j===0&&s<0||j===hoops.length-1&&s>0)continue;
     const p=t=>[x+(hoops[j+s]-x)*.501*t,2.342+(ys(z)-2.44)*(2*t-t*t),z];
     for(let k=0;k<8;k++)fb.beam(p(k/8),p((k+1)/8),.026,iron)
    }
    const tpos=t=>[x,2.332+(ys(z+(z<-40?1:-1)*1.472)-.093-2.332)*(2*t-t*t),z+(z<-40?1:-1)*1.472*t];
    for(let k=0;k<7;k++)fb.beam(tpos(k/7),tpos((k+1)/7),.03,iron)
   }
   if(j<=4){
    rib(x,-46.71,-42.393,10);post(x,-46.635);
    fb.box(x,2.767,-44.54,.045,.056,4.269,0,iron);
    for(let k=0;k<7;k++){
     const z=-46.633+k*.606;
     fb.beam([x,2.77,z],[x,ys(z+.606)-.11,z+.606],.021,iron)
    }
   }
 }
 frame.userData.columns=columns;
 for(let [start,end,z1,z2] of [[30.034,54.01,-42.393,-37.994],[30.034,44.06,-46.73,-42.393]]){
  for(let j=0;j<7;j++){
   const z=z1+j*(z2-z1)/6;fb.box((start+end)/2,ys(z)-.043,z,end-start,.053,.071,0,0x637073)
  }
  const roof=new T.LOD();roof.name='Mái lối bên H1';frame.add(roof);
  for(let [k,n] of [Math.ceil((end-start)/.182)*2,32,4].entries()){
   const rows=[16,10,6][k],geo=new T.PlaneGeometry(1,1,n,rows),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
    const j=i%(n+1),z=z1+Math.floor(i/(n+1))*(z2-z1)/rows;
    p.setXYZ(i,start+(end-start)*j/n,ys(z)+(k===0&&j%2?.027:0),z)
   }
   geo.computeVertexNormals();const ob=new T.Mesh(geo,pul);ob.castShadow=ob.receiveShadow=true;ob.visible=k===0;
   ob.name='Tôn vòm '+k;roof.addLevel(ob,[0,39,81][k],.075)
  }
  // THREE.LOD measures distance to the group origin.
  const anchor=new T.Vector3((start+end)/2,3.4,(z1+z2)/2);
  roof.position.copy(anchor);for(const child of roof.children)child.position.copy(anchor).negate()
 }
 ficus(54.904,-38.934,.218,.536,12.31,4.79,true);
 // Soft contact at the two trees and the bases of the steel tubes.
 const ao=b.batch(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:map(128,128,c=>{
  const f=c.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'rgba(19,25,22,.48)');f.addColorStop(.55,'rgba(27,29,20,.17)');f.addColorStop(1,'rgba(33,35,22,0)');c.fillStyle=f;c.fillRect(0,0,128,128);
 }),transparent:true,depthWrite:false}),false);
 ao(54.904,.241,-38.934,2.51,2.62,1,0,0xffffff,-pi/2);
 ao(25.65,.226,-40.497,3.12,2.94,1,0,0xffffff,-pi/2);
 for(const [x,z] of columns)ao(x,z<-45?.226:.241,z,.47,.47,1,0,0xffffff,-pi/2);
 for(const [i,h] of [[0,.24],[1,.45],[2,.65]])spray(54.76+h,.44+i*.24,-38.396,.323,29);
 // The shaded continuation seen from the western ramp. Stay clear of the path across the corner.
 ficus(25.65,-40.497,.225,.513,10.88,4.06,true);
 // Small grass wedge beside the bench, inside the kerb.
 ficus(26.84,-48.51,.197,.291,10.21,2.85,false);
 surface(20.53,28.234,-38.119,-32.346,.226,road,4.4);
 surface(20.53,29.85,-46.636,-38.119,.223,road,4.19);
 const bay=new T.PlaneGeometry(9.046,4.337,106,4),pBay=bay.attributes.position;
 for(let i=0;i<pBay.count;i++){
   const x=pBay.getX(i),d=pBay.getY(i);pBay.setXYZ(i,x,.11*d+.028*(i%107%2),-d)
 }
 bay.computeVertexNormals();attach(frame,bay,m('Tôn xanh nhạt',0x7c9a91,{side:T.DoubleSide}),25.51,3.104,-44.552);
 for(let k of [-1,1]){
   const z=-44.552+k*2.048,h=3.04-.225*k;
   fb.box(25.491,h,z,9.053,.116,.096,0,iron);
   for(let x of [21.194,24.265,27.276]){
    posts(x,(h+.2)/2,z,.053,h-.2,.053,0,0x919991);
    columns.push([x,z]);addCol(frame,x,z,.072,.072,{h1post:true});
    fb.beam([x,h-.411,z],[x+.63,h,z],.027,iron);
   }
 }
 for(let i=0;i<10;i++)fb.beam([21.16+i*.967,2.787,-42.485],[21.16+i*.967,3.202,-46.59],.035,iron);
 fb.finish();
 // Short sign on the rail beside the fig. Only the colour blocks can be resolved.
 box(54.024,.807,-38.417,.319,.39,.029,0,bright);
 box(54.024,.719,-38.439,.298,.108,.019,0,0x933d36);
 box(54.024,.901,-38.439,.298,.157,.019,0,0x518264);
 for(let j=0;j<10;j++)beam([50.89+.33*j,.681,-38.375],[51.22+.33*j,.681,-38.375],.021,j%3?0xeee6dc:0xb13831);
 for(let x of [50.89,52.54,54.19])rod(x,.434,-38.375,.025,.49,.025,0,bright);
 col(52.54,-38.375,3.31,.07);
 // Raised lawn between the two tiled approaches. Keep the trunk out of the through path.
 ficus(11.89,-14.94,.025,.286,10.5,3.42,false);
 ao(11.89,.026,-14.94,1.99,1.89,1,0,0xffffff,-pi/2);
 // Ground-floor portal is visually open in the footage. Do not block it.
 g.userData.flushLeaves();b.finish();
 return [g,frame]
}
// The multi-stem fig, paired bins and raised circular pit belong by the gate,
// not at the far end of the aisle opposite H1. Coordinates here follow the gate.
export function gateGarden(scene,{maps,addCol,addWalk}){
 const g=group(scene,'Nhà xe 1 · Cây bên trạm');g.position.set(...gateNX(0,0));g.rotation.y=-1.038;
 const b=batches(g),{beam,box,rod}=b;
 const {ficus,spray}=trees(g,b,maps,addCol);
 box(8.177,.169,-4.591,5.56,.11,4.536,0,0xa59e95);
 box(8.86,.165,-8.062,5.18,.11,2.406,0,0x9f9b94);addWalk(g,8.86,-8.062,2.59,1.203,.22);
 addWalk(g,8.177,-4.591,2.78,2.268,.224);
 ficus(8.793,-4.48,.221,.496,10.3,4.65,true);
 for(let i=0;i<5;i++){
  const x=8.825+Math.cos(i*2.4)*1.279,z=-4.588+Math.sin(i*2.4)*.866;
  beam([8.86,2.168,-4.495],[x,4.835,z],.096,0x6d6049);
  spray(x,5.082,z,.994,44);
 }
 const bin=b.batch(new T.BoxGeometry(),m('Thùng rác phân loại',0xffffff));
 for(const [x,c] of [[8.196,0x317548],[8.778,0x32657a]]){
  const z=-3.456;
  bin(x,.669,z,.535,.862,.521,0,c);
  bin(x,1.113,z,.58,.09,.585,0,0x35594b);
  bin(x,1.174,z,.224,.059,.063,0,0x1e342a);
  face(g,x,.712,z+.266,.359,.436,map(320,384,(c,w,h)=>{
   plank(c,0,0,w,h,0,x<8.5?'#397251':'#365a7f');
   c.strokeStyle='#faf4de';c.lineWidth=7;c.beginPath();c.arc(160,94,62,0,pi*2);c.stroke();
   for(let i=-1;i<=1;i++)plank(c,150+18*i,75,13,61,0,'#faf4de');
   plank(c,114,59,84,8,0,'#faf4de');
   letter(c,'BỎ RÁC',160,234,57,273,'#faf4de');letter(c,'ĐÚNG NƠI',160,310,49,275,'#faf4de')
  }));
  addCol(g,x,z,.283,.284,{gateplant:true})
 }
 // Low round pit before the row of poles. Keep the lane at u=6.32 clear.
 rod(5.835,.275,-2.73,.381,.107,.381,0,0x858079);
 rod(5.835,.331,-2.73,.305,.016,.305,0,0x675749);
 for(let j=0;j<9;j++)b.ball(5.835+.218*sin(j*2.41),.349,-2.73+.154*cos(j*2.41),.053,.021,.04,0,0x917f5f);
 // Short return bay, between the large fig and the stands.
 const roof=m('Tôn mái nối',0x799998,{metalness:.16,side:T.DoubleSide});
 const geo=new T.PlaneGeometry(5.12,3.23,80,2),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),d=p.getY(i);
  p.setXYZ(i,x,3.04+.14*d+.018*cos(x*48),-d);
 }
 geo.computeVertexNormals();attach(g,geo,roof,8.86,0,-7.635);
 for(let z of [-6.09,-9.156]){
  const y=3.04+.14*(-z-7.635)-.068;
  box(8.86,y,z,5.08,.089,.069,0,iron);
  for(let x of [6.473,9.47,11.207]){
   rod(x,(y+.196)/2,z,.047,y-.19,.047,0,0xa1acab);
   addCol(g,x,z,.062,.062,{gatepost:true});
   beam([x,y-.493,z],[x+(x<8?.477:-.477),y,z],.033,iron);
  }
 }
 for(let i=0;i<6;i++)beam([6.47+i*.936,2.753,-6.09],[6.47+i*.936,3.18,-9.156],.037,iron);
 g.userData.flushLeaves();b.finish();return g
}
