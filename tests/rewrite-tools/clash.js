const fs=require('fs'),acorn=require('acorn'),escope=require('eslint-scope');
const html=fs.readFileSync(process.argv[2],'utf8');const a=html.indexOf('<script type="module">')+22,b=html.indexOf('</script>',a);
const ast=acorn.parse(html.slice(a,b),{ecmaVersion:'latest',sourceType:'module',ranges:true});
const sm=escope.analyze(ast,{ecmaVersion:2022,sourceType:'module'});
for(const n of process.argv[3].split(',')){const c={};for(const s of sm.scopes)for(const v of s.variables)if(v.name===n)c[s.type]=(c[s.type]||0)+1;
const thr=sm.scopes.find(s=>s.type==='module').through.filter(r=>r.identifier.name===n).length;console.log(n,JSON.stringify(c),'through',thr);}
