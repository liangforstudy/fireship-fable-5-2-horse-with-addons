const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:360,height:380}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;document.querySelectorAll('#info, #meta, #opts, #turns, #bar').forEach(e=>e.style.display='none');
 const h=horse,s=h.state;document.getElementById('tack').click();for(let i=0;i<3;i++)document.getElementById('trotBtn').click();
 document.querySelector('[data-g="2"]').click();for(let i=0;i<300;i++)h.upd(1/60);
 let my=0,mp=0,mr=0,mh=0;for(let i=0;i<300;i++){h.upd(1/60);const d=RD();my=Math.max(my,d.y);mp=Math.max(mp,Math.abs(d.p));mr=Math.max(mr,Math.abs(d.r));mh=Math.max(mh,Math.abs(d.h));}
 return `label "${document.getElementById('trotBtn').textContent}" - trot 5 s: max height ${(my*100).toFixed(0)} cm, max pitch ${(mp*57).toFixed(0)}°, roll ${(mr*57).toFixed(0)}°, head ${(mh*57).toFixed(0)}°, horse annoy ${s.annoy.toFixed(2)}`});
console.log(r);
for(let k=0;k<6;k++){
 await p.evaluate(k=>{const h=horse,s=h.state;for(let t=0;t<0.13;t+=1/120)h.upd(1/120);
  const f=[Math.cos(s.yaw),-Math.sin(s.yaw)],l=[f[1],-f[0]];h.controls.target.set(s.x+0.1*f[0],1.6,s.z+0.1*f[1]);h.camera.position.set(s.x+0.6*f[0]+l[0]*3.6,1.8,s.z+0.6*f[1]+l[1]*3.6);h.controls.update();h.renderer.render(h.scene,h.camera)},k);
 await p.screenshot({path:`/tmp/r${k}.png`,clip:{x:40,y:10,width:280,height:330}});
}
await b.close()})();
