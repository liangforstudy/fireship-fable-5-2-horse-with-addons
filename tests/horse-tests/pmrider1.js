// pmrider1.js - pushmi-pullyu P2 with a rider: add rider, 180 flips the lead, the rider stays on his end (rides backwards).
// `node pmrider1.js tack` on live.html (:8765), screenshot /tmp/rider.png. ~40 s.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/live.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.waitForFunction(()=>window.introDone,null,{timeout:60000}).catch(()=>{});
await p.evaluate(()=>document.getElementById('pmBtn').click());
await p.evaluate((id)=>{document.getElementById(id).click();},process.argv[2]);
await p.waitForTimeout(15000);
await p.evaluate(()=>document.getElementById('tU').click());await p.waitForTimeout(3000);
const r=await p.evaluate(()=>'tack on clone: '+(horse.PM.riderBack)+' riderBack');console.log(r,errs);
await p.screenshot({path:'/tmp/rider.png'});await b.close()})();
