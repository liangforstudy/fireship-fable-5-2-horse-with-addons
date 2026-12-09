// pmfronthoof1.js - P6 front pair up first: the standing back pair (clone) keeps its hooves on the ground (hoofLocal y ~0.08) while his pair folds. pb.html on :8765 (stepped copy). ~20 s.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/pb.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
console.log(await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;h.pmSet(true);h.PM.first='front';const out=[];
 for(const K of [0.25,0.33,0.45]){h.PM.K=K;h.PM.W=Math.min(K,h.PM.Wmax);for(let j=0;j<40;j++)h.upd(st);h.scene.updateMatrixWorld(true);
  const L=h.PM.legs[0],R=h.PM.root,f=v=>v.toArray().map(x=>x.toFixed(2)).join(',');
  out.push('K'+K+' ovr '+(L.ovr||0).toFixed(3)+' hoofLocal '+f(R.worldToLocal(L.bones[5].getWorldPosition(new h.V3c())))+' slide '+(L.slide||0).toFixed(2)+' glide '+L.gx.toFixed(3)+','+L.gy.toFixed(3));}
 return out.join('\n')}));await b.close()})();
