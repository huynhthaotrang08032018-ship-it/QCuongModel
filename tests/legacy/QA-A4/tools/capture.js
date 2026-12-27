// Export the same WebGL framebuffer as the QA camera, with a fixed clock.
async function reel(post){
 qa.goto('a4doc');await new Promise(resolve=>setTimeout(resolve,2300));let frame=0;const rate=24;
 const zero=performance.now();
 clk.getElapsedTime=()=>frame/rate;
 const shot=async (count,fn)=>{
  for(let i=0;i<count;i++){
   let u=i/(count-1);
   const [p,t,f]=fn(.65*u+.35*u*u*(3-2*u));
   camera.position.set(...p);controls.target.set(...t);useLens(f);
   if(!i)renderer.shadowMap.needsUpdate=true;
   controls.update();tick(zero+frame*1000/rate);
   const img=renderer.domElement.toDataURL('image/jpeg',.962);
   await post(String(frame++).padStart(4,'0')+'.jpg',img)
  }
 };
 await shot(144,t=>a4View(-18.1+12.2*t,11.28,1.715+.02*Math.sin(t*26),3+2*t,6.53+3*t,3.39-1.01*t,44+3*t));
 await shot(88,t=>a4View(-5.22+4.55*t,13.2-.49*t,1.705,1.4-1.36*t,6.28,3.04-.11*t,54+4*t));
 await shot(72,t=>a4View(-4.5+6.9*t,11.32,1.68,11.46,11.34,.96+.68*t,46));
 await shot(72,t=>[[61.88+.19*t,1.68,-19.48+3.32*t],[61.29,1.42,-2],46]);
 await shot(128,t=>[[61.89+3.3*t,1.7,-18.18-1.26*t],[64.27+13.97*t,2.2+.56*Math.sin(t*Math.PI),-30.89+6.14*t],50-5*t]);
 if(errors.length)throw new Error(errors.join(','));
 await post('done',{})
}
