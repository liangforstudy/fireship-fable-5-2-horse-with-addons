// Needs index.html made from long-horse-test.html (README sed lines, with `window.horse = { upd: updateHorse,`).
// Back-pair leg flicker check: biggest frame-to-frame jump of a back segment's gaskin bone at each gait, and how
// many frames jump more than 15 degrees. Expect 0 at walk / trot (the gallop is just fast, ~same as his own legs).
const {chromium}=require(process.env.PW || '/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:600,height:400}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>document.getElementById('lp1').click());await p.waitForFunction(()=>horse.LONG.n===1,null,{timeout:120000});
console.log(await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse;h.setLongCount(2);const out=[];
for(const g of [1,2,3,4,0]){document.querySelector(`[data-g="${g}"]`).click();let maxJump=0,prev=null;
for(let i=0;i<600;i++){h.upd(1/60);h.updLong(1/60);const S=h.LONG.sections[0];const q=(window.OWN?h.B.tibL:S.B.bones[2]).quaternion;if(prev&&i>300){const j=2*Math.acos(Math.min(1,Math.abs(prev.dot(q))))*57.3;maxJump=Math.max(maxJump,j);if(j>15)window.big=(window.big||0)+1;}prev=q.clone();}
out.push(`big ${window.big||0}; gait ${g}:`);window.big=0;out.push(` biggest frame-to-frame knee jump ${maxJump.toFixed(1)} deg, stride ${(1/h.LONG.phRate).toFixed(2)} s`)}return out.join('\n')}));await b.close()})();
