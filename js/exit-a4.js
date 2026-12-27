import {maiA4} from './mai-a4.js';
import {detailTrees,spray} from './detail-trees.js';
import * as T from 'three';
import {batches,attach,map,spot} from './court-craft.js';
import {leafSpray,bark} from './foliage.js';
import {randomSource} from './garden-utils.js';
import {towerBase,towerRadius,point,west,east,roadRing,westRing,eastRing,palmBeds,shadeBeds,pots} from './exit-plan.js';
const pi=Math.PI,white=0xebefec, grey=0xbec5c8,iron=0x535f60;
const palms=[...palmBeds,[33.42,4.1],[33.42,12.57],[33.42,20.65],[33.42,27.35]];
export function buildExit(scene,origin,asset,{addCol,addWalk,paving,mergeStatic}){
 const root=new T.Group();root.name='Đường từ A4';root.position.copy(origin.position);root.rotation.copy(origin.rotation);scene.add(root);
 const B=batches(root,19),rng=randomSource(253146),col=(...a)=>addCol(root,...a),walk=(...a)=>addWalk(root,...a);
 const load=(s,color=true)=>{
  const t=new T.TextureLoader().load('textures/loi-ra/'+s+'.png');if(color)t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
 };
 const tile=new T.MeshStandardMaterial({map:load('DaViaHe'),bumpMap:load('RanhGach',false),bumpScale:.012,roughness:.83});
 function sheet(name,outline,holes,height,mat,world=false){
  const vectors=ring=>ring.map(([x,z])=>new T.Vector2(x,z));
  const outer=vectors(outline),inner=holes.map(vectors);
  const tris=T.ShapeUtils.triangulateShape(outer,inner);
  const pos=[],tex=[],indices=[];
  for(const {x,y} of [outer,...inner].flat()){
   const a=point(x,y);pos.push(x,height,y);
   if(world)tex.push(a.x,-a.z);else tex.push(x/3.2,-y/3.2);
  }
  for(const [i,j,k]of tris)indices.push(k,j,i);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(indices);g.computeVertexNormals();
  const m=attach(root,g,mat,0,0,0,0,false);m.name=name
 }
 const rect=(u,v,w,d)=>[[u-w,v-d],[u+w,v-d],[u+w,v+d],[u-w,v+d]];
 const holes=palms.map(([x,z])=>rect(x,z,.726,.75));
 const aug=shadeBeds.map(([x,z])=>rect(x,z,.675,.574));
 const court=.237,street=.121;
 const disc=Array.from({length:72},(_,i)=>towerBase.map((c,j)=>c+(towerRadius-.11)*Math.cos(i*pi/36+j*pi/2)));
 sheet('Vỉa hè A4',disc,[],.215,tile);
 sheet('Lối ra A4',roadRing,[],street,paving.roadMaterial,true);
 sheet('Vỉa hè A4',westRing,[...holes.slice(0,5),...aug],court,tile);
 sheet('Vỉa hè A4',eastRing,holes.slice(5),court,tile);
 sheet('Vỉa hè A4',rect(13.02,24.7,1.19,10.27),[],court,tile);
 sheet('Vỉa hè A4',rect(37.68,-18.61,5.58,13.87),[],.203,tile);
 walk(37.68,-18.61,5.58,13.87,.203);
 sheet('Lối vào mái che',rect(40.455,-2.14,2.805,2.6),[],.237,tile);
 walk(40.455,-2.14,2.805,2.6,.237);
 for(let i=0;i<33;i++){
  if(i===16||i===17||i===29||i===30)continue;
  B.box(32.10,.147,-5.16-i*.84,.114,.11,.834,0,0x998f82)
 }
 const line=B.batch(new T.PlaneGeometry(1,1).rotateX(-pi/2),new T.MeshStandardMaterial({roughness:.87}),false);
 const paint=(x,z,w,d,m=0xf1f1ed,y=.128)=>line(x,y,z,w,1,d,0,m);
 // Folded dry leaves with two faces separated by a vein.
 const lamina=new T.BufferGeometry();
 lamina.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,-.23,0,.86,.54,0,.62,1,.23,0,.39,.15,-.67,-.33,0,-.92,-.1,.13,0],3));
 lamina.setAttribute('color',new T.Float32BufferAttribute([.54,.43,.36,.88,.83,.71,.8,.75,.61,1,.95,.94,.51,.43,.37,.46,.45,.35,1.23,1.21,1.01],3));
 lamina.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);lamina.computeVertexNormals();
 const fall=B.batch(lamina,new T.MeshLambertMaterial({name:'Lá rụng',side:T.DoubleSide,vertexColors:true}),false);
 const litter=(x,y,z,w,h,d,a,c,rx)=>fall(x,y,z,w,w*.73,h,a,c,rx+pi/2);
 const loam=map(512,512,c=>{
  c.fillStyle='#69553d';c.fillRect(0,0,512,512);
  for(let k=0;k<16013;k++){
   const d=(k<2400?17:2.7)*rng()+.41;
   spot(c,rng()*512,rng()*512,d,['#b6b17c98','#755a43b5','#25231881','#5f742bba','#9574528e','#dcc69bbf'][k%6],d*(rng()*.55+.24),rng()*pi)
  }
 });
 const earth=new T.MeshStandardMaterial({map:loam,roughness:.96,bumpMap:loam,bumpScale:.02});
 const turf=B.batch(new T.PlaneGeometry(1,1).rotateX(-pi/2),earth,false);
 // Chipped corners and a coarse sand finish. The rim-side piece rests above the lower piece.
 const grit=map(128,128,c=>{
   const rand=randomSource(105);
   c.fillStyle='#f3eee6';c.fillRect(0,0,128,128);
   for(let i=0;i<4000;i++){
     c.fillStyle=['#aaaaaa8c','#fffeefab','#6b695549'][i%3];
     c.fillRect(128*rand(),128*rand(),1+rand(),1+rand())
   }
 });
 const rim=new T.Shape();
 rim.moveTo(-.476,-.5);
 for(const [a,b] of [[.372,-.5],[.431,-.446],[.5,-.408],[.5,.433],[.347,.5],[-.5,.5],[-.5,-.343]])rim.lineTo(a,b);
 rim.closePath();
 const shard=new T.ExtrudeGeometry(rim,{depth:1,bevelThickness:.046,bevelSize:.012,bevelSegments:1,steps:1}).translate(0,0,-.5).rotateX(-pi/2);
 const chip=B.batch(shard,new T.MeshStandardMaterial({name:'Gạch kê gốc cau',roughness:.96,map:grit,bumpMap:grit,bumpScale:.0016}));
 const footMap=map(256,256,c=>{
  c.fillStyle='#998e86';c.fillRect(0,0,256,256);
  for(let k=0;k<6000;k++){
   const a=rng()*256,b=rng()*256;
   c.fillStyle=k%2?'#423f3b29':'#d5cfbf30';c.fillRect(a,b,.7+3*rng(),1+7*rng())
  }
  for(let k=0;k<4;k++){c.fillStyle='#3b333177';c.fillRect(0,16+67*k,256,1.6)}
 });
 const toGround=B.batch(new T.LatheGeometry([[.169,0],[.155,.045],[.133,.106],[.128,.14],[.121,.174],[.118,.28],[.114,.36]].map(p=>new T.Vector2(...p)),24),new T.MeshStandardMaterial({map:footMap,bumpMap:footMap,bumpScale:.003,roughness:.87}));
 const band=B.batch(new T.TorusGeometry(.122,.005,6,22).rotateX(Math.PI/2));

 for(const [i,[u,v]]of [...palms,...shadeBeds].entries()){
  const width=i>=palms.length?1.35:1.452,depth=i>=palms.length?1.15:1.505;
  turf(u,.219,v,width,1,depth,0,0xcdb79d);
  B.box(u,.196,v,width,.041,depth,0,0x544630);
  for(let j of [-1,1]){B.box(u+j*(width-.014)*.5,.215,v,.014,.042,depth,0,0x685a4f);B.box(u,.215,v+j*(depth-.014)*.5,width-.028,.042,.014,0,0x685a4f)}
  walk(u,v,width/2,depth*.5,.219);
  for(let k=0;k<(i===2?181:78);k++){
   const x=u+width*(rng()-.5)*.97,z=v+depth*.945*(rng()-.5);
   const h=.224+rng()*.011;
   if(i===2&&x>u-.14&&x<u+.343&&z<v-.11&&z>v-.56)continue;
   litter(x,h,z,.027+.054*rng(),.011+rng()*.029,1,rng()*pi,[0x7b4934,0xcbb78a,0x9a743e,0xc7a568,0x9a6038,0x656834][k%6],-pi*.5+rng()*.35);
  }
  if(i<palms.length){
   toGround(u,.215,v,1,1,1);
   band(u,.49,v,1,1,1,0,0xe3dace);band(u,.342,v,1.08,.69,1.08,0,0x504037);
   if(i===2){
    for(const [x,z,y,a,w,jColor]of [[.048,-.212,.28,-.45,.163,0xcac6be],[.101,-.308,.254,-.48,.177,0xb8b4a9],[.195,-.418,.246,-.15,.119,0x93979d]]){
     const thick=y-.217;
     chip(u+x,.217+thick*.5,v+z,w,thick,x<.06?.084:.111,a,jColor,x<.06?-.107:-.025,-.052)
    }
   }
   if(i===3){
    B.beam([u+.2,.223,v-.31],[u+.231,.563,v-.35],.016,0x354341);
    B.box(u+.246,.555,v-.35,.066,.038,.054,.17,0x282e2e)
   }
  }
 }
 // Sparse fallen leaves near the kerb.
 for(let i=0;i<172;i++){
  const u=14.51+4.63*rng(),v=7+24.13*rng(),a=pi*rng();
  if([...palms,...shadeBeds].some(([x,z])=>Math.abs(u-x)<.75&&Math.abs(v-z)<.8))continue;
  const d=.026+rng()*.042;
  litter(u,court+.003,v,d,.41*d,1,a,[0x92773f,0xcf9a41,0xe5bd6b,0x93863a,0xb16836][i%5],-1.553);
 }
 // Bare stone edging, recessed drain and parking rectangles.
 for(const edge of [west,east]){
  const side=edge===west?1:-1;
  for(let i=1;i<edge.length;i++){
   const [a,b]=edge[i-1],[c,d]=edge[i],len=Math.hypot(c-a,d-b),n=Math.ceil(len/.88),yaw=-Math.atan2(d-b,c-a);
   for(let j=0;j<n;j++){
    const x=a+(c-a)*(j+.5)/n,z=b+(d-b)*(j+.5)/n;
    B.box(x,.174,z,len/n-.004,.126,.136,yaw,[0x979892,0xa6a39d,0xb6b4b1][j%3]);
    line(x-side*Math.sin(yaw)*.17,.123,z-side*Math.cos(yaw)*.17,len/n,1,.199,yaw,0x4a4946)
   }
  }
 }
 for(let i=0;i<16;i++)paint(17.19+i*.946,-.012,.406,2.793,0xd5d5ce);
 for(const z of [2.63,8.23])paint(20.807,z,2.114,.066,0xbdbdb4);
 paint(21.83,5.43,.067,5.54,0xbdbdb4);
 for(let i=0;i<9;i++)paint(25.72,3.32+i*3.45,.125,1.53,0xdabe72);
 for(const [x,s] of [[19.84,1],[31.72,-1]]){
  if(s<0)for(let a=0;a<1;a++)paint(x-1.08,2.643+a*5.9,2.16,.057,0xbebeb5);
  if(s<0)paint(x-2.124,5.59,.057,5.864,0xbebeb5);
  const shift=[0,0,0,.84,1.36].map(k=>s>0?k:0);
  for(let i=0;i<5;i++){
   paint(x+s*1.08+shift[i],8.69+5.47*i,2.16,.064,0xbebeb5);
   if(i===4)break;
   const dx=shift[i+1]-shift[i];
   line(x+s*2.124+shift[i]+dx*.5,.128,11.426+5.47*i,.071,1,Math.hypot(5.47,dx)-.067,Math.atan2(dx,5.47),0xc3c1bb)
  }
 }
 for(const z of [7.81,17.25,29.2]){
  paint(z>28?20.975:19.655,z,.34,.864,0x292b2b,.134);
  for(let i=0;i<12;i++)paint(z>28?20.975:19.655,z-.389+i*.071,.332,.024,0x61635f,.136)
 }
 for(const z of [8.82,31.27]){
  const lid=z>30?18.92:18.16;
  B.box(lid,.236,z,1.27,.02,1.01,0,0x66594c);
  for(const x of [lid-.295,lid+.295]){
   B.box(x,.248,z,.554,.01,.917,0,0xa39e94);
   for(let j of [-1,1]){
    B.box(x+j*.244,.254,z,.008,.003,.85,0,0x80756d);
    B.box(x,.254,z+.425*j,.495,.003,.009,0,0x80756d)
   }
   for(const a of [-1,1])B.box(x,.26,z+.344*a,.127,.02,.035,0,iron)
  }
 }
 for(let i=0;i<128;i++)litter(19.55+rng()*.095,.13,8+rng()*12,.022+rng()*.059,.014+rng()*.028,1,rng()*pi,[0x77503b,0x998457,0x92704a][i%3],-1.56);
 // Curved single-arm street lights, two connection boxes and conduit.
 for(const [u,v,side]of [[17.52,4.01,1],[20.43,31.87,1],[32.72,9.51,-1],[32.82,27.98,-1]]){
  const h=u===20.43?7.06:7.68;
  col(u,v,.137,.137);B.rod(u,h*.5+.21,v,.082,h,.082,0,0x9fa4a6);B.box(u,.28,v,.386,.083,.38,0,iron);
  for(let j=0;j<4;j++)B.rod(u+(j%2-.5)*.275,.336,v+(j<2?.144:-.144),.017,.06,.017,0,iron);
  const pt=t=>[u+side*(u===20.43?2.11:1.82)*(1-Math.cos(t)),h+.19+1.276*Math.sin(t),v];
  for(let i=0;i<12;i++)B.beam(pt(i*.13),pt(i*.13+.13),.068,0x9fa4a6);
  B.box(u+side*2.07,h+1.464,v,.74,.164,.32,0,0x4e5858);
  B.box(u+side*2.07,h+1.372,v,.6,.03,.25,0,white)
 }
 B.box(15.28,.8,1.56,.8,1.26,.452,0,0x7b898b);B.box(15.28,1.445,1.56,.854,.054,.49,0,grey);
 B.rod(15.74,.7,1.88,.044,.974,.044,0,0x993033);col(15.28,1.56,.41,.25);
 // The round gate-side topiary is in a smaller red bowl.
 const red=B.batch(new T.CylinderGeometry(1,.71,1,24));
 red(18.91,.585,32.59,.57,.483,.57,0,0x9c3936);
 B.rod(18.91,.806,32.59,.598,.065,.598,0,0xbb5552);
 for(let i=0;i<4;i++)B.rod(18.91+.33*Math.sin(i*pi/2),.301,32.59+.33*Math.cos(i*pi/2),.083,.227,.083,0,0x732922);
 B.rod(18.91,.842,32.59,.523,.018,.523,0,0x392d24);B.rod(18.91,.386,32.59,.44,.052,.44,0,0x792c2b);col(18.91,32.59,.562,.562);
 // A feathered footprint keeps pots and tree bases grounded in shaded areas.
 const contact=map(128,128,c=>{
  const f=c.createRadialGradient(64,64,5,64,64,64);
  f.addColorStop(0,'#181306ab');f.addColorStop(.55,'#17180961');f.addColorStop(1,'#17180900');
  c.fillStyle=f;c.fillRect(0,0,128,128)
 });
 const ao=B.batch(new T.PlaneGeometry().rotateX(-pi/2),new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}),false);
 for(const [u,v] of [...pots,[18.91,32.59]])ao(u,court+.003,v,1.36,1,1.35);
 for(const [u,v] of [...palms,...shadeBeds])ao(u,.225,v,1.12,1,1.12);
 ao(17.604,.225,18.634,.521,1,.533,0,0x463b2e);
 const lods=[];
 // Batch repeated carved planters per LOD. Only one level per planter is drawn.
 const tiles=Array.from({length:3},(_,k)=>{
  const g=asset.getObjectByName('Chau_LOD'+k);
  g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});mergeStatic(g,10);
  const list=[];g.traverse(m=>{
   if(!m.isMesh)return;
   const a=new T.InstancedMesh(m.geometry,m.material,pots.length);a.name='Chậu đá · '+k;a.castShadow=a.receiveShadow=true;
   a.frustumCulled=false;a.count=0;root.add(a);list.push(a)
  });
  return list
 });
 const obj=new T.Object3D();
 for(const [i,[u,v]] of pots.entries()){
  const scale=i===0?.86:i<5?1:.95;obj.position.set(u,court,v);obj.rotation.y=i===2?.005:i===3?-.489:i%2?.135:-.075;obj.scale.setScalar(scale);obj.updateMatrix();
  lods.push({m:obj.matrix.clone(),p:point(u,v),level:0});
  col(u,v,.492*scale,.492*scale)
 }
 const canopy=new T.LOD();canopy.name='Mái che đối diện A4';root.add(canopy);
 const A=maiA4,Z=A.front-A.length*.5;
 canopy.position.set(A.x,A.base,Z);
 for(let k=0;k<3;k++){
  const part=asset.getObjectByName('Mai_LOD'+k);
  part.traverse(m=>{
   if(!m.isMesh)return;
   m.castShadow=m.receiveShadow=true;
   if(m.material.name==='Ton xanh'&&m.material.map){
    const mat=m.material;mat.map.anisotropy=8;mat.bumpMap=mat.map;mat.bumpScale=.004
   }
  });mergeStatic(part,70);
  canopy.addLevel(part,[0,33,75][k],.11)
 }
 for(let i=0;i<=A.bays;i++)for(const s of [-1,1]){
  const x=A.x+s*A.post,z=A.front-A.inset-i*(A.length-2*A.inset)/A.bays;
  col(x,z,.086,.086);ao(x,A.base+.005,z,.58,1,.53)
 }
 for(const [u,v,w] of [[31.91,-4.43,.627],[31.99,-19.25,.693],[32.29,-29.88,.59]]){
  turf(u,.239,v,w*1.84,1,w*2.19,0,0x8f7e73);
  ao(u,.245,v,w*3.8,1,w*3.73,0,0x806451);
  B.box(u,.181,v,w*1.84,.107,w*2.19,0,0x6e5948);
  for(let i=0;i<43;i++){
   const a=pi*2*rng(),d=rng()*.24+.29;
   litter(u+d*Math.cos(a),.242+rng()*.004,v+d*Math.sin(a),.034,.017,1,a,[0x865829,0xb48936,0x666839][i%3],-1.55)
  }
 }
 const shade=map(256,512,c=>{
  for(let i=0;i<48;i++){
   const t=i/48;c.fillStyle='rgba(22,27,42,'+(.006+.022*Math.sin(t*pi))+')';
   c.fillRect(2+i,3+i,252-2*i,506-2*i)
  }
 });
 const sm=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.96});
 attach(root,new T.PlaneGeometry(10.3,30.7).rotateX(-pi/2),sm,A.x,.209,Z,0,false).name='Bóng dịu dưới mái';
 // A low red and white frame marks the end of each parking row.
 function rail(a,b){
  const [x,z]=a,[u,v]=b,n=Math.ceil(Math.hypot(u-x,v-z)/.38);
  const t=i=>[x+(u-x)*i/n,.486,z+(v-z)*i/n];
  for(let i=0;i<n;i++)B.beam(t(i),t(i+1),.017,i%2?0x973934:0xe4dfcd);
  for(let i=0;i<=n;i+=3){
   const [p,_,q]=t(i);B.rod(p,.341,q,.019,.29,.019,0,0xd0d2cb);
   B.box(p,.22,q,.074,.034,.218,0,0x636664)
  }
  col((x+u)/2,(z+v)/2,Math.abs(u-x)/2+.024,Math.abs(v-z)/2+.024)
 }
 rail([33.19,-5.86],[36.01,-5.86]);rail([39.78,-5.86],[42.08,-5.86]);
 for(let k=0;k<7;k++)rail([33.2,-5.93-3.55*k],[33.2,-9.44-3.55*k]);
 for(let i=0;i<7;i++)B.rod(33.2,.28+i*.138,-5.87,.027,.138,.027,0,i%2?0x912726:white);
 B.box(36.04,1.63,-5.221,.534,.326,.053,0,0x646b6e);
 B.rod(36.21,.902,-5.345,.049,1.36,.049,0,0x854542);
 for(const a of [-1,1]){
   B.box(36.04+a*.22,1.63,-5.17,.027,.302,.021,0,iron);
   B.box(36.04,1.63+a*.131,-5.17,.468,.019,.023,0,iron)
 }
 for(let k=0;k<5;k++)B.box(34.799,1.12-k*.028,-.926,.014,.011,.25,0,0x78796d);
 B.box(34.791,.849,-.78,.017,.09,.019,0,0x626965);
 for(let k=0;k<6;k++)B.box(36.04,1.55+.029*k,-5.167,.35,.011,.017,0,0x4a4e53);
 B.box(36.04,1.63,-5.183,.489,.282,.021,0,0xb0b3ac);
 B.box(33.21,.91,-9.53,.04,.32,.644,0,0xdedbd0);
 B.box(33.18,.91,-9.53,.023,.019,.621,0,0x696865);
 B.rod(33.21,.548,-9.53,.024,.687,.024,0,iron);
 B.box(35.08,.824,-.926,.51,1.124,.462,0,0xccc9b3);
 B.box(35.08,.296,-.926,.676,.166,.601,0,0x626057);
 B.box(35.08,1.405,-.926,.56,.04,.495,0,0xbcb9a7);
 B.box(34.814,.874,-.926,.02,.941,.381,0,0xe2ded1);
 col(35.08,-.926,.342,.3);
 architecture(root,B,col,walk);
 plants(root,B,col);
 B.finish();
 let last='';
 return {update(camera){
  const cp=camera.position;
  const key=lods.map(a=>{
   const d=Math.hypot(cp.x-a.p.x,cp.z-a.p.z,cp.y);
   return a.level=d<(a.level===0?7:6)?0:d<(a.level===2?18:21)?1:2
  }).join('');
  if(key===last)return;last=key;
  for(const meshes of tiles)for(const m of meshes)m.count=0;
  for(const a of lods)for(const m of tiles[a.level])m.setMatrixAt(m.count++,a.m);
  for(const meshes of tiles)for(const m of meshes){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}
 }}
}
function architecture(root,B,col,walk){
 const glass=new T.MeshStandardMaterial({name:'A4_Kinh',metalness:.2,roughness:.23});
 const pane=B.batch(new T.BoxGeometry(),glass,false);
 const brick=new T.TextureLoader().load('textures/a4/Gach.png');brick.colorSpace=T.SRGBColorSpace;
 brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.set(.56,6.41);brick.anisotropy=6;
 const pillar=B.batch(new T.BoxGeometry(),new T.MeshStandardMaterial({map:brick,roughness:.88,bumpMap:brick,bumpScale:.009}));
 // Two levels of continuous glazing with red masonry piers and AC units on brackets.
 B.box(37.97,3.87,15.12,.45,7.56,27.83,0,0xd8dee0);
 B.box(37.875,7.64,15.12,1.56,.549,28.23,0,0xe9edef);B.box(37.71,3.59,15.12,.889,.143,27.88,0,grey);
 B.box(37.62,.565,15.12,.861,.69,27.89,0,0xb8c6ca);col(37.92,15.12,.463,13.95);
 const fan=B.batch(new T.CylinderGeometry(1,1,1,20));
 for(let i=0;i<=7;i++){
  const z=1.18+3.983*i;
  pillar(37.48,3.89,z,.647,7.306,.54,0,0xffe3d8);
  col(37.371,z,.217,.275);
  if(i===7)break;
  const v=z+1.991;
  for(const y of [1.98,5.64]){
   B.box(37.689,y,v,.166,2.323,3.511,0,0x3b5056);
   for(let j=-2;j<=2;j++)pane(37.593,y,v+.684*j,.046,2.16,.675,0,j%2?0x536864:0x617479);
   for(let j=0;j<=5;j++)B.box(37.531,y,v+(.684*j-1.71),.084,2.274,.055,0,white);
   for(let j of [-1.122,.198,.697,1.125])B.box(37.532,y+j,v,.073,.042,3.45,0,white);
   B.box(37.52,y-1.16,v,.31,.073,3.51,0,0xbac4c6)
  }
  if([0,3,6].includes(i))continue;
  for(const r of (i===1||i===4?[-1,1]:[1])){
   const a=v+r*1.018;
   B.box(37.39,3.986,a,.406,.623,.859,0,0xd7d6ce);
   fan(37.166,3.99,a-.084,.228,.058,.228,0,0x535959,0,pi/2);
   for(let j=-3;j<=3;j++)B.box(37.126,3.99+j*.054,a-.084,.023,.018,.395,0,0xa3a7a3);
   for(let side of [-1,1])B.box(37.42,3.64,a+side*.28,.435,.047,.052,0,iron)
  }
 }
 // The actual corridor opens on the pavement. Keep the existing central doorway.
 const start=19.54,len=12.01,d=len/4;
 for(let k=0;k<3;k++){
  const floor=.419+4.18*k;
  B.box(12.761,floor-.136,25.545,1.9,.272,len,0,white);
  B.box(12.763,floor+3.783,25.545,1.94,.391,len+.17,0,0xd3dce0);
  if(k>0){
   B.box(13.491,floor+.403,25.545,.154,.82,len,0,0xe0e5e7);
   B.box(13.491,floor+.832,25.545,.245,.076,len+.07,0,grey)
  }
  for(let i=0;i<=4;i++){
   const z=start+d*i;
   B.box(13.477,floor+1.825,z,.343,3.72,.322,0,0xdde7ec);
   if(!k)col(13.477,z,.172,.16);
   if(i===4)continue;
   const v=z+d*.5;
   B.box(11.916,floor+2.984,v,.171,1.22,d+.024,0,0xe0e6e7);
   if(i!==2)B.box(11.905,floor+1.42,v,.121,2.84,d-.006,0,white);
   for(let j=0;j<4;j++){
    const q=v+(j-1.5)*.744,base=floor+.17;
    B.box(12.014,base+2.647,q,.093,.522,.622,0,0x334448);
    for(let m=0;m<4;m++)B.box(12.076,base+2.836-m*.123,q,.105,.067,.605,0,0x8e9c9c,.137);
    if(i===2)continue;
    const door=(j===0||j===3);
    const center=base+(door?1.06:1.584),size=door?2.51:1.464;
    B.box(12.014,center,q,.095,size,.587,0,0x172f37);
    for(const sign of [-1,1]){
     const a=q+sign*.137;
     pane(12.069,base+1.392,a,.029,.977,.245,0,0x127785);
     pane(12.069,base+2.094,a,.029,.38,.245,0,0x18353e);
     if(door){
      pane(12.069,base+.753,a,.029,.263,.245,0,0x225969);
      B.box(12.07,base+.205,a,.032,.756,.248,0,0x5c676e);
      B.box(12.094,base+.86,q+sign*.041,.048,.148,.017,0,0x959b9c)
     }
    }
    if(!door)B.box(12.028,base+.84,q,.153,.038,.637,0,0xd0d7d7);
   }
  }
 }
 B.box(12.715,.474,19.469,1.958,.496,.143,0,white);
 B.box(12.705,.73,19.449,2.017,.046,.208,0,0x93a6ad);
 col(12.715,19.469,.985,.086);
 B.box(12.71,4.251,19.466,2.04,1.657,.226,0,0xafb8c1);
 // End return and shadowed lower skirting of the gallery.
 B.box(11.82,3.31,19.426,.19,6.18,.207,0,0xb9c8cc);
 B.box(12.706,3.451,19.359,2.071,.058,.088,0,0x929da1);
 B.box(11.927,.333,19.439,.126,.196,.218,0,0x556169);
 for(let j=0;j<4;j++){
  const v=start+j*d+.327;
  B.box(11.998,3.38,v,.057,.04,1.87,0,0xb4bfc3);
  B.box(12.073,3.345,v-.193,.198,.09,.089,0,0x81949b);
  B.box(12.13,3.308,v-.193,.073,.051,.082,0,0x474e50)
 }

 B.box(11.825,2.104,19.489,.195,3.75,.206,0,0xf0f1ed);
 B.box(12.7,3.79,25.545,1.913,.63,len,0,0xd2dbdd);
 for(let i=0;i<4;i++){
  const v=21.04+i*3.0025;
  B.box(13.495,3.352,v,.261,.37,2.74,0,0xdee3e3);
  B.box(13.53,3.578,v,.34,.076,2.78,0,0xb4c0c1)
 }

 B.box(12.72,.273,19.37,1.96,.1,.062,0,0x656664);
 B.box(13.7,.29,25.545,.041,.114,len,0,0x6c7375);
 for(let i=0;i<4;i++){
  const v=start+(i+.5)*d;
  for(const h of [4.03,8.21,12.39]){
   B.box(12.68,h-(h<5?.59:.07),v,.252,.076,.965,0,0x8c9087);
   B.box(12.68,h-(h<5?.637:.117),v,.121,.032,.74,0,0xf7f6ed)
  }
 }
 walk(12.77,25.545,.95,len/2,.419);
 B.box(12.79,.213,25.545,1.84,.211,len,0,0x7e8583);
}
function plants(root,B,col){
 const r=randomSource(824),mat=new T.MeshLambertMaterial({map:leafSpray(T,'bush'),alphaTest:.32,side:T.DoubleSide,color:new T.Color(1.64,1.55,1.5),emissive:0x0b1203});
 const leaf=B.batch(new T.PlaneGeometry(),mat),wood=bark(T),limb=B.batch(new T.CylinderGeometry(.69,1,1,7),wood);

 const branch=(a,b,w)=>B.beam(a,b,w,0xc8d3d1,limb);
 function crown(x,y,z,u,h,d,count,tone){
  count=Math.ceil(count*1.04);
  for(let i=0;i<count;i++){
   const a=i*2.4,t=2*(i+.5)/count-1,f=Math.sqrt(1-t*t),s=.61+.46*r();
   leaf(x+u*.7*f*Math.cos(a),Math.max(4.765,y+h*.7*t),z+d*.7*f*Math.sin(a),u*1.27*s,h*1.53*s,1,-a+.6*r(),[tone,0x7f9a76,0xbdce91,0x8da475][i%4],-.46+.72*t+r(),r()*3.1)
  }
 }
 detailTrees(B,col,pots,shadeBeds,palms);
 const whitewash=map(256,512,c=>{
  const f=randomSource(602);c.fillStyle='#b7b4ab';c.fillRect(0,0,256,512);
  for(let i=0;i<3762;i++){c.fillStyle=['#67564969','#39332661','#f4f0d950','#43362788'][i%4];c.fillRect(256*f(),512*f(),.5+f()*3,4+f()*41)}
 });
 const paint=B.batch(new T.CylinderGeometry(.931,1,1,9),new T.MeshStandardMaterial({map:whitewash,roughness:.92,bumpMap:whitewash,bumpScale:.012}));
 const sprouts=B.batch(new T.PlaneGeometry(),new T.MeshLambertMaterial({name:'Lá cây đầu vòm',map:spray(1765),alphaTest:.29,side:T.DoubleSide}));
 for(const [index,[x,z,k]]of [[31.91,-4.43,1],[31.99,-19.25,1.18],[32.29,-29.88,.81]].entries()){
  col(x,z,.335,.448);
  const pt=(dx,h,dz)=>[x+k*dx,.123+k*h,z+k*dz];
  const stems=[[[0,0,-.177],[-.12,1.13,-.16],[-.11,2.54,-.31],[-.31,3.9,-.326],[-.59,5.57,.043]],[[.054,0,.04],[.23,1.06,.217],[.294,2.32,.308],[.12,3.13,.665],[.39,4.69,1.48]],[[.096,.01,-.373],[.008,1.26,-.486],[.261,2.57,-.766],[.092,3.69,-1.18],[.61,5.87,-1.7]]];
  for(const [j,st] of stems.entries()){
   if(index===1&&j===1)continue;
   const w=[.169,.12,.104][j]*k*(index===1?1.34:1);
   for(let i=0;i<4;i++){
    const a=pt(...st[i]),b=pt(...st[i+1]);
    const halfway=a.map((p,m)=>p+(b[m]-p)*(.39+.134*j));
    if(!i){
     B.beam(a,halfway,w,0xfffdf9,paint);B.beam(halfway,b,w*.918,0xc7b69c,limb)
    }else branch(a,b,w*(1-.135*i));
   }
   for(let n=0;n<4;n++){
    const a=n*1.2+j;
    branch(pt(.34*Math.cos(a),.02,.345*Math.sin(a)+st[0][2]),pt(st[0][0],.286,st[0][2]),.042)
   }
  }
  for(let i=0;i<12;i++){
   const a=2.4*i+.41*index,dx=Math.cos(a),dz=Math.sin(a);
   const tip=pt(-.6+dx*(i<8?2.36:1.07),4.61+.237*i+1.14*r(),dz*2.53);
   const joint=pt(-.49+dx,3.89+.13*i,.92*dz);
   const si=i%3===1&&index===1?0:i%3;
   branch(pt(...stems[si][3]),joint,.087);branch(joint,tip,.052);
   
   // Cut off card tips above the roof at the innermost branches.
   crown(...tip,1.47*k,1.713*k,1.932*k,17,0x638460);
   for(let v=0;v<3;v++){
    const a=i*2.4+v*2.08,e=[Math.min(33.07,tip[0]+1.24*Math.cos(a)),tip[1]-.41,tip[2]+1.2*Math.sin(a)];
    branch(tip,e,.027);
   }
   for(let n=0;n<40;n++){
    const t=n*2.4,f=1.762*r(),y=tip[1]+2.33*r()-1.34;
    sprouts(Math.min(33.23,tip[0]+f*Math.cos(t)),y,tip[2]+f*Math.sin(t),1.53,1.73,1,t,n%3?0x90a883:0xc9d798,r()-.47,pi*.56+r()*1.9)
   }
  }
 }
}
