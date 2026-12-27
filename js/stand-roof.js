// Measured in the same frame as the playing field. U increases to the left in the aerial photograph.
import * as T from 'three';
import {batches,attach,map} from './court-craft.js';
import {randomSource} from './garden-utils.js';
const steel=0x6e8186,edge=0xbacfc9,white=0xdde3e1;
const group=(p,n)=>{const g=new T.Group();g.name=n;p.add(g);return g};
let panelMat;
function panel(){
 if(panelMat)return panelMat;
 const rnd=randomSource(7499);
 const t=map(512,512,(ctx,n)=>{
  for(let i=0;i<16;i++){
    const x=i*32;
    ctx.fillStyle=['#deeeeb','#dceae7','#dbece8','#d9e9e6'][i%4];ctx.fillRect(x,0,32,n);
    ctx.fillStyle='#adc9c4';ctx.fillRect(x,0,3,n);ctx.fillStyle='#f4ffff';ctx.fillRect(x+3,0,4,n);
    for(let j=0;j<5;j++){ctx.fillStyle='#839599';ctx.fillRect(x+3,32+j*96,2,2)}
  }
  for(let i=0;i<6000;i++){ctx.fillStyle='rgba(71,79,77,.085)';ctx.fillRect(rnd()*n,rnd()*n,1,1+rnd()*8)}
 });
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;
 return panelMat=new T.MeshStandardMaterial({name:'Tôn xanh ngọc · khán đài',map:t,bumpMap:t,bumpScale:.015,side:T.DoubleSide,roughness:.53,metalness:.055});
}
// Continuous curved profile with a folded drip edge. UV widths use the same panel pitch for every span.
function shell(g,name,x0,x1,profile,tint){
 const p=[],uv=[],c=[],ind=[];
 let len=0;
 for(let i=0;i<profile.length;i++){
  const [z,y]=profile[i];
  if(i)len+=Math.hypot(y-profile[i-1][1],z-profile[i-1][0]);
  for(const x of [x0,x1]){
   p.push(x,y,z);uv.push(x/4,len/5);c.push(...new T.Color(tint).toArray())
  }
  if(i){const a=i*2;ind.push(a-2,a,a-1,a-1,a,a+1)}
 }
 const geo=new T.BufferGeometry();
 for(const [k,v,d] of [['position',p,3],['uv',uv,2],['color',c,3]])geo.setAttribute(k,new T.Float32BufferAttribute(v,d));
 geo.setIndex(ind);geo.computeVertexNormals();const mat=panel();mat.vertexColors=true;
 const m=attach(g,geo,mat,0,0,0);m.name=name;return m
}
function keepOppositeRoof(model){
 // The source GLB batches both stand roofs. Keep both short sheets over the far end.
 const m=model.getObjectByName('Roof');
 if(!m)throw Error('Missing pitch roof');
 const g=m.geometry,p=g.getAttribute('position'),a=g.index;
 const saved=[];
 for(let i=0;i<(a?a.count:p.count);i+=3){
   const face=[i,i+1,i+2].map(k=>a?a.getX(k):k);
   if(face.every(k=>p.getZ(k)>0))saved.push(...face)
 }
 if(saved.length!==72)throw Error('Unexpected pitch mesh');
 g.setIndex(saved);
 // The old roof ties rose through the sheet. Seat them under the new pitch.
 const frame=model.getObjectByName('Galvanised_steel');
 if(frame){
  const p=frame.geometry.attributes.position;
  for(let k=0;k<p.count;k++){
   const z=-p.getZ(k)*.8, y=p.getY(k)*.8+.19;
   if(z>27&&y>8.4){
    const t=Math.min(1,(y-8.4)/1.16);
    p.setY(k,(8.4+t*(9.315-.006*(z-28)-8.4)-.19)/.8)
   }
  }
  p.needsUpdate=true;frame.geometry.computeVertexNormals();frame.geometry.computeBoundingSphere()
 }
}
export function standRoof(fg,model,addCol){
 keepOppositeRoof(model);
 const g=group(fg,'Khán đài · Mái và khối giữa'),b=batches(g);
 const {beam}=b;
 const box=(x,y,z,w,h,d,color,rx=0)=>b.box(x,y,z,w,h,d,0,color,rx);
 const h=z=>9.42-(z-28)*.006;
 // Re-seat the original insignia below the drip edge. The flat old edge was behind the curved return.
 for(const [name,u,span] of [['Artwork_logos',16.76,4.25],['University_lettering',-27.38,5.42]]){
   const m=model.getObjectByName(name);
   if(!m)continue;
   const p=m.geometry.attributes.position;
   for(let i=0;i<p.count;i++){
     const y=p.getY(i)*.8+.19,v=-p.getZ(i)*.8;
     if(y>7.5&&v>28.12&&v<28.24){
       p.setY(i,p.getY(i)-1.24/.8);p.setZ(i,p.getZ(i)+2.919/.8);
     }
   }
   p.needsUpdate=true;m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox();
   box(u,6.855,25.36,span,1.07,.134,0xe4ecec);
   for(const sign of [-1,1])box(u+sign*span*.412,7.414,25.373,.07,.31,.11,steel);
 }
 // Retain the concrete risers, seat coordinates, signage and original stair clearances.
 const deck=[[25.24,7.52],[25.24,7.72],[26.05,8.36],[27.3,9.16],[28.23,h(28.23)],[41.48,h(41.48)],[41.48,9.11]];
 for(const [x0,x1,n] of [[-35,-16.6,'Tây'],[4.76,24.85,'Đông']]){
  shell(g,'Cánh '+n,x0,x1,deck,0xc6e4de);
  box((x0+x1)/2,7.59,25.22,x1-x0,.16,.13,0x69908c);
  // Close the end of the cantilever and seat each truss on a continuous rear beam.
  box((x0+x1)/2,7.867,28.77,x1-x0,.182,.328,0x90a7a8);
  for(const end of [x0+.057,x1-.057]){
   beam([end,7.679,25.32],[end,7.9,28.82],.088,steel);
   beam([end,7.9,28.82],[end,8.83,27.286],.075,steel)
  }
  for(let i=0;i<=6;i++){
   const x=x0+.08+(x1-x0-.16)*i/6;
   beam([x,7.54,25.28],[x,7.81,28.48],.065,steel);
   beam([x,7.63,25.47],[x,9.146,27.54],.064,steel);
   for(let j=0;j<4;j++)beam([x,7.55+j*.056,25.56+.64*j],[x,8.07+.319*j,25.89+.56*j],.034,edge)
  }
 }
 shell(g,'Dải giữa phía sau',-16.6,4.76,[[31,h(31)],[41.48,h(41.48)],[41.48,9.11]],0xc6e4de);
 // The central window and the slatted returns float clear of the two active stairways.
 const cx=-6.65,front=26.96;
 box(cx,4.67,28.85,17.84,.33,3.74,0x9aa9ad);
 box(cx,5.15,front,17.84,.79,.23,white);
 const window=b.batch(new T.BoxGeometry(),new T.MeshStandardMaterial({name:'Kính phòng khán đài',metalness:.12,roughness:.21,color:0x2f4852}));
 window(cx,7.422,27.69,17.68,3.88,.2);
 box(cx,7.21,27.527,.059,3.4,.087,0x62818c);
 box(cx,9.548,front,17.91,.51,.34,0x879b9c);
 for(const s of [-1,1]){
   const x=cx+s*6.33;
   box(x,7.337,27.38,5.03,3.69,.16,0x1d3f64);
   for(let j=0;j<8;j++){
    box(x,5.68+j*.463,27.04,5.01,.112,.577,0x7291ab,.123)
   }
   box(cx+8.839*s,7.186,29.75,.283,5,5.77,0xc4cece);
   for(let dx of [3.77,8.77])box(cx+s*dx,7.223,front,.239,4.49,.52,0xcedcdb);
   if(s===1)for(let dy of [5.54,8.87])box(cx,dy,27.15,7.25,.096,.19,steel);
   for(let k=1;k<=3;k++)box(cx+s*k*1.02,7.17,27.53,.059,3.41,.087,0x62818c);
   beam([cx+s*8.74,2.91,30.04],[cx+s*8.74,4.566,27.563],.074,steel);
   box(cx+s*8.74,3.45,30.04,.299,2.52,.44,0xb9c4c6);
   addCol(fg,cx+s*8.74,30.04,.15,.22,{lo:2.18,hi:4.69,press:true});
 }
 // Soffit above the walkable landing. Its underside stays above standing head height.
 addCol(fg,cx,28.85,8.92,1.87,{lo:4.505,hi:10.8,press:true});
 shell(g,'Mái nhô giữa',-16.63,4.79,[[26.12,10.53],[26.12,10.79],[32.53,11.14],[36.85,9.36]],0xcdeae2);
 for(let s of [-1,1]){
  const x=-5.92+s*10.314;
  box(x,9.824,29.887,.21,1.55,6.2,0xa3c2bc);
  for(let j=0;j<5;j++)beam([x,9.28,27.13+j],[x,10.65,28.13+j],.059,steel)
 }
 for(let z of [26.25,28.26,30.27,32.3])box(-5.92,10.503+(z-26.12)*.055,z,21.28,.204,.154,steel);
 // Tie the exposed lintel into the two end piers and into the rear landing.
 for(const side of [-1,1]){
   const x=cx+8.739*side;
   box(x,9.908,29.73,.233,1.493,5.68,0xbbcbca);
   beam([x,9.29,27.54],[cx+9.632*side,10.44,26.48],.079,steel);
   beam([x,8.83,31.9],[cx+9.632*side,10.646,30.28],.068,steel)
 }
 // The oblique frame shows the narrow back of the support line on the raised roof.
 // Keep the far face open where no lettering can be resolved in the source.
 const spine=32.44,datum=11.145;
 for(let i=0;i<8;i++){
   const u=-16.15+i*2.907;
   box(u,datum+.678,spine,.099,1.443,.099,steel);
   box(u,datum+.011,spine,.296,.066,.308,edge);
   beam([u,datum+1.15,spine],[u,datum-.045,spine-1.073],.054,edge);
 }
 for(const dy of [.28,1.15])box(-5.975,datum+dy,spine+.058,20.55,.071,.069,edge);
 // One folded gutter on the existing parking eave, without a second roof above the tiled walkway.
 box(-42.76,3.475,26.784,16.034,.18,.126,0x7baba9);
 for(const u of [-38.04,-41.28,-44.52,-47.76]){
  box(u,3.343,26.811,.069,.069,.354,0x637e84);
  beam([u,3.033,26.813],[u,3.393,27.23],.022,steel)
 }
 // Reuse one alpha-tested marking sheet for the secondary practice pitches.
 // Each pitch is transverse to the existing eleven-a-side strip.
 const markings=map(2048,1024,(ctx,w,h)=>{
   ctx.scale(w/76.8,h/36.36);
   ctx.strokeStyle='#ffffff';ctx.lineWidth=.101;
   for(let i=0;i<3;i++){
     const cx=(i+.5)*25.6;
     ctx.beginPath();ctx.rect(cx-12.05,.56,24.1,35.24);
     ctx.moveTo(cx-12.05,18.18);ctx.lineTo(cx+12.05,18.18);
     if(i!==1){ctx.moveTo(cx+3.84,18.18);ctx.arc(cx,18.18,3.84,0,2*Math.PI)}
     for(const z of [.56,35.8]){
       const dz=z<1?1:-1;
       ctx.rect(cx-7.34,z,14.68,5.21*dz);
       ctx.rect(cx-3.95,z,7.90,2.02*dz);
     }
     ctx.stroke();
   }
 });
 markings.colorSpace=T.NoColorSpace;
 const markingsMat=new T.MeshStandardMaterial({name:'Vạch sân tập',color:0xe7ebcd,alphaMap:markings,transparent:true,opacity:.86,alphaTest:.03,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,roughness:.95});
 const lines=attach(g,new T.PlaneGeometry(76.8,36.36).rotateX(-Math.PI/2),markingsMat,-5,.211,0);
 lines.name='Vạch sân ngang';lines.castShadow=false;lines.receiveShadow=true;
 b.finish();
 return g
}
