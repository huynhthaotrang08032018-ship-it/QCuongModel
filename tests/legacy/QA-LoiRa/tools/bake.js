// Snapshot the same authored transforms used in WebGL. No sky, people or HUD.
async function bakeProbe(post){
 qa.goto('ra4phai');sceneEffectsTime=-Infinity;tick(performance.now());scene.updateMatrixWorld(true);
 const out={batches:[],textures:{},materials:{},geometry:{},cameras:exitAngles};
 const verts=(a,n)=>a?Array.from({length:a.count},(_,i)=>[a.getX(i),a.getY(i),...n===3?[a.getZ(i)]:[]]):null;
 const gallery=scene.children.find(m=>Math.abs(m.position.x-X(1345.713))<.001&&Math.abs(m.position.z-Z(616.915))<.001);
 const sections=[['01 · Sảnh A4',scene.getObjectByName('A4')],['02 · Sân trong',scene.getObjectByName('Lối vào A4')],['03 · Lối ra A4',scene.getObjectByName('Đường từ A4')],['04 · Cau',scene.getObjectByName('Cau cảnh')],['05 · Cánh hành lang',gallery],['06 · Tháp kính',A1T.A1Tower],['07 · Dãy đối diện',REG.find(r=>r.n==='A2').obj]];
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
     const [u,v]=exitUV(a.elements[12],a.elements[14]);
     if(section.startsWith('04')&&![[15.11,3.53],[17.84,12.24],[17.84,18.96],[17.84,25.41],[17.84,31.44],[33.42,4.1],[33.42,12.57],[33.42,20.65],[33.42,27.35]].some(([x,z])=>Math.hypot(x-u,z-v)<.55))continue;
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
        const canvas=document.createElement('canvas');canvas.width=Math.min(t.image.width,1024);canvas.height=Math.min(t.image.height,1024);
        canvas.getContext('2d').drawImage(t.image,0,0,canvas.width,canvas.height);
        out.textures[tex]=canvas.toDataURL('image/png')
       }
      }catch(e){tex=null}
     }
     out.materials[mat.id]={name:mat.name||m.name||g.type,rough:mat.roughness??.84,metal:mat.metalness??0,color:mat.color?.toArray()||[1,1,1],tex,repeat:t?.repeat.toArray(),flip:t?.flipY,alpha:mat.alphaTest>0||mat.transparent}
    }
    out.batches.push({section,name:m.name||source[0].name||g.type,id:g.id,mat:source.map(a=>String(a.id)),placement})
  })
 }
 await post('groups.json',out);await post('done',{})
}
