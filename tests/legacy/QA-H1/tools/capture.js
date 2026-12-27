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
 const world=(x,z,h)=>[x,h,z];
 await shot(34,t=>[-16.25+t*2,-61.05-.68*t,1.659,0,-60.81-1.6*t,3.189-.21*t,52.5],world);
 await shot(36,t=>[1.49,-16.43+t*4.09,1.60,1.39,1.2,2.12,53],gateNX);
 await shot(54,t=>[.2429,1.9694+3.56*t,1.8193,-1.4768+1.48*t,11.8204+3.56*t,.8403+.76*t,56.6278]);
 await shot(35,t=>[.10-.73*t,5.16+1.28*t,1.86,-7.22,12.4+2.5*t,1.09+1.54*t,53]);
 await shot(36,t=>[34.21+t*4.46,-40.59,1.791,44.21+t*4.46,-40.23,.695+.37*t,54.4],world);
 await shot(38,t=>[49.93-.636*t,-42.488+t*3.545,1.749,49.168-.98*t,-31.74,2.17-.31*t,53.06],world);
 await shot(25,t=>[49.74+1.59*t,-37.75+.442*t,1.749,57.74,.0-39.23+t*2.112,.761+.83*t,54.8],world);
 qa.goto('h1upper');sceneEffectsTime=-Infinity;lightTime=-Infinity;shadowTime=-Infinity;
 await shot(32,t=>[40.32+t*.34,-37.73,1.784,42.86,-31.92,13.29+t*1.85,40.72],world);
 qa.goto('h1lotus');sceneEffectsTime=-Infinity;lightTime=-Infinity;shadowTime=-Infinity;
 await shot(42,t=>[16.479+t*1.23,-27.506+t*.55,1.64,27.44,-34.465+t*4.32,2.449,51.4],world);
 await post('done',{})
}
