const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await p.goto('http://localhost:8765/live.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
await p.evaluate(()=>document.getElementById('loader').classList.remove('done'));await p.waitForTimeout(800);
console.log(await p.evaluate(()=>{const e=document.elementFromPoint(195,400);return 'on top at the divider: '+(e.closest('#loader')?'loading screen':e.id||e.tagName)}));
await p.screenshot({path:'/tmp/load2.png'});await b.close()})();
