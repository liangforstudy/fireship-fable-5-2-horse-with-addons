// Needs index.html made from long-horse-test.html (README sed lines, with `window.horse = { upd: updateHorse,`).
// Long horse gap sliders and belly rule: path positions of each segment (sAt) for 2 and 3 added pairs, whether the
// F to F / B to B rows are hidden or greyed, and which back join is shown (belly in front of his own hind legs only
// when a front pair is ahead). Side shots in /tmp/def_e2.png, /tmp/def_e3.png.
const {chromium}=require(process.env.PW || '/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1400,height:600}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>document.getElementById('lp1').click());await p.waitForFunction(()=>horse.LONG.n===1,null,{timeout:120000});
for(const [n,name,showAll] of [[2,'e2',false],[3,'e3',false]]){
const r=await p.evaluate(({n,showAll})=>{window.requestAnimationFrame=()=>0;const h=horse,s=h.state;h.setLongCount(n);if(showAll)document.getElementById('showAll').click();
for(let i=0;i<60;i++){h.upd(1/60);h.updLong(1/60);}
const legs=[s.x+Math.cos(s.yaw)*0.5];
const E=h.LONG.end,cx=(s.x+E.x)/2,cz=(s.z+E.z)/2,R=Math.hypot(s.x-E.x,s.z-E.z)/2+1.6;h.controls.minDistance=0;h.controls.maxDistance=1e4;h.controls.target.set(cx,1,cz);h.camera.position.set(cx,1.0,cz+R*1.9);h.controls.update();h.renderer.render(h.scene,h.camera);h.renderer.render(h.scene,h.camera);
const vis=id=>{const e=document.getElementById(id);return getComputedStyle(e).display+'/'+getComputedStyle(e).opacity};
return 'belly '+h.LONG.joinBbelly.visible+' plain '+h.LONG.joinBplain.visible+' sAt '+h.LONG.sAt.map(v=>v.toFixed(2)).join(' ')+' FF '+vis('rowFF')+' BB '+vis('rowBB')+' order '+h.longOrder(n)},{n,showAll});
console.log(name,r);await p.screenshot({path:`/tmp/def_${name}.png`});}
await b.close()})();
