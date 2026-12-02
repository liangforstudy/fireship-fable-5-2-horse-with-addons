const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:500,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
const r=await p.evaluate(()=>{const h=horse,s=h.state,out=[];
 window.requestAnimationFrame=()=>0; // stop live loop
 const D=57.2958;let slip=0;
 const run=(sec,label,act)=>{if(act)act();slip=0;let maxB=0,minH=9;for(let i=0;i<sec*60;i++){const prev=h.legs.map(L=>L.stance?L.lock.clone():null);h.upd(1/60);
   h.legs.forEach((L,j)=>{if(L.stance&&prev[j]&&s.skid<0.05){slip=Math.max(slip,prev[j].distanceTo(L.lock))}});maxB=Math.max(maxB,Math.abs(s.bend));}
   out.push(label+' yaw='+(s.yaw*D).toFixed(1)+' bend='+(s.bend*D).toFixed(1)+' maxBend='+(maxB*D).toFixed(0)+' turn='+(s.turnTo===null?'done':'busy')+' v='+s.v.toFixed(2)+' gait='+s.gait+' slip='+slip.toFixed(3)+' pos='+s.x.toFixed(2)+','+s.z.toFixed(2));};
 const c=id=>()=>document.getElementById(id).click(), g=n=>()=>document.querySelector(`[data-g="${n}"]`).click();
 run(1,'settle');
 run(4,'stand R back',c('tR'));
 run(5,'stand L front',()=>{c('pivot')();c('tL')()});
 run(3,'walk',g(1)); run(6,'walk L',c('tL'));
 run(3,'gallop',g(4)); run(4,'gallop R',c('tR'));
 run(0.5,'skid start',c('tU')); const sk=s.skid; run(8,'after 180',null); out.push('skid peak≈'+sk.toFixed(2));
 run(4,'rigid R',()=>{c('bendBtn')();c('tR')()});
 return out});
console.log(r.join('\n'));console.log('errors',errs);await b.close()})();
