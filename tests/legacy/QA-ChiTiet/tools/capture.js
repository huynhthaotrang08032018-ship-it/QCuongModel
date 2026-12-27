// Render the survey traverse from the live scene at a deterministic frame interval.
async function reel(post){
 qa.goto('ra4san');qa.render();
 await new Promise(resolve=>setTimeout(resolve,2400));
 let frame=0;const rate=20,zero=performance.now(),ease=THREE.MathUtils.smoothstep;
 clk.getElapsedTime=()=>frame/rate;sceneEffectsTime=-Infinity;lightTime=-Infinity;shadowTime=-Infinity;
 const shot=async (count,fn)=>{
  for(let i=0;i<count;i++){
   const t=i/(count-1);
   const [u,v,h,yaw,pitch,f]=fn(t);
   const [p,q]=a4View(u,v,h+.011*Math.sin(t*count*.49),u+17*Math.sin(yaw*R),v+17*Math.cos(yaw*R),h+17*Math.tan(pitch*R),f);
   camera.position.set(...p);controls.target.set(...q);useLens(f);
   if(!i)renderer.shadowMap.needsUpdate=true;
   controls.update();tick(zero+frame*1000/rate);
   await post(String(frame++).padStart(4,'0')+'.jpg',renderer.domElement.toDataURL('image/jpeg',.958))
  }
 };
 // One traversal for each reference. Catmull-Rom interpolation passes through
 // the surveyed camera poses. The second clip changes direction at the same exit.
 const replay=(keys,t)=>{
  const i=Math.max(0,keys.findLastIndex(k=>k[0]<=t)),j=Math.min(keys.length-1,i+1);
  const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[j],d=keys[Math.min(j+1,keys.length-1)];
  const w=i===j?1:(t-b[0])/(c[0]-b[0]);
  return b.map((v,k)=>v+.5*w*(c[k]-a[k]+w*(2*a[k]-5*v+4*c[k]-d[k]+w*(3*(v-c[k])+d[k]-a[k])))).slice(1)
 };
 const through=[
 [0,16.44,10.15,1.76,-8.4,4.85,34],
 [1.35,16.493,10.665,1.768,-8.268,5.194,33.89],
 [2.57,16.51,12.13,1.78,-2.8,1.4,33.72],
 [3.72,16.43,13.54,1.786,6.56,-4.36,33.56],
 [4.62,16.41,14.71,1.73,7.02,-6.3,33.5],
 [5.63,16.64,15.94,1.68,6.9,-19.7,33.61],
 [6.59,17.219,16.914,1.584,4.418,-35.816,33.808],
 [7.35,18.348,17.434,1.465,-7.955,-22.451,32.76],
 [8.13,19.39,17.87,1.6,-12.77,-14.94,33.41],
 [8.75,19.82,18.14,1.662,-12.05,-8.12,33.96],
 [9.65,19.901,18.963,1.746,-9.16,-.91,34.38],
 [10.75,19.96,20.28,1.77,-9.26,.37,35.23],
 [11.77,19.91,21.51,1.777,-11.52,1.52,36.8]];
 await shot(236,t=>replay(through,11.77*t));
 const across=[[0,13.48,12.28,1.765,87.5,-2.8,32.35],[.55,13.525,12.311,1.78,87.69,-2.74,32.28],[1.67,14.64,11.93,1.77,84,.1,39],[2.38,15.22,11.24,1.75,80.1,1.1,42],[3.25,16.42,10.04,1.72,92,-24.4,51],[4.8,17.39,10.05,1.72,121,-8,47],[6.55,18.08,10.65,1.73,132.8,1.1,46],[8.3,18.81,9.22,1.71,143.1,.64,48],[10.78,20.03,8.03,1.76,180.2,2.2,44],[13.35,21.38,7.44,1.78,191.43,3.02,42],[13.63,21.43,7.32,1.78,191.52,3.02,42]];
 await shot(273,t=>replay(across,13.63*t));
 if(errors.length)throw Error(errors.join(','));
 await post('done',{})
}
