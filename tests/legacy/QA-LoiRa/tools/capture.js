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
 // From the A4 courtyard to the kerb, across the fan units, then left towards the basin.
 await shot(100,t=>[3+9.75*t,10.42-.46*Math.sin(t*Math.PI),1.76,92-3*t,-1+1.7*t,48]);
 await shot(160,t=>[12.75+8.91*t,10.42+.42*Math.sin(Math.PI*t)-4.67*ease(t,.37,1),1.76-.105*ease(t,.72,.83),89+47*ease(t,.14,.59)+57*ease(t,.58,.94),.7-15*Math.exp(-((t-.267)**2)/.005)+2.8*ease(t,.34,.61),48-4*ease(t,.59,.99)]);
 // Return to the same junction. Pause the gaze over the stone bowl, then follow the curve of the glazing.
 await shot(200,t=>[16.27+.43*ease(t,.11,.36)+.21*ease(t,.64,.91),10.98+18.26*t,1.736,1.2+32*Math.exp(-((t-.308)**2)/.007)-16*ease(t,.58,.96),1.28-26*Math.exp(-((t-.31)**2)/.008)+8*ease(t,.62,.97),49+3.3*Math.sin(t*Math.PI)]);
 if(errors.length)throw Error(errors.join(','));
 await post('done',{})
}
