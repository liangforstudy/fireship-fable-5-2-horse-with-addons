// scan.js <page.html> [names] : top-level bindings of the module script, with read / write counts
const fs = require('fs'), acorn = require('acorn'), escope = require('eslint-scope');
const html = fs.readFileSync(process.argv[2], 'utf8');
const a = html.indexOf('<script type="module">') + '<script type="module">'.length, b = html.indexOf('</script>', a);
const code = html.slice(a, b);
const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', ranges: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' });
const mod = sm.scopes.find(s => s.type === 'module');
const want = process.argv[3] ? process.argv[3].split(',') : null;
const rows = [];
for (const v of mod.variables) {
  if (want && !want.includes(v.name)) continue;
  const d = v.defs[0]; const kind = d.type === 'Variable' ? d.parent.kind : d.type;
  let r = 0, w = 0; for (const ref of v.references) { if (ref.isWrite() && !ref.init) w++; if (ref.isRead()) r++; }
  rows.push([v.name, kind, r, w]);
}
for (const x of rows) console.log(x.join('\t'));
