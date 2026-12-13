// twin.js <in> <out> : characters step 3 - the pushmi-pullyu's back half becomes a character of its own (A.twin),
// conjoined with him. Its body fields move off the join state A.pm:  X.pm.f -> X.twin.g  (X = A / PLAYER.animal).
// A.pm keeps read-only stand-ins (non-enumerable getters) so tests reading window.horse.PM.root / .bones / .legs work.
const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');const MS=require('magic-string').default||require('magic-string');
const [inp,out]=process.argv.slice(2);
const MAP={root:'group',bones:'B',list:'boneList',body:'mesh',mat:'coatMat',legs:'legs',revMat:'revMat'};
const html=fs.readFileSync(inp,'utf8');const a=html.indexOf('<script type="module">')+22,b=html.indexOf('</script>',a);let code=html.slice(a,b);
const ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'module',ranges:true});const ms=new MS(code);const cnt={};
const isAnimal=o=>(o.type==='Identifier'&&o.name==='A')||(o.type==='MemberExpression'&&!o.computed&&o.object.type==='Identifier'&&o.object.name==='PLAYER'&&o.property.name==='animal');
walk.full(ast,n=>{ if(n.type==='MemberExpression'&&!n.computed&&MAP[n.property.name]&&n.object.type==='MemberExpression'&&!n.object.computed&&n.object.property.name==='pm'&&isAnimal(n.object.object)){
  ms.overwrite(n.object.property.range[0],n.property.range[1],'twin.'+MAP[n.property.name]); cnt[n.property.name]=(cnt[n.property.name]||0)+1; }});
code=ms.toString();
// the join state's literal: drop the body fields, then the twin + stand-ins right after it
const i=code.indexOf('A.pm = {'), j=code.indexOf('};',i)+2; let lit=code.slice(i,j);
for (const k of ['root: null, ','bones: {}, ','list: [], ','legs: [], ']) { if(!lit.includes(k)) throw new Error('literal: '+k); lit=lit.replace(k,''); }
lit+=`
// Characters step 3 (roadmap, user 2026-12-13): the back half is a horse character of its own - the twin - conjoined
// with him while he is a pushmi-pullyu (A.twin / twin.conjoined). Its body: group (root), B (bones), boneList, mesh,
// coatMat, legs (its forelegs), revMat. A.pm is the join between them (waist, squeeze, lead, transitions ...).
A.twin = { name: 'twin', type: TYPES.horse, conjoined: A, group: null, B: {}, boneList: [], mesh: null, coatMat: null, legs: [], revMat: null };
ANIMALS.push(A.twin);
for (const [k, v] of Object.entries(${JSON.stringify(MAP)})) Object.defineProperty(A.pm, k, { get: () => A.twin[v], enumerable: false });   // old names, read-only (tests)`;
code=code.slice(0,i)+lit+code.slice(j);
acorn.parse(code,{ecmaVersion:'latest',sourceType:'module'});
fs.writeFileSync(out,html.slice(0,a)+code+html.slice(b));console.log(JSON.stringify(cnt));
