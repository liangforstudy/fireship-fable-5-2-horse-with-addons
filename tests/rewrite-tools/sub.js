// sub.js <in> <out> sub old:new,...  : property moves into a sub-object of the animal:
//   A.old / PLAYER.animal.old  ->  A.sub.new / PLAYER.animal.sub.new   (non-computed member access only)
const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');const MS=require('magic-string').default||require('magic-string');
const [inp,out,sub,list]=process.argv.slice(2);const map=Object.fromEntries(list.split(',').map(x=>{const[o,n]=x.split(':');return[o,n||o];}));
const html=fs.readFileSync(inp,'utf8');const a=html.indexOf('<script type="module">')+22,b=html.indexOf('</script>',a),code=html.slice(a,b);
const ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'module',ranges:true});const ms=new MS(code);const cnt={};
const isAnimal=o=>(o.type==='Identifier'&&o.name==='A')||(o.type==='MemberExpression'&&!o.computed&&o.object.type==='Identifier'&&o.object.name==='PLAYER'&&o.property.name==='animal');
walk.full(ast,n=>{if(n.type==='MemberExpression'&&!n.computed&&n.property.type==='Identifier'&&map[n.property.name]!==undefined&&isAnimal(n.object)){
 ms.overwrite(n.property.range[0],n.property.range[1],sub+'.'+map[n.property.name]);cnt[n.property.name]=(cnt[n.property.name]||0)+1;}});
const res=ms.toString();acorn.parse(res,{ecmaVersion:'latest',sourceType:'module'});fs.writeFileSync(out,html.slice(0,a)+res+html.slice(b));console.log(JSON.stringify(cnt));
