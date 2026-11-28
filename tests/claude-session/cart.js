const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});

await p.evaluate(async()=>{horse.toggleCart(); await new Promise(r=>{const t=setInterval(()=>{if(horse.CART.built&&horse.CART.group.visible){clearInterval(t);r()}},100)});window.requestAnimationFrame=()=>0;});
const r=await p.evaluate(()=>{const h=horse,s=h.state,C=h.CART,out=[],D=57.2958;
 const step=()=>{h.upd(1/60);h.updLong(1/60);h.updCart(1/60);};
 const run=(sec,label,act)=>{if(act)act();let maxB=0,maxRel=0,minR=1e9;let px=s.x,pz=s.z,py=s.yaw;for(let i=0;i<sec*60;i++){step();maxB=Math.max(maxB,Math.abs(s.bend));maxRel=Math.max(maxRel,Math.abs(((C.yaw-s.yaw+9.42)%6.283)-3.1416));
   const dy=s.yaw-py,dd=Math.hypot(s.x-px,s.z-pz);if(Math.abs(dy)>1e-4&&dd>1e-4)minR=Math.min(minR,dd/Math.abs(dy));px=s.x;pz=s.z;py=s.yaw;}
   out.push(label+' yaw='+(s.yaw*D).toFixed(1)+' maxBend='+(maxB*D).toFixed(1)+' maxCartSwing='+(maxRel*D).toFixed(1)+' minRadius='+minR.toFixed(1)+' turn='+(s.turnTo===null?'done':'busy')+' gait='+s.gait+' wheel='+C.wheels[0].spin.rotation.z.toFixed(1)+'/'+C.wheels[1].spin.rotation.z.toFixed(1));};
 const c=id=>()=>document.getElementById(id).click(), g=n=>()=>document.querySelector(`[data-g="${n}"]`).click();
 run(1,'hitched');
 run(2,'stand: A held',()=>{s.steer=1}); s.steer=0;
 run(12,'stand 90R',c('tR'));
 run(2,'rear?',c('rear')); out.push('rear='+s.rear+' pending='+s.pendingRear);
 run(3,'trot',g(2)); run(8,'trot 90L',c('tL'));
 run(3,'gallop',g(4)); run(8,'gallop 180',c('tU')); out.push('skid='+s.skid.toFixed(2));
 run(3,'stand',g(0)); run(14,'stand 180',c('tU'));
 run(2,'spook',c('tK'));
 return out});
console.log(r.join('\n'));
// pictures
const shot=async(name,fn)=>{await p.evaluate(fn);await p.evaluate(()=>horse.renderer.render(horse.scene,horse.camera));await p.screenshot({path:'/tmp/'+name+'.png'});};
await p.evaluate(()=>{const h=horse;for(let i=0;i<14*60;i++){h.upd(1/60);h.updLong(1/60);h.updCart(1/60)};document.querySelector('[data-g="1"]').click();for(let i=0;i<120;i++){h.upd(1/60);h.updCart(1/60)}});
const cam=(dx,dy,dz,tx=-0.8,ty=0.9)=>`(()=>{const h=horse,s=h.state,c=Math.cos(s.yaw),n=Math.sin(s.yaw);const T=new h.camera.position.constructor(s.x+c*${tx},${ty},s.z-n*${tx});h.controls.target.copy(T);const L=(x,z)=>[s.x+c*x+n*z,s.z-n*x+c*z];const [px,pz]=L(${dx},${dz});h.camera.position.set(px,${dy},pz);h.camera.lookAt(T);h.controls.update();})()`;
await shot('cart_side',cam(-0.8,1.6,6.5));
await shot('cart_back',cam(-6,2.6,2.5));
await shot('cart_top',cam(-1.5,4.5,1.2,-1.6,0.8));
await shot('cart_front',cam(4,1.8,3,0.2,1.1));
await p.evaluate(()=>{document.querySelector('[data-g="0"]').click();for(let i=0;i<120;i++){horse.upd(1/60);horse.updCart(1/60)};horse.toggleCart();for(let i=0;i<200;i++){horse.upd(1/60);horse.updCart(1/60)}});
await shot('cart_parked',cam(-0.8,1.8,6.5,-1.2));
console.log('errors',errs);await b.close()})();
