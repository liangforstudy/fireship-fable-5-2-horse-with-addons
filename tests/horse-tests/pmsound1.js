// pmsound1.js - pushmi hoof sound beats: 4 legs walk = 4 even beats; on two legs (either pair up) walk and a 90 turn = single even beats, no doubles. Needs pb.html with hoofSound logging: sed "s/^function hoofSound(vol) {/function hoofSound(vol) { if (window.__t) window.__t.push(window.__f);/". ~30 s.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/pb.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
console.log(await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const h=horse,st=1/60;const out=[];
 window.__t=[];let f=0;const orig=h.hoofSoundHook;
 for(const [name,K,first,act] of [['4 legs walk',0.25,'back','walk'],['2 legs walk (back up)',0.6,'back','walk'],['2 legs walk (front up)',0.6,'front','walk'],['2 legs 90 turn',0.6,'back','turn']]){
  h.pmSet(false);h.pmSet(true);h.PM.first=first;h.PM.K=K;h.PM.W=Math.min(K,h.PM.Wmax);h.setGait(0);for(let j=0;j<90;j++)h.upd(st);
  window.__t=[];f=0;if(act==='walk')h.setGait(1);else h.turnBy(Math.PI/2);
  for(let j=0;j<240;j++){window.__f=j;h.upd(st);}h.setGait(0);
  const t=window.__t;const gaps=t.slice(1).map((x,i)=>x-t[i]);out.push(name+': '+t.length+' sounds, gaps(frames) '+gaps.slice(0,12).join(','));}
 return out.join('\n')}));await b.close()})();
