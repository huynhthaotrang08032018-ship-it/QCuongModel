// Real time step for the in-game scene, independent of the capture computer's GPU.
async function reel(post){
 qa.goto('nxstreet');qa.render();await new Promise(resolve=>setTimeout(resolve,2400));
 const {hall,gateNX}=qa.parkingTest;
 const rate=20,zero=performance.now();
 let frame=0;
 clk.getElapsedTime=()=>frame/rate;
 sceneEffectsTime=-Infinity;lightTime=-Infinity;shadowTime=-Infinity;
 const shot=async (count,fn,space=hall)=>{
  for(let i=0;i<count;i++){
   const [x,d,y,x1,d1,h,f]=fn(i/(count-1));
   camera.position.set(...space(x,d,y));controls.target.set(...space(x1,d1,h));useLens(f);
   if(!i)renderer.shadowMap.needsUpdate=true;
   controls.update();tick(zero+frame*1000/rate);
   await post(String(frame++).padStart(4,'0')+'.jpg',renderer.domElement.toDataURL('image/jpeg',.962))
  }
 };
 await shot(48,t=>[.25+t,-19+4.8*t,1.84,.28,1,2.24,46],gateNX);
 await shot(62,t=>[.02,1.63+4.3*t,1.855,-1.2+t,11.68+4*t,.876+.66*t,54]);
 await shot(49,t=>[.1-.74*t,5.16+1.4*t,1.86,-7.22,12.4+2.5*t,1.09+1.68*t,53]);
 await shot(43,t=>[8.21,-5.1+3.36*t,1.85,8.75+3*t,4.45,1.45,51]);
 await shot(48,t=>[11.77-.2*t,2.1+1.69*t,1.87,9.6-1.53*t,7.1,1.3+1.89*t,56]);
 await post('done',{})
}
