// Needs index.html made from long-horse-test.html (README sed lines, with `window.horse = { upd: updateHorse,`).
// Four side shots across one gallop stride of the normal horse (body wave): /tmp/gal0-3.png.
const {chromium}=require(process.env.PW || '/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1000,height:500}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse;document.querySelector('[data-g="4"]').click();for(let i=0;i<300;i++)h.upd(1/60);});
for(let k=0;k<4;k++){await p.evaluate(()=>{const h=horse,s=h.state;for(let i=0;i<6;i++)h.upd(1/60);h.controls.minDistance=0;h.controls.maxDistance=1e4;h.controls.target.set(s.x,1.1,s.z);h.camera.position.set(s.x,1.2,s.z+5);h.controls.update();h.renderer.render(h.scene,h.camera);});await p.screenshot({path:`/tmp/gal${k}.png`});}
await b.close()})();
