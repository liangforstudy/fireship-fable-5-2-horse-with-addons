// pmspin1.js - P6: on two legs a 90 turn spins about the waist (waist moved ~0), speed capped while the last pair shortens, side shot of the smoothed shoulders in /tmp/under.png. pb.html on :8765. ~30 s.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:500}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/pb.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
await p.evaluate(()=>{for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden';});
console.log(await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;h.pmSet(true);h.PM.K=0.6;h.PM.W=h.PM.Wmax;for(let j=0;j<90;j++)h.upd(st);
 const W=()=>{const c=Math.cos(h.state.yaw),z=-Math.sin(h.state.yaw),px=h.PM.W+h.PM.dx;return [h.state.x+c*px,h.state.z+z*px]};
 const a=W(),hf=h.legs.filter(l=>l.front).map(l=>l.lock.clone());h.turnBy(Math.PI/2);for(let j=0;j<180;j++)h.upd(st);const b=W();
 const mv=h.legs.filter(l=>l.front).map((l,i)=>l.lock.distanceTo(hf[i]).toFixed(2));
 let out='waist moved '+Math.hypot(a[0]-b[0],a[1]-b[1]).toFixed(2)+' hooves moved '+mv+' yaw '+(h.state.yaw*57.3).toFixed(0);
 h.PM.K=0.8;h.setGait(4);for(let j=0;j<240;j++)h.upd(st);out+=' | shrink '+h.PM.shrink.toFixed(2)+' v '+h.state.v.toFixed(2);
 h.PM.K=0.6;h.setGait(0);for(let j=0;j<200;j++)h.upd(st);
 const s=h.state;h.CAMF.mode='off';if(h.CAMF.U)h.CAMF.U.uFadeOn.value=0;h.controls.enabled=false;h.camera.position.set(s.x+2.5,0.5,s.z+3);h.camera.lookAt(s.x+0.3,0.9,s.z);h.renderer.setSize(800,500);h.camera.aspect=1.6;h.camera.updateProjectionMatrix();const cc=Math.cos(s.yaw),zz=-Math.sin(s.yaw);h.camera.position.set(s.x-zz*4.5,0.6,s.z+cc*4.5);h.camera.lookAt(s.x,0.9,s.z);h.renderer.render(h.scene,h.camera);return out}));
await p.screenshot({path:'/tmp/under.png'});await b.close()})();
