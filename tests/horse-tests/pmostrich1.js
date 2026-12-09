// pmostrich1.js - P6 two-legged ostrich run: `node pmostrich1.js front|back` (pb.html on :8765). Gallop on the standing pair; prints which hooves are down (must alternate), writes /tmp/r<first>0..3.png side views. ~40 s.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:600}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/pb.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
const first=process.argv[2];await p.evaluate(()=>{for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden';});
for(let i=0;i<4;i++){const r=await p.evaluate(([i,first])=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;
 if(i===0){h.pmSet(true);h.PM.first=first;h.PM.K=0.6;h.PM.W=h.PM.Wmax;for(let j=0;j<60;j++)h.upd(st);h.setGait(4);for(let j=0;j<120;j++)h.upd(st);}
 for(let j=0;j<7;j++)h.upd(st);const s=h.state;h.CAMF.mode='off';if(h.CAMF.U)h.CAMF.U.uFadeOn.value=0;h.controls.enabled=false;
 const c=Math.cos(s.yaw),z=-Math.sin(s.yaw);h.camera.position.set(s.x-z*7+c*0.3,1.2,s.z+c*7+z*0.3);h.camera.lookAt(s.x+c*0.3,0.9,s.z+z*0.3);
 h.renderer.setSize(900,600);h.camera.aspect=1.5;h.camera.updateProjectionMatrix();h.renderer.render(h.scene,h.camera);
 return 'v '+s.v.toFixed(2)+' '+h.legs.filter(l=>l.front).map(l=>l.stance?'D':'u').join('')+' '+h.PM.legs.map(l=>l.stance?'D':'u').join('')},[i,first]);
 console.log(r);await p.screenshot({path:`/tmp/r${first}${i}.png`,clip:{x:150,y:120,width:600,height:400}});}
await b.close()})();
