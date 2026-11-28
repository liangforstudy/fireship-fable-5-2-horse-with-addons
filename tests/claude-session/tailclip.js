const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:700,height:500}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
await p.evaluate(async()=>{horse.toggleCart();await new Promise(r=>{const t=setInterval(()=>{if(horse.CART.on){clearInterval(t);r()}},100)});window.requestAnimationFrame=()=>0;});
const r=await p.evaluate(()=>{const h=horse,s=h.state,C=h.CART,out=[];
 let tail=null;h.scene.traverse(o=>{if(o.isSkinnedMesh&&o.geometry.attributes.hair&&o.geometry.attributes.position.count>20000)tail=o;});
 const n=tail.geometry.attributes.position.count,v=new tail.position.constructor();
 const step=()=>{h.upd(1/60);h.updCart(1/60);};
 const g=k=>document.querySelector(`[data-g="${k}"]`).click(), c=id=>document.getElementById(id).click();
 let worst=0,worstX=-9,frames=0,clipFrames=0;
 const sample=label=>{let inside=0;const bx=[];for(let i=0;i<n;i+=3){tail.getVertexPosition(i,v);tail.localToWorld(v);C.inner.worldToLocal(v);
   if(v.x>worstX&&v.y>0.7&&v.y<1.25&&Math.abs(v.z)<0.62)worstX=v.x;
   if(v.x>-0.82&&v.x<0.53&&v.y>0.76&&v.y<1.2&&Math.abs(v.z)<0.62)inside++;}
   frames++;if(inside)clipFrames++;worst=Math.max(worst,inside);return inside;};
 const run=(sec,label,act)=>{if(act)act();worst=0;worstX=-9;frames=0;clipFrames=0;for(let i=0;i<sec*60;i++){step();if(i%6==0)sample();}
   out.push(`${label}: frames with tail in the cart ${clipFrames}/${frames}, worst ${worst*3} tail vertices inside, tail reaches cart x=${worstX.toFixed(3)} (front board at 0.48)`);};
 run(8,'standing (swishes)');
 run(6,'walk',()=>g(1)); run(10,'walk 90R',()=>c('tR'));
 run(6,'trot',()=>g(2)); run(10,'trot 90L',()=>c('tL')); run(14,'trot 180',()=>c('tU'));
 s.annoy=1; run(8,'trot annoyed swishing (bad rider)',()=>{});
 return out});
console.log(r.join('\n'),'\nerrors',errs);await b.close()})();
