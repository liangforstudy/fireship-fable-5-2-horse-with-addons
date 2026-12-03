// Needs index.html made from long-horse-test.html (README sed lines, with `window.horse = { upd: updateHorse,`).
// Brain gait (1.2.2-Long): with 4 added pairs, prints each pair's delay (D) and how far each pair has got into its
// first steps (seq) every 0.25 s after he sets off, for First step = front legs and = legs behind.
// Expect pairs to start one after another from the lead pair back. Side shots in /tmp/brain0.png, /tmp/brain1.png.
const {chromium}=require(process.env.PW || '/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1400,height:600}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>document.getElementById('lp1').click());await p.waitForFunction(()=>horse.LONG.n===1,null,{timeout:120000});
for(const lead of [0,1]){
const r=await p.evaluate(({lead})=>{window.requestAnimationFrame=()=>0;const h=horse,s=h.state;h.setLongCount(4);
if(!h.BRAIN.on)document.getElementById('gaitMode').click(); if(h.BRAIN.lead!==lead)document.getElementById('leadB').click();
document.querySelector('[data-g="0"]').click();for(let i=0;i<120;i++){h.upd(1/60);h.updLong(1/60);}
document.querySelector('[data-g="1"]').click();const log=[];let jump=0,prev=null;
for(let i=0;i<300;i++){h.upd(1/60);h.updLong(1/60);if(i%15==0)log.push(h.BRAIN.seq.map(v=>v.toFixed(1)).join(''));
const q=h.B.fem? h.B.femL.quaternion:null;if(prev&&q){jump=Math.max(jump,2*Math.acos(Math.min(1,Math.abs(prev.dot(q))))*57.3)}prev=q&&q.clone();}
return 'D '+h.BRAIN.D.map(v=>v.toFixed(2)).join(' ')+' | seq over time '+log.slice(0,8).join(' ')+' | own fem max jump/frame '+jump.toFixed(1)+' | gait btn '+document.getElementById('gaitMode').textContent+' lead '+document.getElementById('leadB').textContent},{lead});
console.log('lead',lead,r);await p.evaluate(()=>{const h=horse,s=h.state,E=h.LONG.end;const cx=(s.x+E.x)/2,cz=(s.z+E.z)/2;h.controls.minDistance=0;h.controls.maxDistance=1e4;h.controls.target.set(cx,1,cz);h.camera.position.set(cx,1.1,cz+8);h.controls.update();h.renderer.render(h.scene,h.camera);h.renderer.render(h.scene,h.camera);});await p.screenshot({path:`/tmp/brain${lead}.png`});}
await b.close()})();
