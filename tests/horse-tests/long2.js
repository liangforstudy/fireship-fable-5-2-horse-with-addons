const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/built/.test(m.text())&&console.log(m.text()));
await p.goto('http://localhost:8765/long.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse,out=[];
 const meas=(label)=>{for(let i=0;i<3;i++){h.upd(1/60);updL(1/60);} h.renderer.render(h.scene,h.camera);const r=h.renderer.info.render;out.push(`${label}: ${(r.triangles/1000).toFixed(0)}k tris, ${r.calls} draws`)};
 const L=LONGX(), set=n=>{const d=n-L.n; if(d)document.getElementById(d>0?'lp1':'lm1');for(let i=0;i<Math.abs(d);i++)document.getElementById(d>0?'lp1':'lm1').click();};
 // zoom camera out to see ~whole body
 h.controls.maxDistance=200; h.camera.position.set(h.state.x+6,6,h.state.z+10); h.controls.update();
 meas('0 sections'); for(const n of [10,20,40]){set(n);meas(n+' sections, detail by distance');}
 document.getElementById('lodB').click(); meas('40 sections, full detail everywhere'); document.getElementById('lodB').click();
 document.getElementById('shB').click(); meas('40 sections, LOD + far shadows ON'); document.getElementById('shB').click();
 out.push('tris per section: '+(L.lods.F||L.lods).map(l=>l.tris).join(' / ')+(L.lods.B?' (front-type), '+L.lods.B.map(l=>l.tris).join(' / ')+' (back-type)':''));
 set(12); document.querySelector('[data-g="1"]').click();
 for(let i=0;i<300;i++){h.upd(1/60);updL(1/60);} document.getElementById('tL').click(); for(let i=0;i<400;i++){h.upd(1/60);updL(1/60);}
 const s=h.state; h.controls.target.set(s.x-2,0.8,s.z+2); h.camera.position.set(s.x+3,4.5,s.z+7); h.controls.update(); h.renderer.render(h.scene,h.camera);
 return out});
console.log(r.join('\n'));await p.screenshot({path:'/tmp/long2.png'});await b.close()})();
