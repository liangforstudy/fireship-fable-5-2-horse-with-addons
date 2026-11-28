const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:500,height:400}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
const r=await p.evaluate(async()=>{const h=horse,s=h.state,out=[];
 const run=(n)=>{for(let i=0;i<n;i++){h.upd(1/60);h.updCart(1/60);}};
 const c=id=>document.getElementById(id).click(), g=n=>document.querySelector(`[data-g="${n}"]`).click();
 const rep=l=>out.push(l+': turn='+(s.turnTo===null?'off':'on')+' gait='+s.gait+' v='+s.v.toFixed(2)+' lit='+[...document.querySelectorAll('#turns .busy')].map(e=>e.id));
 for (const cart of [false,true]) {
  if(cart){h.toggleCart();await new Promise(r=>{const t=setInterval(()=>{if(h.CART.built&&h.CART.on){clearInterval(t);r()}},100)});}
  out.push('--- cart '+cart);
  run(60); c('tR'); run(60); rep('90R pressed'); c('tR'); run(120); rep('90R again'); 
  c('tU'); run(60); rep('180 pressed'); c('tU'); run(120); rep('180 again');
  c('tU'); run(60); g(0); run(180); rep('180 then Stand');
  c('tL'); run(30); c('tL'); run(30); rep('90L twice');
  c('tR'); run(1200); rep('90R left to finish');
 }
 return out});
console.log(r.join('\n'),'\nerrors',errs);await b.close()})();
