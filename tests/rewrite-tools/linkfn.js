// riderfn.js <in.html> <out.html>
// Characters step 1b: a function that takes the animal A but only ever uses it as A.rider (the rider character) takes
// the rider instead: its first parameter becomes R, A.rider inside becomes R, and every call passes (first arg).rider.
// Repeats until nothing changes (a caller that only passed A.rider on can convert next round). Functions that use both
// the horse and his rider keep A (the riding link).
const fs = require('fs'), acorn = require('acorn'), escope = require('eslint-scope');
const MS = require('magic-string').default || require('magic-string');
const [inp, out, LINK = 'rider', PN = 'R'] = process.argv.slice(2);   // link: rider | twin; PN: the parameter name
const html = fs.readFileSync(inp, 'utf8'), TAG = '<script type="module">';
const a = html.indexOf(TAG) + TAG.length, b = html.indexOf('</script>', a);
let code = html.slice(a, b); const done = [];
for (let round = 0; round < 20; round++) {
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', ranges: true });
  const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' });
  const P = new Map(); (function walk(n, p) { if (!n || typeof n.type !== 'string') return; P.set(n, p);
    for (const k in n) { if (k === 'range') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && walk(x, n)); else if (v && typeof v.type === 'string') walk(v, n); } })(ast, null);
  const mod = sm.scopes.find(s => s.type === 'module'); const ms = new MS(code); let n = 0;
  for (const v of mod.variables) {
    if (v.defs.length !== 1 || v.defs[0].type !== 'FunctionName') continue;
    const fn = v.defs[0].node; if (P.get(fn).type !== 'Program') continue;
    const p0 = fn.params[0]; if (!p0 || p0.type !== 'Identifier' || p0.name !== 'A') continue;
    if (v.references.some(r => { const p = P.get(r.identifier); return !(p && p.type === 'CallExpression' && p.callee === r.identifier && p.arguments.length); })) continue;
    const fs_ = sm.acquire(fn), Av = fs_.variables.find(x => x.name === 'A');
    if (!Av.references.length) continue;
    const ok = Av.references.every(r => { if (r.isWrite()) return false; const id = r.identifier, p = P.get(id);
      return p && p.type === 'MemberExpression' && p.object === id && !p.computed && p.property.name === LINK; });
    if (!ok) continue;
    if (fs_.through.some(r => r.identifier.name === PN) || sm.scopes.some(s => s.block.range[0] >= fn.range[0] && s.block.range[1] <= fn.range[1] && s.variables.some(x => x.name === PN))) continue;   // R taken inside
    ms.overwrite(p0.range[0], p0.range[1], PN);
    for (const r of Av.references) { const p = P.get(r.identifier); ms.overwrite(p.range[0], p.range[1], PN); }
    for (const r of v.references) { const call = P.get(r.identifier), a0 = call.arguments[0];
      ms.appendLeft(a0.range[1], a0.type === 'Identifier' || a0.type === 'MemberExpression' ? '.' + LINK : ').' + LINK);
      if (!(a0.type === 'Identifier' || a0.type === 'MemberExpression')) ms.prependRight(a0.range[0], '('); }
    done.push(v.name); n++;
  }
  if (!n) break;
  code = ms.toString(); acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module' });
  console.log(`round ${round + 1}: ${n} functions now take the ${LINK}`);
}
fs.writeFileSync(out, html.slice(0, a) + code + html.slice(b));
console.log(done.sort().join(', '));
