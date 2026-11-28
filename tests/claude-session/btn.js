const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:400,height:300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
const st=async()=>p.evaluate(()=>{for(let i=0;i<3;i++)horse.upd(1/60);return document.getElementById('feedBtn').disabled});
await p.evaluate(async()=>{document.getElementById('tack').click();await new Promise(r=>setTimeout(r,25000));});
console.log('rider, no basket, no cart: disabled=',await st());
await p.evaluate(()=>document.getElementById('basketBtn').click()); console.log('basket on: disabled=',await st());
await p.evaluate(()=>document.getElementById('basketBtn').click()); 
await p.evaluate(async()=>{horse.toggleCart();await new Promise(r=>{const t=setInterval(()=>{if(horse.CART.on){clearInterval(t);r()}},100)});});
console.log('cart hitched: disabled=',await st());
// run a feed with sound to catch audio errors
await p.evaluate(async()=>{document.getElementById('feedBtn').click(); await new Promise(r=>setTimeout(r,9000));});
console.log('errors',errs);await b.close()})();
