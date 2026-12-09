// pmhalfhoof1.js - P6: all in, grow the last pair half way, shrink back - the hoof keeps the size it had (no full-size floating hoof). Prints hoof size / height, /tmp/hf0..3.png. pb.html on :8765. ~30 s.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:500}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/pb.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
await p.evaluate(()=>{for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden';});
const seq=[0.95,0.8,0.86,0.9];   // all in, grow half way, shrink back
for(let i=0;i<seq.length;i++){const r=await p.evaluate(([K,i])=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;if(i===0){h.pmSet(true);}
 const K0=h.PM.K;for(let j=0;j<60;j++){h.PM.K=K0+(K-K0)*Math.min(1,(j+1)/40);h.PM.W=Math.min(h.PM.K,h.PM.Wmax);h.upd(st);}
 const s=h.state;h.CAMF.mode='off';if(h.CAMF.U)h.CAMF.U.uFadeOn.value=0;h.controls.enabled=false;h.camera.position.set(s.x+0.3,0.8,s.z+4.5);h.camera.lookAt(s.x+0.3,0.6,s.z);
 h.renderer.setSize(800,500);h.camera.aspect=1.6;h.camera.updateProjectionMatrix();h.renderer.render(h.scene,h.camera);
 const L=h.legs.find(l=>l.front),y=L.bones[5].getWorldPosition(new h.V3c()).y;
 return 'K '+K+' shH '+h.PM.shH.toFixed(2)+' hoof size '+h.PM.hzH.toFixed(2)+' hoof y '+y.toFixed(2)},[seq[i],i]);
 console.log(r);await p.screenshot({path:`/tmp/hf${i}.png`});}
await b.close()})();
