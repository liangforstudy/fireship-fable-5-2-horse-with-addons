// tcall.js <in> <out> fnName typeKey : calls to fnName where an animal A is in scope -> A.type.typeKey(...)
const fs=require('fs'),acorn=require('acorn'),escope=require('eslint-scope');const MS=require('magic-string').default||require('magic-string');
const [inp,out,fn,key]=process.argv.slice(2);const html=fs.readFileSync(inp,'utf8');const a=html.indexOf('<script type="module">')+22,b=html.indexOf('</script>',a),code=html.slice(a,b);
const ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'module',ranges:true});const sm=escope.analyze(ast,{ecmaVersion:2022,sourceType:'module'});
const mod=sm.scopes.find(s=>s.type==='module'),v=mod.variables.find(x=>x.name===fn);const ms=new MS(code);let n=0,k=0;
for(const r of v.references){let s=r.from,hasA=false,inFn=false;while(s&&s!==mod){if(s.variables.some(x=>x.name==='A'))hasA=true;if(s.type==='function')inFn=true;s=s.upper;}
 if(hasA||!inFn){ms.overwrite(r.identifier.range[0],r.identifier.range[1],'A.type.'+key);n++;}else k++;}
fs.writeFileSync(out,html.slice(0,a)+ms.toString()+html.slice(b));console.log(`${fn}: ${n} calls -> A.type.${key}, ${k} left (no animal in scope)`);
