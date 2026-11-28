const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const f of ['old.html','live.html']){
const p=await b.newPage({viewport:{width:1000,height:700}, deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/built/.test(m.text())&&console.log('  ',m.text()));
await p.goto('http://localhost:8765/'+f);await p.addStyleTag({content:'#view{width:160px!important;height:120px!important;inset:auto!important;top:0!important;left:0!important}'}).catch(()=>{});await p.waitForFunction(()=>window.horse,null,{timeout:90000});await p.waitForTimeout(2000);
await p.evaluate(()=>{window.gaps=[];let last=performance.now();const loop=()=>{const t=performance.now();window.gaps.push(t-last);last=t;requestAnimationFrame(loop)};requestAnimationFrame(loop);
 window.toastLog=[];const el=document.getElementById('toast');if(el)new MutationObserver(()=>{const t=document.getElementById('toastTxt').textContent;if(el.classList.contains('show'))window.toastLog.push(t+' '+document.getElementById('toastBar').style.width)}).observe(el,{attributes:true,subtree:true,childList:true,characterData:true});});
const act=async(sel,wait,label)=>{await p.evaluate(()=>window.gaps=[]);await p.click(sel);await p.waitForTimeout(wait);
 const g=await p.evaluate(()=>Math.max(...window.gaps));console.log(f,label,'longest frame gap',Math.round(g),'ms');};
await act('#tack',12000,'Add rider:');
await act('#clothes',9000,'Clothes off:');
await act('#wire',8000,'X-ray:');
if(f==='live.html'){const log=await p.evaluate(()=>[...new Set(window.toastLog)].slice(0,14));console.log('  toast states seen:',log.join(' | '));}
console.log('  errors',errs);await p.close();}
await b.close()})();
