import * as T from 'three';
import {randomSource} from '../garden-utils.js';

// Each ribbon starts at the waterline, coats the rim, then falls under
// gravity. Time of flight is also the second texture coordinate.
export function spillways(parent,levels,water){
 const random=randomSource(852),p=[],uv=[],indices=[],clock={value:0},day={value:1};
 const radii=[];
 levels.forEach(([r,y],level)=>{
  const end=level?levels[level-1][1]-.029:.141;
  const count=[39,26,16][level],duration=Math.sqrt(2*(y-end)/9.81);
  const speed=[.48,.43,.37][level];
  radii.push(r+.025+speed*duration);
  for(let i=0;i<count;i++){
   const theta=(i+.5*random())*2*Math.PI/count,phase=3*random();
   const spread=(.018+random()*.034)/r,flow=speed*(.86+.28*random());
   for(let j=-1;j<=10;j++){
    const t=Math.max(0,j/10),dt=t*duration;
    const radius=j<0?r*.91:r+.025+flow*dt;
    const elev=j<0?y-.028:y+.006-4.905*dt*dt;
    for(const side of [-1,1]){
     const angle=theta+side*spread*(1-.59*Math.sqrt(t))+.004*Math.sin(t*9+phase);
     p.push(radius*Math.cos(angle),elev,radius*Math.sin(angle));
     uv.push(side,phase+dt);
    }
    if(j<10){const k=p.length/3-2;indices.push(k,k+1,k+3,k,k+3,k+2)}
   }
  }
 });
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
 const material=new T.ShaderMaterial({
  uniforms:{clock,day},side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
  vertexShader:`varying vec2 flow;
    void main(){flow=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 flow;
   uniform float clock,day;
   void main(){
    float t=flow.y-clock;
    float a=sin(t*43.+flow.x*2.3)+.65*sin(t*83.-flow.x*6.);
    float rim=pow(abs(flow.x),3.);
    float foam=smoothstep(.73,1.59,a);
    vec3 light=mix(vec3(.22,.48,.52),vec3(1.28,1.41,1.48),.24+.51*foam+.25*rim);
    gl_FragColor=vec4(light*day,.32+.29*foam+.24*rim);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 const falls=new T.Mesh(geo,material);
 falls.name='Nước tràn · Ba tầng';falls.userData.noGround=true;parent.add(falls);
 // Stone bowls and the pool share one material. Disturb the normals around
 // each impact annulus in local coordinates, including the two side sprays.
 water.onBeforeCompile=s=>{
  s.uniforms.surfaceTime=clock;
  s.vertexShader='varying vec3 bowl;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbowl=position;');
  s.fragmentShader='uniform float surfaceTime;\nvarying vec3 bowl;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec2 pond=bowl.xz;
    float distR=length(pond);
    float fallR=bowl.y<1.?${radii[0].toFixed(3)}:bowl.y<2.?${radii[1].toFixed(3)}:bowl.y<2.6?${radii[2].toFixed(3)}:.124;
    float rad=abs(distR-fallR);
    if(bowl.y<1.)rad=min(rad,abs(length(abs(pond)-vec2(1.215,.178))-.31));
    float impact=exp(-22.*rad);
    float wave=sin(64.*rad-11.*surfaceTime)*exp(-4.*rad);
    float crest=cos(26.*pond.x+5.*surfaceTime)*sin(33.*pond.y-4.*surfaceTime);
    diffuseColor.rgb*=.72+.13*crest+.19*wave;
    diffuseColor.rgb+=vec3(.46,.62,.65)*impact*(.6+.38*crest);
   `)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec2 nXZ=.105*wave*pond/max(distR,.01)+.03*vec2(crest,sin(pond.x*35.+surfaceTime));
    normal=normalize(normal+(viewMatrix*vec4(nXZ.x,0.,nXZ.y,0.)).xyz);
   `);
 };
 return (t,d,el)=>{
  falls.visible=d<37;
  clock.value=t;
  day.value=.145+T.MathUtils.smoothstep(el,-.12,.56)*.855;
 };
}
