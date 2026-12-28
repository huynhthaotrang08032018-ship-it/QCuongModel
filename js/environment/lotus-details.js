import * as T from 'three';
import {scan} from './field.js';
import {randomSource} from '../garden-utils.js';
import {attach} from '../court-craft.js';
const {PI,sin,cos,pow}=Math,TAU=PI*2;

// The pond in front of H1 has vertically split rocks with blunt, stepped
// shoulders. A separate seed protects the original positions of garden plants.
export function rockGarden(batch){
 const skin=new T.MeshStandardMaterial({map:scan('crag'),normalMap:scan('crag-n'),
  normalScale:new T.Vector2(.84,.84),roughnessMap:scan('crag-r'),roughness:.97,vertexColors:true});
 skin.onBeforeCompile=s=>{
  s.vertexShader='varying float wetLine;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   wetLine=(modelMatrix*instanceMatrix*vec4(position,1.)).y;`);
  s.fragmentShader='varying float wetLine;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float mineral=dot(diffuseColor.rgb,vec3(.27,.61,.12));
   vec3 surface=mix(vec3(mineral),diffuseColor.rgb,.20)*1.14;
   float moss=1.-smoothstep(.42,.645,wetLine+.06*sin(vMapUv.x*35.+mineral*7.));
   diffuseColor.rgb=surface*mix(vec3(.98,.99,1.),vec3(.45,.57,.23),moss);`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(.26,roughnessFactor,smoothstep(.44,.61,wetLine));`);
 };
 return [0,1,2].map(k=>{
  const seed=randomSource(2300+k),geo=new T.BufferGeometry(),p=[],uv=[],idx=[],col=[];
  const N=36,levels=[0,.07,.14,.23,.32,.38,.46,.53,.61,.67,.71,.78,.86,.91,.95,.98,1];
  const rock=(a,t)=>{
   const q=a+.115*sin(t*6+k)+k;
   const terrace=.089*Math.floor(t*4.3+.4*cos(3*q+k));
   const neck=1.036-.218*t-terrace-.10*sin(5*t)+.123*cos(q*3+k*t);
   const ridge=.085*sin(q*7)+.068*cos(11*q+t*3)+.055*sin(15*q+2*t);
   const split=.168*pow(.5+.5*cos(6*q+1.5*k),7);
   const edge=t>.84?1-.61*pow((t-.84)/.16,1.42):1;
   const scale=Math.max(.105,(neck+ridge-split)*edge);
   const y=t+Math.min(t,.2)*(.109*sin(q*3+k)+.094*sin(q*7+t*5)+.115*(seed()-.5));
   return [sin(a)*scale+.112*sin(t*5+k),y,cos(a)*scale+.122*t,split];
  };
  for(const [j,t] of levels.entries()){
   let first;
   for(let i=0;i<=N;i++){
    const a=i*TAU/N;
    const v=i===N?first:rock(a,t);
    if(!i)first=v;
    const [x,y,z,shadow]=v;
    p.push(x,y,z);uv.push(i*3/N,y*2.28);
    const ao=(.67+.38*t)*(1-1.84*shadow);
    col.push(ao,ao,ao);
    if(j&&i){const b=j*(N+1)+i;idx.push(b-N-2,b-N-1,b,b-N-2,b,b-1)}
   }
  }
  const last=p.length/3-1;
  for(let i=1;i<N-1;i++){idx.push(last-N,last-N+i,last-N+i+1);idx.push(0,i+1,i)}
  for(const [name,arr,n] of [['position',p,3],['color',col,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,n));
  geo.setIndex(idx);geo.computeVertexNormals();
  const n=geo.attributes.normal,vec=new T.Vector3(),other=new T.Vector3();
  for(let j=0;j<levels.length;j++){
   const b=j*(N+1);
   vec.fromBufferAttribute(n,b).add(other.fromBufferAttribute(n,b+N)).normalize();
   for(const i of [b,b+N])n.setXYZ(i,vec.x,vec.y,vec.z);
  }
  return batch(geo,skin);
 });
}

// Radial ribs rise from a central depression and curl at the rim.
export function leafGeometry(){
 const p=[],uv=[],col=[],idx=[],N=48,R=7;
 p.push(0,0,0);uv.push(.5,.5);col.push(.75,.82,.64);
 for(let i=1;i<=R;i++){
  const f=i/R;
  for(let j=0;j<N;j++){
   const a=j*TAU/N;
   const r=f*(1+.031*sin(5*a)+.039*cos(a*7));
   const h=.156*f*f+pow(f,4)*(.119*sin(3*a)+.046*sin(7*a))+.018*cos(16*a)*f;
   p.push(r*sin(a),h,r*cos(a));uv.push(.5+.46*r*sin(a),.5+.46*r*cos(a));
   const light=.91+.062*cos(16*a)+.056*f;
   col.push(light,light,light);
   const b=1+(i-1)*N+j,c=1+(i-1)*N+(j+1)%N;
   if(i===1)idx.push(0,b,c);else idx.push(b-N,b,c,c,c-N,b-N);
  }
 }
 const geo=new T.BufferGeometry();
 for(const [name,arr,n] of [['position',p,3],['color',col,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,n));
 geo.setIndex(idx);geo.computeVertexNormals();return geo;
}

export function petalGeometry(){
 const p=[],col=[],idx=[];
 for(let j=0;j<=8;j++){
  const t=j/8,w=.026+.97*pow(sin(PI*pow(t,.83)),.71);
  for(let i=0;i<=4;i++){
   const f=i*.5-1;
   p.push(w*f,2*t-1,-.41*f*f*w-.46*t*t);
   col.push(1,1-.56*t*t,1-.22*t);
   const b=p.length/3-1;
   if(i&&j)idx.push(b-6,b-5,b,b-6,b,b-1);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}

// Koi follow the outer water channel. This avoids the central stone massif
// and the deep cut-out in the retaining wall facing the entrance.
export function pondFish(group,point){
 const fish=[],tailParts=[];
 for(let i=0;i<3;i++){
  const f=new T.Group();f.name='Cá chép '+(i+1);group.add(f);
  const mat=new T.MeshStandardMaterial({color:[0xe58921,0xc9782c,0xe9933d][i],roughness:.61});
  const body=new T.SphereGeometry(1,14,9),v=body.attributes.position;
  for(let j=0;j<v.count;j++){
   const z=v.getZ(j),k=.92+.47*z;
   v.setXYZ(j,v.getX(j)*.057*k,v.getY(j)*.051*k,.182*z);
  }
  body.computeVertexNormals();attach(f,body,mat,0,0,0,0,false);
  const finmat=new T.MeshLambertMaterial({color:0xdb8128,side:T.DoubleSide});
  const tail=new T.BufferGeometry();
  tail.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,.082,-.118,0,0,-.095,0,-.07,-.122],3));
  tail.setIndex([0,1,2,0,2,3]);tail.computeVertexNormals();
  tailParts.push(attach(f,tail,finmat,0,0,-.137,0,false));
  for(const s of [-1,1]){
   const fin=new T.CircleGeometry(1,7).rotateX(-PI/2);
   attach(f,fin,finmat,.058*s,.013,.017,-s*.48,false).scale.set(.024,1,.052);
  }
  f.scale.setScalar([1,.83,.73][i]);fish.push(f);
 }
 return t=>fish.forEach((f,i)=>{
  const a=t*.168+i*TAU/3+.11*sin(.42*t+i);
  const d=.811+.028*cos(3*a+i),[x,z]=point(a,d),[nx,nz]=point(a+.012,d);
  f.position.set(x,.344+.014*cos(6*a),z);
  f.rotation.y=Math.atan2(nx-x,nz-z)+.046*sin(t*5.3+i);
  tailParts[i].rotation.y=.49*sin(t*7.41+i);
 });
}
