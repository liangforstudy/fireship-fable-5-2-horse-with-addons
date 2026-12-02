const {chromium}=require('/tmp/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:500,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/'+process.argv[2]);await p.waitForFunction(()=>window.horse,null,{timeout:90000});await p.waitForTimeout(1500);
for(const [n,az] of [['side',0.35],['back',-0.9]]){
await p.evaluate(az=>{const {camera,controls}=horse;controls.target.set(-0.72,0.85,0);camera.position.set(-0.72+Math.sin(az)*1.4,0.95,Math.cos(az)*1.4);controls.update();},az);
await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/${process.argv[3]}-${n}.png`});}
console.log(errs);await b.close()})();
