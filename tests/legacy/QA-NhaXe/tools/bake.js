// Snapshot the same authored transforms used in WebGL. No sky, people or HUD.
async function bakeProbe(post){
 qa.goto('nxin');sceneEffectsTime=-Infinity;tick(performance.now());scene.updateMatrixWorld(true);
 const out={batches:[],textures:{},materials:{},geometry:{},cameras:parkingAngles};
 const verts=(a,n)=>a?Array.from({length:a.count},(_,i)=>[a.getX(i),a.getY(i),...n===3?[a.getZ(i)]:[]]):null;
 const sections=[['00 · Trạm soát vé',scene.getObjectByName('Nhà xe 1')],...parkingHall.children.map(g=>[g.name,g])];
 for(const [section,root] of sections){
  if(!root)throw Error(section);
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
     const t=mat.map;let tex=null;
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
    out.batches.push({section,name:m.name||source[0].name||g.type,id:g.id,mat:source.map(a=>String(a.id)),placement});
  })
 }
 await post('groups.json',out);await post('done',{})
}
