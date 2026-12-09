// pmcrawl1.js - P6 legless wiggle: gallop with both pairs up; prints speed (<= 0.9) and hump / sway, writes /tmp/cr0..3.png. pb.html on :8765. ~20 s.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:600}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/pb.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
for(let i=0;i<4;i++){
 const r=await p.evaluate(i=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;if(i===0){h.pmSet(true);h.PM.K=0.95;h.PM.W=h.PM.Wmax;for(let j=0;j<60;j++)h.upd(st);h.setGait(4);}
  for(let j=0;j<(i?9:120);j++)h.upd(st);const s=h.state;h.controls.enabled=false;h.camera.position.set(s.x+0.3,1.4,s.z+5.5);h.camera.lookAt(s.x+0.3,0.5,s.z);
  h.renderer.setSize(900,600);h.camera.aspect=1.5;h.camera.updateProjectionMatrix();h.renderer.render(h.scene,h.camera);
  return `v ${s.v.toFixed(2)} crawl ${h.PM.crawl.toFixed(2)} th ${(h.PM.T_th*57.3).toFixed(1)} sink ${h.PM.T_s.toFixed(2)} yw ${(h.PM.T_yw*57.3).toFixed(1)}`},i);
 console.log(r);await p.screenshot({path:`/tmp/cr${i}.png`});}
await b.close()})();
