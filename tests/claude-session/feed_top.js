const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:480,height:400}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
await p.evaluate(async()=>{horse.toggleCart();await new Promise(r=>{const t=setInterval(()=>{if(horse.CART.on){clearInterval(t);r()}},100)});document.getElementById('tack').click();
  await new Promise(r=>{const t=setInterval(()=>{if(document.querySelector('#toast:not(.show)')&&horse.FEED.mouth&&window.__ok!==1){}; },100); setTimeout(r,100)});
  await new Promise(r=>{const t=setInterval(()=>{const h=horse;let ok=false;h.scene.traverse(o=>{if(o.isSkinnedMesh&&o.visible&&o.skeleton&&o.skeleton.bones.length===7)ok=true});if(ok){clearInterval(t);r()}},200)});
  window.requestAnimationFrame=()=>0;
  document.getElementById('panel').style.display='none';document.getElementById('split').style.display='none';document.getElementById('view').style.inset='0';window.dispatchEvent(new Event('resize'));
  horse.FEED.next=99; for(let i=0;i<60;i++)horse.upd(1/60);});
const cam=(dx,dy,dz,tx,ty)=>`const h=horse,s=h.state,c=Math.cos(s.yaw),n=Math.sin(s.yaw);const T=new h.camera.position.constructor(s.x+c*${tx},${ty},s.z-n*${tx});const L=(x,z)=>[s.x+c*x+n*z,s.z-n*x+c*z];const [px,pz]=L(${dx},${dz});h.camera.position.set(px,${dy},pz);h.camera.lookAt(T);`;
const seq=async(tag,times,view)=>{
  const ok=await p.evaluate(()=>horse.startFeed()); console.log(tag,'started',ok);
  let tt=0;
  for(const T of times){await p.evaluate(`(()=>{for(let i=0;i<${Math.round((T-tt)*60)};i++){horse.upd(1/60);horse.updCart&&horse.updCart(1/60);} ${view} horse.renderer.render(horse.scene,horse.camera);})()`);tt=T;
   await p.screenshot({path:`/tmp/feed_${tag}_${T}.png`});}
  await p.evaluate(()=>{for(let i=0;i<400;i++){horse.upd(1/60);horse.updCart&&horse.updCart(1/60);} return horse.FEED.t});
};
await p.evaluate(()=>{for(let i=0;i<30;i++){horse.upd(1/60);horse.updCart(1/60);}});
await p.evaluate(()=>document.getElementById('basketBtn').click());
await seq('topbasket',[0.9,2.4],cam(-0.25,4.2,0.35,-0.1,1.4));
await p.evaluate(()=>document.getElementById('basketBtn').click());
await seq('topcart',[1.4,2.3,3.1],cam(-0.6,4.6,0.4,-0.6,1.3));
console.log('basketOn default check', await p.evaluate(()=>document.getElementById('basketBtn').classList.contains('on')));
console.log('errors',errs);await b.close()})();
