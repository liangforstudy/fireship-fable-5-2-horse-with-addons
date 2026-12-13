// pass3.js <in.html> <out.html> [rename old:new,...]
// M1 pass 3: functions take the animal. Every module-level function declaration that uses the animal `A` (directly,
// or by calling one that does) gets `A` as its first parameter, and every call to it passes `A` first. Inside such a
// function `A` is now its own parameter (the animal it works on); everywhere else the module's A (= ANIMALS[0]).
// Only functions that are never used other than as a direct call are changed (exported to window.horse, passed as a
// callback, .call / .apply, used before / outside a call = skipped and listed), so outside callers keep working.
const fs = require('fs'), acorn = require('acorn'), escope = require('eslint-scope');
const MagicString = require('magic-string').default || require('magic-string');
const [inp, out, ren] = process.argv.slice(2);
const html = fs.readFileSync(inp, 'utf8'), TAG = '<script type="module">';
const a = html.indexOf(TAG) + TAG.length, b = html.indexOf('</script>', a), code = html.slice(a, b);
const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', ranges: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' });
const P = new Map(); (function walk(n, p) { if (!n || typeof n.type !== 'string') return; P.set(n, p);
  for (const k in n) { if (k === 'range') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && walk(x, n)); else if (v && typeof v.type === 'string') walk(v, n); } })(ast, null);
const mod = sm.scopes.find(s => s.type === 'module');
const topFn = s => { while (s && s.upper !== mod) s = s.upper; return s && s.block.type === 'FunctionDeclaration' && P.get(s.block).type === 'Program' ? s.block : null; };
const Avar = mod.variables.find(v => v.name === 'A');
const fnVar = new Map();   // name -> variable, for top-level function declarations
for (const v of mod.variables) if (v.defs.length === 1 && v.defs[0].type === 'FunctionName' && P.get(v.defs[0].node).type === 'Program') fnVar.set(v.name, v);
// eligible: every reference is the callee of a plain call, and the function doesn't use `arguments`
const bad = new Map();
for (const [n, v] of fnVar) {
  const node = v.defs[0].node; let why = null;
  if (node.generator) why = 'generator';
  for (const r of v.references) { const id = r.identifier, p = P.get(id); if (!(p && p.type === 'CallExpression' && p.callee === id)) { why = 'used as a value at ' + id.range[0]; break; } }
  const fsScope = sm.acquire(node); if (fsScope && fsScope.variables.find(x => x.name === 'arguments' && x.references.length)) why = 'uses arguments';
  if (why) bad.set(n, why);
}
// which functions use A: directly, then by calling one that does (fixed point)
const uses = new Set();
for (const r of Avar.references) { const f = topFn(r.from); if (f) uses.add(f.id.name); }
const calls = new Map();   // caller -> callees (top-level function names called inside it)
for (const [n, v] of fnVar) for (const r of v.references) { const f = topFn(r.from); if (f) { if (!calls.has(f.id.name)) calls.set(f.id.name, new Set()); calls.get(f.id.name).add(n); } }
let grew = true; const take = n => uses.has(n) && !bad.has(n);
while (grew) { grew = false; for (const [caller, cs] of calls) if (!uses.has(caller) && [...cs].some(take)) { uses.add(caller); grew = true; } }
const hasA = n => { const pr = fnVar.get(n).defs[0].node.params[0]; return pr && pr.type === 'Identifier' && pr.name === 'A'; };
const chosen = [...uses].filter(take).filter(n => !hasA(n)).sort();
const skipped = [...uses].filter(n => bad.has(n)).sort();
const rename = Object.fromEntries((ren || '').split(',').filter(Boolean).map(x => x.split(':')));
const ms = new MagicString(code);
for (const n of chosen) {
  const v = fnVar.get(n), node = v.defs[0].node, nn = rename[n] || n;
  if (nn !== n) ms.overwrite(node.id.range[0], node.id.range[1], nn);
  // first parameter
  const open = code.indexOf('(', node.id.range[1]);
  ms.appendLeft(open + 1, node.params.length ? 'A, ' : 'A');
  for (const r of v.references) { const id = r.identifier, call = P.get(id);
    if (nn !== n) ms.overwrite(id.range[0], id.range[1], nn);
    const o = code.indexOf('(', call.callee.range[1]);   // (optional chaining f?.() not used here)
    ms.appendLeft(o + 1, call.arguments.length ? 'A, ' : 'A'); }
}
const res = ms.toString(); acorn.parse(res, { ecmaVersion: 'latest', sourceType: 'module' });
fs.writeFileSync(out, html.slice(0, a) + res + html.slice(b));
console.log(`${chosen.length} functions now take the animal; ${skipped.length} use it but are called from outside / as values (kept as they are):`);
console.log(skipped.map(n => `${n} (${bad.get(n)})`).join('\n'));
