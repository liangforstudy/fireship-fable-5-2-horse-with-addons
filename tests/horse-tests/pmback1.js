// pmback1.js - backing steps frames: `node pmback1.js pb.html <gait> 200,6,6,6,6,6 [old]` writes /tmp/bk0..5.png (stepped copy of
// pushmi-backing.html as pb.html on :8765). By eye: new vs old steps.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:700}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/'+process.argv[2]);await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>{const l=document.getElementById('loader');if(l)l.remove();const d=document.getElementById('panel');if(d)d.style.display='none';});
const g=process.argv[3],frames=process.argv[4].split(',').map(Number),bkOn=process.argv[5]!=='old';
for(const [k,f] of frames.entries()){
 const r=await p.evaluate(([g,f,k,bkOn])=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;if(k===0){h.pmSet(true);h.PM.backing=bkOn;for(let i=0;i<30;i++)h.upd(st);document.querySelector('[data-g="'+g+'"]').click();}
  for(let i=0;i<f;i++)h.upd(st);const s=h.state;const cx=s.x-0.6,cz=s.z;h.controls.enabled=false;h.camera.position.set(cx,1.0,cz+4.6);h.camera.lookAt(cx,0.75,cz);
  h.renderer.setSize(900,700);h.camera.aspect=900/700;h.camera.updateProjectionMatrix();h.renderer.render(h.scene,h.camera);
  let slip=0;return h.PM.legs.map(l=>l.stance?'down':'up').join(',')},[g,f,k,bkOn]);
 console.log(k,r);await p.screenshot({path:`/tmp/bk${k}.png`,clip:{x:150,y:180,width:600,height:420}});}
await b.close()})();
