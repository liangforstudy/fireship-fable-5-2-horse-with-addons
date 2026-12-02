// simulate the auto-quality controller on a jittery fps trace near the threshold
const fs=require('fs');const src=fs.readFileSync('/home/claude/horse/horse-turns.html','utf8');
const a=src.indexOf('function autoQuality(fps) {'),b=src.indexOf('\n}\n',a)+2;
let PERF={auto:true,pr:2,prMax:2,good:0,slow:0,cool:0,lastUp:-99,lockUntil:0,t:0},grassQ={density:1,target:1},changes=0,last='';
const renderer={setPixelRatio(){}};
eval(src.slice(a,b));
// phone hovering around 50: full quality gives ~47, 50% grass gives ~55, 25% gives ~60
for(let s=0;s<180;s++){const base=grassQ.target>=1?47:grassQ.target>=0.5?55:60;const fps=base+(Math.random()*6-3)+(PERF.pr<2?5:0);
 autoQuality(fps);const st=grassQ.target+'/'+PERF.pr;if(st!==last){changes++;last=st;}}
console.log('quality changes in 3 minutes of jittery fps:',changes-1,'final grass',grassQ.target,'res',PERF.pr);
