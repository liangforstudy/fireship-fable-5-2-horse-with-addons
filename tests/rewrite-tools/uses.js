// uses.js <page> fn1,fn2 : module-level names the given functions (and their nested closures) touch, with counts
const fs=require('fs'),acorn=require('acorn'),escope=require('eslint-scope');
const html=fs.readFileSync(process.argv[2],'utf8');const a=html.indexOf('<script type="module">')+22,b=html.indexOf('</script>',a);
const ast=acorn.parse(html.slice(a,b),{ecmaVersion:'latest',sourceType:'module',ranges:true});
const sm=escope.analyze(ast,{ecmaVersion:2022,sourceType:'module'});const mod=sm.scopes.find(s=>s.type==='module');
const fns=process.argv[3].split(',');const cnt={};
for(const v of mod.variables){const d=v.defs[0];for(const r of v.references){let s=r.from;while(s&&s.upper!==mod)s=s.upper;
 if(s&&s.block.type==='FunctionDeclaration'&&fns.includes(s.block.id.name)){const k=v.name+'\t'+(d.type==='Variable'?d.parent.kind:d.type)+(r.isWrite()?'\tW':'');cnt[k]=(cnt[k]||0)+1;}}}
for(const [k,n] of Object.entries(cnt).sort((x,y)=>y[1]-x[1]))console.log(n+'\t'+k);
