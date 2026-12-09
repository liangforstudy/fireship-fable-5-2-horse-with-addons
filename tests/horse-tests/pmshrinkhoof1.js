// pmshrinkhoof1.js - P6 shrinking the last pair (knob moved gradually): the hoof stays full size and is drawn into the belly. /tmp/sk0..3.png. pb.html on :8765. ~30 s.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:600}});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.goto('http://localhost:8765/pb.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>{const l=document.getElementById('loader');if(l)l.remove();const d=document.getElementById('panel');if(d)d.style.display='none';});
const first=process.argv[2]||'back';await p.evaluate(()=>{for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden';});
for(const [i,K] of [0.62,0.72,0.8,0.86].entries()){
 const r=await p.evaluate(([K,i,first])=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;if(i===0){h.CAMF.mode='off';h.pmSet(true);h.PM.first=first;}
  const K0=h.PM.K;for(let j=0;j<40;j++){h.PM.K=K0+(K-K0)*(j+1)/40;h.PM.W=Math.min(h.PM.K,h.PM.Wmax);h.upd(st);}const s=h.state;h.controls.enabled=false;h.CAMF.mode='off';if(h.CAMF.U)h.CAMF.U.uFadeOn.value=0;h.camera.position.set(s.x+0.3,1.2,s.z+5);h.camera.lookAt(s.x+0.3,0.9,s.z);
  h.renderer.setSize(900,600);h.camera.aspect=1.5;h.camera.updateProjectionMatrix();h.renderer.render(h.scene,h.camera);
  return `K ${K} shrink ${h.PM.shrink.toFixed(2)} shH ${h.PM.shH.toFixed(2)} shC ${h.PM.shC.toFixed(2)} sink ${h.PM.sink.toFixed(2)} th ${(h.PM.th*57.3).toFixed(1)}`},[K,i,first]);
 console.log(r);await p.screenshot({path:`/tmp/sk${i}.png`});}
await b.close()})();
