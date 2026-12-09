// pmlook1.js - both pushmi-pullyu heads follow the cursor: `node pmlook1.js X Y` moves the mouse to (X, Y) on a 900x700
// page and prints the two heads look yaw (opposite signs = both turned toward the same spot) + /tmp/lookX.png. live.html on :8765.
const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:700}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/live.html');await p.waitForFunction(()=>window.horse,null,{timeout:120000});
await p.waitForFunction(()=>window.introDone,null,{timeout:60000}).catch(()=>{});
await p.evaluate(()=>{document.getElementById('pmBtn').click();});await p.waitForTimeout(800);
// point at a spot on the ground in front of the camera, between the heads
const pt=[+process.argv[2]||200,+process.argv[3]||420];
for(let i=0;i<6;i++){await p.mouse.move(pt[0]+i,pt[1]);await p.waitForTimeout(500);}
await p.waitForTimeout(2500);await p.mouse.move(pt[0]+7,pt[1]);
const r=await p.evaluate(()=>{const h=horse,V=h.legs[0].lock.constructor;const tgt=new V(h.state.x-0.6,0.3,h.state.z+2.2);window.__p=[h.state.time];
 const dir=(bone)=>{const a=new V(),q=new h.camera.quaternion.constructor();bone.getWorldPosition(a);bone.getWorldQuaternion(q);const f=new V(1,0,0).applyQuaternion(q);const t=tgt.clone().sub(a).normalize();return (Math.acos(Math.max(-1,Math.min(1,f.x*t.x+f.z*t.z)/Math.hypot(f.x,f.z)/Math.hypot(t.x,t.z)))*57.3).toFixed(0)};
 return 'front head off-target '+dir(h.B.head)+' deg, back head '+dir(h.PM.bones.head)+' deg; PM.ly '+(h.PM.ly||0).toFixed(2)+' main ly '+h.state.lookYaw.toFixed(2)});
console.log(pt, r);await p.screenshot({path:'/tmp/look'+pt[0]+'.png'});await b.close()})();
