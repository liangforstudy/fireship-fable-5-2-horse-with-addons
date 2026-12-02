const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:500,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.horse,null,{timeout:90000});
const r=await p.evaluate(()=>{const h=horse,s=h.state,out=[],D=57.2958;window.requestAnimationFrame=()=>0;
 const loc=(L)=>{const v=L.gNow.clone();h.scene.getObjectByName?0:0;const c=Math.cos(s.yaw),sn=Math.sin(s.yaw),dx=v.x-s.x,dz=v.z-s.z;return [c*dx-sn*dz, sn*dx+c*dz]};// body frame (x fwd, z)
 const run=(sec,label,act)=>{if(act)act();let slip=0,crossF=0,crossH=0,t=0,doneAt=-1,maxStretch=0;
  for(let i=0;i<sec*60;i++){const prev=h.legs.map(L=>L.stance?L.lock.clone():null);h.upd(1/60);t+=1/60;
   h.legs.forEach((L,j)=>{if(L.stance&&prev[j]&&s.skid<0.05)slip=Math.max(slip,prev[j].distanceTo(L.lock))});
   for(const front of [true,false]){const [A,B2]=h.legs.filter(L=>L.front===front);const za=loc(A)[1],zb=loc(B2)[1];// A,B2 sides
     const sep=(A.s>0?za-zb:zb-za); // >0 normal (R side has larger z), <0 crossed
     if(A.stance&&B2.stance){if(front)crossF=Math.min(crossF,sep);else crossH=Math.min(crossH,sep);}}
   if(s.turnTo===null&&doneAt<0)doneAt=t;}
  out.push(`${label}: yaw=${(s.yaw*D).toFixed(1)} done@${doneAt.toFixed(2)}s slip=${slip.toFixed(3)} frontCross=${(-crossF*100).toFixed(1)}cm hindCross=${(-crossH*100).toFixed(1)}cm gait=${s.gait}`)};
 const c=id=>()=>document.getElementById(id).click();
 c('tack')();c('bodyType')();c('clothes')();run(1,'settle');
 run(5,'haunches L',c('tL'));
 run(6,'front-first R',()=>{c('pivot')();c('tR')()});
 c('pivot')();
 run(5,'spook',c('tK'));
 run(3,'after bolt');
 return out});
console.log(r.join('\n'));console.log('errors',errs);await b.close()})();
