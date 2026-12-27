// Metres, relative to A4. Positive u leaves the gallery. Positive v faces Gate A.
const c=Math.cos(35*Math.PI/180),s=Math.sin(35*Math.PI/180),x0=354/3.8,z0=-71/3.8;
export const uv=(x,z)=>[(x-x0)*c+(z-z0)*s,(z-z0)*c-(x-x0)*s];
export const point=(u,v)=>({x:x0+c*u-s*v,z:z0+s*u+c*v});
export const towerBase=[8.85,37.25],towerRadius=6.35;
// The pad meets the old footpath at a larger curved kerb. Both polylines
// use identical samples, including the shared vertex at the UV seam.
export function roundTowerApron(data){
 const {x,z}=point(...towerBase),cx=x*3.8+1024,cy=z*3.8+600,r=towerRadius*3.8;
 const ax=1281.554,bx=1355.38,base=668.85;
 return data.map(poly=>poly.map(ring=>{
  const a=ring.findIndex(([x,y])=>x===ax&&y===base),b=ring.findIndex(([x,y])=>x===bx&&y===base);
  if(a<0||b<0)return ring;
  const arc=[];
  for(let j=0;j<81;j++){
   const t=Math.PI*j/80,u=cx+r*Math.cos(t),v=cy+r*Math.sin(t);
   if(v>base&&v>653+Math.sqrt(Math.max(0,900-(u-1307)**2)))arc.push([u,v])
  }
  const rem=ring.filter(([u,v])=>u<=ax||u>=bx||v<base||v>684||u<arc.at(-1)[0]);
  return rem.flatMap(p=>p[0]===bx&&p[1]===base?(a>b&&a-b<90?[p,...arc]:[...arc.slice().reverse(),p]):[p])
 }))
}
export const bounds=[14.21,37.65,-4.74,37.25];
export const inExit=(x,z,pad=0)=>{
 const [u,v]=uv(x,z);return u>bounds[0]-pad&&u<bounds[1]+pad&&v>bounds[2]-pad&&v<bounds[3]+pad
};
// Both kerbs are polylines. The turning radius is sampled only along curved parts.
export const west=[[16.42,-4.74],[16.42,1.8],[16.81,2.78],[18.3,3.61],[18.94,4.17],[19.27,4.7],[19.4,5.32],[19.4,20.29],[19.45,21.3],[20.72,29.2],[20.79,31.64],[20.65,32.35],[20.2,32.99],[19.29,33.48],[14.21,34.97]];
export const east=[[32.1,-4.74],[32.1,28.64],[32.2,29.19],[32.5,29.68],[33,30.05],[33.52,30.23],[37.65,30.32]];
export const westRing=[[14.21,-4.74],...west],eastRing=[[37.65,-4.74],...east];
export const roadRing=[...west,[14.21,37.25],[37.65,37.25],...east.slice().reverse()];
export const palmBeds=[[15.11,3.53],[17.47,13.27],[17.47,18.96],[17.47,23.99],[17.47,29.61]];
export const shadeBeds=[[15.08,19.17],[14.99,22],[15.04,27]];
export const pots=[[16.18,3.72],[18.6,13.36],[18.6,19.24],[18.59,24.27],[18.55,29.89],[35.62,1.49],[33.06,16.42],[33.06,24.72]];
export function isDrive(x,z){
 const [u,v]=uv(x,z);
 const at=(ring,def)=>{
  for(let i=1;i<ring.length;i++)if(v<=ring[i][1]){
   const [a,b]=ring[i-1],[d,e]=ring[i];return a+(d-a)*(v-b)/(e-b)
  }
  return def
 };
 return u>=at(west,14.21)&&u<=at(east,37.65)
}
// Split only the few original paving triangles crossing the new perimeter.
// Output the pieces outside the rectangle. No overlay on the old mesh.
export function trimStreet(positions,indices){
 const verts=[],ind=[],uvs=[],cache=new Map();
 const q=[];
 for(let i=0;i<positions.length;i+=3){
  const x=positions[i],z=positions[i+2];
  q.push([...uv(x,z),x,z,i/3])
 }
 const emit=ring=>{
  if(ring.length<3)return;
  const ids=ring.map(([u,v,x,z,n])=>{
   if(n!==undefined&&cache.has(n))return cache.get(n);
   const id=verts.length/3;
   if(n!==undefined)cache.set(n,id);
   verts.push(x,positions[1],z);uvs.push(x,-z);
   return id
  });
  for(let k=2;k<ids.length;k++){
   const a=ring[0],b=ring[k-1],d=ring[k];
   if(Math.abs((b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]))>1e-8)ind.push(ids[0],ids[k-1],ids[k])
  }
 };
 for(let i=0;i<indices.length;i+=3){
  let p=[q[indices[i]],q[indices[i+1]],q[indices[i+2]]];
  if(bounds.some((d,k)=>p.every(a=>(a[k>>1]-d)*(k%2?1:-1)>=0))){emit(p);continue}
  for(let k=0;k<4&&p.length;k++){
   const a=k>>1,d=bounds[k],inside=[],out=[];
   for(let j=0;j<p.length;j++){
    const e=p[j],f=p[(j+1)%p.length],ok=(e[a]-d)*(k%2?-1:1)>=0;
    (ok?inside:out).push(e);
    if(ok!==((f[a]-d)*(k%2?-1:1)>=0)){
     const t=(d-e[a])/(f[a]-e[a]),v=e.slice(0,4).map((x,n)=>x+(f[n]-x)*t);inside.push(v);out.push(v)
    }
   }
   emit(out);p=inside;
  }
 }
 return {verts,ind,uvs}
}
