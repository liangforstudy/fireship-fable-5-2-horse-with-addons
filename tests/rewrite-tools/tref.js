const fs=require('fs'),acorn=require('acorn'),escope=require('eslint-scope');
const html=fs.readFileSync(process.argv[2],'utf8');const a=html.indexOf('<script type="module">')+22,b=html.indexOf('</script>',a);
const ast=acorn.parse(html.slice(a,b),{ecmaVersion:'latest',sourceType:'module',ranges:true});
const sm=escope.analyze(ast,{ecmaVersion:2022,sourceType:'module'});const mod=sm.scopes.find(s=>s.type==='module');
for(const n of process.argv[3].split(',')){const v=mod.variables.find(x=>x.name===n);const where={};
for(const r of v.references){let s=r.from,hasA=false,fn=null;while(s&&s!==mod){if(s.variables.some(x=>x.name==='A'))hasA=true;if(s.type==='function')fn=s.block;s=s.upper;}
const k=!fn?'load':hasA?'A':'noA:'+(fn.id?fn.id.name:'anon@'+fn.range[0]);where[k]=(where[k]||0)+1;}console.log(n,JSON.stringify(where));}
