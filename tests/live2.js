const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/rror|built/.test(m.text())&&console.log(m.text().slice(0,200)));
await p.goto('http://localhost:8765/live.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
await p.click('#lp10');await p.click('#tack');await p.waitForTimeout(20000);
console.log('dashboard:',await p.evaluate(()=>document.getElementById('perfTxt').textContent),'| sections',await p.evaluate(()=>document.getElementById('longN').textContent));
await p.evaluate(()=>{const h=horse,s=h.state;h.controls.maxDistance=200;h.camera.position.set(s.x-4,5,s.z+9);h.controls.target.set(s.x-3,0.8,s.z);h.controls.update();});
await p.waitForTimeout(3000);await p.screenshot({path:'/tmp/live2.png'});
console.log('errors',errs);await b.close()})();
