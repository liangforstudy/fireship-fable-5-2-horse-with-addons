const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
// phone
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/live.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});await p.waitForTimeout(1500);
const st=()=>p.evaluate(()=>{const v=document.getElementById('view').getBoundingClientRect(),s=document.getElementById('split').getBoundingClientRect(),c=document.getElementById('c');
 return {mini:document.documentElement.classList.contains('mini'),viewH:Math.round(v.height),splitTop:Math.round(s.top),splitH:Math.round(s.height),canvasPx:c.width+'x'+c.height}});
console.log('phone start',JSON.stringify(await st()));
await p.screenshot({path:'/tmp/d-phone.png'});
await p.tap('#split');await p.waitForTimeout(700);console.log('after tap strip',JSON.stringify(await st()));
await p.tap('#faster');await p.waitForTimeout(150);await p.tap('#faster');await p.waitForTimeout(700);console.log('after tap panel',JSON.stringify(await st()),'trot on:',await p.evaluate(()=>document.querySelector('[data-g="2"]').classList.contains('on')));
await p.tap('#tack');await p.waitForTimeout(3000);await p.screenshot({path:'/tmp/d-phone2.png'});
console.log('phone errors',errs);
// desktop
const p2=await b.newPage({viewport:{width:1200,height:800}});const e2=[];p2.on('pageerror',e=>e2.push(e.message));
await p2.goto('http://localhost:8765/live.html');await p2.waitForFunction(()=>window.horse,null,{timeout:90000});await p2.waitForTimeout(1500);
const sb=await p2.locator('#split').boundingBox();
await p2.mouse.move(sb.x+5,400);await p2.mouse.down();await p2.mouse.move(700,400,{steps:5});await p2.mouse.up();await p2.waitForTimeout(500);
console.log('desktop after drag',await p2.evaluate(()=>({view:Math.round(document.getElementById('view').getBoundingClientRect().width),panel:Math.round(document.getElementById('panel').getBoundingClientRect().width),saved:localStorage.getItem('horseTurns.splitPctW')})));
await p2.screenshot({path:'/tmp/d-desk.png'});
console.log('desktop errors',e2);
await b.close()})();
