const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:560}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
await p.evaluate(async()=>{horse.toggleCart();await new Promise(r=>{const t=setInterval(()=>{if(horse.CART.on){clearInterval(t);r()}},100)});window.requestAnimationFrame=()=>0;
 document.querySelector('[data-g="2"]').click();for(let i=0;i<300;i++){horse.upd(1/60);horse.updCart(1/60);}
 document.getElementById('panel').style.display='none';document.getElementById('split').style.display='none';document.getElementById('view').style.inset='0';window.dispatchEvent(new Event('resize'));});
const cam=(dx,dy,dz,tx,ty)=>`const h=horse,s=h.state,c=Math.cos(s.yaw),n=Math.sin(s.yaw);const T=new h.camera.position.constructor(s.x+c*${tx},${ty},s.z-n*${tx});const L=(x,z)=>[s.x+c*x+n*z,s.z-n*x+c*z];const [px,pz]=L(${dx},${dz});h.camera.position.set(px,${dy},pz);h.camera.lookAt(T);`;
for (const [name,v] of [['side',cam(-1.15,1.2,2.3,-1.15,1.0)],['top',cam(-2.2,2.5,0.7,-1.1,1.0)]]) for (const on of [0,1]) {
  await p.evaluate(`(()=>{${v} horse.updCart(1/60); for(const u of horse.hairU) if(!${on}) u.uCartOn.value=0; horse.renderer.render(horse.scene,horse.camera);})()`);
  await p.screenshot({path:`/tmp/tail_${name}_${on?'after':'before'}.png`});
}
console.log('errors',errs);await b.close()})();
