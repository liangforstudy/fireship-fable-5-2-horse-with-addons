// Brain gait, long horse (1.7.4): how far each leg pair's hoof slides along the ground BEFORE that pair starts
// stepping (it waits in its standing pose, which rides with the body). Expect <= ~0.25 m for every pair (1.7.3: up
// to 3.5 m for the last pair with 12 sections at the walk). Needs index.html (README sed line with `upd: updateHorse`).
// node brainslip1.js SECTIONS LEAD GAIT   e.g. node brainslip1.js 12 0 1   (lead 0 = front legs first; gait 1-4). ~25 s.
const {chromium}=require(process.env.PW || '/tmp/node_modules/playwright-core');
const [N,LEAD,GAIT]=process.argv.slice(2).map(Number);
(async()=>{const t0=Date.now();const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:600,height:400}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/'+(process.env.PAGE||'index.html'));await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.evaluate(()=>document.getElementById('lp1').click());await p.waitForFunction(()=>horse.LONG.n===1,null,{timeout:120000});
const r=await p.evaluate(({N,LEAD,GAIT})=>{window.requestAnimationFrame=()=>0;const h=horse,s=h.state;
h.setLongCount(N); h.LONG.path.length=0;   // fresh straight path, long enough for ~15 sections
if(!h.BRAIN.on)document.getElementById('gaitMode').click(); if(h.BRAIN.lead!==LEAD)document.getElementById('leadB').click();
document.querySelector('[data-g="0"]').click();for(let i=0;i<120;i++){h.upd(1/60);h.updLong(1/60);}
document.querySelector(`[data-g="${GAIT}"]`).click();
const V=h.camera.position.constructor;const tip=(bone,dy)=>{bone.updateWorldMatrix(true,false);return new V(0,dy,0).applyMatrix4(bone.matrixWorld);};
const pts=()=>{const o=[tip(h.B.pasL,-0.08)];for(let i=0;i<N;i++){const S=h.LONG.sections[i],K=S[(S.kind || S.type)];o.push((S.kind || S.type)==='F'?tip(K.bones[3],-0.45):tip(K.bones[4],-0.1));}o.push(tip(h.B.hpasL,-0.1));return o;};
const F=[];for(let i=0;i<360;i++){h.upd(1/60);h.updLong(1/60);F.push({seq:h.BRAIN.seq.slice(),P:pts().map(q=>[q.x,q.y,q.z])});}
const res=[];for(let k=0;k<N+2;k++){const mn=Math.min(...F.map(f=>f.P[k][1]));let w=0;
for(let i=1;i<F.length;i++){const a=F[i-1].P[k],c=F[i].P[k];if(a[1]<mn+0.03&&c[1]<mn+0.03&&F[i].seq[k]<0.02)w+=Math.hypot(c[0]-a[0],c[2]-a[2]);}res.push(w);}
return res;},{N,LEAD,GAIT});
const worst=Math.max(...r);
console.log(`sections ${N} lead ${LEAD} gait ${GAIT}: slide before start per pair (m) ${r.map(v=>v.toFixed(2)).join(' ')}`);
console.log(`worst ${worst.toFixed(2)} m -> ${worst<=0.3?'PASS':'FAIL'} (${((Date.now()-t0)/1000).toFixed(1)} s)`);await b.close()})();
