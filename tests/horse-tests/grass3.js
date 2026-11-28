const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:390,height:600}});p.on('console',m=>console.log(m.text().slice(0,300)));
await p.goto('http://localhost:8765/long-horse-test.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse;h.upd(1/60);moveGrass();
 const vis=h.scene.children.filter(o=>o.isInstancedMesh);console.log('instanced meshes',vis.length,'visible',vis.filter(o=>o.visible).length,'counts',vis.filter(o=>o.visible).map(o=>o.count).slice(0,12).join(','));
 const t=vis.find(o=>o.visible&&Math.hypot(o.position.x,o.position.z)<1);console.log('centre cell',t&&t.position.toArray(),t&&t.count,'bs',JSON.stringify(t&&t.boundingSphere));
 const m=new THREE.Matrix4();});
await b.close()})();
