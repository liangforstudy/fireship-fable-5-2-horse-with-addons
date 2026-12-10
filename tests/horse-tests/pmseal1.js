// pmseal1.js - 1.8.8-Seal legless seal galumph (in horse-main.html since 1.8.9; the pushmi-seal.html fork was deleted 2026-12-11 - save a stepped copy of
// horse-main.html as seal.html on :8765): walk with
// both pairs up; prints phase / tip / arch / sink / surge per frame and writes side views /tmp/seal0..11.png; then
// checks stopping (no body slip > 1 cm a frame, arch fades to 0), backing up (leading end flips) and Pushmi off (reset). ~50 s.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1000,height:700}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/seal.html');await p.waitForFunction(()=>window.horse,null,{timeout:180000});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;h.pmSet(true);h.PM.K=0.95;h.PM.W=h.PM.Wmax;for(let j=0;j<60;j++)h.upd(st);h.setGait(1);for(let j=0;j<240;j++)h.upd(st);});
for(let i=0;i<12;i++){
 const r=await p.evaluate(i=>{const h=horse,st=1/60;for(let j=0;j<(i?6:1);j++)h.upd(st);const s=h.state;h.controls.enabled=false;
  const c=Math.cos(s.yaw),sn=Math.sin(s.yaw);h.camera.position.set(s.x+sn*4.2,0.8,s.z+c*4.2);h.camera.lookAt(s.x,0.45,s.z);
  h.renderer.setSize(1000,600);h.camera.aspect=1000/600;h.camera.updateProjectionMatrix();h.renderer.render(h.scene,h.camera);window._img=h.renderer.domElement.toDataURL('image/png');
  return `v ${s.v.toFixed(2)} ph ${(h.PM.cph||0).toFixed(2)} th ${(h.PM.T_th*57.3).toFixed(1)} arch ${((h.PM.T_a||0)*57.3).toFixed(1)} sink ${h.PM.T_s.toFixed(2)} dx ${h.PM.T_dx.toFixed(3)}`},i);
 console.log(r);const d=await p.evaluate(()=>window._img);require('fs').writeFileSync(`/tmp/seal${i}.png`,Buffer.from(d.split(',')[1],'base64'));}
console.log(await p.evaluate(()=>{const h=horse,st=1/60,o=[];h.setGait(0);let last=h.PM.T_dx,jump=0;for(let j=0;j<180;j++){h.upd(st);jump=Math.max(jump,Math.abs(h.PM.T_dx-last));last=h.PM.T_dx;}
 o.push(`stop: arch ${h.PM.T_a.toFixed(3)} max slip/frame ${jump.toFixed(4)} ${jump<0.01&&Math.abs(h.PM.T_a)<1e-3?'OK':'FAIL'}`);
 for(let j=0;j<30;j++){h.state.v=-0.2;h.upd(st);} o.push(`back up: lead ${h.PM.sdir} ${h.PM.sdir===-1?'OK':'FAIL'}`);
 h.pmSet(false);h.upd(st);o.push(`off: ${h.PM.T_a===0&&h.PM.sm===0?'OK':'FAIL'}`);return o.join('\n')}));
await b.close()})();
