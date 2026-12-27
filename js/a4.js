import * as T from 'three';
import {batches,attach,map,face,letter,badge} from './court-craft.js';
import {randomSource} from './garden-utils.js';
import {bark,leafSpray} from './foliage.js';
const a4View=(u,v,h,l,k,dh,angle=53)=> {
 const p=(a,b,y)=>[93.158+.819152*a-.573576*b,y,-18.684+.573576*a+.819152*b];
 return [p(u,v,h),p(l,k,dh),angle,'A4']
};
export const anglesA4={
 ra4san:a4View(2.9,10.48,1.73,24.3,10.13,1.43,46),
 ra4loi:a4View(12.85,10.68,1.73,38.6,11.8,1.72,49),
 ra4doi:a4View(15.84,11.65,1.73,39,11.21,2.18,46),
 ra4via:a4View(16.43,10.04,1.71,21.53,9.94,-.6,54),
 ra4hien:a4View(18.34318,11.27201,1.73878,26.03952,2.06514,0.85302,35.02158),
 ra4che:a4View(19.03802,10.82755,1.7361,26.24701,1.2343,1.51692,34.93824),
 ra4dinh:a4View(16.15648,11.81987,1.73036,27.84324,9.09595,0.94566,35.38479),
 ra4khung:a4View(31.64,1.51,1.79,38.14,-7.23,2.12,53),
 ra4duoi:a4View(37.92,-2.8,1.68,37.92,-15.72,2.52,57),
 ra4mai:a4View(18.08,10.65,1.73,35.14,-5.12,2.16,46),
 ra4vach:a4View(18.81,9.22,1.71,29.6,-5.19,1.91,48),
 ra4ho:a4View(21.38,7.44,1.78,14.52,-26.5,3.61,42),
 ra4phai:a4View(16.4929,10.6654,1.7679,14.3359,25.5095,3.1315,33.8921),
 ra4cau:a4View(16.4337,13.5414,1.7859,18.147,28.4433,0.6416,33.5593),
 ra4chau:a4View(18.3483,17.4343,1.4646,16.2724,32.29,-4.7337,32.7614),
 ra4thap:a4View(19.901,18.9629,1.7463,17.5122,33.7715,1.5081,34.3817),
 ra4goc:a4View(17.2194,16.9139,1.5841,17.8356,24.8901,-4.1892,33.8081),
 ra4dau:a4View(13.5251,12.3111,1.7804,21.5187,12.6327,1.3979,32.2851),
 ra4cao:a4View(22,65,39,22,0,0,54),

 a4doc:a4View(-18.1,11.16,1.72,-.5,7.51,3.1,43),
 a4sanh:a4View(-7.4929,11.37469,1.65527,4.41395,9.88242,2.49985,41.41794),
 a4cay:a4View(-4.67087,11.42247,1.58527,7.32733,11.21472,0.87069,40.34885),
 a4thang:[[65.06,1.63,-20.02],[73.32,4.54,-26.34],46,'A4'],
 a4vom:[[61.84,1.69,-18.15],[63.56,2.06,-31],50,'A4'],
 a4hong:[[61.94,1.7,-19.25],[61.14,1.28,-3],42,'A4'],
 a4bac:[[65.4,1.67,-19.62],[74.2,2.61,-24.86],44,'A4'],
 a4bien:a4View(-4.68,13.63,1.72,.94,6,3.14,55),
 a4cao:a4View(-11.59957,12.36583,1.69261,-0.23678,8.50746,2.01281,43.33418),
 a4tren:[[78,65,-12],[78,0,-12.05],49,'A4']
};
const pi=Math.PI;
// Door leaves are separate meshes in the GLB. Open them as the player approaches.
let openEntry=null;
export function updateA4(entry){if(openEntry)openEntry(entry)}
const white=0xe8e9e6,iron=0x535958,blue=0xb6d3ec,black=0x343a40;
export function mountA4(g,asset,{mergeStatic,addWalk,addCol,logo}){
 const model=new T.LOD();model.name='A4 · Sảnh và cầu thang';
 const hinges=[];
 for(let i=0;i<3;i++){
  const child=asset.getObjectByName('A4_LOD'+i);
  child.traverse(m=>{
   if(!m.isMesh)return;
   m.castShadow=m.receiveShadow=true;
   let mat=m.material;
   // Diffuse occlusion at the base of walls, under the upper gallery and the deep eaves.
   const mesh=m.geometry,pos=mesh.attributes.position,norm=mesh.attributes.normal;
   const data=new Float32Array(pos.count*3);
   const smooth=T.MathUtils.smoothstep;
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const setback=1-smooth(z,4.74,6.53),level=y<4.09?0:1;
    const soffit=smooth(y,2.65+4.1*level,3.97+4.1*level);
    const recess=smooth(z,4.53,4.74)*setback*smooth(x,-14.8,-14);
    const contact=1-smooth(Math.min(Math.abs(y-.51),Math.abs(y-4.27)),.02,.58);
    const light=(1-.128*recess-.30*soffit*recess-.22*contact-.27*Math.max(0,-norm.getY(i)))*(1+.052*norm.getY(i));
    data.set([light*.98,light,light*1.03],i*3)
   }
   mat.vertexColors=true;
   mesh.setAttribute('color',new T.BufferAttribute(data,3));
   if(mat.map){mat.map.anisotropy=6;mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping}
   if(mat.name==='A4_Gach'||mat.name==='A4_ChanTuong'){
    mat.bumpMap=mat.map;mat.bumpScale=.012;
   }
  });
  const pair=[];
  for(const side of [-1,1]){
   const name=side<0?'CanhTrai':'CanhPhai',parts=child.children.filter(o=>o.name.startsWith(name));
   const pivot=new T.Group();pivot.name=name;pivot.position.set(side*1.222,0,4.788);
   for(const o of parts){pivot.add(o);o.position.sub(pivot.position)}
   mergeStatic(pivot,50);pair.push(pivot);hinges.push([pivot,side])
  }
  mergeStatic(child,80);
  child.add(...pair);
  model.addLevel(child,[0,48,100][i],.13)
 }
 g.name='A4';g.add(model);
 const local=new T.Vector3();
 openEntry=p=>{
   const q=p?g.worldToLocal(local.copy(p)):null;
   const turn=q&&q.y<2.3?(1-T.MathUtils.smoothstep(Math.hypot(q.x,q.z-4.788),1.89,3.6))*1.555:0;
   for(const [hinge,side]of hinges)hinge.rotation.y=-side*turn
 };
 const plate=map(512,600,c=>{
  c.fillStyle='#f2f5f8';c.fillRect(0,0,512,600);
  c.fillStyle='#184593';c.fillRect(8,8,496,584);
  c.fillStyle='#fafbfc';c.fillRect(15,15,482,167);
  badge(c,logo,256,63,38);
  letter(c,'TRƯỜNG ĐẠI HỌC ĐỒNG THÁP',256,129,28,456,'#203e7b');
  letter(c,'A4',256,387,340,453,'white');
 });
 face(g,0,4.926,8.344,.886,1.023,plate);
 const col=(...args)=>addCol(g,...args),walk=(...args)=>addWalk(g,...args);
 for(let s of [-1,1]){
  col(8.835*s,6.55,5.46,.245);col(1.93*s,6.71,.202,.202);
  for(let i=1;i<=4;i++)col(i*3.5*s,6.56,.27,.33);
 }
 walk(0,5.68,14.2,1.08,.65);walk(-.52,5.69,14.73,1.032,4.33);
 // The inner threshold drops gradually to the original indoor floor.
 walk(0,4.09,1.25,.68,.15,.65);
 for(let i=0;i<4;i++){
  const r=4.235-i*.27;
  for(let j=0;j<22;j++){
   const x=(j-10.5)*.345,d=Math.sqrt(r*r-x*x),a=Math.max(6.48,4.67+Math.abs(x)*.532);
   if(a<4.67+d)walk(x,(4.67+d+a)*.5,.174,(4.67+d-a)*.5,.336+i*.105);
  }
 }
 for(let i=0;i<16;i++){
   const a=(i-7.5)*2.172/16;
   col(3.55*Math.sin(a),4.67+3.55*Math.cos(a),.25,.092,{lo:4,hi:6}).r+=a;
   const z=4.67+3.45*Math.cos(a);
   if(z>6.65)walk(3.45*Math.sin(a),.5*(6.65+z),.29,(z-6.65)*.5,4.33)
 }
 for(let i=0;i<4;i++)walk(14.8+.255*i,5.7,.13,.97,.649-.104*i);
 col(15.0,6.62,.834,.09);
 walk(14.43,5.71,.245,.91,.647);
 col(15.0,4.84,.831,.093);
 for(const u of [-16.325,-14.235])col(u,6.169,.065,1.355,{lo:0,hi:1.5});
 const X=-18.52,Z=4.72;
 for(let i=0;i<16;i++){
  const a=-pi+(i+.5)*pi/16;
  
  const c=col(X+1.95*Math.sin(a),Z+1.95*Math.cos(a),.198,.092);
  c.r+=a;
 }
 // Ramp proxies follow both runs. The landing joins them at 2.49 m.
 walk(-18.44,4.73,.78,1.91,2.49);
 walk(-16.5,3.75,1.22,.94,2.49,.65,'x');
 walk(-16.5,5.69,1.22,.94,2.49,4.33,'x');
 walk(-14.72,3.75,.58,.94,.65);
 walk(-14.77,2.414,.53,.442,.235,.65);
 col(-16.5,4.72,1.24,.065);col(-16.95,2.83,1.56,.1);
 col(-16.39,6.611,2.17,.12,{lo:1.95,hi:6});
 col(-14.96,4.763,.12,.11);
 col(-14.93,6.61,.145,.145);
 col(-15.49,2.82,.14,.14);
 walk(-15.33,5.59,1.12,.89,.59);
 for(let j=0;j<3;j++)walk(-15.33,6.642+j*.28,1.12,.14,.595-j*.116);
}
function plane(g,x,y,z,w,d,m,rotation=0){
 const geom=new T.PlaneGeometry(w,d).rotateX(-pi/2);
 const mesh=attach(g,geom,m,x,y,z,rotation,false);mesh.name="Nền sân A4";return mesh
}
function stoneTex(name,u,v){
 const t=new T.TextureLoader().load('textures/a4/'+name+'.png');t.colorSpace=T.SRGBColorSpace;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=8;
 return new T.MeshStandardMaterial({map:t,roughness:.89,bumpMap:t,bumpScale:.009})
}
export function placeA4Court(scene,g,{addCol,addWalk,colliders}){
 const world=new T.Group();world.name='Khoảng sân H1 và A4';scene.add(world);
 const local=new T.Group();local.name='Lối vào A4';local.position.copy(g.position);local.rotation.copy(g.rotation);scene.add(local);
 const B=batches(local),W=batches(world);
 const solid=(x,z,hw,hd)=>addCol(local,x,z,hw,hd);
 const cube=(x,z,hw,hd)=>addCol(world,x,z,hw,hd);
 plane(local,-3.395,.233,10.1,35.21,10,stoneTex('BeTong',5.87,1.67));
 plane(world,68.4,.229,-14.82,21.4,26,stoneTex('BeTong',3.56,4.33));
 plane(world,59.16,.241,-12.38,2.8,20.6,stoneTex('ViaHe',1.75,12.875));
 W.box(60.75,.242,-12.4,.053,.006,19,0,0xf1eee0);
 for(let z of [-16.7,-9.2])W.box(59.3,.248,z,2.91,.012,.051,0,white);
 // end wall facing the gallery, shifted to clear the exit
 for(let j=0;j<3;j++){
  const h=j*4.18;
  B.box(6.37,h+2.14,15.98,11,4.18,.245,0,0xd7e8ed);
  B.box(6.37,h+.265,15.195,11.2,.29,1.79,0,0xe4eaed);
  for(let x of [1.06,6.37,11.73]){
   B.box(x,h+2.22,14.58,.32,4.07,.36,0,0xe5eef3);
   if(!j)solid(x,14.58,.17,.18)
  }
  for(let x of [2.9,4.84,7.98,9.98]){
   B.box(x,h+2.22,15.83,1.42,1.84,.15,0,0x243840);
   B.box(x,h+2.22,15.736,1.26,1.68,.053,0,0x50838d);
   for(let y of [2.61,3])B.box(x,h+y,15.69,1.3,.045,.08,0,black);
   B.box(x,h+2.22,15.685,.062,1.84,.06,0,black);
  }
 }
 // Solid return beside the open cross passage. Leave the inner path open.
 for(let j=0;j<3;j++){
  const h=j*4.18;
  B.box(9.019,h+2.24,14.712,5.535,3.657,.358,0,0xdbe6eb);
  B.box(9.019,h+.642,14.50,5.535,.468,.149,0,0xe7ebec);
  B.box(6.29,h+2.24,15.36,.23,3.654,1.15,0,0xc5d5da);
 }
 solid(9.019,14.705,2.76,.192);solid(6.29,15.36,.112,.57);
 // Pale blue service elevation, slate skirting, downpipes and AC ledges.
 W.box(57.997,2.4,-14.48,.36,4.61,24.1,0,blue);
 const curb=stoneTex('ChanTuong',15.1,.42);
 attach(world,new T.PlaneGeometry(24.11,.65),curb,58.231,.532,-14.48,pi/2,false);
 W.box(58.299,4.65,-14.48,.65,.17,24.3,0,0x844239);
 cube(58.02,-14.48,.21,12.01);
 for(let z of [-23.8,-18.7,-12.7,-7.4]){
  W.box(58.19,2.18,z,.079,1.66,1.12,0,0x97aeb9);
  for(let s of [-1,1]){
   W.box(58.24,2.18,z+s*.515,.066,1.68,.074,0,white);
   W.box(58.245,2.18+s*.792,z,.067,.073,1.085,0,white);
  }
  W.box(58.25,2.18,z,.05,1.6,.046,0,white);
 }
 for(let z of [-21.94,-14.88,-5.98]){
  W.rod(58.285,2.44,z,.058,4.45,.058,0,0x9e4637);
  W.rod(58.261,2.43,z-.243,.041,4.36,.041,0,0xe1e2dd);
 }
 for(let z of [-23.85,-7.43]){
  W.box(58.473,1.296,z,.401,.67,1.037,0,0xf3f0e4);
  for(let j=0;j<8;j++)W.box(58.684,1.116+j*.044,z+.24,.025,.021,.316,0,iron);
  W.rod(58.69,1.29,z-.187,.264,.038,.264,0,0x6c7674,0,pi/2);
  for(let k=0;k<11;k++)W.box(58.715,1.29+(k-5)*.04,z-.187,.025,.012,.49,0,0xd4d8cb);
  cube(58.5,z,.23,.52)
 }
 for(let j=0;j<3;j++)W.box(59.36, .31+j*.068,-22.37+j*.282,2.4,.22+j*.14,.302,0,0x323435);
 W.box(59.358,.442,-20.89,2.4,.535,1.58,0,0x333438);
 for(let z of [-20.04,-22.69]){W.box(59.38,.447,z,2.4,.561,.138,0,black);cube(59.38,z,1.2,.069)}
 for(let z of [-17.75,-17.028]){
  W.box(58.746,.716,z,.588,.974,.572,0,0x11603e);W.box(58.76,1.198,z,.68,.074,.62,0,0x178253);
  for(let d of [-1,1])W.rod(58.56,.319,z+d*.244,.086,.05,.086,0,black,pi/2);
  cube(58.736,z,.314,.312)
 }
 // Soft roof shade and a red safety post at the shelter entrance.
 W.rod(67.67,.661,-27.1,.142,1.086,.142,0,0xa63335);
 W.rod(67.67,1.215,-27.1,.151,.104,.151,0,0xb9433b);
 cube(67.67,-27.1,.143,.143);
 // Span two open vaults without closing the approach to the field.
 for(let b=0;b<2;b++){
  const x=61.98+b*6.6;
  for(let j=0;j<18;j++){
   const t=(j-8.5)*.062;
   W.box(x+6.17*Math.sin(t),-1.61+6.17*Math.cos(t),-31.03,.395,.078,7.39,0,0x79a5ab,0,-t)
  }
  for(let z of [-27.7,-31.06,-34.4]){
   for(let j=0;j<12;j++){
    const t=(j-5.5)*.093;
    W.box(x+6.115*Math.sin(t),-1.632+6.115*Math.cos(t),z,.577,.08,.078,0,0x57696a,0,-t)
   }
   for(let s of [-1,1]){
    const a=x+s*3.03;
    W.rod(a,1.91,z,.076,3.84,.076,0,iron);cube(a,z,.077,.077);
    W.beam([a,2.62,z],[a-s*.97,4.067,z],.036,iron)
   }
  }
 }
 for(let i=0;i<8;i++){
  const x=59+i*1.12;
  W.rod(x,.715,-27.24,.032,1,.032,0,iron);
  for(let h of [.53,1.08])W.box(x+.56,h,-27.24,1.125,.045,.045,0,0x79888a)
 }
 cube(63.48,-27.24,4.52,.05);
 plantSquare(local,world,B,W,solid,cube);
 courtEdges(local,world,B,W,solid,cube,addWalk);
 B.finish();W.finish();
}
// Root buttresses, off-axis trunks and branching sprays. Stable variations
// are shared between each LOD with the same origin and collision envelope.
function plantSquare(local,world,B,W,solid,cube){
 const seed=randomSource(242217),grain=bark(T),leaves=leafSpray(T,'leaf');
 const foliage=new T.MeshLambertMaterial({map:leaves,alphaTest:.4,side:T.DoubleSide});
 const twigs=new T.CylinderGeometry(.61,1,1,6,1,true);
 const instanceMesh=new T.CylinderGeometry(.69,1,1,12,3);
 const skin=instanceMesh.attributes.position;
 for(let j=0;j<skin.count;j++){
  const a=Math.atan2(skin.getX(j),skin.getZ(j)),t=skin.getY(j);
  const k=1+.1*Math.sin(5*a+2*t)+.07*Math.sin(3*a-2*t);
  skin.setXYZ(j,skin.getX(j)*k,t,skin.getZ(j)*k)
 }
 instanceMesh.computeVertexNormals();
 const leafgeo=new T.PlaneGeometry(1,1);
 const under=new T.MeshLambertMaterial({map:leafSpray(T,'bush'),side:T.DoubleSide,alphaTest:.39});
 const ring=(b,x,z,r,h)=>{
   const s=b.batch(new T.CylinderGeometry(1,1,1,28));
   s(x,.235+h/2,z,r,h,r,0,0x695541);
   const edge=b.batch(new T.TorusGeometry(r,.055,5,40));
   edge(x,.23+h,z,1,1,1,0,0xab9c85,pi/2);
 };
 function tree(g,b,c,x,z,k,lean=0){
  const lod=new T.LOD();lod.name='A4 · Cây sân trong';g.add(lod);lod.position.set(x,.24,z);
  c(x,z,k*.55,k*.55);
  const salt=seed()*1e8;
  for(let l=0;l<3;l++){
   const rnd=randomSource(salt),group=new T.Group(),batch=batches(group);group.scale.setScalar(k);
   lod.addLevel(group,[0,29,64][l],.12);
   const limb=batch.batch(instanceMesh,grain),twig=batch.batch(twigs,grain),spray=batch.batch(leafgeo,foliage,true);
   const stick=(p,q,r,col=0xdad6c8)=>batch.beam(p,q,r,col,r<.166?twig:limb);
   const central=x===7.84;
   if(central&&l<2){
    for(let i=0;i<4;i++){
     const y=1.11+i*.273;
     stick([.11,y,-.04*i],[.12+Math.sin(2*i)*.214,y+.238,-.29+.35*Math.sin(i)],.091,0x887355)
    }
   }
   const trunk=central?[[0,0,0],[.085,.93,-.041],[.131,2.02,-.157],[-.07,3.7,-.684],[-.33,5.31,-1.09]]:
     [[0,0,0],[.16,.86,.02],[lean*.43,2.75,-.1],[lean,4.17,.09],[lean+.18,5.64,-.21]];
   for(let i=0;i<4;i++)stick(trunk[i],trunk[i+1],(central?[.296,.278,.234,.172]:[.54,.404,.329,.226])[i]);
   for(let i=0;i<16;i++){
    const t=i*.393,h=(central?.82:1.14)+rnd()*(central?.91:2.08),r=(central?.53:.82)+rnd()*.28;
    if(l<2){
     const pt=central?[.177*Math.sin(t)+.09,.59,.186*Math.cos(t)-.04]:[.31*Math.sin(t)+.12,.79,.325*Math.cos(t)];
     stick([r*Math.sin(t),-.085,r*Math.cos(t)],pt,.082+rnd()*.054);
     stick(pt,central?[.096,h,-.12*h]:[.16*Math.sin(t)+lean*.37,h,.16*Math.cos(t)],.089)
    }else rnd()
   }
   for(let j=0;j<10;j++){
    const a=j*2.4,r=(j<6?2.18+rnd()*.63:1.36)*(central?.754:1);
    const joint=[lean+Math.sin(a+.263)*r*.54,(central?3.65:3.64)+rnd()*.897+j*.092,Math.cos(a+.263)*r*.54-(central?.702:0)];
    const end=[lean+Math.sin(a)*r,(central?4.14:4.48)+rnd()*.71+j*.205,Math.cos(a)*r*(central?.73:1)-(central?.71:0)];
    stick(trunk[central?(j<7?3:4):(j<4?2:3)],joint,central?.092:.121);stick(joint,end,.078);
    for(let i=0;i<4;i++){
     const t=a+.9*i-.95;
     const tip=[end[0]+Math.sin(t)*.82,end[1]+.55+rnd()*.83,end[2]+Math.cos(t)*.82];
     if(central)tip[2]=Math.min(tip[2],.56);
     if(l<2)stick(end,tip,.058);
     for(let m=0;m<6;m++){
      const w=1.73+.87*rnd(),y=tip[1]+rnd()*1.12-1.05,rx=2.68*rnd(),rz=rnd()*pi;
      const f=[1.21,1.4,1.53][l]*(central?.956:1);
      if(m<[5,3,1][l])spray(tip[0]+.39*Math.sin(m),y,tip[2]+.39*Math.cos(m),w*f,w*f,1,t+m*1.23,[0xbad19b,0x9fbe91,0xdbe4aa,0xabc293][j%4],rx,rz)
     }
    }
    if(!l&&k>1&&j%3===0)for(let i=0;i<3;i++){
      const q=[joint[0]-.1+i*.048,joint[1]-.564,joint[2]+.018*i];
      stick(joint,q,.009,0x7b5738);stick(q,[q[0]+.128-.056*i,q[1]-.19-.14*i,q[2]+.023],.006,0x937751)
    }
   }
   batch.finish();
  }
 }
 tree(local,B,solid,-8.08,13.19,1.08,-.61);
 tree(local,B,solid,7.84,11.92,.925,.26);
 tree(world,W,cube,63.18,-25.79,1.01,-.35);
 tree(world,W,cube,66.32,-9.42,.852,.38);
 const bushes=B.batch(leafgeo,under),ground=W.batch(leafgeo,under);
 function shrub(batch,x,z,r,h){
  for(let i=0;i<36;i++){
   const a=i*2.4,t=r*Math.sqrt(seed()),s=.56+seed()*.48;
   batch(x+t*Math.cos(a),.42+h*seed(),z+t*Math.sin(a),s,s,1,a,0xcad293,seed()*1.4);
  }
 }
 ring(B,7.84,11.92,1.055,.064);shrub(bushes,7.84,11.92,.95,.43);
 solid(7.84,11.92,.982,.982);
 shrub(bushes,-9.4,14.31,.85,.58);shrub(ground,66.36,-9.37,.815,.25);
 ring(W,63.18,-25.79,1.01,.115);shrub(ground,63.18,-25.79,.71,.253);
  // Broad leaves between the foreground banyan and the returning gallery (242 / 229).
 const bladeMap=map(256,512,c=>{
   const rand=randomSource(318);
   const base=c.createLinearGradient(0,0,256,0);
   for(const [a,b]of [[0,'#365d25'],[.32,'#507e33'],[.49,'#4d742c'],[.50,'#96ac5a'],[.52,'#60843a'],[1,'#41642a']])base.addColorStop(a,b);
   c.fillStyle=base;c.fillRect(0,0,256,512);
   for(let i=0;i<150;i++){
    c.strokeStyle=i%2?'#deee921c':'#131c0036';c.lineWidth=.56+rand()*1.46;
    c.beginPath();c.moveTo(127,i*4);c.lineTo((i%2)*256,i*4-54-rand()*22);c.stroke()
   }
 });
 const blade=new T.BufferGeometry(),pt=[],idx=[],uv=[];
 for(let i=0;i<=13;i++){
   const t=i/13,w=.5*(.053+.947*Math.pow(Math.sin(Math.PI*t),.63)),q=i*3;
   for(const j of [-1,0,1]){
    pt.push(j*w,t*1.36-.49*t*t-.23*t**7+.11*Math.abs(j)*w+.028*j*Math.sin(17*t),t);
    uv.push((j+1)*.5,t)
   }
   if(i)for(let j=q;j<q+2;j++)idx.push(j-3,j,j+1,j-3,j+1,j-2)
 }
 blade.setAttribute('position',new T.Float32BufferAttribute(pt,3));
 blade.setAttribute('uv',new T.Float32BufferAttribute(uv,2));blade.setIndex(idx);blade.computeVertexNormals();
 const green=B.batch(blade,new T.MeshLambertMaterial({name:'Lá bản rộng',map:bladeMap,side:T.DoubleSide,emissive:0x081405}));
 const stalks=B.batch(new T.CylinderGeometry(.63,1,1,8));
 const rand=randomSource(229242);
 for(const [x,z,h] of [[-1.17,13.93,1.82],[-.72,14.4,1.23],[-1.63,14.43,1.19]]){
  solid(x,z,.177,.17);
  for(let i=0;i<14;i++){
   const a=2.4*i+1.6*h,d=.05+.17*rand(),t=.58*rand()+.83;
   const tip=[x+d*Math.sin(a),.26+h*(.47+.033*i),z+d*Math.cos(a)];
   B.beam([x,.232,z],tip,.026,0x5a652e,stalks);
   green(...tip,h*.229*t,h*(.285+.025*i),h*(.773-.035*i),a,i%2?0xbbbfa8:0xf9f9d5,i<5?.15:-.14,(rand()-.5)*.32)
  }
 }
 shrub(bushes,-2.74,13.996,.778,.944);
 shrub(bushes,-1.58,13.752,.541,.754);
 solid(-2.74,14,.65,.53);
 const soil=stoneTex('BeTong',3.57,1.52);soil.color.setHex(0x97aa69);
 plane(local,-9.73,.251,16.7,14.7,6.38,soil);
 for(let n=0;n<72;n++){
  const x=-16.65+n*.192;
  bushes(x,.29,13.53+.113*Math.sin(n*.194),.28,.16,1,n*.91,0xb5b964);
 }
 function bench(b,c,x,z,m,back=true){
   b.box(x,.711,z,1.98,.106,.452,0,m);
   for(let a of [x-.678,x+.678]){
     b.box(a,.456,z,.143,.43,.351,0,m);
     b.box(a,.284,z,.24,.096,.53,0,m);
     if(back)b.box(a,.842,z+.183,.118,.76,.116,0,m,.14);
   }
   if(back)b.box(x,1.091,z+.24,1.97,.36,.097,0,m,.132);
   c(x,z,1,.295);
 }
 function table(b,c,x,z,col){
  b.box(x,1.018,z,1.88,.103,.835,0,col);
  for(let a of [x-.539,x+.539])b.box(a,.63,z,.159,.714,.596,0,col);
  c(x,z,.95,.418);
  for(let s of [-1,1])bench(b,c,x,z+s*.953,col,s===1)
 }
 bench(B,solid,-12.06,13.38,0xeee4d1);
 table(B,solid,-12,16.55,0xe9e3d5);
 table(B,solid,-5.65,16.76,0x895b45);
 bench(B,solid,-2.83,15.04,0x815749);
 table(W,cube,65.16,-6.29,0xdedbc8);
 const umbrella=W.batch(new T.CylinderGeometry(.085,1,1,10));
 W.rod(65.16,1.53,-6.29,.038,2.58,.038,0,iron);
 umbrella(65.16,2.721,-6.29,1.83,.44,1.83,0,0x7baabf);
 umbrella(65.16,2.971,-6.29,.543,.153,.543,0,0x5080af);
 const leaflets=W.batch(new T.SphereGeometry(1,5,3));
 W.rod(59.41,1.15,-23.59,.145,1.8,.145,0,0x907b63);
 W.rod(59.41,.526,-23.59,.19,.58,.19,0,white);cube(59.41,-23.59,.18,.18);
 for(let i=0;i<11;i++){
  const a=i*2.4,len=1.02+seed()*.32;
  const pos=u=>[59.41+len*u*Math.sin(a),1.99+Math.sin(3.53*u)*.61+(i%3-1)*u*.57,-23.59+len*u*Math.cos(a)];
  for(let j=0;j<13;j++){
   const p=pos(j/13),q=pos((j+1)/13);
   W.beam(p,q,.014,0x708439);
   for(let s of [-1,1]){
    const d=s*.173*Math.sin(j*pi/13);
    const height=.35*Math.sin((j+1)*pi/15);
    leaflets(p[0]+d*.5*Math.cos(a),p[1]-.48*height,p[2]-d*.5*Math.sin(a),.029,height*.69,.016,a,j%2?0x536b33:0x68883f,-.32,.57*s)
   }
  }
 }
 // Small leaf litter in shaded areas only.
 const leaf=B.batch(new T.CircleGeometry(1,6),new T.MeshLambertMaterial({side:T.DoubleSide}),false);
 for(let i=0;i<252;i++){
   const x=(i%2?9:-8)+(seed()-.5)*10,z=8+seed()*6;
   leaf(x,.239,z,.021+seed()*.017,.068,1,seed()*6.28,[0x67412b,0x745138,0xb3935c,0xc7b295][i%4],-pi/2);
 }
}

function courtEdges(local,world,B,W,solid,cube,addWalk){
 // The east opening and its pair of green bins are seen at the start of 217.
 for(let z of [-17.75,-17.028]){
  const logo=map(320,340,c=>{
   c.fillStyle='#10613d';c.fillRect(0,0,320,340);
   c.strokeStyle='#f8faef';c.lineWidth=7;
   c.beginPath();c.arc(160,77,57,0,2*pi);c.stroke();
   c.fillStyle='white';c.fillRect(138,58,44,53);c.fillRect(130,44,60,10);
   letter(c,'HÃY BỎ RÁC',160,196,43,302,'white');
   letter(c,'VÀO THÙNG',160,261,43,302,'white');
  });
  face(world,59.043,.831,z,.344,.36,logo,pi/2)
 }
 for(let s of [-1,1]){
  W.box(58.214,1.98,-20.915+s*.414,.067,2.58,.806,0,0xe0e3de);
  W.box(58.262,2.41,-20.915+s*.422,.063,1.46,.687,0,0x9dafb1);
  W.box(58.317,1.68,-20.915+s*.079,.046,.338,.035,0,iron);
 }
 B.box(-13.675,.702,7.074,.521,.85,.492,0,0x165338);
 B.box(-13.675,1.151,7.074,.552,.057,.528,0,0x22634a,-.123);
 for(let a of [-1,1])B.rod(-13.675+a*.204,.326,6.927,.083,.068,.083,0,black,0,pi/2);
 solid(-13.675,7.074,.291,.3);
 for(let side of [-1,1]){
  for(let j=0;j<3;j++){
   const x=side*(5.25+j*3.5)-.89;
   B.box(x,3.276,4.871,.538,.176,.033,0,0x214780);
   B.box(x,3.274,4.896,.358,.023,.009,0,0xb9cfdf);
   for(let a of [-1,1])B.box(x+.128*a,1.87,4.933,.029,.189,.034,0,iron);
  }
 }
 // White transverse gallery and turquoise window frames opposite H1.
 for(let j=0;j<2;j++){
  const h=j*4.18;
  W.box(61.55,h+2.1,3.518,17,4.06,.548,0,0xd3e0e1);
  W.box(61.55,h+.305,2.84,17,.31,1.24,0,white);
  for(let a=0;a<8;a++){
   const x=54.16+a*2.089;
   W.box(x,h+2.23,3.218,1.41,1.955,.246,0,0x20404a);
   for(let s of [-1,1])W.box(x+.315*s,h+2.23,3.06,.555,1.77,.044,0,0x588a8b);
   W.box(x,h+2.79,3.04,1.39,.07,.06,0,0x263c42)
  }
  for(let a=0;a<5;a++){
   const x=53.07+a*4.18;
   W.box(x,h+2.27,2.195,.31,4.12,.31,0,white);
   if(!j)cube(x,2.195,.16,.16);
  }
 }
 addWalk(world,61.55,2.84,8.5,.62,.46);
 cube(61.55,3.55,8.5,.276);
 cube(63.18,-25.79,.907,.907);
 solid(-8.08,13.19,.799,.698);
 // Contact strips and inset fascia at the base of the opposite raised path.
 B.box(6.37,.204,15.166,11.21,.201,1.66,0,0x656663);
 addWalk(local,6.37,15.21,5.61,.897,.41);
 for(let x of [1.06,6.37,11.73])B.box(x,4.112,15.19,.321,.412,1.62,0,0xcedde5);
 const blade=new T.BufferGeometry();
 blade.setAttribute('position',new T.Float32BufferAttribute([-.32,-1,0,.32,-1,0,-.63,.16,.13,.63,.16,.13,-.44,.82,.38,.44,.82,.38,0,1.23,.91],3));
 blade.setIndex([0,1,3,0,3,2,2,3,5,2,5,4,4,5,6]);blade.computeVertexNormals();
 const gr=B.batch(blade,new T.MeshLambertMaterial({side:T.DoubleSide}));
 const r=randomSource(734);
 for(let i=0;i<534;i++){
  const u=r()*2*pi,dist=.29+r()*.736;
  gr(7.84+dist*Math.sin(u),.466+r()*.125,11.92+dist*Math.cos(u),.061,.134+r()*.19,.175,u,[0x3b6521,0x275620,0x5c792d][i%3],r()*.56)
 }
}
