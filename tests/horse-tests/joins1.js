// Needs index.html made from long-horse-test.html (README sed lines, with `window.horse = { upd: updateHorse,`).
// Close-ups of the front join and the end join (3 added pairs), standing and galloping: /tmp/c_<tag>_*.png.
// Run: node joins1.js <tag>
const {chromium}=require(process.env.PW || '/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1000,height:600}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>{document.getElementById('lp1').click()});await p.waitForFunction(()=>horse.LONG.n===1,null,{timeout:120000});
const tag=process.argv[2]||'a';
for(const [g,fr,name] of [[0,30,'stand'],[4,300,'gallop']]){
await p.evaluate(({g,fr})=>{window.requestAnimationFrame=()=>0;const h=horse;h.setLongCount(3);document.querySelector(`[data-g="${g}"]`).click();for(let i=0;i<fr;i++){h.upd(1/60);h.updLong(1/60);}},{g,fr});
for(const [view,f] of [['front',0.15],['end',1.0]]){await p.evaluate(({f})=>{const h=horse,s=h.state,E=h.LONG.end;const x=s.x+(E.x-s.x)*f-0.4*(f<0.5?1:-1)*0,z=s.z+(E.z-s.z)*f;h.controls.minDistance=0;h.controls.maxDistance=1e4;h.controls.target.set(x,1.2,z);h.camera.position.set(x+1.2,1.9,z+2.4);h.controls.update();h.renderer.render(h.scene,h.camera);h.renderer.render(h.scene,h.camera);},{f});
await p.screenshot({path:`/tmp/c_${tag}_${name}_${view}.png`});}}
await b.close()})();
