const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for (const f of ['lod.html']) {
const p=await b.newPage({viewport:{width:400,height:400}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/'+f);await p.waitForFunction(()=>window.horse,null,{timeout:90000});
for (const lv of [0,1,2]) {
 await p.evaluate(lv=>{window.requestAnimationFrame=()=>0;const h=horse,L=LONGX();if(!L.n)document.getElementById('lp1').click();
  h.upd(1/60);updL(1/60);const S=L.sections[0];S.meshes.forEach((m,k)=>m.visible=k===lv);
  const p=S.group.position;h.controls.target.set(p.x+0.3,1.0,p.z);h.camera.position.set(p.x+0.3,1.1,p.z+2.6);h.controls.update();h.horse=null;
  h.renderer.render(h.scene,h.camera)},lv);
 await p.screenshot({path:`/tmp/lod${lv}.png`,clip:{x:150,y:150,width:100,height:60}});
}
await p.close();}
await b.close()})();
