import {weathered} from './environment/field.js';
// Nhà xe sinh viên số 1. Positions in (x, distance down aisle, height).
import * as T from 'three';
import {leafSpray} from './foliage.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {theta,hall} from './parking-plan.js?v=26';
import {randomSource,instances} from './garden-utils.js';
import {map,letter,plank,face} from './court-craft.js';
const loader=new T.TextureLoader();
export const parkingMaps=Promise.all(['be-tong','be-tong-n','nham','gach','gach-n','ma-kem','vo-cay','vo-cay-n'].map(async name=>{
 const t=await loader.loadAsync('textures/nha-xe/'+name+'.jpg');
 if(!name.endsWith('-n')&&name!=='nham')t.colorSpace=T.SRGBColorSpace;
 t.name=name;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=6;return t
}));
export function makeParking(scene,{addCol,addWalk,maps,REG}){
 const root=new T.Group(),rng=randomSource(1998),[cement,bump,rough,tile,tileN,zinc,bark,barkN]=maps;
 root.name='Nhà xe 1 · Gian đỗ';root.position.set(...hall(0,0));root.rotation.y=theta;
 root.userData.noGround=true;root.userData.reg=REG.find(o=>o.n==='Nhà để xe 1');scene.add(root);
 const H=.264,pi=Math.PI;
 const col=(x,d,w,b,o={})=>addCol(root,x,-d,w/2,b/2,{nx:true,...o});
 const walk=(x,d,w,b,y=H)=>addWalk(root,x,-d,w/2,b/2,y);
 const mat=(name,p={})=>new T.MeshStandardMaterial({name,roughness:.79,...p});
 const paint=mat('Sơn và tường'),metal=mat('Ống mạ kẽm',{map:zinc,metalness:.19,roughness:.55}),
  glass=mat('Kính cửa',{roughness:.24,metalness:.26}),
  deck=mat('Bê tông · vạch sơn',{map:cement,normalMap:bump,normalScale:new T.Vector2(.46,.46),roughnessMap:rough,roughness:1}),
  paving=mat('Gạch ép hoa',{map:tile,normalMap:tileN,normalScale:new T.Vector2(.62,.62)}),
  tin=mat('Tôn gân',{metalness:.16,roughness:.53,side:T.DoubleSide,vertexColors:true}),
  wood=mat('Thân và rễ',{map:bark,normalMap:barkN,normalScale:new T.Vector2(.78,.78)}),
  bulb=mat('Đèn thả',{emissive:0xffedd2,emissiveIntensity:.25});
 const up=new T.Vector3(0,1,0),zaxis=new T.Vector3(0,0,1),cube=new T.BoxGeometry(),pipe=new T.CylinderGeometry(1,1,1,12),small=new T.CylinderGeometry(1,1,1,6);
 const list=[],parts=new Map();
 const part=name=>{
  if(!parts.has(name)){let g=new T.Group();g.name=name;root.add(g);parts.set(name,g)}
  return parts.get(name)
 };
 const make=(sec,name,geo,m=paint,cast=false)=>{
  const b=instances(T,part(sec),geo,m,{cast,name});list.push(b);
  return (x,d,y,w,breadth,h,c=0xffffff,rot=0)=>b(x,y,-d,w,h,breadth,rot,c)
 };
 const f1='01 · Kết cấu',f2='02 · Sàn và phân luồng',f3='03 · Phòng trực',f4='04 · Cây và ô mái',f5='05 · Cánh nhà xanh',f6='06 · Hành lang gạch';
 const slab=make(f2,'Mép sàn',cube),bar=make(f1,'Hộp và liên kết',cube,metal),
 post=make(f1,'Ống cột',pipe,metal,true),pad=make(f1,'Bệ cột',cube,paint,true),
 trim=make(f1,'Bản mã, bu lông',cube,metal),web=make(f1,'Giàn tam giác',cube,metal),
 hardware=make(f1,'Thanh giằng',small,metal),lights=make(f1,'Chao đèn',new T.SphereGeometry(1,10,7),bulb),
 wall=make(f3,'Vách quét vôi',cube,paint,true),frame=make(f3,'Khung cửa và điện',cube),
 pane=make(f3,'Cửa kính',cube,glass), grille=make(f3,'Mặt quạt',pipe),
 blue=make(f5,'Tường xanh',cube,paint,true),rail=make(f5,'Song cửa',cube),glaze=make(f5,'Ô chớp',cube,glass),
 branch=make(f4,'Thân, rễ nổi',new T.CylinderGeometry(.73,1,1,10,3),wood,true),
 curb=make(f2,'Viền hố',cube),ao=make(f2,'Bóng tiếp xúc',new T.PlaneGeometry(),new T.MeshBasicMaterial({name:'Tiếp xúc',transparent:true,depthWrite:false,map:map(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(26,17,9,.65)');g.addColorStop(.48,'rgba(34,26,19,.19)');g.addColorStop(1,'rgba(34,26,19,0)');c.fillStyle=g;c.fillRect(0,0,128,128)
 })})),
 flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2);
 const shade=(x,d,w,b,h=H)=>ao(x,d,h+.003,w,1,b,0xffffff,flat);
 const pt=(x,d,y)=>new T.Vector3(x,y,-d);
 function rod(a,b,r,c,kind=web,zr=r){
  const diff=pt(...b).sub(pt(...a)),h=diff.length(),quat=new T.Quaternion().setFromUnitVectors(up,diff.normalize());
  kind((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,zr,h+.002,c,quat)
 }
 function mesh(section,name,g,m,cast=true){
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;o.castShadow=cast;part(section).add(o);return o
 }
 function floor(x0,x1,d0,d1,m=deck,y=H){
  const w=x1-x0,b=d1-d0,x=(x1+x0)/2,d=(d1+d0)/2,g=new T.PlaneGeometry(w,b);
  g.rotateX(-pi/2);g.translate(x,y,-d);
  const {position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++)uv.setXY(i,m===deck?(p.getX(i)+13)/30:p.getX(i)/1.6,m===deck?(10-p.getZ(i))/32:-p.getZ(i)/1.6);
  mesh(f2,m.name,g,m,false);slab(x,d,y-.106,w,b,.209,0x88827c);walk(x,d,w,b,y)
 }
 floor(-5.36,5.82,-8.1,7.21);floor(-12.54,5.82,7.21,21.49);
 floor(-9.19,-5.36,5.6,7.21);
 floor(5.82,10.97,-8.1,7.96,paving,.297);
 floor(10.97,12.92,-8.1,7.96,deck,.241);
 // A thin rib is modelled at every pitch. Shared geometry per strip, sloping top chords.
 const xs=[-12.32,-5.29,-1.90,1.84,5.32,8.11,10.73],ds=Array.from({length:9},(_,i)=>4.9+(i-3)*3.24);
 const top=(x)=>x < -5.29 ? 4.02+.036*(x+5.29):x<-1.90?4.02-.19469*(x+5.29):x<1.84?3.360+.087*(x+1.90):x<5.32?3.68538-.0403*(x-1.84):x<8.11?3.545136+.104*(x-5.32):3.835296-.104*(x-8.11);
 // Chords at the two ends clear the higher office and the side annex.
 const eave=2.632;
 const tie=x=>x<=-5.29?3.507:x>=5.32?3.038:eave;
 const simplified=[[],[]];
 function profile(a,b,d0,d1){
  // Every polygon boundary, including the notches around tree trunks, is
  // identical in all levels. Only the rib profile loses subdivisions.
  if(b<=a||d1<=d0)return;
  for(let lod=0;lod<2;lod++){
   const count=lod?1:Math.max(1,Math.round((d1-d0)/.34))*2;
   const geo=new T.PlaneGeometry(b-a,d1-d0,1,count),pos=geo.attributes.position;
   let rgb=[];
   for(let i=0;i<pos.count;i++){
    const x=i%2?b:a,k=Math.floor(i/2);
    pos.setXYZ(i,x,top(x)+(!lod&&k%2?.025:0),-(d1-(d1-d0)*k/count));
    rgb.push(.45,.654,.605)
   }
   geo.computeVertexNormals();geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   simplified[lod].push(geo)
  }
  const pitch=(d1-d0)/Math.ceil((d1-d0)/.176),p=[],color=[],indices=[],uv=[];
  let v=0;
  for(let j=0;j<Math.round((d1-d0)/pitch);j++){
   for(const [t,dy,tint]of [[0,0,.91],[.53,0,.98],[.69,.035,.84],[.87,.035,.69],[1,0,.85]]){
    const d=d0+(j+t)*pitch;
    for(let x of [a,b]){
     p.push(x,top(x)+dy,-d);uv.push(x/3,d/3);
     const f=tint*(.87+.09*Math.sin(d*1.09)+.08*rng())*(.76+.24*Math.min(1,Math.abs(x-1)/5));
     const c=new T.Color(0xb6dbd2).multiplyScalar(f);color.push(c.r,c.g,c.b)
    }
    if(t>0)indices.push(v-2,v-1,v,v,v-1,v+1);
    v+=2
   }
  }
  const geo=new T.BufferGeometry();
  for(let [k,ar,n]of [['position',p,3],['color',color,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(ar,n));
  geo.setIndex(indices);geo.computeVertexNormals();mesh(f1,'Tôn sóng',geo,tin)
 }
 const steel=0x909d9c,iron=0x7c8a87;
 // Real openings keep every root and trunk clear of the roof and purlins.
 const holes=[[2.042,13.654,.498],[1.347,20.28,.676]];
 function sheet(a,b,d0,d1,cut){
  if(!cut.length)return profile(a,b,d0,d1);
  let [[u,v,f],...rest]=cut,l=Math.max(a,u-f),r=Math.min(b,u+f);
  profile(a,b,d0,v-f);if(l>a)profile(a,l,v-f,v+f);if(r<b)profile(r,b,v-f,v+f);
  for(const side of [-1,1]){
   if((u+f*side)>=a&&(u+f*side)<b)bar(u+f*side,v,top(u+f*side)-.031,.06,2*f,.094,iron);
   rod([l,v+side*f,top(l)-.033],[r,v+side*f,top(r)-.033],.054,steel)
  }
  sheet(a,b,v+f,d1,rest)
 }
 for(let j=0;j<6;j++){
  const a=xs[j],b=xs[j+1],d0=j===0?7.57:j===1?5.15:-8.12,d1=j>=4?7.91:21.48;
  sheet(a,b,d0,d1,holes.filter(([u,v,f])=>u-f<b&&u+f>a&&v<d1));
  const n=Math.ceil((b-a)/.91);
  for(let k=0;k<=n;k++){
   const x=a+k*(b-a)/n;
   if(k===n&&j!==5&&j!==3)continue;
   let start=d0;
   for(const [u,d,w] of [...holes,...(x>=2.78&&x<=5.33?[[x,14.17,2.01]]:[]),[x,d1,0]].sort((a,b)=>a[1]-b[1])){
    if(Math.abs(x-u)>w+.04||d>d1)continue;
    const end=d-w;
    if(end>start)bar(x,(start+end)/2,top(x)-.047,.059,end-start,.092,0x849092);
    start=d+w
   }
  }
 }
 // Low clearance connection from the curved gate to the first span.
 profile(-3.7,-1.90,-7.96,1.78);
 profile(-2.24,-1.90,1.78,5.15);
 // A diagonal valley, trimmed to the rear of the gate.
 for(let i=0;i<18;i++){
   let d=1.78+3.37*i/18,b=d+3.37/18;
   profile(-3.43+.348*(d-1.78),-2.24,d,b)
 }
 rod([-3.42,1.78,3.57],[-2.1,5.15,3.31],.074,steel);
 rod([-5.29,5.15,3.93],[-5.29,8.37,3.93],.068,steel);
 rod([-5.29,5.15,3.42],[-1.90,5.15,3.18],.068,steel);
 
 for(let x of [-3.58,-2.73])bar(x,-3.09,top(x)-.043,.064,9.74,.084,steel);
 const placed=[];
 function column(x,d,base=H){
  const r=x>7?.044:.054;
  post(x,d,(base+top(x))/2,r,r,top(x)-base-.06,0xa9b3ac);
  pad(x,d,base+.061,.218,.218,.122,0x908d82);trim(x,d,base+.131,.173,.173,.018,0x505958);
  for(const a of [-.069,.069])for(const b of [-.069,.069])trim(x+a,d+b,base+.151,.019,.019,.023,0x939b9c);
  bar(x,d,tie(x),.141,.143,.126,0x647178);shade(x,d,.91,.87,base);
  col(x,d,.255,.255,{hi:3.5});placed.push([x,d]);
 }
 for(let i=0;i<ds.length;i++){
  const d=ds[i],left=d<5.15?-1.90:d<7.57?-5.29:-12.32,right=d>7.91?5.32:10.73;
  const inOffice=d>8.5&&d<20.68,inAnnex=d>12.1&&d<16.23;
  for(const x of [-12.32,-5.29,-1.90,5.32,10.73]){
   if(x<left||x>right||(x===-12.32&&inOffice)||(x===5.32&&inAnnex))continue;
   column(x,d,x>6?.297:H)
  }
  for(let j=0;j<6;j++){
   const a=xs[j],b=xs[j+1];if(a<left||b>right)continue;
   const n=Math.ceil((b-a)/1.38),l=(b-a)/n;
   const low=j===0?3.51:j>3?3.038:eave;
   // Stop the truss at the annex wall instead of running through the windows.
   const end=inAnnex?Math.min(b,2.78):b;if(end<=a)continue;
   bar((a+end)/2,d,low,end-a,.061,.068,iron);
   rod([a,d,top(a)-.133],[end,d,top(end)-.133],.057,steel,bar);
   for(let k=0;k<n;k++){
    const x=a+k*l,z=Math.min(end,x+l);
    if(x>=end)break;
    if(k>0||j===3||j===5)rod([x,d,low],[x,d,top(x)-.128],.031,steel);
    const up=k<n/2;
    rod([x,d,up?low:top(x)-.13],[z,d,up?top(z)-.13:low],.034,k%2?iron:steel);
    if(k===0||k===n-1)bar(x,d,low+.045,.104,.073,.093,iron)
   }
  }
  if(i%2===0){
   rod([.63,d,2.653],[.63,d,2.536],.007,0x484442,hardware);
   bar(.63,d,2.516,.047,.047,.055,0x7a7773);lights(.63,d,2.464,.035,.035,.041)
  }
 }
 for(const x of [-5.29,-1.90,5.32,10.73]){
  const d0=x===-5.29?5.15:-8.04,d1=x>6?7.89:21.47,low=tie(x);
  for(const [s,t] of (x===5.32?[[d0,12.12],[16.18,d1]]:[[d0,d1]])){
   bar(x,(s+t)/2,low+.031,.067,t-s,.069,iron);
   const n=Math.ceil((t-s)/.766);
   for(let i=0;i<n;i++){
    const d=s+i*(t-s)/n,f=d+(t-s)/n;
    rod([x,d,low],[x,d,top(x)-.06],.026,steel);
    rod([x,d,i%2?low:top(x)-.06],[x,f,i%2?top(x)-.06:low],.027,steel)
   }
  }
 }
 // Plastered room standing inside the broad span. Window reveals face the circulation aisle.
 const ivory=0xe1e6e5,black=0x37434a;
 wall(-10.26,14.932,1.792,4.16,11.496,3.056,ivory);col(-9.26,14.932,4.16,11.496);
 part(f3).position.x=1;
 
 wall(-10.26,14.932,3.351,4.29,11.596,.099,0xc7cfce);
 frame(-8.16,14.932,.374,.055,11.496,.2,0xb0b2ab);
 for(let i=0;i<5;i++)frame(-10.02+i*.46,9.141,1.66,.023,.068,1.02,0xd9e2e0);
 for(let i=0;i<4;i++)pane(-9.79+i*.46,9.15,1.66,.452,.078,1,0x6e858a);
 for(let y of [1.136,2.178])frame(-9.1,9.136,y,1.91,.102,.056,0xd2d8d7);
 for(let d of [9.26,12.38,14.27,18.21,20.56]){
  frame(-8.104,d,1.907,.13,.091,3.298,0x50616a);
  rod([-7.05,d,3.04],[-6.29,d,3.654],.032,black)
 }
 for(let [d,w,b,h]of [[9.95,.88,.27,2.08],[11.82,.84,.27,2.08],[12.97,.83,.27,2.08],[14.51,.51,1.24,1.03],[16.56,2.78,1.22,1.09],[18.89,.47,1.21,.98],[19.82,.72,.27,2.03]]){
  frame(-8.128,d,b+h/2,.09,w+.067,h+.08,black);
  pane(-8.074,d,b+h/2,.036,w-.04,h-.064,d===12.97?0xabc3c1:d===11.82?0x527977:0x475863);
  if(b<.5){
   frame(-8.032,d+.29,1.25,.04,.028,.28,0xb9c3c5);
   frame(-8.045,d,b+.32,.03,w-.04,.59,0x576067)
  }else for(let k=1;k<w/.51;k++)frame(-8.04,d-w/2+.5*k,b+h/2,.066,.027,h,ivory)
 }
 // Drainpipe, insulated line, AC condenser cages, small red cabinet.
 for(const d of [12.38,18.45]){
  frame(-7.923,d,2.87,.357,.758,.517,0xc4c6b9);
  grille(-7.729,d-.086,2.86,.201,.201,.036,0x30383b,new T.Quaternion().setFromAxisAngle(zaxis,-pi/2));
  // The grille faces along X.
  for(let j=-6;j<=6;j++){
   const k=j*.028;frame(-7.697,d-.086,2.86+k,.019,Math.sqrt(.038-k*k)*2,.009,0xb4b8aa)
  }
  for(let k of [-.27,.27])frame(-7.956,d+k,2.586,.43,.041,.037,0x737b76);
  rod([-7.032,d+.445,.287],[-7.032,d+.445,2.88],.022,0xa7aaa9,hardware);
  rod([-7.032,d+.445,2.88],[-6.927,d+.27,2.92],.022,0x989b9b,hardware)
 }
 frame(-7.99,13.72,.671,.325,.566,.807,0x93282b);
 frame(-7.814,13.72,.69,.04,.443,.62,0x711b22);
 frame(-7.781,13.89,.67,.021,.034,.105,0xe3dfd8);col(-6.99,13.72,.356,.575);
 for(let i=0;i<16;i++)frame(-8.081,14.6+i*.249,2.941,.055,.024,.95,0xbcc8ca);
 pane(-8.142,16.56,2.961,.059,3.97,.98,0xa3b4b9);
 // Cobalt annex, red brick plinth and orthogonal glazed panels.
 part(f5).position.z=-1.56;part(f5).position.x=-.12;
 blue(5.47,12.611,1.816,5.1,3.912,3.104,0x82c4fa);col(5.35,14.171,5.12,3.95);
 blue(5.47,12.611,.41,5.14,3.949,.292,0xaf6855);
 for(let j=0;j<5;j++){
  const x=3.53+j*.954;
  for(let i=0;i<3;i++){
   const y=1.175+i*.696;
   glaze(x,10.632,y,.788,.088,.576,(i+j)%4===0?0x737d8a:0x936f54);
   for(let xx of [-.402,0,.402])rail(x+xx,10.577,y,.025,.027,.58,0xc0dfea);
   for(let y0 of [-.287,0,.287])rail(x,10.576,y+y0,.813,.03,.021,0xc0dfea);
  }
 }
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const d=11.09+i*.766,h=1.18+j*.688;
  glaze(2.899,d,h,.07,.72,.557,0x7893a6);
  for(let u of [-.352,0,.352])rail(2.849,d+u,h,.033,.017,.545,0xdef3ff)
 }
 // Organic trunks split above the roof plane. Root ribs follow the same axes.
 const leafMat=new T.MeshLambertMaterial({name:'Cành lá',map:leafSpray(T,'leaf'),side:T.DoubleSide,alphaTest:.39});
 const leaves=make(f4,'Cụm lá',new T.PlaneGeometry(),leafMat,true);
 for(let [x,d,w] of holes){
  const r=w*(x>1.9?.665:.55),y=x>6?.297:H;
  col(x,d,w*1.7,w*1.7);shade(x,d,2*w+1.1,2*w+.88,y);
  curb(x,d,y+.007,1.96*w,1.96*w,.014,0x66594a);
  for(let i=0;i<11;i++){
   const a=i*2.399,b=Math.cos(a),c=Math.sin(a);
   rod([x+r*1.58*b,d+r*1.58*c,y+.031],[x+r*.668*b,d+r*.668*c,y+r*(.81+rng())],r*(.21+rng()*.24),0x9a8f7b,branch);
   rod([x+.68*r*b,d+.68*r*c,y+.018],[x+.54*r*b,d+.55*r*c,4.67+rng()*.36],r*(.239+rng()*.268),0x76685c,branch)
  }
  rod([x,d,y],[x,d,5.47],r,0x907d6c,branch);
  if(x<1.9){
   for(let i=0;i<6;i++){
    const a=2.4*i,r=.195+.099*Math.sin(i),j=[x+Math.cos(a)*.61,d+Math.sin(a)*.52,2.51];
    rod([x+.224*Math.cos(a),d+.225*Math.sin(a),.32],j,r*.49,0x857861,branch);
    rod(j,[x+.31*Math.cos(a),d+.29*Math.sin(a),3.33],r*.44,0xa19379,branch);
   }
  }
  for(let i=0;i<7;i++){
   const a=i*2.4,l=1.32+rng()*.691,xx=x+Math.sin(a)*l,v=d+Math.cos(a)*l,h=(d>17?7.66:8.12)+rng()*3.34;
   rod([x,d,4.56+rng()*.84],[xx,v,h],r*.51,0xb5a58c,branch);
   for(let j=0;j<32;j++){
    const t=2.4*j,l=.85*Math.sqrt(rng());
    leaves(xx+l*Math.cos(t),v+l*Math.sin(t),h-.15+rng()*1.36,2.74,2.17,1.6,[0x94a87c,0xadbd8a,0xb9c796][i%3],new T.Quaternion().setFromEuler(new T.Euler(1.89*rng(),t,a)))
   }
  }
 }
 // The H1 portal belongs to the real H1 wing across campus.
 const poles=make(f6,'Ống thoát nước và rào',pipe,metal);
  // Fine-grain ground litter and props set out away from the three routes.
 const litter=make(f2,'Lá khô',new T.OctahedronGeometry(1),paint),signpost=make(f1,'Ti treo biển',small);
 for(let j=0;j<470;j++){
  const d=-2.1+rng()*23,x=j<123?-.93+rng()*.45:j<222?1.08+rng()*.4:-5.21+rng()*10.56;
  const r=.018+.039*rng();
  litter(x,d,H+.006,r,.32*r,.004,[0x8a7455,0x73684e,0x655f4b,0xb59458,0x70603a][j%5],6.28*rng())
 }
 const textFace=(a,b)=>map(512,224,c=>{
   plank(c,0,0,512,224,0,'#e1e0d8');c.lineWidth=5;c.strokeStyle='#9d9d91';c.strokeRect(6,6,500,212);
   letter(c,a,256,b?73:112,b?44:56,475,'#9e3c30','',700);
   if(b)letter(c,b,256,150,49,472,'#a93f38','',700)
 });
 const marker=textFace('KHU VỰC','ĐỂ XE SINH VIÊN');
 for(let [x,d] of [[-1.85,7.983],[-1.572,11.26],[-4.17,14.533],[-1.884,17.767]]){
  for(const k of [-1,1])signpost(x+.19*k,d,2.568,.004,.004,.153,0x525050);
  const sign=face(part(f1),x,2.389,-d,.59,.229,marker);
  sign.name='Bảng khu vực';sign.material.side=T.FrontSide;
  bar(x,d+.016,2.389,.594,.023,.232,0xedede1)
 }
  // The raised plate, cable clips, leaf rosettes and direction boards remain clear of the aisle.
 const greens=make(f4,'Lá dưới gốc',new T.OctahedronGeometry(1),paint);
 for(const [x,d,w] of holes){
  const y=x>6?.297:H;
  for(let i=0;i<(x>6?125:24);i++){
   const a=i*2.399,l=(.82+.42*rng())*w,x1=x+l*Math.cos(a),d1=d+l*Math.sin(a);
   const len=.065+rng()*(x>6?.19:.047);
   rod([x1,d1,y+.006],[x1+len*.53*Math.sin(i),d1+len*.7*Math.cos(i),y+len],len*.24,i%2?0x526637:0x6d8439,greens,.013)
  }
  for(let i=0;i<23;i++){
   const a=i*2.399,b=Math.cos(a)*w,c=Math.sin(a)*w;
   rod([x+b*.53,d+c*.53,y+.07],[x+b*(.42+rng()*.092),d+c*.45,3.97],w*(.037+.13*rng()),[0x726352,0x91816c,0x726354][i%3],branch)
  }
 }
 for(let x of [-1.90]){
  rod([x+.081,-7.91,tie(x)-.018],[x+.081,21.1,tie(x)-.018],.009,0x3e4242,hardware);
  for(let d of ds){
   if(x===5.32&&d>12&&d<16.2)continue;for(let y of [tie(x)-.052,top(x)-.283])bar(x,d,y,.117,.121,.019,0x7a8283)
  }
 }
 // Blue side room: stepped cills, brick joints and a service downpipe.
 for(let j=0;j<3;j++)rail(5.47,10.57,.862+j*.696,5.112,.14,.039,0xbcd8e1);
 for(let j=0;j<2;j++)rail(5.47,10.616,.352+j*.095,5.152,.019,.006,0xe0ab97);
 rod([2.666,12.072,.403],[2.666,12.072,2.888],.059,0xc6cfce,poles);
 rod([2.666,12.072,2.888],[2.296,11.815,3.233],.059,0xc6cfce,poles);
 // Painted opening trims, placards and handrail along the office.
 for(let d of [9.95,11.82,12.97,19.82]){
   frame(-8.025,d,1.91,.022,.261,.133,0x3a5c7a);
   for(let k=0;k<3;k++)frame(-8.01,d,1.948-.026*k,.008,.196-.03*k,.008,0xcfdae2);
   frame(-8.035,d,2.435,.079,.935,.035,0x757f82)
 }
 for(let j=0;j<6;j++)rod([-5.93-j*.654,9.046,.54],[-6.584-j*.654,9.046,.54],.023,j%2?0xb14035:0xf7eee0,poles);
 for(let x of [-6.04,-9.795])poles(x,9.046,.413,.014,.014,.27,0xc1c0b4);
 col(-7.88,9.046,3.95,.067,{hi:.56});
 // Stone edging, short kerbs and wear along the exit to the courtyard.
 for(let d=-7.81;d<7.96;d+=.41)curb(10.983,d,.251,.066,.397,.095,0xbcb6aa);
 for(let d=-7.95;d<3.14;d+=1.38)curb(13.41,d,.245,.018,1.364,.01,0x898278);
 

 for(const x of [-12.32,-5.29,-1.90,5.32])rod([x,21.10,tie(x)-.32],[x,20.62,tie(x)],.04,iron);
 for(const x of [5.32,10.73])rod([x,4.9,2.38],[x,5.985,3.104],.039,iron);
 // Slightly battered masonry base under the utility room.
 rail(5.47,10.558,.551,5.151,.135,.026,0xd1ae92);
 part(f1).userData.posts=placed;
 list.forEach(b=>b.finish());
 const sheets=part(f1).children.filter(a=>a.material===tin);
 const combined=mergeGeometries(sheets.map(a=>a.geometry));
 sheets.forEach(m=>{m.removeFromParent();m.geometry.dispose()});const roof=new T.LOD();roof.name='Mái · ba cấp chi tiết';
 part(f1).add(roof);
 for(let [i,geo]of [combined,...simplified.map(parts=>mergeGeometries(parts))].entries()){
  const m=new T.Mesh(geo,tin);m.name='Tôn sóng LOD'+i;m.castShadow=m.receiveShadow=true;
  m.visible=i===0;roof.addLevel(m,[0,44,93][i],.065);
 }
 // Triangular flashing spans the transition. The eave lands behind the gate fascia.
 const flashing=new T.BufferGeometry();
 const points=[[-5.29,5.15],[-2.178,5.15],[-3.43,1.78],[-5.29,4.91]];
 flashing.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,d])=>[x,top(x)-.033,-d]),3));
 flashing.setAttribute('color',new T.Float32BufferAttribute(points.flatMap(()=>[.196,.215,.207]),3));
 flashing.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(([x,d])=>[x,d]),2));
 flashing.setIndex([0,2,1,0,3,2]);flashing.computeVertexNormals();mesh(f1,'Tôn úp nối',flashing,tin);
 
 // World-space variation: contact dirt, zinc blotches and daylight from edges.
 for(const m of [paint,glass,metal,tin,deck,wood,paving]){
  m.customProgramCacheKey=()=>m.name+'-parking-v3';
  m.onBeforeCompile=program=>{
   program.uniforms.dappleNX={value:zinc};
   program.vertexShader='varying vec3 plot;\n'+program.vertexShader.replace('#include <project_vertex>',`
    vec4 site = vec4(transformed,1.);
    #ifdef USE_INSTANCING
     site = instanceMatrix*site;
    #endif
    vec3 real = (modelMatrix*site).xyz-vec3(10.18,0.,-70.35);
    plot = vec3(dot(real.xz,vec2(.587785,-.809017))-7.5,real.y,dot(real.xz,vec2(-.809017,-.587785)));
    #include <project_vertex>`);
   program.fragmentShader='varying vec3 plot;uniform sampler2D dappleNX;\n'+program.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float rim = smoothstep(11.,22.,plot.z)+smoothstep(2.1,5.8,plot.x)+smoothstep(-4.,-1.,-plot.z);
    float doorNX = smoothstep(4.3,9.1,-plot.x)*(1.-smoothstep(9.,14.,plot.z));
    float baseNX = smoothstep(.24,.61,plot.y);
    vec2 flatNX = plot.xz+plot.y*vec2(.86,-.6);
    float grainNX = texture2D(dappleNX,flatNX*.29).r-.61;
    float cloudsNX = texture2D(dappleNX,flatNX*.147).r-.61;
    ${m===deck?`diffuseColor.rgb*=vec3(1.027,1.,.87)*(.76+.19*rim+.46*doorNX+.23*smoothstep(8.,15.,plot.z)+.37*grainNX);
    diffuseColor.rgb*=1.-.37*exp(-abs(plot.x+7.18)*3.)*smoothstep(8.9,9.3,plot.z);`:
    m===tin?`diffuseColor.rgb*=.86+.31*rim+.32*doorNX+1.78*grainNX;`:
    m===metal?`diffuseColor.rgb*=vec3(.983,1.047,1.005)*(.85+.2*rim+.21*doorNX+1.22*grainNX+.8*cloudsNX)*(.52+.48*baseNX);`:
    m===glass?`diffuseColor.rgb*=(.72+.27*rim+.55*doorNX+.38*smoothstep(1.,2.8,plot.y)+cloudsNX*.27);
    diffuseColor.rgb+=vec3(.043,.071,.093)*smoothstep(1.86,2.97,plot.y);`:
    m===wood?`diffuseColor.rgb*=(.72+.36*baseNX+1.25*grainNX)*(.82+.49*smoothstep(8.,16.,plot.z));`:
    m===paving?`diffuseColor.rgb*=.88+.21*smoothstep(7.,10.8,plot.x)+.58*cloudsNX;`:
    `diffuseColor.rgb*=(.89+.146*rim+.48*doorNX+.49*grainNX+.53*cloudsNX)*(.64+.36*baseNX);
    diffuseColor.rgb*=1.-.21*smoothstep(2.74,3.48,plot.y);`}
   `);
  }
 }
 weathered(deck,'concrete',3.85,.43,.34);
 weathered(paving,'stone',2.65,.42,.29);
 // A local, daylight-only exposure adjustment. The scene's original fog
 // is restored immediately after each draw, also when switching cameras.
 const local=new T.Vector3(),mist=new T.Fog(0xe4f0f8,3,34);
 const daylight=new T.Color(0xe5f6ff);
 root.updateMatrixWorld(true);
 const inv=root.matrixWorld.clone().invert();
 // Draw only opaque structural surfaces early. Sky remains first at -100.
 // This rejects the street and turf behind the hall before shading them.
 root.traverse(o=>{
   if(o.isMesh&&!o.material.transparent){
     o.renderOrder=o.material===deck||o.material===paving?-76:o.material===tin?-64:-72;
   }
 });
 let previous=null,savedFar=0,savedSky=0;
 root.userData.lightIn=(camera,height,sky)=>{
  local.copy(camera.position).applyMatrix4(inv);
  const {smoothstep}=T.MathUtils;
  const inner=smoothstep(height,.12,.63)*(1-smoothstep(local.y,2.7,4.1))*
   (1-smoothstep(Math.abs(local.x+1),4.3,8.15))*(1-smoothstep(Math.abs(local.z+7),10,14.2));
  // Backlit arcade at H1. Keep the sky and distant silhouettes at the ends of the aisle.
  // Fade continuously on approach and restore the original clipping planes after rendering.
  const {x,y,z}=camera.position;
  const arcade=smoothstep(height,.12,.63)*(1-smoothstep(y,2.55,4.9))*
   (1-smoothstep(Math.abs(x-41.4),12.6,17.85))*(1-smoothstep(Math.abs(z+40.197),2.55,7.21));
  const mix=Math.max(inner,arcade);
  if(!scene.fog||mix<.001)return;
  previous=scene.fog;
  mist.color.copy(previous.color).lerp(daylight,mix);
  mist.near=T.MathUtils.lerp(previous.near,4.6,Math.pow(mix,.16));
  mist.far=1/((1-mix)/previous.far+mix/(arcade>inner?67.5:37.5));
  mist.near=Math.min(mist.near,mist.far*.39);
  scene.fog=mist;
  // Only trim beyond zero visibility. Never mutate the in-game phone camera.
  const cutoff=mist.far*1.55+6;
  if(cutoff<camera.far){
   savedFar=camera.far;savedSky=sky.scale.x;
   camera.far=cutoff;camera.updateProjectionMatrix();
   sky.scale.setScalar(cutoff*.82)
  }
 };
 root.userData.lightOut=(camera,sky)=>{
  if(previous){scene.fog=previous;previous=null}
  if(savedFar){
   camera.far=savedFar;camera.updateProjectionMatrix();savedFar=0;
   sky.scale.setScalar(savedSky)
  }
 };

 return root
}
