import {spillways} from './environment/falls.js';
import {weathered} from './environment/field.js';
// DThU, vườn tượng và lối ra Cổng A. Axes +Z toward the street, −X toward building A.
// Timecodes refer to the 102.97 s walk. Coordinates below are in existing world metres.
import * as T from 'three';
import {canvasMap,randomSource,instances} from './garden-utils.js';
import {bark} from './foliage.js?v=31';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const pi=Math.PI,tau=2*pi,{sin,cos,hypot}=Math;
const G=[41.85,39.9],F=[56.68,50.72],APRON=.112,PAVEMENT=.207;
const v=(...p)=>new T.Vector3(...p);
const surface=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.83,...extra});
function repeat(t,n=1){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(n);t.anisotropy=6;return t}
function stoneTexture(style){
 const rand=randomSource(2902);
 return repeat(canvasMap(T,style==='tile'||style==='slate'?768:256,(c,n)=>{
   const tile=style==='tile',dark=style==='slate',h=n/4;
   c.fillStyle=dark?'#25282a':tile?'#868079':'#ece8df';c.fillRect(0,0,n,n);
   if(tile||dark)for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     c.save();c.translate(i*h,j*h);
     c.fillStyle=dark?['#41484d','#43494e','#4a5055','#414548'][Math.floor(rand()*4)]:
       ['#cdc9bf','#cbc6c0','#c4c3be','#cfcac2'][Math.floor(rand()*4)];
     c.fillRect(1.15,1.15,h-2.3,h-2.3);
     c.strokeStyle=dark?'#b6b3a652':'#efece3';c.lineWidth=1.35;
     c.beginPath();c.moveTo(h-2,2);c.lineTo(2,2);c.lineTo(2,h-2);c.stroke();
     if(tile){
      c.strokeStyle='#918b82';c.lineWidth=2;
      c.translate(h*.5,h*.5);
      for(let a=0;a<4;a++){c.beginPath();c.arc(h/2,h/2,h/2,pi,pi*1.5);c.stroke();c.rotate(pi/2)}
     }
     c.restore();
   }
   const img=c.getImageData(0,0,n,n),p=img.data;
   for(let i=0;i<p.length;i+=4){
     const x=(i/4)%n,y=Math.floor(i/(4*n));
     const grain=(rand()-.5)*(dark?17:39)+(rand()-.5)*11+cos(x*.09)*sin(y*.07)*4+5*sin(x*.044+cos(y*.12))*cos(y*.039);
     for(let j=0;j<3;j++)p[i+j]+=grain;
   }
   c.putImageData(img,0,0);
 }),style==='tile'?1/1.68:style==='slate'?1/1.88:1);
}
function inside(x,z,p){
 let flag=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [a,b]=p[i],[u,w]=p[j];
   if((b>z)!==(w>z)&&x<(u-a)*(z-b)/(w-b)+a)flag=!flag;
 }return flag;
}
function outline(start,commands){
 const p=new T.Path();p.moveTo(...start);
 for(const c of commands)c.length===2?p.lineTo(...c):p.bezierCurveTo(...c);
 return p.getPoints(16).map(q=>[q.x,q.y]);
}
export function makeGateGarden({scene,colliders,mergeStatic,reflectionMap,model,reg,lbl,ringCol,roadMaterial,MOBILE,FF}){
 const root=new T.Group(),land=new T.Group(),detail=new T.Group(),monument=new T.Group(),fountain=new T.Group();
 root.name='DThU · Vườn Địa Cầu – Cổng A';root.userData.noGround=true;scene.add(root);
 root.add(land,detail,monument,fountain);
 monument.name='Quả địa cầu · I ♥ DThU';monument.position.set(G[0],APRON,G[1]);monument.rotation.y=-pi/2;
 fountain.name='Đài nước ba tầng';fountain.position.set(F[0],PAVEMENT,F[1]);
 const rng=randomSource(2711626),tile=stoneTexture('tile'),slate=stoneTexture('slate'),grain=stoneTexture('grain');
 const stone=(color,map=grain,s=.022)=>surface(color,{map,bumpMap:map,bumpScale:s});
 const cement=stone(0xbab4ab),stoneGray=stone(0xa19d91),cream=stone(0xe3d8be),pink=stone(0xac4d38),
       basalt=stone(0x3a4146),ivory=stone(0xe3ded6),brick=stone(0xe25443),black=surface(0x353334),
       path=stone(0xdedddd,tile),floor=stone(0xf0f0f0,slate),wash=surface(0xe3bd62),white=surface(0xf6f7f4),
       brass=surface(0xbb924c,{metalness:.48,roughness:.41,envMap:reflectionMap,envMapIntensity:.6});
 weathered(path,'stone',2.52,.68,.49);
 weathered(floor,'stone',2.54,.54,.33);
 const put=(g,geo,m,x=0,y=0,z=0,cast=true)=>{
   const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=cast;g.add(o);return o;
 };
 const box=(g,m,x,y,z,a,b,c,r=0,cast=true)=>{const o=put(g,new T.BoxGeometry(a,b,c),m,x,y,z,cast);o.rotation.y=r;return o};
 const ball=(g,m,x,y,z,a,b,c)=>put(g,new T.SphereGeometry(1,16,10).scale(a,b,c),m,x,y,z);
 const tube=(g,m,pts,r,n=10,rad=7)=>put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>v(...p))),n,r,rad,false),m);
 const vessel=(g,m,points,x=0,y=0,z=0,n=40)=>{
  const a=put(g,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n),m,x,y,z);return a;
 };
 const col=(x,z,hw,hd=hw,r=0)=>colliders.push({x,z,hw,hd,r,garden:true,gateGarden:true});
 const stamp=canvasMap(T,96,(c,n)=>{const d=c.createRadialGradient(48,48,1,48,48,48);d.addColorStop(0,'#21180cab');d.addColorStop(.46,'#221c1470');d.addColorStop(1,'#140c0300');c.fillStyle=d;c.fillRect(0,0,n,n)});
 const shade=instances(T,root,new T.PlaneGeometry(1,1).rotateX(-pi/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:stamp,opacity:.87}),{name:'Tiếp đất'});
 const shadow=(x,z,r,y=.001,d=r)=>shade(x,y+.009,z,r*2.9,1,d*2.9,0);
 // 00:25–00:35. Curved island to the left of the camera, room to walk on both sides.
 // The shared corners end exactly on the A1 pavement. The outer branch
 // runs between the palm island and a second planted verge with the paired figure.
 const promenade=outline([51.48,28.47],[
   [52.21,28.52,52.7,29.17,52.94,30.53],[54.46,40.52],
   [54.91,43.93,54.46,45.51,53.31,47.34],[51.89,49.72,51.42,51.97,52.24,54.29],
   [53.01,56.46,53.75,58.36,49.25,58.52],[49.25,60.68],[53.86,60.68],[61.19,51.49],
   [62.55,49.82,62.02,47.94,63.21,45.89],[64.67,43.38,65.98,40.24,65.32,37.3],
   [64.53,33.7,61.12,30.86,60.87,28.47],[51.48,28.47]]).slice(0,-1);
 const island=outline([57.96,30.19],[
   [58.43,33.17,59.33,39.17,59.98,44.34],
   [60.08,45.39,60.86,45.69,61.46,44.69],
   [62.69,42.41,63.86,39.96,63.22,37.8],
   [62.44,35.12,60.24,32.05,59.4,30.36],
   [58.81,29.17,57.82,29.19,57.96,30.19]]).slice(0,-1);
 const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
 const lanes=rect(25.15,26.57,30.87,62.67),walk=rect(30.87,26.6,32.92,62.69),plaza=rect(38.14,36.03,45.56,43.77);
 const surfaces=[];
 function sheet(line,y,m,holes=[],type='path'){
  const loops=[line,...holes].map(poly=>poly.map(([x,z])=>new T.Vector2(x,z)));
  const tris=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(loops.flat().flatMap(p=>[p.x,y,p.y]),3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(loops.flat().flatMap(p=>[p.x,-p.y]),2));
  geo.setIndex(tris.flatMap(([a,b,c])=>[c,b,a]));geo.computeVertexNormals();
  put(land,geo,m,0,0,0,false);surfaces.push({line,holes,y,type});
 }
 function curb(poly,y,w=.115,skip=()=>false){
  poly.forEach(([x,z],i)=>{
   const [u,wz]=poly[(i+1)%poly.length],l=hypot(u-x,wz-z);
   if(l<.005||skip(x,z,u,wz))return;
   const n=Math.ceil(l/.76);
   for(let j=0;j<n;j++){
    const t=(j+.5)/n;
    box(land,rng()>.6?cement:stoneGray,x+(u-x)*t,y*.5,z+(wz-z)*t,l/n-.005,y,w,-Math.atan2(wz-z,u-x),false);
   }
  });
 }
 sheet(promenade,PAVEMENT,path,[island]);
 curb(promenade,.22,.113,(x,z,u,w)=>z<28.6&&w<28.6||z>57.93&&w>57.93||(x+u)*.5>57&&(z+w)*.5>50);
 curb(island,.274,.136);
 sheet(plaza,APRON,floor);curb(plaza,.105,.11);
 sheet(walk,.218,path);curb(walk,.228,.13,(x,z,u,w)=>w===z);
 // Main lane material samples with world-space UVs just like the original asphalt.
 const asphalt=roadMaterial.clone();asphalt.onBeforeCompile=roadMaterial.onBeforeCompile;
 sheet(lanes,.209,asphalt,[],'drive');
 for(let z=28.75;z<62;z+=3.46)box(land,wash,28.01,.212,z,.114,.005,1.07,0,false);
 const driveTile=stone(0xc3b1a4,tile);
 sheet(rect(20.22,28.57,25.15,61.07),.181,driveTile,[rect(21.32,40.39,24.87,59.44)]);
 sheet(rect(21.32,40.39,24.87,59.44),.179,stone(0x5b7635));curb(rect(21.32,40.39,24.87,59.44),.206);
 curb(rect(20.22,28.57,25.15,61.07),.204,.097,(x,z,u,w)=>x===u&&u<21);
 sheet(rect(32.92,26.62,76.92,28.47),.209,path);
 // 00:43–00:55. Narrow slabs drift between plants, then fan out into three
 // columns. Both branches share the junction so no stone is doubled.
 const east=outline([45.56,40.05],[[48.23,39.39,48.87,40.98,50.03,42.02],
  [51.58,43.38,52.36,44.52,54.61,43.96]]);
 const fork=outline([50.03,42.02],[[49.49,43.82,48.42,44.45,48.36,46.8],
  [48.22,50.79,51.33,52.83,51.15,58.49]]);
 const slabs=[],paverMats=[stone(0xa39785),stone(0xc1b9a7),stone(0x9f9887),stone(0xb5a898)];
 function paver(x,z,w,d,a,idx){
  const approach=Math.max(0,1-Math.min(x-32.91,hypot(x-54.61,z-43.96),hypot(x-51.15,z-58.49))/.91);
  const y=.024+rng()*.007+.069*approach;
  const o=box(land,paverMats[idx%4],x,y*.42,z,w,y*1.16,d,a,false);
  const pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=pos.getZ(i);
    pos.setXYZ(i,u+.015*sin(v*7+idx),pos.getY(i),v+.013*cos(11*u+idx));
  }
  slabs.push([x,z,w*.5,d*.5,a,y]);
 }
 // 01:05 & 01:15. Rectangular pavers on the porch axis. Use the same
 // clear gap between rows as the narrower garden path.
 for(let i=0;i<13;i++){
  const x=33.11+i*.403;
  for(let j=-1;j<=1;j++){
    if(i===0&&j===1)continue;
    paver(x+.02*(rng()-.5),39.1+.56*j+i*.051,.312,.455,.036*(rng()-.5),i*i+j+2);
  }
 }
 function lineCurve(p){return new T.CatmullRomCurve3(p.map(([x,z])=>v(x,0,z)))}
 for(const [pts,num] of [[east,24],[fork,42]]){
  const curve=lineCurve(pts);
  for(let i=0;i<num;i++){
   if(pts===fork&&i<2)continue;
   const t=(i+.49)/num,q=curve.getPointAt(t),d=curve.getTangentAt(t),a=-Math.atan2(d.z,d.x);
   for(let j=pts===east&&i<5?-1:0;j<=(pts===east&&i<5?1:0);j++){
    const offset=j*.535+.055*(rng()-.5);
    paver(q.x-d.z*offset,q.z+d.x*offset,.27+.045*rng(),.452+.034*rng(),a+rng()*.155-.077,i+3+j);
   }
  }
 }
 function height(x,z){
  if(x<20||x>77||z<26.5||z>63)return null;
  for(const p of surfaces)if(inside(x,z,p.line)&&!p.holes.some(h=>inside(x,z,h)))return p.y;
  if(x<56&&z>36)for(const [a,b,w,d,t,y] of slabs){
   const dx=x-a,dz=z-b;
   if(Math.abs(dx)<.53&&Math.abs(dz)<.53&&Math.abs(dx*cos(t)-dz*sin(t))<=w+.05&&Math.abs(dx*sin(t)+dz*cos(t))<=d+.05)return y;
  }
  return null;
 }
 function plan(c,drive,foot){
  c.save();
  for(const {line,holes,type} of surfaces){
   c.fillStyle=type==='drive'?drive:foot;c.beginPath();
   for(const r of [line,...holes]){for(const [i,[x,z]] of r.entries())i?c.lineTo(x,z):c.moveTo(x,z);c.closePath()}
   c.fill('evenodd');
  }
  c.strokeStyle=foot;c.lineWidth=.7;
  for(const p of [east,fork,[[32.92,39.1],[38.14,39.71]]]){
   c.beginPath();for(const [x,z] of p)c.lineTo(x,z);c.stroke();
  }
  c.restore();
 }
 // Reuse the measured globe asset but discard its old proxy hedges, lamps and plaza.
 const core=model?.getObjectByName('DThU_Globe_Monument');
 const water=surface(0x587568,{roughness:.22,metalness:.21,envMap:reflectionMap,envMapIntensity:.64,
   bumpMap:grain,bumpScale:.027});
 const garnet=stone(0x9b503e);garnet.roughness=.53;
 vessel(monument,garnet,[[1.59,0],[1.64,.04],[1.64,.24],[1.69,.258],[1.69,.326],[1.67,.34],[1.52,.34],[1.505,.32],[1.505,.05]],0,0,0,80);
 put(monument,new T.CylinderGeometry(1.518,1.518,.054,80),water,0,.196,0);
 vessel(monument,basalt,[[.24,.162],[.249,.265],[.158,.396],[.185,.56]],0,0,0,32);
 if(core){
  const globe=new T.Group();monument.add(globe);globe.scale.setScalar(.83);
  const earth=stone(0x55677d),bronze=surface(0xad7957,{map:grain,roughness:.49,metalness:.46,bumpMap:grain,bumpScale:.098,envMap:reflectionMap,envMapIntensity:.68});
  const polished=surface(0xe2b86b,{metalness:.76,roughness:.24,envMap:reflectionMap,envMapIntensity:1,emissive:0x261509});
  for(const o of [...core.children]){
   if(!/^(Stone_Blue|Raised_Continent|Gold_DONG)/.test(o.name))continue;
   o.traverse(n=>{
    if(!n.isMesh)return;
    n.castShadow=n.receiveShadow=true;
    n.material=o.name.startsWith('Gold')?polished:o.name.startsWith('Stone')?earth:bronze;
    if(n.material===bronze){
     // Very shallow relief and a worn copper surface on the existing coastline.
     // Split long faces to keep the hammered relief small relative to the globe.
     const geom=n.geometry,positions=geom.attributes.position,index=geom.index,verts=[];
     const point=i=>v().fromBufferAttribute(positions,index?index.getX(i):i);
     const midpoint=(a,b)=>v().addVectors(a,b).setLength((a.length()+b.length())/2);
     const subdivide=(a,b,c,level)=>{
      if(level===0){verts.push(...a.toArray(),...b.toArray(),...c.toArray());return}
      const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);
      subdivide(a,ab,ca,level-1);subdivide(b,bc,ab,level-1);subdivide(c,ca,bc,level-1);subdivide(ab,bc,ca,level-1);
     };
     for(let i=0;i<(index?.count||positions.count);i+=3)subdivide(point(i),point(i+1),point(i+2),MOBILE?0:1);
     n.geometry=new T.BufferGeometry();
     const a=new T.Float32BufferAttribute(verts,3),uv=[];
     n.geometry.setAttribute('position',a);
     for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i),s=1.007+.007*sin(38*x+12*y)*cos(53*y-9*z);
      uv.push(Math.atan2(x,z)*.475,y*.82);
      a.setXYZ(i,x*s,y*s,z*s);
     }n.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));n.geometry.computeVertexNormals();
     n.material.flatShading=true;
    }
   });
   if(o.name.startsWith('Gold'))o.rotation.z=.244;
   globe.add(o);
  }
 }else{
   console.warn('Thiếu mô hình Địa Cầu');ball(monument,stone(0x7f97a6),0,1.84,0,1.37,1.37,1.37);
 }
 shadow(...G,1.76,APRON);ringCol(...G,1.6,16,{garden:true,gateGarden:true});
 // The reverse of the wordmark is unpainted. A single shaped face per letter, with real counters.
 const word=new T.Group();monument.add(word);word.position.set(0,0,2.385);word.scale.set(.974,.923,1);

 const red=surface(0xdd3844,{roughness:.65});
 function glyph(shape,x,width,h,heart=false){
   const extrude=new T.ExtrudeGeometry(shape,{depth:.14,bevelThickness:.009,bevelSize:.009,bevelSegments:2,curveSegments:10});
   extrude.scale(width,h,1);
   // Back and sides are porcelain. Paint the two blue bands only on the forward cap.
   const t=canvasMap(T,256,(c,n)=>{
    c.fillStyle='#f3f5fb';c.fillRect(0,0,n,n);c.fillStyle='#2157ae';c.fillRect(0,103,n,15);c.fillRect(0,132,n,n-132);
   });
   if(!word.userData.paint)word.userData.paint=surface(0xffffff,{map:t,roughness:.49});
   else t.dispose();
   const uv=extrude.attributes.uv,P=extrude.attributes.position;
   for(let i=0;i<P.count;i++)uv.setXY(i,.5,P.getZ(i)>.144?P.getY(i)/h:.99);
   const o=put(word,extrude,[heart?red:word.userData.paint,white],x,.187,-.07);o.castShadow=true;
 }
 const poly=points=>new T.Shape(points.map(p=>new T.Vector2(...p)));
 const I=poly([[0,0],[1,0],[1,.16],[.78,.16],[.78,.84],[1,.84],[1,1],[0,1],[0,.84],[.22,.84],[.22,.16],[0,.16]]);
 glyph(I,-2.33,.36,1.16);
 const heart=new T.Shape();heart.moveTo(.5,.002);heart.bezierCurveTo(.35,.18,-.03,.38,0,.72);heart.bezierCurveTo(.016,1.052,.32,1.105,.5,.845);heart.bezierCurveTo(.71,1.109,1,1.041,1,.72);heart.bezierCurveTo(1,.44,.65,.193,.5,.002);
 glyph(heart,-1.866,1.098,1.12,true);
 const D=new T.Shape();D.moveTo(0,0);D.lineTo(.51,0);D.bezierCurveTo(1.16,0,1.16,1,.51,1);D.lineTo(0,1);D.lineTo(0,.84);D.lineTo(.094,.84);D.lineTo(.094,.16);D.lineTo(0,.16);D.closePath();
 const hole=new T.Path();hole.moveTo(.4,.19);hole.lineTo(.4,.81);hole.bezierCurveTo(.749,.865,.749,.137,.4,.19);D.holes.push(hole);
 glyph(D,-.66,.77,1.16);
 glyph(poly([[0,1],[1,1],[1,.676],[.768,.676],[.768,.813],[.665,.813],[.665,.16],[.766,.16],[.766,0],[.234,0],[.234,.16],[.335,.16],[.335,.813],[.232,.813],[.232,.676],[0,.676]]),.166,.706,1.16);
 const h=new T.Shape();h.moveTo(0,1);h.lineTo(.398,1);h.lineTo(.398,.632);h.bezierCurveTo(.68,.864,.96,.671,.96,.458);
 for(const p of [[.96,.12],[1,.12],[1,0],[.639,0],[.639,.383]])h.lineTo(...p);
 h.bezierCurveTo(.639,.543,.398,.524,.398,.366);
 for(const p of [[.398,0],[.009,0],[.009,.124],[.081,.124],[.081,.86],[0,.86]])h.lineTo(...p);
 h.closePath();glyph(h,.938,.67,1.16);
 const u=new T.Shape();u.moveTo(0,1);u.lineTo(.423,1);u.lineTo(.423,.84);u.lineTo(.356,.84);u.lineTo(.356,.36);u.bezierCurveTo(.356,.122,.644,.12,.644,.36);
 for(const p of [[.644,.84],[.577,.84],[.577,1],[1,1],[1,.84],[.932,.84],[.932,.317]])u.lineTo(...p);
 u.bezierCurveTo(.932,-.111,.068,-.111,.068,.317);u.lineTo(.068,.84);u.lineTo(0,.84);u.closePath();
 glyph(u,1.664,.73,1.16);
 delete word.userData.paint;
 box(word,white,0,.131,0,5.04,.093,.437);
 for(const x of [-2.14,-.59,.63,2.165]){
  put(word,new T.CylinderGeometry(.047,.047,.056,12).rotateZ(pi/2),black,x,.049,0);
  box(word,basalt,x,.083,0,.116,.044,.074);
 }
 col(G[0]-2.385,G[1],.219,2.52);
 shadow(G[0]-2.385,G[1],.4,APRON,2.83);
 mergeStatic(monument,60);
 const registered=reg('Vườn Địa Cầu',monument,...G,3.7,'bieu');
 registered.entry={x:35.61,z:39.88};registered.entryYaw=-pi/2;
 registered.d='Quả địa cầu và cụm chữ I ♥ DThU đối diện tòa A, nối với đài phun nước bằng lối đá giữa hai hàng cây.';
 lbl('Vườn Địa Cầu',G[0],5.89,G[1],.86);
 // Basin, three spun stone bowls, fluted necks, finial and moving jets. 00:30–00:35.
 const sandstone=stone(0x897765),lip=stone(0xc1ac90);
 const pool=surface(0x699da3,{metalness:.28,roughness:.27,bumpMap:grain,bumpScale:.031,envMap:reflectionMap,envMapIntensity:.91});
 vessel(fountain,basalt,[[2.02,0],[2.042,.055],[2.042,.157],[2.063,.168],[2.063,.21],[1.925,.21],[1.925,.035]],0,0,0,80);
 put(fountain,new T.CylinderGeometry(1.935,1.935,.04,80),pool,0,.121,0);
 vessel(fountain,sandstone,[[.41,.1],[.41,.205],[.353,.24],[.302,.35],[.29,.85],[.318,1.02],[.24,1.19],[.19,1.67],[.188,2.06],[.13,2.44],[.112,2.903],[.158,2.947],[.113,3.045]],0,0,0,40);
 const levels=[[1.115,1.485,.59],[.721,2.295,.416],[.437,2.818,.277]];
 for(const [r,y,d] of levels){
  vessel(fountain,sandstone,[[.23*r,y-d],[.42*r,y-d*.8],[.713*r,y-d*.62],[.901*r,y-d*.37],[r,y-.092],[r,y-.021],[.95*r,y],[.90*r,y-.061],[.17*r,y-.14]],0,0,0,64);
  vessel(fountain,lip,[[r*.99,y-.089],[r+.021,y-.078],[r+.021,y-.02],[r-.016,y],[r*.904,y]],0,0,0,64);
  put(fountain,new T.CylinderGeometry(r*.922,r*.922,.032,48),pool,0,y-.045,0);
 }
 ball(fountain,lip,0,3.124,0,.144,.145,.144);
 mergeStatic(fountain,50);
 const spill=spillways(fountain,levels,pool);
 const jets=new T.Group();fountain.add(jets);const foam=new T.MeshBasicMaterial({color:0xe9fcff,transparent:true,opacity:.49,depthWrite:false});
 const drops=[],ripples=[];
 for(let k=0;k<2;k++){
  const a=k*pi+1.425,xx=1.228*sin(a),zz=1.228*cos(a);
  for(let j=0;j<19;j++){
   const b=j*tau/19,peak=.36+rng()*.355;
   const pt=t=>[xx+.31*t*sin(b),.143+4*peak*t*(1-t),zz+.31*t*cos(b)];
   const geo=new T.TubeGeometry(new T.CatmullRomCurve3([0,.17,.38,.62,.8,1].map(t=>v(...pt(t)))),9,.014,4,false);
   put(jets,geo,foam,0,0,0,false);
   for(let i=0;i<4;i++)drops.push([pt,rng()]);
  }
  ripples.push(put(jets,new T.RingGeometry(.26,.274,32).rotateX(-pi/2),foam,xx,.147,zz,false));
 }
 const streams=jets.children.filter(m=>!ripples.includes(m));
 const spray=mergeGeometries(streams.map(m=>m.geometry));
 streams.forEach(m=>{m.removeFromParent();m.geometry.dispose()});put(jets,spray,foam,0,0,0,false);
 const points=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xf0ffff,size:.038,transparent:true,opacity:.81,depthWrite:false}));
 const coords=new T.Float32BufferAttribute(new Float32Array(drops.length*3),3);points.geometry.setAttribute('position',coords);
 points.frustumCulled=false;jets.add(points);
 ringCol(...F,1.96,20,{gateGarden:true,garden:true});shadow(...F,2.298,PAVEMENT);
 const fountainPlace=reg('Đài phun nước',fountain,...F,3.6,'bieu');
 fountainPlace.d='Ba tầng bát đá trên lối gạch giữa hai hàng cau, hướng ra Cổng A.';
 fountainPlace.entry={x:56.02,z:45.86};fountainPlace.entryYaw=pi;
 lbl('Đài phun nước',F[0],5.83,F[1],.73);
 // Long leaves follow both edges, leaving an actual gap where the stone path branches.
 function grow({topiary,trim}){
  // Narrow, ridged strap leaves. One batch, bent tips, two-sided shading.
  // Independent random stream keeps changes here local to the underplanting.
  const leafRand=randomSource(98547),ribbon=new T.PlaneGeometry(1,1,MOBILE?1:2,MOBILE?5:6);
  const verts=ribbon.attributes.position,colors=[];
  for(let k=0;k<verts.count;k++){
    const t=verts.getY(k)+.5,w=verts.getX(k);
    const u=w*(.23+.77*sin(pi*(t*.87+.13))**.48)*(t>.81?1-(t-.81)*4.99:1);
    const f=.32+.72*sin(t*1.79)+.12*t;
    colors.push(f*(w===0?.92:1.03),f,f*.91);
    verts.setXYZ(k,u+.11*t*t,t*2.02-1.55*t*t+.052*u,t*t+.055*Math.abs(w)*sin(t*pi));
  }
  ribbon.setAttribute('color',new T.Float32BufferAttribute(colors,3));ribbon.computeVertexNormals();
  const blades=instances(T,detail,ribbon,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{cell:24,name:'Lá dài quanh lối đá'});
  function clump(x,y,z,s){
   const count=MOBILE?12:16;
   for(let i=0;i<count;i++){
    const a=i*2.4+leafRand()*.33,t=.15+.85*leafRand();
    blades(x+.108*sin(a),y-.015,z+.108*cos(a),s*(.058+leafRand()*.06),s*(.53+.648*t),s*(.651-.46*t),a,
       [0x578834,0x729c39,0x3f7325,0x88a63e,0x5f8532][i%5],(leafRand()-.5)*.36,(leafRand()-.5)*.24);
   }
   shadow(x,z,s*.47);
  }
  // Densify the planting without blocking the junction. Test in world
  // space so that the planting still follows later edits to either path.
  const axes=[east,fork].map(points=>lineCurve(points).getSpacedPoints(130));
  function keepClear(x,z,r){
   return !axes.some(ps=>ps.some(p=>hypot(x-p.x,z-p.z)<r))&&height(x,z)==null;
  }
  for(const [k,pts] of [east,fork].entries()){
   const arc=lineCurve(pts),n=Math.ceil(arc.getLength()/.232);
   for(let i=1;i<n;i++){
    const t=i/n,q=arc.getPointAt(t),d=arc.getTangentAt(t);
    for(const side of [-1,1]){
     const dist=side*((k===0&&t<.233?1.18:.676)+.086*rng());
     const x=q.x-d.z*dist,z=q.z+d.x*dist;
     if(keepClear(x,z,.59)&&hypot(x-46.41,z-42.48)>.85&&hypot(x-47.97,z-38.14)>.89)
       clump(x,.003,z,.714+.319*rng());
    }
   }
  }
  // Sample offsets from the actual verge, with a break at the stone spur.
  for(let i=0;i<57;i++){
   const z=29.04+i*.387;
   const xs=[];
   for(let j=0;j<promenade.length;j++){
    const [x,a]=promenade[j],[u,b]=promenade[(j+1)%promenade.length];
    if((a>z)!=(b>z))xs.push(x+(z-a)/(b-a)*(u-x));
   }
   const edge=Math.min(...xs);
   for(let j=0;j<3;j++){
    const x=edge-.29-.414*j+.1*rng(),dz=z+j*.113;
    if(keepClear(x,dz,.77))clump(x,.004,dz,(.73+.35*rng())*(j===0?.86:1.05));
   }
  }
  for(let j=0;j<57;j++){
   const x=58.31+j*.035,z=30.53+j*.245;
   if(inside(x,z,island))clump(x,.006,z,.56+rng()*.2);
  }
  blades.finish();
  for(const [x,z,s,type] of [
    [36.54,37.67,.946,'spire'],[36.89,42.55,1.08,'spire'],[38.29,36.19,.51,'urn'],[38.61,44.11,.54,'urn'],
    [45.26,36.37,.75,'pot'],[45.28,43.36,.65,'pot'],[32.28,37.49,.793,'pot'],[32.34,41.27,.83,'pot'],
    [32.33,47.28,.78,'pot'],[32.32,54.55,.85,'pot'],[32.3,58.1,.74,'pot'],[33.2,28.13,.73,'pot'],
    [24.14,39.08,.81,'pot'],[24.04,31.46,.88,'pot'],[24.23,55.73,.85,'pot'],
    [69.16,27.88,.917,'pot'],[76.4,27.62,.842,'urn'],[74,30.5,1.08,'urn'],[71.32,33.71,1,'urn'],
    [69.19,37.42,.99,'urn'],[64.91,45.15,.94,'urn'],[53.03,58.85,.904,'urn'],[54.51,58.79,1.08,'urn'],
    [60.85,51.18,.913,'urn'],[61.88,49.87,.963,'urn'],[62.93,48.48,.964,'urn'],
    [35.65,54.37,.74,'pot'],[46.32,33.42,.82,'pot'],[69.17,33.41,.667,'tree'],[40.05,51.46,.88,'tree'],[23.37,45,.86,'pot']
   ]){topiary(x,z,s,type)}
  // The hedge has long low saddles between raised lobes, behind the statue.
  for(let i=0;i<25;i++){
   const x=66.07+i*.259,z=43.63-.376*i;
   const h=.41+1.96*(.5+.5*cos((i-2)*.57));
   trim(x,h*.74,z,.54,.484+.117*h,0,0x698835);
   if(i%2===0)trim(x,.31,z,.43,.39,0,0x6b8435);
   shadow(x,z,.58);
   if(i%2===1)col(x,z,.361,.403,.65);
  }
  for(let i=0;i<8;i++)trim(69.43+i*.57,.867,30.56,.468,.896,1,0x7b9c50);
 }
 // Water plants in broad pots, arranged beside the low lettering rather than across the path.
 const leaf=surface(0x507d4e,{map:grain,side:T.DoubleSide}),rose=surface(0xeeb1b4);
 for(const [x,z,s] of [[37.38,35.54,.85],[36.92,44.35,1],[46.49,37.64,.932],[47.97,38.14,.88],[46.41,42.48,.927],[34.89,46.31,.88]]){
  const g=new T.Group();detail.add(g);g.position.set(x,0,z);g.scale.setScalar(s);
  vessel(g,pink,[[.34,0],[.36,.058],[.24,.105],[.306,.14],[.584,.32],[.691,.524],[.728,.535],[.748,.608],[.653,.619],[.604,.49],[.31,.148]]);
  put(g,new T.CylinderGeometry(.646,.646,.022,32),water,0,.526,0);
  for(let i=0;i<12;i++){
   const a=i*2.4,r=.13+rng()*.362,u=sin(a)*r,w=cos(a)*r,y=.57+.193*rng()**2;
   tube(g,leaf,[[u*.74,.49,w],[u,.552,w],[u,y,w]],.007,4,4);
   const petal=put(g,new T.CircleGeometry(.116+rng()*.063,12,.105,6.033),leaf,u,y,w);
   petal.rotation.set(-pi*.5+rng()*.38,a,rng()*.65,'YXZ');
  }
  if(z<39){
   tube(g,leaf,[[0,.48,0],[.04,.75,.07],[.086,.987,.04]],.008);
   for(let i=0;i<9;i++)ball(g,rose,.086+.049*sin(2.4*i),1.012,.04+.049*cos(2.4*i),.03,.078,.023).rotation.set(.42,2.4*i,0,'YXZ');
  }
  col(x,z,.61*s);shadow(x,z,.76*s);
 }
 // Cast iron fittings and stone stools.
 for(const [x,z] of [[53.41,39.56],[61.62,42.16],[46.11,54.29]]){
   vessel(land,brass,[[.154,0],[.149,.117],[.11,.368],[.09,.526],[.066,.55],[.055,2.56],[.123,2.61],[.124,2.68],[.08,2.72]],x,0,z,14);
   for(const a of [0,2.094,4.189]){
     const u=.34*sin(a),w=.34*cos(a);
     tube(land,brass,[[x,2.56,z],[x+.94*u,2.59,z+.94*w],[x+u,2.823,z+w]],.027,7);
     ball(land,ivory,x+u,2.969,z+w,.149,.167,.149);
   }
   col(x,z,.088);
 }
 for(const [x,z] of [[58.12,34.31],[59.18,41.52]]){
  vessel(land,pink,[[.263,0],[.279,.061],[.171,.118],[.123,.249],[.223,.385],[.312,.417],[.312,.489],[0,.49]],x,PAVEMENT,z,20);col(x,z,.237);
 }
 // Small two-tone plaques. Only readable words have been transcribed.
 // Exposed spreading roots at the outside of the bend (00:27).
 const treeRand=randomSource(9184);
 const barkTone=bark(T);
 const buttress=(x,z,r)=>{
   const seg=32,radii=[1.55,1.25,.96,.85,.64],ys=[-.035,.133,.413,.81,1.194];
   const g=new T.CylinderGeometry(1,1,1,seg,ys.length-1,true),p=g.attributes.position;
   for(let n=0;n<p.count;n++){
    const j=ys.length-1-Math.floor(n/(seg+1)),a=(n%(seg+1))/seg*tau;
    const lobes=Math.pow(Math.max(0,cos(a*7+.17*sin(a*3))),4);
    const w=r*(radii[j]+(1-j*.24)*lobes*(1.06-.123*j)+.096*cos(a*4));
    p.setXYZ(n,w*sin(a),ys[j],w*cos(a));
   }
   g.computeVertexNormals();put(detail,g,barkTone,x,0,z);
   shadow(x,z,r*2.46);
  };
 buttress(64.56,32.11,.406);buttress(48.42,34.31,.311);
 // The younger commemorative trees have narrower crowns than the palms.
 const twigs=surface(0x796248),bud=surface(0x54843a);
 for(const [x,z,h] of [[51.03,38.97,2.46],[44.21,34.84,2.67],[34.25,45.17,2.19]]){
   tube(detail,twigs,[[x,-.02,z],[x-.037,h*.39,z+.05],[x+.074,h*.78,z-.09],[x-.08,h,z]],.034,7,6);
   for(let i=0;i<7;i++){
    const a=i*2.4,t=.45+.46*treeRand(),d=.23+.33*treeRand(),dx=d*sin(a),dz=d*cos(a);
    tube(detail,twigs,[[x,h*t,z],[x+dx*.53,h*t+.19,z+dz*.53],[x+dx,h*t+.37,z+dz]],.011,4,4);
    for(let j=0;j<5;j++){
     const b=j*2.4;
     const l=put(detail,new T.SphereGeometry(1,5,3),bud,x+dx+.1*sin(b),h*t+.36+.038*j,z+dz+.1*cos(b));
     l.scale.set(.041,.017,.121);l.rotation.set(.42,b,.32);
    }
   }
   shadow(x,z,.48);col(x,z,.052);
 }
 const tag=canvasMap(T,512,c=>{
  c.fillStyle='#164891';c.fillRect(0,0,512,512);c.strokeStyle='white';c.lineWidth=6;c.strokeRect(11,21,490,465);
  c.textAlign='center';c.fillStyle='white';c.font='bold 105px '+FF;c.fillText('TRƯỜNG ĐẠI HỌC ĐỒNG THÁP',256,165,449);
  c.font='bold 128px '+FF;c.fillText('PGS.TS. NGUYỄN KIM SƠN',256,344,454);
 });
 const sign=new T.Group();detail.add(sign);sign.position.set(39.43,.396,31.8);sign.rotation.y=-1.06;
 box(sign,stoneGray,0,-.204,0,.023,.418,.024);
 put(sign,new T.PlaneGeometry(.457,.177),surface(0xffffff,{map:tag,side:T.DoubleSide})).rotation.x=-.738;
 const other=sign.clone();other.position.set(51.47,.39,39.26);other.rotation.y=.67;
 // A second blue plate is visible, but its lettering cannot be read.
 const bluePlaque=surface(0x286cb1,{side:T.DoubleSide});other.children[1].material=bluePlaque;
 detail.add(other);
 // Single instanced batch of curled leaves over the shale, grass and pavement.
 const litter=instances(T,detail,new T.CircleGeometry(1,6).rotateX(-pi/2),new T.MeshLambertMaterial({side:T.DoubleSide}),{name:'Lá rụng'});
 for(let i=0;i<(MOBILE?4400:11100);i++){
  const x=32.91+rng()*20,z=28.39+rng()*19.25,y=height(x,z)||0;
  if(hypot(x-G[0],z-G[1])<1.71||rng()<.28&&z>37&&y>0.09)continue;
  const r=.019+rng()*.043;
  litter(x,y+.009+r*.061,z,r,1,r*(.32+rng()*.28),6.28*rng(),[0x754728,0xb38350,0xc69e53,0x825b30,0x925531][i%5],.15*rng());
 }
 litter.finish();
 // 00:27, 00:42, 01:22 and 01:32. Freestanding stone groups, facing the filmed paths.
 const marble=stone(0xd3d0cb,grain,.057),cut=stone(0xa8a59f),recess=stone(0x817b74);
 function plinth(x,z,yaw,w,d,s=1){
   const g=new T.Group();detail.add(g);g.position.set(x,0,z);g.rotation.y=yaw;g.scale.setScalar(s);
   box(g,brick,0,.14,0,w,.28,d);box(g,marble,0,.296,0,w*.87,.04,d*.86);
   col(x,z,w*s*.5,d*s*.5,yaw);shadow(x,z,Math.max(w,d)*s*.69);
   return g;
 }
 function carve(g,outline,thick,z,m=marble){
   const geom=new T.ExtrudeGeometry(poly(outline),{depth:thick,bevelSize:.011,bevelThickness:.014,bevelSegments:2});
   return put(g,geom,m,0,0,z-thick/2);
 }
 function face(g,x,y,z,s,a=0,bun=false){
   const f=new T.Group();f.position.set(x,y,z);f.rotation.y=a;f.scale.setScalar(s);g.add(f);
   ball(f,marble,0,0,0,.118,.144,.115);
   ball(f,marble,0,-.105,-.012,.07,.102,.072);
   ball(f,cut,0,.051,-.019,.123,.106,.114);
   ball(f,marble,0,-.017,.109,.018,.026,.019);
   if(bun)ball(f,cut,0,.138,-.06,.077,.064,.072);
   for(const u of [-1,1]){
    ball(f,marble,.111*u,-.01,0,.019,.033,.022);
    ball(f,recess,.047*u,.004,.104,.019,.005,.006);
    ball(f,cut,.047*u,.022,.097,.03,.007,.009).rotation.z=-u*.14;
   }
   tube(f,cut,[[-.027,-.057,.104],[0,-.062,.103],[.027,-.057,.104]],.005,5,4);
 }
 function limb(g,pts,r=.053){
   tube(g,marble,pts,r,8,8);
   const [x,y,z]=pts.at(-1);ball(g,marble,x,y,z,r*1.09,r*.94,r*1.14);
 }
 // Instrument players and bird with stepped feathers.
 {
   const g=plinth(39.65,34.59,-1.56,.959,.846,1.04);
   carve(g,[[-.254,.316],[.237,.316],[.169,1.028],[-.18,1.03]],.364,0);
   for(let j=0;j<3;j++)tube(g,marble,[[-.174,.459+j*.163,.192],[.024,.455+j*.163,.218],[.061,.502+j*.163,.206],[.026,.535+j*.163,.196]],.023);
   carve(g,[[-.192,.978],[-.61,1.058],[-.865,1.245],[-.863,1.468],[-.54,1.253],[-.193,1.22],[.437,1.2],[.673,1.575],[.628,1.642],[.836,1.587],[1.034,1.578],[1.035,1.536],[.793,1.482],[.524,1.002],[.14,.976]],.208,0);
   for(const dir of [-1,1]){
    for(let i=0;i<5;i++){
     const y=1.084+.053*i;
     tube(g,marble,[[-.254,y-.035,.117*dir],[-.592,y+.018,.134*dir],[-.898+i*.009,y+.198,.109*dir]],.026);
    }
    tube(g,cut,[[.197,1.057,.11*dir],[.463,1.093,.121*dir],[.696,1.496,.116*dir]],.015);
    ball(g,cut,.739,1.566,.11*dir,.022,.022,.008);
   }
   vessel(g,marble,[[.166,1.162],[.172,1.259],[.14,1.479],[.201,1.687],[.11,1.747],[0,1.754]],0,0,0,16);
   for(const d of [-1,1]){
    limb(g,[[.065*d,1.252,0],[.072*d,1.253,.216],[.072*d,1.11,.254],[.067*d,.953,.268]],.067);
    ball(g,marble,.067*d,.927,.309,.062,.054,.096);
    limb(g,[[.15*d,1.66,.017],[.27*d,1.512,.097],[.21*d,1.38,.236]]);
    tube(g,cut,[[.21*d,1.329,.236],[.261*d,1.39,.257],[.324*d,1.495,.272]],.012,5);
   }
   face(g,0,1.861,.031,1.16,-.289);
   put(g,new T.CylinderGeometry(.109,.109,.36,24).rotateZ(pi/2),marble,0,1.386,.207);
   for(const x of [-.153,.153])put(g,new T.CylinderGeometry(.116,.116,.015,24).rotateZ(pi/2),cut,x,1.386,.207);
   ball(g,marble,-.116,1.989,-.068,.158,.221,.122);
   for(const d of [-1,1]){
    limb(g,[[-.11+.049*d,1.875,-.043],[-.105+.202*d,1.83,.044],[-.08+d*.229,1.69,.195]],.042);
    limb(g,[[-.103+.132*d,2.091,-.067],[-.201+.214*d,2.027,.06],[-.291+.111*d,2.17,.211]],.044);
   }
   face(g,-.134,2.226,.036,1.01,-.414,true);
   tube(g,marble,[[-.584,2.17,.203],[-.302,2.176,.195],[-.067,2.176,.16]],.022);
 }
 // Woman holding the long-necked bird. Folded skirt, wings and carved relief.
 {
  const g=plinth(36.87,30.69,-1.21,.916,.774);
  for(const d of [-1,1]){
   limb(g,[[d*.108,.332,.006],[d*.101,.505,.011],[d*.11,.76,0]],.062);
   ball(g,marble,d*.11,.346,.058,.068,.041,.108);
  }
  vessel(g,marble,[[0,.49],[.209,.49],[.225,.918],[.213,1.299],[.255,1.314],[.158,1.49],[.207,1.716],[.08,1.786],[0,1.795]],0,0,0,18).scale.z=.71;
  for(let i=-3;i<=3;i++)tube(g,marble,[[i*.049,.511,.148-i*i*.005],[i*.051,.943,.16-i*i*.005],[i*.046,1.277,.147-i*i*.005]],.014);
  limb(g,[[-.157,1.695,0],[-.524,1.696,.052],[-.885,1.735,.098]]);
  limb(g,[[.163,1.701,.017],[.319,1.513,.02],[.227,1.442,.198]]);
  face(g,-.016,1.897,0,1.12,-.69,true);
  limb(g,[[.425,1.611,.212],[.425,1.304,.241],[.088,1.179,.293],[-.087,1.298,.32],[-.132,1.662,.31]],.024);
  ball(g,marble,-.14,1.669,.304,.061,.038,.031);
  carve(g,[[.102,1.454],[.108,1.575],[.301,1.615],[.468,1.787],[.428,1.522],[.231,1.407]],.074,.244);
  for(let j=0;j<3;j++)tube(g,cut,[[.193,1.471+.043*j,.294],[.341,1.548+.043*j,.301],[.408,1.647+.041*j,.29]],.009);
 }
 function seated(g,dx,s,turn,pose){
   const h=new T.Group();g.add(h);h.position.set(dx,.315,0);h.rotation.y=turn;h.scale.setScalar(s);
   box(h,cement,0,.128,-.082,.433,.257,.329);
   ball(h,marble,0,.335,0,.209,.121,.196);
   ball(h,marble,.02,.583,.048,.188,.318,.154).rotation.x=.21;
   face(h,.039,.984,.136,.978,.37);
   for(const d of [-1,1]){
    const raised=pose&&d>0;
    limb(h,[[.107*d,.352,.08],[.16*d,raised?.539:.32,.323],[.131*d,.068,.41]],.074);
    ball(h,marble,.131*d,.052,.444,.073,.052,.126);
    limb(h,[[.159*d,.768,.048],[.221*d,raised?.543:.515,.26],[raised?.102:d*.133,raised?.909:.388,raised?.223:.329]]);
   }
 }
 seated(plinth(49.68,36.96,1.02,1.32,1.291),0,1.17,0,true);
 seated(plinth(43.52,31.65,2.84,1.56,1.402),.021,1.15,-.15,false);
 const pair=plinth(66.24,38.36,-1.72,1.545,1.128);
 seated(pair,-.352,.88,.311,true);seated(pair,.334,1.21,-.267,false);
 shade.finish();
 mergeStatic(land,100);mergeStatic(detail,100);
 function update(camera,t,el){
   const dst=hypot(camera.position.x-F[0],camera.position.z-F[1]);
   spill(t,dst,el);foam.opacity=.16+.35*T.MathUtils.smoothstep(el,-.12,.56);
   jets.visible=dst<52;detail.visible=dst<85;
   if(!jets.visible)return;
   for(let i=0;i<drops.length;i++){
    const [fn,k]=drops[i];coords.setXYZ(i,...fn((t*1.21+k)%1));
   }
   coords.needsUpdate=true;
   ripples.forEach((o,i)=>o.scale.setScalar(.713+.519*((t*.916+i*.33)%1)));
 }
 return {plan,height,grow,update};
}
