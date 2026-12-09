// pmrear1.js - pushmi-pullyu P4 Giddy up!: `node pmrear1.js [sections] [seconds into the rear]` (SIDE=-3 moves the camera),
// prints the back hooves height, screenshot /tmp/rear<n>.png. Stepped pm.html on :8765. Checked by eye.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:700}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/pm.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>{const l=document.getElementById('loader');if(l)l.remove();const d=document.getElementById('panel');if(d)d.style.display='none';});
const n=+(process.argv[2]||0),T=+(process.argv[3]||1.2);
const r=await p.evaluate(([n,T,SIDE])=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;h.pmSet(true);if(n)h.setLongCount(n);const step=k=>{for(let i=0;i<k;i++){h.upd(st);h.updLong(st);}};step(40);
 document.getElementById('rear').click();let i=0;while(h.state.rear<0&&i<120){step(1);i++;}step(Math.round(T*60));
 const s=h.state;const V=h.legs[0].lock.constructor;const ph=new V();h.PM.bones.head.getWorldPosition(ph);const cx=(s.x+ph.x)/2,cz=(s.z+ph.z)/2;
 h.controls.enabled=false;const d=n?9:5.5;h.camera.position.set(cx+(SIDE||0),1.4,cz+d);h.camera.lookAt(cx,1.0,cz);h.renderer.setSize(900,700);h.camera.aspect=900/700;h.camera.updateProjectionMatrix();h.renderer.render(h.scene,h.camera);
 const hooves=h.PM.legs.map(l=>{const v=new V();l.bones[5].getWorldPosition(v);return v.y.toFixed(2)});return 'rearR '+s.rearR.toFixed(2)+' back hooves y '+hooves},[n,T,+(process.env.SIDE||0)]);
console.log(r);await p.screenshot({path:'/tmp/rear'+n+'.png'});await b.close()})();
