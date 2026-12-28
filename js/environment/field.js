// Photogrammetry sources and licences in textures/real/SOURCES.md.
import * as T from 'three';
import {instances,randomSource,canvasMap} from '../garden-utils.js';
const maps=new Map(),loader=new T.TextureLoader(),pending=[];
export async function fieldReady(){
 const status=await Promise.all(pending);
 return status.every(Boolean);
}
export function scan(name,u=1,v=u,gltf=false){
 const key=[name,u,v,gltf].join('/');
 if(!maps.has(key)){
  let resolve;
  pending.push(new Promise(done=>{resolve=done}));
  const t=loader.load('textures/real/'+name+'.webp',()=>resolve(true),undefined,
    ()=>{console.warn('Không tải được vật liệu '+name);resolve(false)});
  t.name='DThU_'+name;
  if(!/-[nra]$/.test(name))t.colorSpace=T.SRGBColorSpace;
  t.flipY=!gltf;t.anisotropy=gltf?2:4;
  if(!gltf)t.wrapS=t.wrapT=T.RepeatWrapping;
  t.repeat.set(u,v);
  maps.set(key,t);
 }
 return maps.get(key);
}

// Add real aggregate in metres while retaining the surveyed slab joints, drains,
// markings, existing bump maps and canopy shadows. Y-up planar surfaces only.
export function weathered(mat,name,metres,strength,relief){
 const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 const albedo=scan(name),detail=scan(name+'-n');
 const avg=name==='stone'?'.259':'.110';
 mat.customProgramCacheKey=()=>[key,'field-v1',name,metres,strength,relief].join('_');
 mat.onBeforeCompile=function(s,r){
  previous.call(this,s,r);
  s.uniforms.fieldAlbedo={value:albedo};
  s.uniforms.fieldDetail={value:detail};
  s.vertexShader='varying vec2 fieldUV;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 blockPosition=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      blockPosition=instanceMatrix*blockPosition;
    #endif
    fieldUV=(modelMatrix*blockPosition).xz*vec2(1.,-1.)/${metres.toFixed(3)};
    #include <project_vertex>`);
  s.fragmentShader='varying vec2 fieldUV;\nuniform sampler2D fieldAlbedo,fieldDetail;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec3 aggregateScan=texture2D(fieldAlbedo,fieldUV).rgb;
    float roughStone=dot(aggregateScan,vec3(.24,.68,.08))/${avg};
    diffuseColor.rgb*=mix(1.,clamp(roughStone,.28,1.85),${strength});`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec2 fieldBump=texture2D(fieldDetail,fieldUV).rg*2.-1.;
    vec3 fieldN=(viewMatrix*vec4(fieldBump.x,0.,-fieldBump.y,0.)).xyz;
    normal=normalize(normal+fieldN*${relief});`);
 };
}

export async function loadPlants(gltfLoader){
 try{
  const {scene}=await gltfLoader.loadAsync('models/campus-understory.glb');
  return scene;
 }catch(error){console.warn('Không tải được cây bụi',error);return null}
}

export function gardenFloor(scene,source,trees,gate,paving,courtHeight,mobile){
 if(!source)return ()=>{};
 const group=new T.Group();
 group.name='Thảm thực vật · H1 và Địa Cầu';group.userData.noGround=true;scene.add(group);
 const rnd=randomSource(80626),clock={value:0},batches={},materials={},cells=[];
 // Wind phase follows the planting position. Roots stay fixed in the turf.
 function foliage(type){
  const get=s=>scan(type+s,1,1,true);
  const m=new T.MeshStandardMaterial({map:get(''),alphaMap:get('-a'),alphaTest:.43,
   normalMap:type==='grass'||mobile?null:get('-n'),normalScale:new T.Vector2(.45,.45),
   roughness:.83,side:T.DoubleSide});
  m.onBeforeCompile=s=>{
   s.uniforms.breezeSec=clock;
   s.vertexShader='uniform float breezeSec;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float phase=dot(instanceMatrix[3].xz,vec2(.59,.31));
    float wind=.058*sin(breezeSec*1.48+phase)+.021*cos(breezeSec*3.2+phase*1.2);
    transformed.xz+=vec2(wind,.42*wind)*max(position.y,0.)*smoothstep(.0,.09,position.y);`);
  };
  return m;
 }
 function cell(range){
  return mesh=>{cells.push([mesh,range+mesh.boundingSphere.radius])};
 }
 function place(kind,x,z,size){
  if(!batches[kind]){
   const type=kind.replace(/\d/g,''),geo=source.getObjectByName(kind).geometry;
   const mat=materials[type]??=foliage(type);
   batches[kind]=instances(T,group,geo,mat,{cell:24,name:kind,
    onCreate:cell(type==='grass'?15:type==='fern'?31:21)});
  }
  batches[kind](x,-.003,z,size,size*(.89+.18*rnd()),size,rnd()*6.283,
    [0xe1e4c6,0xc7dab9,0xf8eed2,0xf5f6e0][Math.floor(4*rnd())]);
 }
 const shade=canvasMap(T,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#271f0bd9');g.addColorStop(.46,'#1a1a1066');g.addColorStop(1,'#1f251700');
  c.fillStyle=g;c.fillRect(0,0,64,64);
 });
 const shadow=instances(T,group,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
  new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.64}),
  {name:'Bóng gốc cây',cell:24,onCreate:cell(29)});
 const planted=[];
 function clear(x,z,r){
  if(Math.hypot((x-4.96)/4.28,(z+18.68)/4.48)<1.14+r/4.28)return false;
  if(planted.some(p=>Math.hypot(p.x-x,p.z-z)<r+p.r))return false;
  for(let i=0;i<=8;i++){
   const a=x+(i?r*Math.cos(i*.7854):0),b=z+(i?r*Math.sin(i*.7854):0);
   if(gate.height(a,b)!=null||courtHeight(a,b)>.01||paving.paved(a*3.8+1024,b*3.8+600))return false;
  }
  return true;
 }
 for(const tree of trees){
  const {x,z}=tree;
  const west=x>-8&&x<22&&z>-30&&z<-5;
  if(!west&&!(x>33&&x<73&&z>28&&z<59))continue;
  const start=rnd()*6.283;
  for(let i=0;i<10;i++){
   const angle=start+i*2.4,d=.69+rnd()*.67;
   const a=x+d*Math.cos(angle),b=z+d*Math.sin(angle);
   const r=i<2?.48:i<4?.27:.16;
   if(!clear(a,b,r))continue;
   if(i<4){
    const variant=i===0?'fern0':i===1?'fern2':i===2?'fern3':(west?'flower0':'flower1');
    place(variant,a,b,i>2?1.34:.75+.22*rnd());
    shadow(a,.011,b,r*2.5,1,r*2.5);
   }else{
    for(let k=0;k<9;k++){
     const u=rnd()*6.283,f=rnd()*.1;
     place(['grass5','grass8','grass10'][k%3],a+f*Math.cos(u),b+f*Math.sin(u),.8+rnd()*.6);
    }
   }
   planted.push({x:a,z:b,r});
  }
 }
 for(const b of Object.values(batches))b.finish();
 shadow.finish();
 group.userData.clumps=planted.length;
 return (camera,t)=>{
  clock.value=t;
  for(const [mesh,d] of cells)mesh.visible=mesh.boundingSphere.center.distanceToSquared(camera.position)<d*d*(mobile?.5:1);
 };
}
