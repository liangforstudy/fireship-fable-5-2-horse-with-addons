const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:360,height:360}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse,s=h.state,out=[];document.getElementById('tack').click();document.querySelector('[data-g="2"]').click();
 for(let i=0;i<300;i++)h.upd(1/60);
 for(const name of ['Rising','Sitting','Bouncing']){
  const y0=RU().userData.y0;let peaks=0,prev=0,up=false,mx=-9,mn=9;
  for(let i=0;i<84;i++){h.upd(1/60);const d=RU().position.y-y0;if(d>prev+1e-4)up=true;else if(d<prev-1e-4&&up){up=false;peaks++}prev=d;mx=Math.max(mx,d);mn=Math.min(mn,d);}
  out.push(`${name}: ${peaks} rises in 2 strides, range ${(mn*100).toFixed(1)}..${(mx*100).toFixed(1)} cm, label "${document.getElementById('trotBtn').textContent}"`);
  document.getElementById('trotBtn').click(); for(let i=0;i<5;i++)h.upd(1/60);}
 return out.join('\n')});
console.log(r);await b.close()})();
