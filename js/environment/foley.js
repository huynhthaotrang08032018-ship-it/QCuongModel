// Local field effects only. Reuse the existing sound switch, volume bus and
// screen-recording mix. No extra downloads or autoplay, no musical samples.
export function campusSound({ctx,g},surface){
 const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
 const data=noise.getChannelData(0);
 let s=0;
 for(let i=0;i<data.length;i++){
  s=s*.91+.09*(2*Math.random()-1);
  data[i]=(Math.random()-.5)*.73+s*1.8;
 }
 const water=ctx.createGain(),pan=ctx.createStereoPanner?.();
 water.gain.value=0;
 if(pan){water.connect(pan);pan.connect(g)}else water.connect(g);
 let lastX,lastZ,lastFoot,next=0,active=false,side=1;
 function noiseBand(type,hz,q,volume,out,time,length,offset){
  const source=ctx.createBufferSource(),eq=ctx.createBiquadFilter(),env=ctx.createGain();
  source.buffer=noise;source.loop=!length;
  eq.type=type;eq.frequency.value=hz;eq.Q.value=q;
  source.connect(eq);eq.connect(env);env.connect(out);
  if(length){
   env.gain.setValueAtTime(0,time);
   env.gain.linearRampToValueAtTime(volume,time+.008);
   env.gain.exponentialRampToValueAtTime(.0001,time+length);
   source.start(time,offset,length);
  }else{
   env.gain.value=volume;
   source.start(time,offset);
  }
 }
 function silence(){
  water.gain.setTargetAtTime(0,ctx.currentTime,.037);
  lastX=undefined;lastFoot=undefined;
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
 return (camera,player,walking,enabled,walkPhase)=>{
  const time=ctx.currentTime;
  if(!enabled||document.hidden||ctx.state!=='running'){
   if(active){silence();active=false}
   return;
  }
  active=true;
  const v=camera.position,dx=56.68-v.x,dz=50.72-v.z,range=Math.hypot(dx,dz,v.y-1.4);
  if(time>=next){
   next=time+.08;
   const volume=Math.max(0,1-range/17)**2*.35;
   if(volume>0&&!water.started){
    noiseBand('bandpass',1260,.72,.76,water,time,0,0);
    noiseBand('bandpass',4120,1.52,.34,water,time,0,1.4);
    water.started=true;
   }
   if(water.started){
    water.gain.setTargetAtTime(volume*(.96+.04*Math.sin(time*1.71)),time,.09);
    const right=camera.matrixWorld.elements;
    const dir=(dx*right[0]+dz*right[2])/Math.max(3,range);
    pan?.pan.setTargetAtTime(.8*dir,time,.1);
   }
  }
  if(!walking){lastX=undefined;lastFoot=undefined;return}
  const {x,z}=player;
  const step=lastX==null?0:Math.hypot(lastX-x,lastZ-z);
  lastX=x;lastZ=z;
  // Follow the alternating leg swing even at running speed. A teleport,
  // jump, blocked step or change of camera cannot trigger a footfall.
  const foot=Math.floor(walkPhase/Math.PI+.5);
  const contact=lastFoot!=null&&foot!==lastFoot;
  lastFoot=foot;
  if(!contact||step<.002||step>1.2)return;
  side*=-1;
  const hard=surface(x,z),variation=.93+Math.random()*.1+side*.025;
  noiseBand('lowpass',(hard?238:157)*variation,3,hard?.64:.38,g,time,.138,Math.random()*3);
  noiseBand('bandpass',(hard?1550:3040)*variation,1.2,hard?.079:.137,g,time+.043,hard?.092:.18,Math.random()*3);
 };
}
