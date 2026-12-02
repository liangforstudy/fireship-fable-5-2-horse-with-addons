const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const f of ['long-horse-test-v1','long-horse-test']){
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/'+f+'.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse,s=h.state,out=[],L=LONGX();
 const frameFn=()=>{h.upd(1/60);updL(1/60);moveGrass();};
 const meas=(label)=>{for(let i=0;i<3;i++)frameFn(); h.renderer.render(h.scene,h.camera);const r=h.renderer.info.render;out.push(`${label}: ${(r.triangles/1000).toFixed(0)}k tris, ${r.calls} draws`)};
 // the page's own frame() also moves grass; call one real frame via rAF restore
 meas('default view, 0 sections');
 for(let i=0;i<4;i++)document.getElementById('lp10').click();
 const view=()=>{let x0=s.x,x1=s.x,z0=s.z,z1=s.z;for(let i=0;i<L.n;i++){const p=L.sections[i].group.position;x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}
  const cx=(x0+x1)/2,cz=(z0+z1)/2,R=Math.max(x1-x0,z1-z0)/2+2; h.controls.maxDistance=500;h.controls.target.set(cx,0.6,cz); h.camera.position.set(cx+R*0.5,R*1.1+2,cz+R*1.3); h.controls.update();};
 view(); meas('40 sections, whole body in view');
 return out});
console.log(f+':\n  '+r.join('\n  '));
await p.close();}
await b.close()})();
