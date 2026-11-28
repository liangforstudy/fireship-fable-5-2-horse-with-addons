const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.type(),m.text().slice(0,200)));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(8000);console.log(await p.evaluate(()=>document.getElementById('loader')?.innerText));await b.close()})();
