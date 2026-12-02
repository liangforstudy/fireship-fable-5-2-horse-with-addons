const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const f of ['long-horse-test-v1','long-horse-test']){
const p=await b.newPage({viewport:{width:390,height:600}});
await p.goto('http://localhost:8765/'+f+'.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse;for(let i=0;i<3;i++){h.upd(1/60);moveGrass();}
 h.camera.position.set(h.state.x+3.2,1.6,h.state.z+4.2);h.controls.target.set(h.state.x,0.7,h.state.z);h.controls.update();h.renderer.render(h.scene,h.camera)});
await p.screenshot({path:'/tmp/g-'+f+'.png'});await p.close();}
await b.close()})();
