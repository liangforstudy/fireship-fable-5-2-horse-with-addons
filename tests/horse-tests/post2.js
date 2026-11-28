const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:360,height:360}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;document.querySelectorAll('body > div:not(#loader), #info, #meta, #opts, #turns, #bar').forEach(e=>e.style.display='none');
 const h=horse,s=h.state;document.getElementById('tack').click();document.querySelector('[data-g="2"]').click();
 for(let i=0;i<300;i++)h.upd(1/60);
 const y0=RU().userData.y0, line=[];let peaks=0,prev=0,rising=false;
 const T=0.70, n=Math.round(2*T*60); // two strides
 for(let i=0;i<n;i++){h.upd(1/60);const d=RU().position.y-y0;if(d>prev+1e-4&&!rising){rising=true}else if(d<prev-1e-4&&rising){rising=false;peaks++}prev=d;if(i%3==0)line.push((d*100).toFixed(1));}
 return `rises in 2 strides: ${peaks}\nseat height cm (every 3 frames): ${line.join(' ')}`});
console.log(r);
for(let k=0;k<6;k++){
 await p.evaluate(k=>{const h=horse,s=h.state;if(k===0){for(let i=0;i<200;i++){h.upd(1/60);if(s.phase<0.02)break;}}else{for(let t=0;t<0.70/6;t+=1/120)h.upd(1/120);}
  const f=[Math.cos(s.yaw),-Math.sin(s.yaw)],l=[f[1],-f[0]];h.controls.target.set(s.x,1.55,s.z);h.camera.position.set(s.x+l[0]*3.6,1.6,s.z+l[1]*3.6);h.controls.update();h.renderer.render(h.scene,h.camera)},k);
 await p.screenshot({path:`/tmp/q${k}.png`,clip:{x:60,y:20,width:240,height:300}});
}
await b.close()})();
