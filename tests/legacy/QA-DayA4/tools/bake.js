// Snapshot the same authored transforms used in WebGL. No sky, people or HUD.
async function bakeProbe(post){
 qa.goto('ra4hien');sceneEffectsTime=-Infinity;tick(performance.now());scene.updateMatrixWorld(true);
 const out={batches:[],textures:{},materials:{},geometry:{},cameras:{...a4Angles,...exitAngles}};
 const verts=(a,n)=>a?Array.from({length:a.count},(_,i)=>[a.getX(i),a.getY(i),...n===3?[a.getZ(i)]:[]]):null;
 const gallery=scene.children.find(m=>Math.abs(m.position.x-X(1345.713))<.001&&Math.abs(m.position.z-Z(616.915))<.001);
 const sections=[['01 · Sảnh A4',scene.getObjectByName('A4')],['02 · Sân trong',scene.getObjectByName('Lối vào A4')],['03 · Lối ra A4',scene.getObjectByName('Đường từ A4')],['04 · Cau',scene.getObjectByName('Cau cảnh')],['05 · Cánh hành lang',gallery],['06 · Tháp kính',A1T.A1Tower],['07 · Dãy đối diện',REG.find(r=>r.n==='A2').obj],['09 · Cánh nhà sau mái',builtWings[B.findIndex(o=>o.skin==='wing')].g],['10 · Sân và mái phía thang',scene.getObjectByName('Khoảng sân H1 và A4')]];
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
     if(section.startsWith('04')&&![[15.11,3.53],[17.47,13.27],[17.47,18.96],[17.47,23.99],[17.47,29.61],[33.42,4.1],[33.42,12.57],[33.42,20.65],[33.42,27.35]].some(([x,z])=>Math.hypot(x-u,z-v)<.55))continue;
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
    const label=g.type==='CylinderGeometry'&&g.parameters?.radialSegments===5?'Cành con':source[0].name||m.name;
    const spec=section.startsWith('03')&&['Cành con','Lá kép · chồi non','Vỏ thân cây','Cỏ gốc cau','Gạch kê gốc cau','Lá rụng'].includes(label);
    const seeds=[[16.18,3.72],[18.6,13.36],[18.6,19.24],[18.59,24.27],[18.55,29.89],[35.62,1.49],[33.06,16.42],[33.06,24.72],[18.91,32.59],[15.424,19.17],[14.99,22],[15.04,27],[15.11,3.53],[17.47,13.27],[17.47,18.96],[17.47,23.99],[17.47,29.61],[33.42,4.1],[33.42,12.57],[33.42,20.65],[33.42,27.35]];
    const names=['Chậu 1','Chậu 2','Chậu 3','Chậu 4','Chậu 5','Chậu 6','Chậu 7','Chậu 8','Chậu đỏ','Cây chống cọc','Cây sau cọc','Cây cuối hành lang'];
    const bins={};
    if(spec){
     for(const [matrix,color]of placement){
      const [u,v]=exitUV(matrix[12],matrix[14]);
      let closest=1.75,code='Vỉa hè';
      seeds.forEach(([a,b],i)=>{
        const d=Math.hypot(u-a,v-b);
        if(d<closest){closest=d;code=names[i]||('Cau '+(i-11))}
      });
      (bins[code+' · '+label]??=[]).push([matrix,color])
     }
    }else bins[m.name||source[0].name||g.type]=placement;
    for(const [name,points]of Object.entries(bins))
     out.batches.push({section,name,id:g.id,mat:source.map(a=>String(a.id)),placement:points});
  })
 }
 await post('groups.json',out);await post('done',{})
}
