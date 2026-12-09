// pmjog2.js - Squeeze / stretch past the stretch end snaps body sections in (long pushmi-pullyu), squeezing takes them out
// and carries on squeezing the waist. live.html of pushmi-pullyu.html on :8765. ~60 s (first section build is slow headless).
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/live.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>{horse.renderer.render=()=>{};document.getElementById('pmBtn').click();horse.refreshAvail();document.getElementById('pmJog').scrollIntoView({block:'center'});});await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const e=document.getElementById('pmJog').getBoundingClientRect();return [e.left,e.top,e.width,e.height]});
const cy=r[1]+r[3]/2,cx=r[0]+r[2]/2,st=()=>p.evaluate(()=>`W ${horse.PM.W.toFixed(2)} n ${horse.LONG.n}`);
console.log('start',await st());
await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx+r[2]/2,cy,{steps:5});
for(let i=0;i<8;i++){await p.waitForTimeout(1000);console.log('holding apart',await st());}
await p.mouse.up();await p.waitForTimeout(800);console.log('released',await st());
await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx-r[2]/2,cy,{steps:5});
for(let i=0;i<8;i++){await p.waitForTimeout(1000);console.log('holding closer',await st());}
await p.mouse.up();console.log('errors',errs);await b.close()})();
