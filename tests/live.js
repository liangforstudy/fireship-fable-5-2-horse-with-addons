const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/error|Error/.test(m.text())&&errs.push(m.text().slice(0,200)));
await p.goto('http://localhost:8765/live.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
await p.waitForTimeout(25000);
console.log('dashboard:',await p.evaluate(()=>document.getElementById('perfTxt').textContent));
await p.screenshot({path:'/tmp/live.png'});
console.log('errors',errs);await b.close()})();
