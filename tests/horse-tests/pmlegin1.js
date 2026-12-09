// pmlegin1.js - P6 step 2 legs up into the body: `node pmlegin1.js [back|front]` on a stepped copy of pushmi-backing.html saved as pb.html (:8765). Prints shrink / leg scale / sink per knob position, writes /tmp/li_<first>0..3.png. ~30 s.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:600}});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.goto('http://localhost:8765/pb.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>{const l=document.getElementById('loader');if(l)l.remove();const d=document.getElementById('panel');if(d)d.style.display='none';});
const first=process.argv[2]||'back';
for(const [i,K] of [0.25,0.42,0.6,0.95].entries()){
 const r=await p.evaluate(([K,i,first])=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;if(i===0){h.pmSet(true);h.PM.first=first;}
  h.PM.K=K;h.PM.W=Math.min(K,h.PM.Wmax);for(let j=0;j<40;j++)h.upd(st);const s=h.state;h.controls.enabled=false;h.camera.position.set(s.x+0.3,1.6,s.z+6.5);h.camera.lookAt(s.x+0.3,0.7,s.z);
  h.renderer.setSize(900,600);h.camera.aspect=1.5;h.camera.updateProjectionMatrix();h.renderer.render(h.scene,h.camera);
  return `K ${K} shrink ${h.PM.shrink.toFixed(2)} shH ${h.PM.shH.toFixed(2)} shC ${h.PM.shC.toFixed(2)} sink ${h.PM.sink.toFixed(2)} th ${(h.PM.th*57.3).toFixed(1)}`},[K,i,first]);
 console.log(r);await p.screenshot({path:`/tmp/li_${first}${i}.png`});}
await b.close()})();
