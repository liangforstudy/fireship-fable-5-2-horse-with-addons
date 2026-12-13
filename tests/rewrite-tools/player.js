// player.js <in.html> <out.html>
// M1 pass 4: the controlled animal. Adds `const PLAYER = { animal: A };` (the one the joystick, keys, turn buttons and
// drawer act on and the camera follows). Every use of the module's A that runs later (inside any function that doesn't
// take the animal as a parameter: entry points, handlers, callbacks, the frame loop) now reads PLAYER.animal:
//   - a top-level function declaration gets `const A = PLAYER.animal;` as its first line,
//   - any other function (arrow / expression) has those references rewritten to PLAYER.animal.
// Plain top-level statements (building him at load) keep A = ANIMALS[0].
const fs = require('fs'), acorn = require('acorn'), escope = require('eslint-scope');
const MagicString = require('magic-string').default || require('magic-string');
const [inp, out] = process.argv.slice(2);
const html = fs.readFileSync(inp, 'utf8'), TAG = '<script type="module">';
const a = html.indexOf(TAG) + TAG.length, b = html.indexOf('</script>', a), code = html.slice(a, b);
const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', ranges: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' });
const P = new Map(); (function walk(n, p) { if (!n || typeof n.type !== 'string') return; P.set(n, p);
  for (const k in n) { if (k === 'range') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && walk(x, n)); else if (v && typeof v.type === 'string') walk(v, n); } })(ast, null);
const mod = sm.scopes.find(s => s.type === 'module'), Avar = mod.variables.find(v => v.name === 'A');
const ms = new MagicString(code); const fnHead = new Set(); let inner = 0, top = 0;
for (const r of Avar.references) {
  if (r.init) continue;
  // outermost function scope this reference sits in
  let s = r.from, outer = null; while (s && s !== mod) { if (s.type === 'function') outer = s; s = s.upper; }
  if (!outer) { top++; continue; }   // load-time code
  const blk = outer.block;
  if (blk.type === 'FunctionDeclaration' && P.get(blk).type === 'Program') { fnHead.add(blk); continue; }
  const id = r.identifier, p = P.get(id);
  if (p && p.type === 'Property' && p.shorthand && p.value === id) ms.overwrite(id.range[0], id.range[1], 'A: PLAYER.animal');
  else ms.overwrite(id.range[0], id.range[1], 'PLAYER.animal'); inner++;
}
for (const f of fnHead) ms.appendLeft(f.body.range[0] + 1, ' const A = PLAYER.animal;');
const decl = code.indexOf('const A = ANIMALS[0];'); if (decl < 0) throw new Error('no A declaration');
if (!/\bconst PLAYER = /.test(code))
ms.appendLeft(decl + 'const A = ANIMALS[0];'.length, `   // the animal load-time code builds
// The controlled animal: the joystick, keys, turn buttons and drawer act on it and the camera follows it.
const PLAYER = { animal: A };`);
const res = ms.toString(); acorn.parse(res, { ecmaVersion: 'latest', sourceType: 'module' });
fs.writeFileSync(out, html.slice(0, a) + res + html.slice(b));
console.log(`${fnHead.size} entry-point functions read PLAYER.animal; ${inner} references in handlers / callbacks rewritten; ${top} load-time references keep A`);
