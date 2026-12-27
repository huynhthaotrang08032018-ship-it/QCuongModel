// Snapshot the same authored transforms used in WebGL. Static scene and stadium seating, without sky and HUD.
async function bakeProbe(post){
 qa.goto('nxin');sceneEffectsTime=-Infinity;tick(performance.now());scene.updateMatrixWorld(true);
 const out={batches:[],textures:{},materials:{},geometry:{},cameras:{...parkingAngles,...Object.fromEntries(Object.entries(pitchViews).map(([k,[p,t,f]])=>[k,[p,t,f,'Sân bóng']]))}};
 const verts=(a,n)=>a?Array.from({length:a.count},(_,i)=>[a.getX(i),a.getY(i),...n===3?[a.getZ(i)]:[]]):null;
 const sections=[['00 · Trạm soát vé',scene.getObjectByName('Nhà xe 1')],...parkingHall.children.map(g=>[g.name,g]),
 ['07 · Cây ở trạm',gatePlot],['08 · Căn tin Chị Cương',scene.getObjectByName('Căn tin Chị Cương')],
 ['09 · Cửa bên H1',sideCourt[0]],['10 · Lối vòm H1',sideCourt[1]],
 ['11 · Tầng trên',scene.getObjectByName('H1 · Tầng trên')],['12 · Khối đế',scene.getObjectByName('H1 · Khối đế')],
 ['13 · Vườn H1',scene.getObjectByName('H1 · Lễ trao bằng năm 2026')],
 ['15 · Sân và khán đài',fg],
 ['16 · Trung tâm Học liệu',REG.find(r=>r.n==='TT Học liệu').obj],
 ['17 · B6',REG.find(r=>r.n==='B6').obj],
 ['18 · A4',REG.find(r=>r.n==='A4').obj]];
 for(const [section,root] of sections){
  if(!root)throw Error(section);
  if(root===fg){qa.goto('flyh1');tick(performance.now());scene.updateMatrixWorld(true)}
  if(root===sideCourt[0]){qa.goto('nxtile');tick(performance.now());scene.updateMatrixWorld(true)}
  root.visible=true;
  root.traverse(o=>{if(o.userData.adjust&&o.userData.rangeCounts)o.count=o.userData.rangeCounts[0];if(o.isLOD)o.levels.forEach(({object},i)=>object.visible=i===0)});
  root.traverseVisible(m=>{
    if(!m.isMesh)return;
    const g=m.geometry;if(!g.attributes.position||m.isInstancedMesh&&!m.count)return;
    const source=Array.isArray(m.material)?m.material:[m.material];
    const placement=[];
    for(let i=0;i<(m.isInstancedMesh?m.count:1);i++){
     const a=new THREE.Matrix4(),c=new THREE.Color();
     if(m.isInstancedMesh){m.getMatrixAt(i,a);if(m.instanceColor)m.getColorAt(i,c)}
     a.premultiply(m.matrixWorld);
     placement.push([a.toArray(),c.toArray()])
    }
    if(!placement.length)return;
    if(!out.geometry[g.id])out.geometry[g.id]={p:verts(g.attributes.position,3),uv:verts(g.attributes.uv,2),colors:verts(g.attributes.color,3),indices:g.index?Array.from(g.index.array):null,groups:g.groups};
    for(const mat of source){
     if(out.materials[mat.id])continue;
     const t=mat.map||mat.alphaMap;let tex=null;
     if(t?.image?.width&&t?.image.height){
      tex=t.id;
      try{
       if(!out.textures[tex]){
        const canvas=document.createElement('canvas');canvas.width=Math.min(t.image.width,2048);canvas.height=Math.min(t.image.height,2048);
        canvas.getContext('2d').drawImage(t.image,0,0,canvas.width,canvas.height);
        out.textures[tex]=t.name&&t.image.src?.includes('/nha-xe/')?'local:'+t.name:canvas.toDataURL('image/png')
       }
      }catch(e){tex=null}
     }
     out.materials[mat.id]={normal:mat.normalMap?.name||null,roughMap:mat.roughnessMap?.name||null,name:mat.name||m.name||g.type,rough:mat.roughness??.84,metal:mat.metalness??0,color:mat.color?.toArray()||[1,1,1],tex,repeat:t?.repeat.toArray(),flip:t?.flipY,alpha:mat.alphaTest>0||mat.transparent}
    }
    const roof=m.parent?.name==='Khán đài · Mái và khối giữa';
    out.batches.push({section:roof?'19 · Mái khán đài':section,name:roof?m.name:section.slice(0,2)>="07"?source[0].name||m.name||g.type:m.name||source[0].name||g.type,id:g.id,mat:source.map(a=>String(a.id)),placement});
  })
 }
 await post('groups.json',out);await post('done',{})
}
