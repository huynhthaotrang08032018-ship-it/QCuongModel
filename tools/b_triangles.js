// Development only. Insert inside main.js after shadeB.
;(()=>{
 scene.updateMatrixWorld(true);
 const out=[],pos=new THREE.Vector3(), mat=new THREE.Matrix4(),all=[];
 const keep=o=>/^(B[12345] ·|Giảng đường B|Cửa hàng tiện lợi|Mái che bên|Bãi xe B2|Sân lưới B1|Bồn cây dãy B)/.test(o.name)||o===REG.find(r=>r.n==='B1').obj;
 for(const group of scene.children.filter(keep)){
   let n=out.length;
   group.traverse(o=>{
     if(!o.isMesh||o.userData.skipBake||o.name==='Dãy B · mesh'||o.material.transparent||o.material.alphaTest>.1)return;
     const geo=o.geometry,p=geo.attributes.position,index=geo.index;
     const cnt=o.isInstancedMesh?o.count:1;
     for(let j=0;j<cnt;j++){
       if(o.isInstancedMesh){o.getMatrixAt(j,mat);mat.premultiply(o.matrixWorld)}else mat.copy(o.matrixWorld);
       const a=out.length;
       for(let i=0;i<(index?index.count:p.count);i++){
         pos.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(mat);
         out.push(pos.x,pos.y,pos.z);
       }
     }
   });
   all.push([group.name,(out.length-n)/9]);
 }

 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([new Float32Array(out)],{type:'application/octet-stream'}));
 link.download='triangles.bin';link.textContent='Xuất bề mặt dãy B';
 link.style.cssText='position:fixed;z-index:2147483647;left:20px;top:50%;background:white;color:black;padding:1em;pointer-events:auto';
 document.body.append(link);console.table(all);
})();
