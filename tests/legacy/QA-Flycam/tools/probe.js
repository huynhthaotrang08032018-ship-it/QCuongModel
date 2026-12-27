window.qa={
 info(){
  let objects=0,meshes=0,lod=0,instanced=0,instances=0,materials=new Set,tex=new Set,groups={},byType={};
  scene.traverse(o=>{
    objects++;if(o.isLOD)lod++;
    if(!o.isMesh&&!o.isSprite&&!o.isPoints&&!o.isLine)return;
    if(o.isMesh)meshes++;
    if(o.isInstancedMesh){instanced++;instances+=o.count}
    for(let m of [].concat(o.material||[])){materials.add(m);for(let t of Object.values(m))if(t?.isTexture)tex.add(t)}
  });
  for(let m of materials)byType[m.type]=(byType[m.type]||0)+1;
  for(let t of tex){let k=t.image?.width+'x'+t.image?.height;groups[k]=(groups[k]||0)+1}
  const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
  return {objects,meshes,lod,instanced,instances,materials:materials.size,byType,textures:tex.size,groups,colliders:colliders.length,walks:WALKS.length,gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),failures:window.DTHULoad.failures,fonts:[400,700,800].map(i=>document.fonts.check(i+' 32px "Be Vietnam Pro"','ĐẠI HỌC ĐỒNG THÁP')),poi:REG.map(r=>[r.n,r.x,r.z,r.entry])}
 },
 inspect(){
  let out=[];scene.updateMatrixWorld();
  for(let g of scene.children){
    let n=0,tri=0,mats=new Map;
    g.traverse(m=>{if(!m.isMesh)return;n++;let t=(m.geometry.index||m.geometry.attributes.position)?.count/3*(m.isInstancedMesh?m.count:1)||0;tri+=t;let key=m.material?.name||m.material?.color?.getHexString();mats.set(key,(mats.get(key)||0)+t)});
    if(n>8||tri>10000)out.push([g.name,...g.position.toArray().map(Math.round),n,tri,[...mats.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6)])
  }
  return out.sort((a,b)=>b[5]-a[5])
 },
 goto(id){
  if(walk)setWalk(false,true);stopTour();tw=null;setLabels(false);unselect();prepareView(id);
  if(typeof pitchViews==='undefined'&&['flyseat','flylobby'].includes(id)){
   controls.minDistance=3;controls.maxPolarAngle=Math.PI*.64
  }
  if(window.matchBaseline&&id==='h1upper')controls.maxPolarAngle=Math.PI*.918;
  camera.position.set(...V[id][0]);controls.target.set(...V[id][1]);framePreset(id,camera.position,controls.target);
  controls.autoRotate=false;controls.update();renderer.shadowMap.needsUpdate=true
 },
 render(id){
  if(id)this.goto(id);
  tick(performance.now()+100);
  const result={pos:camera.position.toArray(),target:controls.target.toArray(),fov:camera.fov,hour,pr:renderer.getPixelRatio(),...renderer.info.render};
  return [result,renderer.domElement.toDataURL('image/jpeg',.966)]
 },
 run(){
  this.goto('condao');wb.click();
  const routes=[];
  for(const id of ['Cổng B','B2','B5','Nhà để xe 1','Căn tin Chị Cương','H1','Hồ sen','A1','NHÀ KHÁT VỌNG']){
    const r=id==='Hồ sen'?{n:id,entry:{x:11.5,z:-14}}:REG.find(e=>e.n===id);
    if(id!=='Cổng B'&&(!r||!navTo(r))){routes.push([id,'no route']);continue}
    const points=nav.pts.slice();let steps=0,tries=0;
    while(nav&&steps++<3200){stepOnFoot(1/30);tries=Math.max(tries,nav?.retry||0)}
    routes.push({id,steps,tries,points,end:me.position.toArray(),status:navt.textContent});
  }
  setWalk(false,true);return routes
 },
 walk(id){
  this.goto(id);setWalk(true,true);if(playerView===2)selectPlayerView();
  let back=this.render();selectPlayerView();selectPlayerView();let eye=this.render();
  setWalk(false,true);return [back,eye]
 },
 async bench(n,id='nxin'){
  this.goto(id);const times=[],calls=[],tri=[];
  for(let i=0;i<n+4;i++){
   await new Promise(requestAnimationFrame);const start=performance.now();
   camera.position.x+=.035;controls.target.x+=.035;tick(start);
   const gl=renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
   if(i>=4){times.push(performance.now()-start);calls.push(renderer.info.render.calls);tri.push(renderer.info.render.triangles)}
  }
  return {times,calls,tri,fps:1000*n/times.reduce((a,b)=>a+b),pr:renderer.getPixelRatio()}
 }
}
V.gatebout=[[-13.54,1.83,97.26],[-12.94,2.12,78.59]];
viewHours.gatebout=14.7;
V.h1walk=[[11.7,1.74,-16.89],[28.6,5.1,-16.84]];viewHours.h1walk=9.47;
V.a1sign=[[37.1,1.75,27.27],[39.4,6,14]];viewHours.a1sign=10.1;
V.lotus=[[8.88,1.3,-16.18],[5.27,.89,-18.02]];viewHours.lotus=9.47;
const perfGroups={};const liveRender=qa.render;
qa.render=function(id){
 const res=liveRender.call(this,id);
 let groups={};
 const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 for(let [i,g] of scene.children.entries()){
   let c=0,t=0,arr=[];
   g.traverseVisible(m=>{
    if(!m.isMesh||m.frustumCulled&&!frustum.intersectsObject(m))return;
    c++;let tri=Math.floor((m.geometry.index||m.geometry.attributes.position)?.count/3*(m.isInstancedMesh?m.count:1)||0);
    t+=tri; arr.push([m.name||m.material.name||m.material.color?.getHexString(),tri])
   });
   if(c>5||t>8000)groups[(REG.find(x=>x.obj===g)?.n||g.name||i)+' '+Math.round(g.position.x)+' '+Math.round(g.position.z)]=[c,t,arr.sort((a,b)=>b[1]-a[1]).slice(0,8)]
 }
 perfGroups[id]=groups;
 return res;
}
qa.geo=()=>({perfGroups,end:colliders.filter(c=>c.x>-35&&c.x<25&&c.z<-29),clearance:landscape.clearance,plants:scene.getObjectByName('Vườn sen và non bộ trước H1').userData.plants,zone:colliders.filter(c=>c.x>-126&&c.x<-5&&c.z>55&&c.z<92),LODs:scene.getObjectByName('H3_KhatVong')?.levels.map(l=>[l.distance,l.object.name])})
for(let [id,view] of Object.entries({canteen:[[-12.7,1.82,-43],[-5,4,-68]],parking:[[-11.8,1.78,-57],[4,3.1,-68]],b5side:[[-11.74,1.66,-49],[-29,4,-54]],endmap:[[-10,74,-48],[-10,0,-61]]})){
 V[id]=view;bViews[id]=view;viewHours[id]=15.2;
}
bViews.gatebout=V.gatebout;
for(let [id,view] of Object.entries({nhaxe1:[[-7.9,1.7,-60.23],[8.3,2.86,-68.39]],canteenfront:[[.39,1.72,-65.79],[-.76,2.88,-57.09]]})){
 V[id]=view;bViews[id]=view;viewHours[id]=14.7;
}
const previousGeo=qa.geo;
qa.geo=()=>{
 const data=previousGeo(),hits=[];
 const solid=(x,z)=>colliders.filter(c=>!c.npc&&(c.lo??0)<1.65&&(c.hi??2)>.18&&c.top===undefined&&pushOut(c,x,z,.4));
 for(const [key,x0,x1,z0,z1] of [['middle',X(975),X(975),78.5,90],['pedestrian',X(GBX)-6.25,X(GBX)-6.25,83.63,87.42],['pond',10.05,10.05,-24.15,-11.9]]){
   for(let i=0;i<=80;i++){
     const x=x0+(x1-x0)*i/80,z=z0+(z1-z0)*i/80,s=solid(x,z);
     if(s.length){hits.push({key,x,z,obstacle:s[0]});break}
   }
 }
 const rows=[];
 scene.traverse(m=>{if(m.userData.rangeCounts)rows.push(m.userData.rangeCounts)});
 data.lodCounts=[0,1,2].map(i=>rows.reduce((s,c)=>s+c[i],0));
 data.tests={hits,hinge:solid(X(GBX)-7.02,Z(925)-.71).length,motor:solid(X(GBX)+1.68,Z(925)-.3).length};
 return data;
};
const a4View=(u,v,h,l,k,dh,angle=53)=> {
 const p=(a,b,y)=>[93.158+.819152*a-.573576*b,y,-18.684+.573576*a+.819152*b];
 return [p(u,v,h),p(l,k,dh),angle,'A4']
};
const a4Angles={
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
for(const [k,v] of Object.entries(a4Angles)){
 courtAngles[k]=v;V[k]=v.slice(0,2);entryViews[k]='A4';h3Lens[k]=v[2];viewHours[k]=11.5
}
const secondaryGeo=qa.geo;
qa.geo=()=>({...secondaryGeo(),near:colliders.filter(c=>c.x>55&&c.x<165&&c.z>-62&&c.z<54&&(!c.lo||c.lo<2))});
const oldRun=qa.run;
qa.run=function(){
 const routes=oldRun.call(this);
 const g=REG.find(x=>x.n==='A4').obj;
 this.goto('a4doc');setWalk(true,true);
 const world=(x,z)=>g.localToWorld(new THREE.Vector3(x,0,z));
 const {hall,gateNX}=qa.parkingTest;const sequences=[
  ...[6.2,-16.2].map(u=>['Khán đài '+u,[19.84,22.86,26.42,27.9,29.6,30.26,32,36,37.82].map(v=>{const [x,y,z]=airSpace(u,v,0);return [x,z]}),true]),
  ...[
   ['NX · Làn vào',[gateNX(1.21,-9),gateNX(1.21,0),gateNX(1.21,5.15),hall(.12,-3.2),hall(.12,4),hall(.12,12),hall(.12,20)]],
   ['NX · Làn ra',[hall(-.6,16.5),hall(-.6,4.05),hall(-.72,1.45),gateNX(-1.2,4.4),gateNX(-1.2,1.28),gateNX(-1.2,-8.55)]],
   ['NX · Phòng',[hall(.22,6.81),hall(-3.71,6.81),hall(-3.71,10.66),hall(-6.03,10.66),hall(-6.03,18.1)]],
   ['NX · Lối gạch',[hall(.12,-3.5),hall(8.12,-3.5),hall(8.12,7),hall(9.12,7)]],
   ['NX · Lối hông',[gateNX(6.32,-8.45),gateNX(6.32,1.03),gateNX(6.12,5.75),hall(1.76,-7.28),hall(8.25,-7.28)]],
   ['NX · Nhìn ra sân',[hall(8.21,-3.35),hall(11.61,-3.35),hall(14.29,-2.67),hall(15.373,-2.67)]]
  ].map(([name,pts])=>[name,pts.map(([x,y,z])=>[x,z]),true]),

 ['H1 · Từ lối gạch vào cửa bên',[[34.21,-40.59],[49.38,-40.59],[49.38,-35.95],[49.38,-32.16],[49.38,-29.53]],true],
 ['H1 · Dọc sân',[[55.12,-35.3],[49.38,-35.3],[39.3,-35.3],[30.4,-35.3]],true],
 ['H1 · Qua gốc cây',[[49.74,-37.75],[52.64,-37.15],[55.43,-37.15],[57.17,-36.5]],true],
 ['NX · Gốc cây và thùng rác',[[6.795,-3.72],[6.68,0],[6.61,3.24],[7.45,4.87]].map(([u,v])=>{let [x,y,z]=gateNX(u,v);return [x,z]}),true],
 ['Ngang mai che',[[28,0],[32.5,0],[37.92,0],[37.92,-4.5]]],
 ['Duoi mai che',[[37.92,-5.82],[37.92,-12],[37.92,-20.2],[37.92,-28.5]]],
 ['Tu sanh A4 ra via he',[[0,5.41],[0,10.78],[8.1,10],[13.8,9.79],[16.36,10.38],[18.97,10.38]]],
 ['254',[[14,10.55],[16.6,10.53],[17.1,6.4],[21.7,6.4],[32.2,6.4],[36.2,6.4]]],
 ['268',[[14,10.55],[16.33,10.55],[16.33,19],[16.33,27],[16.33,32.7],[16.4,36.35]]],
 ...(typeof towerA==="undefined"?[]:[["Sanh thap A1",[[towerA.x+1.23,towerA.z+8.31],[towerA.x+1.23,towerA.z+4.19],[towerA.x+.54,towerA.z+1.84]],true]]),
 ['Ho Con Rua',[[17,10.6],[17,6.55],[20.5,6.55],[20.5,-3],[19.8,-12]]],
 ['242 + 229',[[-17,11.1],[1,11.1],[7.7,10],[13.8,9.7],[18,10.8]]],
 ['lobby',[[0,10.7],[0,7.1],[0,5.38],[0,2.63]]],
 ['stair',[[-14.55,1.15],[-14.55,3.75],[-18.38,3.75],[-18.38,5.67],[-13.85,5.67],[-1.8,5.68]]],
 ['217',[[61.2,-19.5],[61.2,-11.5],[61.2,-4]],true],
 ['roof',[[62,-18.7],[67,-23.6],[69.4,-28.4],[69.4,-34.3]],true]
 ];
 this.foot=[];
 for(const [id,path,absolute] of sequences){
  const pts=path.map(([u,v])=>absolute?new THREE.Vector3(u,0,v):world(u,v));
  const a=pts.shift(),p=me.position;
  nav=null;dest=null;p.copy(a);p.y=JB.g=JB.gt=walkY(p.x,p.z,0);
  const test={id,points:[]};
  for(const end of pts){
    let n=0;
    const err=()=>Math.hypot(end.x-p.x,end.z-p.z);
    keys.KeyW=true;
    while(n++<405 && err()>.084){
      camera.lookAt(camera.position.x+end.x-p.x,camera.position.y,camera.position.z+end.z-p.z);
      stepOnFoot(1/40);
    }
    keys.KeyW=false;stepOnFoot(1/40);
    test.points.push({frames:n,delta:err(),p:p.toArray(),local:g.worldToLocal(p.clone()).toArray(),y:JB.gt});
    if(err()>.13)break;
  }
  test.pass=test.points.length===pts.length&&test.points.every(q=>q.delta<.13)&&(id!=='stair'||JB.gt>4.25);
  this.foot.push(test);
 }
 setWalk(false,true);
 return routes;
}
const streetV=(u,v,h,l,k,dh,angle=53)=>a4View(u,v,h,l,k,dh,angle);
const exitAngles={
 ra4san:streetV(2.9,10.48,1.73,24.3,10.13,1.43,46),
 ra4loi:streetV(12.85,10.68,1.73,38.6,11.8,1.72,49),
 ra4doi:streetV(15.84,11.65,1.73,39,11.21,2.18,46),
 ra4via:streetV(16.43,10.04,1.71,21.53,9.94,-.6,54),
 ra4hien:a4View(18.34318,11.27201,1.73878,26.03952,2.06514,0.85302,35.02158),
 ra4che:a4View(19.03802,10.82755,1.7361,26.24701,1.2343,1.51692,34.93824),
 ra4dinh:a4View(16.15648,11.81987,1.73036,27.84324,9.09595,0.94566,35.38479),
 ra4khung:a4View(31.64,1.51,1.79,38.14,-7.23,2.12,53),
 ra4duoi:a4View(37.92,-2.8,1.68,37.92,-15.72,2.52,57),
 ra4mai:streetV(18.08,10.65,1.73,35.14,-5.12,2.16,46),
 ra4vach:streetV(18.81,9.22,1.71,29.6,-5.19,1.91,48),
 ra4ho:streetV(21.38,7.44,1.78,14.52,-26.5,3.61,42),
 ra4phai:streetV(16.4929,10.6654,1.7679,14.3359,25.5095,3.1315,33.8921),
 ra4cau:streetV(16.4337,13.5414,1.7859,18.147,28.4433,0.6416,33.5593),
 ra4chau:streetV(18.3483,17.4343,1.4646,16.2724,32.29,-4.7337,32.7614),
 ra4thap:streetV(19.901,18.9629,1.7463,17.5122,33.7715,1.5081,34.3817),
 ra4goc:streetV(17.2194,16.9139,1.5841,17.8356,24.8901,-4.1892,33.8081),
 ra4dau:streetV(13.5251,12.3111,1.7804,21.5187,12.6327,1.3979,32.2851),
 ra4cao:streetV(22,65,39,22,0,0,54),
};
for(const [k,v] of Object.entries(exitAngles)){
 courtAngles[k]=v;V[k]=v.slice(0,2);entryViews[k]='A4';h3Lens[k]=v[2];viewHours[k]=9.75
}
const streetTest=qa.run;
qa.run=function(){
 const routes=streetTest.call(this);
 for(const id of ['ra4san','ra4phai']){
  this.goto(id);wb.click();
  if(nav?.street){
   const end=nav.r.entry,w=nav.street,q=me.position;
   let n=0,tries=0;
   while(nav&&n++<2100){promenadeLook();stepOnFoot(1/40);tries=Math.max(tries,nav?.retry||0)}
   const delta=Math.hypot(end.x-q.x,end.z-q.z);
   this.foot.push({id:'Tour '+w,pass:delta<.81&&navt.textContent.includes('Đã tới')&&tries===0,points:[{delta,local:exitUV(q.x,q.z),y:q.y,frames:n,tries,status:navt.textContent}]})
  }
  setWalk(false,true)
 }
 return routes
}
// Keep the same 3 m exclusion radius around both QA lenses. NPCs still
// participate in the normal game, interactive tests and timed benchmark.
const streetPhoto=qa.render;
qa.render=function(id){
 const hold=[];
 if(id?.startsWith('ra4')||id?.startsWith('a4')){
   const [x,y,z]=V[id][0];
   for(const {p} of npcs)if(p.visible&&Math.hypot(p.position.x-x,p.position.z-z,y-1)<3){p.visible=false;hold.push(p)}
 }
 try{return streetPhoto.call(this,id)}finally{for(const p of hold)p.visible=true}
}

// Test every post against the same collision functions used by the player.
const normalTest=qa.info;
qa.info=()=>{
 const check=(u,v)=>{const {x,z}=exitPoint(u,v);return blocked(x,z,.28)};
 const posts=[],lane=[];
 for(let j=0;j<=7;j++){
  const v=-5.345-j*(26.4-.21)/7;
  posts.push(...[36.21,39.61].map(x=>check(x,v)))
 }
 for(let j=0;j<=52;j++)lane.push(!check(37.91,-5.34-j*.5));
 const doors=scene.getObjectByName('A4');
 const hinges=[];doors.traverse(o=>{if(['CanhTrai','CanhPhai'].includes(o.name))hinges.push(o)});
 const entry=exitPoint(0,5.31);updateA4(new THREE.Vector3(entry.x,.65,entry.z));
 const opened=hinges.map(o=>[o.children.length,o.rotation.y]);updateA4(null);
 return {...normalTest(),collisionTests:{posts,lane,opened,closed:hinges.map(o=>o.rotation.y)}}
};
const baseGeo=qa.geo;
qa.geo=()=>({...baseGeo(),newNX:colliders.filter(c=>c.nx),all:colliders.filter(c=>c.x>=-20&&c.x<=95&&c.z<-24),regs:REG.filter(c=>c.x>=-40&&c.x<=100&&c.z<-24).map(r=>[r.n,r.x,r.z])});
{
// Metres, THREE Y up. Positive d points towards the end of the row.
// The hall follows the pitch boundary. The street gate keeps its own bearing.
const nxTheta=54*Math.PI/180;
const nxp=Math.sin(nxTheta),nxq=Math.cos(nxTheta);
const hall=(x,d,h=0)=>[10.18+nxq*(x+7.5)-nxp*d,h,-70.35-nxp*(x+7.5)-nxq*d];
function insideNX(x,z,pad=0){
 const u=nxq*(x-10.18)-nxp*(z+70.35)-7.5,d=-nxp*(x-10.18)-nxq*(z+70.35);
 return (u>-12.7-pad&&u<5.9+pad&&d>3.4-pad&&d<21.8+pad)||
 (u>-5.6-pad&&u<11.1+pad&&d>-8.23-pad&&d<8.4+pad);
}
const gateNX=(x,d,h=0)=>[10.18+Math.cos(1.038)*x+Math.sin(1.038)*d,h,-70.35+Math.sin(1.038)*x-Math.cos(1.038)*d];
const cam=(x,d,y,u,v,h,f,space=hall)=>[space(x,d,y),space(u,v,h),f,'Nhà để xe 1'];
const parkingAngles={
 nxstreet:cam(1.49,-15.09,1.50,1.64,1,2.06,58.25,gateNX),
 nxgrove:cam(6.265,-7.345,1.81,6.83,2.72,.52,53,gateNX),
 nxside:cam(5.17,-8.45,1.85,7.97,2,1.24,50,gateNX),
 nxentrance:cam(1.15,-4.4,1.88,1.15,9,1.81,57,gateNX),
 nxin:cam(.2429,1.9694,1.8193,-1.4768,11.8204,.8403,56.6278),
 nxwide:cam(.3717,1.292,1.7818,-2.9323,10.7305,.8279,56.7879),
 nxcross:cam(.601,.3493,1.832,-6.6016,7.2864,.6196,55.895),
 nxsteel:cam(-.67,.11,1.84,-.75,10,4.46,57),
 nxoffice:cam(-3.97,7.81,1.84,-8.38,13.83,1.84,52),
 nxwalk:[[34.21,1.791,-40.59],[44.21,.695,-40.23],54.4,'H1'],
 nxtile:[[49.93,1.749,-42.488],[49.168,2.17,-31.74],53.06,'H1'],
 nxroot:[[49.74,1.749,-37.75],[57.74,.761,-39.23],54.8,'H1'],
 h1court:[[49.54,1.748,-39.11],[42.16,2.07,-31.46],51.8,'H1'],
 h1upper:[[40.32,1.784,-37.73],[42.86,14.191,-31.92],40.72,'H1'],
 h1curve:[[48.35,1.749,-36.46],[57.97,1.006,-36.81],53.2,'H1'],
 h1lotus:[[16.479,1.64,-27.506],[27.44,2.449,-34.465],51.4,'H1'],
 canteenroad:[[-16.25,1.659,-61.05],[0,3.189,-60.81],52.5,'Căn tin Chị Cương'],
 nxback:cam(.28,14.92,1.85,.27,1,1.74,53)
};
qa.parkingTest={hall,gateNX};for(const [k,v] of Object.entries({...parkingAngles,nxmap:cam(0,5,58,0,5.05,0,48)})){
 if(k!=='nxmap'&&V[k]&&!window.matchBaseline)continue;
 courtAngles[k]=v;V[k]=v.slice(0,2);entryViews[k]=v[3];h3Lens[k]=v[2];viewHours[k]=k==="h1lotus"?10.45:14.7
}
}
const normalResult=qa.info;
qa.info=()=>{
 const r=normalResult();
 const building=scene.getObjectByName('Nhà xe 1 · Gian đỗ');
 if(building){
   const checks={};
   const marked=colliders.filter(c=>c.nx);
   const rig=building.children.find(g=>g.name.startsWith('01'));
   for(const [x,d] of rig.userData.posts){
    const [a,,b]=qa.parkingTest.hall(x,d);
    if(!marked.some(c=>pushOut(c,a,b,.36)))throw new Error("No column collider")
   }
   const instances=[0,0,0],meshLights=[],mats=new Set,tex=new Set;
   building.traverse(o=>{
    if(o.isLOD)checks.roof=o.levels.map(({object,distance})=>[object.name,distance,object.geometry.index.count/3]);
    if(o.userData.rangeCounts)o.userData.rangeCounts.forEach((n,i)=>instances[i]+=n);
    if(o.isMesh){mats.add(o.material);for(const t of Object.values(o.material))if(t?.isTexture)tex.add(t)}
   });
   Object.assign(checks,{instances,posts:rig.userData.posts.length,colliders:marked.length,materials:mats.size,textures:tex.size});
   r.parking=checks;
 }
 const gH=scene.getObjectByName('H1 · Hành lang mái cong');
 if(gH){
   const arr=gH.userData.columns;
   if(!arr.every(([x,z])=>colliders.some(c=>c.h1post&&Math.hypot(c.x-x,c.z-z)<.002&&pushOut(c,x,z,.36))))throw Error('H1 pillar');
   r.h1Columns=arr;r.figures=colliders.filter(c=>c.fig);r.gateposts=colliders.filter(c=>c.gatepost).length;
   for(const c of colliders.filter(c=>c.gatepost||c.fig||c.h1tree||c.gateplant))
     if(!pushOut(c,c.x,c.z,.36))throw Error('side collider');
   const pts=colliders.filter(c=>c.h1post||c.gatepost||c.fig||c.h1tree||c.gateplant||c.nx&&c.hw<.14&&c.hd<.14);
   r.closestGap=Math.min(...pts.flatMap((c,i)=>pts.slice(i+1).map(d=>Math.hypot(c.x-d.x,c.z-d.z)-c.hw-d.hw)));
   if(r.closestGap<0)throw Error('overlapping posts');
   r.checked=pts.length;
 }
 return r
}
if(!V.flyh1)for(let [k,[p,t,f,h]] of Object.entries(airViews)){
 V[k]=[p,t];viewHours[k]=h;h3Lens[k]=f;
}
const record14=qa.inspect;
qa.inspect=function(){
 const detail=[];
 scene.updateMatrixWorld();
 function bounds(g,i){
 const b=new THREE.Box3().setFromObject(g);
 if(!b.isEmpty())detail.push([i,g.name,g.material?.name, ...b.min.toArray().concat(b.max.toArray()).map(x=>+x.toFixed(2)),g.visible]);
 }
 for(const [i,g] of scene.children.entries()){
  bounds(g,i);if(g===fg||Math.hypot(g.position.x-42,g.position.z+17)<4||g.position.x===10.18||g.name.includes("H1"))g.traverse(k=>{if(k.isMesh)bounds(k,i+'.')});
 }
 return {detail,groups:record14.call(this)}
}
for (const [name,p,t,f] of [
 ['courtsoil',airSpace(-18,47,35),airSpace(-18,47.1,0),27],
 ['bsoil',airSpace(-68,97,47),airSpace(-68,97.1,0),35],
 ['leftsoil',airSpace(29,57,43),airSpace(29,57.1,0),39],
 ['portico',airSpace(-45,17.76,2.22),airSpace(-38,29.2,3.74),43],
 ['upStairs',airSpace(-16,29.22,3.6),airSpace(-8.04,33.25,5.4),55],
 ['blueEnd',airSpace(-50.11,24.53,2.12),airSpace(-43,31.3,3.45),58]]){
 V[name]=[p,t];h3Lens[name]=f;viewHours[name]=10.45;
}
