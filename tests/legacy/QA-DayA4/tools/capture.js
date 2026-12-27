// Render the survey traverse from the live scene at a deterministic frame interval.
async function reel(post){
 qa.goto('ra4hien');qa.render();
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
 await shot(80,t=>replay([[0,17.85,11.5,1.76,136.1,-2.7,37],[.4,18.343,11.272,1.739,140.107,-4.222,35.022],[1,19.038,10.828,1.736,143.076,-1.046,34.938]],t));
 await shot(60,t=>[28.38+t*3.54,2.23-t*1.49,1.65,135+12*t,1+2.3*t,50]);
 await shot(70,t=>[37.7+.29*t,-1.35-6.38*t,1.684,178.42+2*t,3.77+t*2.45,61]);
 qa.goto('a4cao');sceneEffectsTime=-Infinity;
 await shot(100,t=>replay([[0,-14.2,12.23,1.72,107,1.4,44],[.25,-11.6,12.3658,1.6926,108.756,1.528,43.33],[.67,-7.49,11.37,1.6553,97.144,4.026,41.418],[1,-4.67,11.42,1.585,90.992,-3.408,40.349]],t));
 await shot(68,t=>[-5.33+4.59*t,13.09+.09*t,1.74,139+34*t,9.6+1.3*t,55]);
 const conv=(x,z)=>exitUV(x,z);
 await shot(42,t=>{const [u,v]=conv(65.06+.68*t,-20.02+.22*t);return [u,v,1.69,162.43,15.6-4.54*t,49]});
 if(errors.length)throw Error(errors.join(','));
 await post('done',{})
}
