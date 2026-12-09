// pmjog1.js - pushmi-pullyu.html Squeeze / stretch jog: hidden until Pushmi-pullyu is on; held right stretches (waist to -0.42),
// let go springs the knob back to the middle (jog 0, waist kept), held left squeezes (to +0.06). Needs live.html of
// pushmi-pullyu.html in the /tmp/t server (:8765). `node pmjog1.js` ~25 s. Screenshot /tmp/jog.png.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/live.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>{horse.renderer.render=()=>{};horse.refreshAvail();});
console.log('jog row hidden before on:',await p.evaluate(()=>document.getElementById('pmJog').parentElement.classList.contains('na')||getComputedStyle(document.getElementById('pmJog').parentElement).display==='none'));
await p.evaluate(()=>{document.getElementById('pmBtn').click();horse.refreshAvail();document.getElementById('pmJog').scrollIntoView({block:'center'});});await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const e=document.getElementById('pmJog').getBoundingClientRect();return [e.left,e.top,e.width,e.height]});console.log('jog box',r);
const cy=r[1]+r[3]/2,cx=r[0]+r[2]/2;const W0=await p.evaluate(()=>horse.PM.W);
await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx+r[2]/2,cy,{steps:5});await p.waitForTimeout(1500);
const mid=await p.evaluate(()=>[horse.PM.W,horse.PM.jog]);await p.mouse.up();await p.waitForTimeout(400);
const after=await p.evaluate(()=>[horse.PM.W,horse.PM.jog,document.querySelector('#pmJog i').style.transform]);
await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx-r[2]/2,cy,{steps:5});await p.waitForTimeout(3000);const sq=await p.evaluate(()=>horse.PM.W);await p.mouse.up();
console.log('W start',W0,'held right',mid,'released',after,'held left 3s',sq);
await p.screenshot({path:'/tmp/jog.png'});await b.close()})();
