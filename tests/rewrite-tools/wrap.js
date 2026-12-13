// wrap.js <in.html> <out.html> old:new,old:new,...
// M1 helper: moves top-level module bindings onto the animal object A (= ANIMALS[0]).
//   const X = v;  ->  A.new = v;      (let / var too; split out of multi-declarations)
//   every reference X -> A.new  ({ X } shorthand -> { X: A.new })
// Scope-aware (eslint-scope): only references that resolve to the module-level binding are touched.
// Any local variable named A (or ANIMALS) is renamed to Aloc first, so A always means the animal.
const fs = require('fs'), acorn = require('acorn'), escope = require('eslint-scope'), MagicString = require('magic-string').default || require('magic-string');
const [inp, out, list] = process.argv.slice(2);
// env REF / DECL: what references and declarations become (default A. / A.; M2 type data: REF=A.type. DECL=TYPES.horse.)
const REF0 = process.env.REF || 'A.', DECL = process.env.DECL || 'A.';
const html = fs.readFileSync(inp, 'utf8');
const TAG = '<script type="module">';
const a = html.indexOf(TAG) + TAG.length, b = html.indexOf('</script>', a);
let code = html.slice(a, b);
const parse = c => { const ast = acorn.parse(c, { ecmaVersion: 'latest', sourceType: 'module', ranges: true });
  return { ast, sm: escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' }) }; };
const parents = ast => { const P = new Map(); (function walk(n, p) { if (!n || typeof n.type !== 'string') return; P.set(n, p);
  for (const k in n) { if (k === 'range') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && walk(x, n)); else if (v && typeof v.type === 'string') walk(v, n); } })(ast, null); return P; };

// --- step 0: rename local A / ANIMALS (first run only: after it, local A's are the animal parameters) ---
if (!/\bconst ANIMALS = \[/.test(code)) { const { ast, sm } = parse(code); const P = parents(ast); const ms = new MagicString(code); let n = 0;
  for (const s of sm.scopes) { if (s.type === 'module' || s.type === 'global') continue;
    for (const v of s.variables) if (v.name === 'A' || v.name === 'ANIMALS') {
      const ids = new Set([...v.identifiers, ...v.references.map(r => r.identifier)]);
      for (const id of ids) { const p = P.get(id);
        if (p && p.type === 'Property' && p.shorthand && p.value === id) ms.overwrite(id.range[0], id.range[1], `${id.name}: Aloc`);
        else ms.overwrite(id.range[0], id.range[1], 'Aloc'); n++; } } }
  if (n) { code = ms.toString(); console.log(`renamed ${n} local A / ANIMALS identifiers to Aloc`); } }
{ const { sm } = parse(code); for (const s of sm.scopes) for (const v of s.variables) if (v.name === 'Aloc' && s.type === 'module') throw new Error('Aloc at module level'); }

// --- step 1: move bindings ---
const map = Object.fromEntries(list.split(',').map(x => { const [o, n] = x.split(':'); return [o, n || o]; }));
const { ast, sm } = parse(code); const P = parents(ast); const ms = new MagicString(code);
const mod = sm.scopes.find(s => s.type === 'module');
let firstDecl = Infinity; const touched = new Set();
for (const [old, nw] of Object.entries(map)) {
  const v = mod.variables.find(x => x.name === old); if (!v) throw new Error('no module binding ' + old);
  if (v.defs.length !== 1 || v.defs[0].type !== 'Variable') throw new Error(old + ': not a single variable declaration');
  const d = v.defs[0], decl = d.parent, dtor = d.node;
  if (dtor.id.type !== 'Identifier') throw new Error(old + ': destructured');
  if (P.get(decl).type !== 'Program') throw new Error(old + ': declaration not at top level');
  firstDecl = Math.min(firstDecl, decl.range[0]);
  touched.add(decl);
  let refs = 0;
  for (const r of v.references) { if (r.init) continue; const id = r.identifier, p = P.get(id);
    // inside a function with no animal of its own in scope: the controlled animal (as pass 4)
    let sc = r.from, ownA = false, inFn = false; while (sc && sc !== mod) { if (sc.variables.some(x => x.name === 'A')) ownA = true; if (sc.type === 'function') inFn = true; sc = sc.upper; }
    const REF = process.env.PLAYERREF === '1' && inFn && !ownA && /^A\./.test(REF0) ? 'PLAYER.animal.' + REF0.slice(2) : REF0;
    if (p && p.type === 'Property' && p.shorthand && p.value === id) ms.overwrite(id.range[0], id.range[1], `${old}: ${REF}${nw}`);
    else ms.overwrite(id.range[0], id.range[1], `${REF}${nw}`); refs++; }
  console.log(`${old} -> ${REF0}${nw}: ${refs} refs`);
}
// declarations that hold a moved name: rewritten whole, one statement per declarator, order kept
const moved = n => Object.prototype.hasOwnProperty.call(map, n);
for (const decl of touched) {
  const parts = decl.declarations.map(dt => { const nm = dt.id.name, init = dt.init ? code.slice(dt.init.range[0], dt.init.range[1]) : null;
    // inits keep their own (already rewritten) references: take them from ms, not code
    const txt = dt.init ? ms.slice(dt.init.range[0], dt.init.range[1]) : null;
    if (dt.id.type === 'Identifier' && moved(nm)) return `${DECL}${map[nm]} = ${txt === null ? 'undefined' : txt};`;
    return `${decl.kind} ${ms.slice(dt.range[0], dt.range[1])};`; });
  ms.overwrite(decl.range[0], decl.range[1], parts.join(' '));
}
// --- the animal object: after the imports, once ---
if (!/\bconst ANIMALS = \[/.test(code)) {
  const lastImport = ast.body.filter(n => n.type === 'ImportDeclaration').pop();
  const at = lastImport ? lastImport.range[1] : 0;
  ms.appendLeft(at, `\n// Multi-horse rewrite (M1): everything that belongs to one animal lives on its object. Today there is one,\n// ANIMALS[0] = A, the horse the page opens with. Later steps pass the animal into the functions.\nconst ANIMALS = [{}];\nconst A = ANIMALS[0];\n`);
}
const res = ms.toString(); parse(res);   // must still parse
fs.writeFileSync(out, html.slice(0, a) + res + html.slice(b));
