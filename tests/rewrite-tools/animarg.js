// animarg.js <in> <out> name,... : helpers that picked the animal themselves (const A = PLAYER.animal / PLAYER.animal.x)
// take it as an optional LAST parameter (A = PLAYER.animal); every call made where an animal A is in scope passes it.
const fs=require('fs'),acorn=require('acorn'),escope=require('eslint-scope');const MS=require('magic-string').default||require('magic-string');
const [inp,out,list]=process.argv.slice(2);const names=list.split(',');
const html=fs.readFileSync(inp,'utf8');const a=html.indexOf('<script type="module">')+22,b=html.indexOf('</script>',a);let code=html.slice(a,b);
// 1) definitions
const parse=c=>{const ast=acorn.parse(c,{ecmaVersion:'latest',sourceType:'module',ranges:true});return{ast,sm:escope.analyze(ast,{ecmaVersion:2022,sourceType:'module'})};};
let {ast,sm}=parse(code);let ms=new MS(code);const arity={};
for(const st of ast.body){
  let fn=null,nm=null;
  if(st.type==='FunctionDeclaration'&&names.includes(st.id.name)){fn=st;nm=st.id.name;}
  if(st.type==='VariableDeclaration')for(const d of st.declarations)if(names.includes(d.id.name)&&d.init&&d.init.type==='ArrowFunctionExpression'){fn=d.init;nm=d.id.name;}
  if(!fn)continue; arity[nm]=fn.params.length;
  const lastP=fn.params[fn.params.length-1];
  if(fn.type==='FunctionDeclaration'){
    const head=code.indexOf('{',fn.body.range[0]); const decl=' const A = PLAYER.animal;';
    if(code.slice(head+1,head+1+decl.length)!==decl) throw new Error(nm+': no "const A = PLAYER.animal;" at the top');
    ms.remove(head+1,head+1+decl.length);
  } else {
    // arrow: rewrite PLAYER.animal inside to A
    const body=code.slice(fn.body.range[0],fn.body.range[1]); const nb=body.split('PLAYER.animal').join('A');
    ms.overwrite(fn.body.range[0],fn.body.range[1],nb);
  }
  if(fn.type!=='FunctionDeclaration'&&code[fn.range[0]]!=='('){ ms.overwrite(lastP.range[0],lastP.range[1],'('+code.slice(lastP.range[0],lastP.range[1])+', A = PLAYER.animal)'); continue; }
  const close=lastP?lastP.range[1]:code.indexOf('(',fn.range[0])+1;
  ms.appendLeft(close,(lastP?', ':'')+'A = PLAYER.animal');
}
for(const n of names) if(arity[n]===undefined) throw new Error('not found '+n);
code=ms.toString(); fs.writeFileSync('/tmp/step1.js',code); ({ast,sm}=parse(code)); ms=new MS(code);
// 2) calls where an animal A is in scope (a parameter / local A, or the module A at load)
const mod=sm.scopes.find(s=>s.type==='module');const P=new Map();(function w(n,p){if(!n||typeof n.type!=='string')return;P.set(n,p);for(const k in n){if(k==='range')continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>x&&typeof x.type==='string'&&w(x,n));else if(v&&typeof v.type==='string')w(v,n);}})(ast,null);
let nc=0;
for(const n of names){ const v=mod.variables.find(x=>x.name===n);
  for(const r of v.references){ const id=r.identifier,call=P.get(id); if(!(call&&call.type==='CallExpression'&&call.callee===id))continue;
    let s=r.from,hasA=false,inFn=false; while(s&&s!==mod){ if(s.variables.some(x=>x.name==='A'))hasA=true; if(s.type==='function')inFn=true; s=s.upper; }
    if(inFn&&!hasA) continue;   // a handler with no animal of its own: the default (PLAYER.animal) is right
    const k=call.arguments.length, pad=Array(Math.max(0,arity[n]-k)).fill('undefined');
    const end=call.range[1]-1; ms.appendLeft(end,(k?', ':'')+[...pad,'A'].join(', ')); nc++; } }
code=ms.toString(); acorn.parse(code,{ecmaVersion:'latest',sourceType:'module'});
fs.writeFileSync(out,html.slice(0,a)+code+html.slice(b)); console.log('helpers',names.length,'calls given A',nc);
