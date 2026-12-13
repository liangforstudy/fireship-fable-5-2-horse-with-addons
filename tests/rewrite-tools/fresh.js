// fresh.js <in> <out> k1,k2,... : phase B1 - each per-animal starting value becomes a factory, so another animal can get
// its own fresh copy:  A.k = <init>;  ->  A.k = (FRESH['k'] = A => (<init>))(A);   (top-level statements only; the factory's
// own parameter A shadows the module's, so the init builds for whichever animal it is given). Keys may be paths
// ('rider.rf' for A.rider.rf = ...). The order of FRESH is the page's order (later inits may read earlier fields).
const fs=require('fs'),acorn=require('acorn');const MS=require('magic-string').default||require('magic-string');
const [inp,out,list]=process.argv.slice(2);const keys=list.split(',');
const html=fs.readFileSync(inp,'utf8');const a=html.indexOf('<script type="module">')+22,b=html.indexOf('</script>',a);let code=html.slice(a,b);
const ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'module',ranges:true});const ms=new MS(code);const found={};
const path=n=>{const p=[];while(n.type==='MemberExpression'&&!n.computed){p.unshift(n.property.name);n=n.object;}return n.type==='Identifier'&&n.name==='A'?p.join('.'):null;};
for(const st of ast.body){ if(st.type!=='ExpressionStatement'||st.expression.type!=='AssignmentExpression'||st.expression.operator!=='=')continue;
  const k=path(st.expression.left); if(!k||!keys.includes(k)||found[k])continue; found[k]=1; const r=st.expression.right;
  ms.appendLeft(r.range[0],`(FRESH['${k}'] = A => (`); ms.appendRight(r.range[1],`))(A)`); }
const miss=keys.filter(k=>!found[k]); if(miss.length) throw new Error('not found: '+miss);
code=ms.toString();
const anchor='const A = ANIMALS[0];'; if(!code.includes('const FRESH = {};')) code=code.replace(anchor, anchor+`\n// Phase B (one duplicate system): every per-animal starting value is recorded as a factory, so makeAnimal() can give
// another animal its own fresh copy (filled in order, as the page creates them).
const FRESH = {};`);
acorn.parse(code,{ecmaVersion:'latest',sourceType:'module'});
fs.writeFileSync(out,html.slice(0,a)+code+html.slice(b));console.log('factories:',keys.length);
