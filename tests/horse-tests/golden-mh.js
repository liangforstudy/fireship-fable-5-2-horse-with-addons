// Multi-horse rewrite golden test (M0). Steps a page at a fixed 60 fps with a seeded Math.random through a scripted
// run (every gait, turns, skid, rear, rider on / rising trot / get off / walk back / get on, cart, long horse 3
// sections with Brain gait) and records, every 5th frame: every bone's world position, the tail springs, horse state,
// rider root + rider bones, cart and long-section positions.
//   node golden-mh.js record ../../horse-main.html      -> writes golden-mh-1.6.json next to this script
//   node golden-mh.js check  ../../multi-horse.html      -> compares against it (max error per channel)
// Needs: three@0.170.0 + playwright-core in /tmp/node_modules, a static server on :8765 serving /tmp/t with
// /tmp/t/node_modules -> /tmp/node_modules (see README). Env PW, SERVE_DIR, PORT override those.
// Works with today's single-horse page (window.horse.B / .state) and with the rewrite (window.horse.ANIMALS[0]).
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const fs = require('fs'), path = require('path');
const [mode, file] = process.argv.slice(2);
if (!/^(record|check)$/.test(mode || '') || !file) { console.log('usage: node golden-mh.js record|check <page.html>'); process.exit(2); }
const SERVE = process.env.SERVE_DIR || '/tmp/t', PORT = process.env.PORT || 8765;
const GOLD = path.join(__dirname, 'golden-mh-1.6.json');
const T0 = Date.now(), sec = t => ((Date.now() - t) / 1000).toFixed(1) + ' s';

// --- make the stepped test copy ---
let src = fs.readFileSync(path.resolve(__dirname, file), 'utf8');
const patch = (a, b) => { const n = src.split(a).length - 1; if (n !== 1) throw new Error(`patch found ${n}x: ${a.slice(0, 60)}`); src = src.replace(a, b); };
src = src.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/');
{ const v = src.includes('const rdt = Math.min(0.05,') ? 'rdt' : 'dt'; patch(`const ${v} = Math.min(0.05,`, `const ${v} = window.__dt || Math.min(0.05,`); }
patch('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}');
patch('window.horse = { ', 'window.__frame = frame; window.horse = { ');
fs.writeFileSync(path.join(SERVE, 'golden-page.html'), src);

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 900, height: 700 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {      // seeded Math.random (mulberry32) so idles, swishes and kicks repeat exactly
    let a = 12345; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  });
  let t = Date.now();
  await p.goto(`http://localhost:${PORT}/golden-page.html`);
  await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; });
  await p.waitForTimeout(300);
  console.log('load', sec(t));

  await p.evaluate(() => {
    const h = window.horse, A = () => (h.ANIMALS ? h.ANIMALS[0] : h);
    const V = new h.camera.position.constructor(), r4 = x => Math.round(x * 1e4) / 1e4;
    const wp = (o, out) => { o.getWorldPosition(V); out.push(r4(V.x), r4(V.y), r4(V.z)); };
    window.__rec = { frames: [], n: 0 };
    window.__snap = label => {
      const a = A(), s = a.state, f = { label, bones: [], clump: [], st: [r4(s.x), r4(s.z), r4(s.yaw), r4(s.v), r4(s.phase), s.gait] };
      for (const k of Object.keys(a.B).sort()) wp(a.B[k], f.bones);
      const cl = a.clump || h.CLUMP; for (const o of cl.off) f.clump.push(r4(o.x), r4(o.y), r4(o.z));
      const rr = h.riderRoot && h.riderRoot(); if (rr) { f.rider = []; wp(rr, f.rider); rr.traverse(o => { if (o.isBone) wp(o, f.rider); }); }
      const cart = a.cart || h.CART; if (cart && cart.on && cart.group) { f.cart = []; wp(cart.group, f.cart); for (const w of cart.wheels) wp(w, f.cart); }
      const L = a.long || h.LONG; if (L && L.n) { f.long = []; for (const S of L.sections.slice(0, L.n)) wp(S.group, f.long); }
      window.__rec.frames.push(f);
    };
    window.__run = (n, label) => { for (let i = 0; i < n; i++) { window.__frame(0); if (window.__rec.n++ % 5 === 0) window.__snap(label); } };
  });
  const run = (n, label) => p.evaluate(([n, l]) => window.__run(n, l), [n, label]);
  const ev = fn => p.evaluate(fn);
  const until = async (cond, label, cap = 1200) => { for (let i = 0; i < cap; i += 10) { if (await p.evaluate(cond)) return i; await run(10, label); } throw new Error('timeout: ' + label); };
  const parts = [];
  const part = async (name, fn) => { const t = Date.now(); await fn(); parts.push([name, sec(t)]); };

  await part('gaits + turns', async () => {
    await run(60, 'stand');
    for (const [g, n] of [[1, 120], [2, 120], [3, 90], [4, 120]]) { await ev(`window.horse.setGait(${g}, true)`); await run(n, 'gait' + g); }
    await ev(`document.getElementById('tL').click()`); await run(120, 'gallop turn');
    await ev(`document.getElementById('tU').click()`); await run(150, 'skid 180');
    await ev(`window.horse.setGait(0, true)`); await run(120, 'stop');
    await ev(`document.getElementById('tR').click()`); await run(120, 'standing turn');
    await ev(`window.horse.rearUp()`); await run(150, 'rear');
  });
  await part('rider', async () => {
    await ev(`document.getElementById('tack').click()`);
    await p.waitForFunction(() => window.horse.riderRoot() && window.horse.state.ridden, null, { timeout: 180000 }); await p.waitForTimeout(500);
    await run(30, 'rider stand');
    await ev(`window.horse.setGait(2, true)`); await run(150, 'rising trot');
    await ev(`window.horse.setGait(4, true)`); await run(120, 'jockey gallop');
    await ev(`window.horse.setGait(0, true)`); await run(150, 'rider stop');
    await ev(`window.horse.rfToggle()`); await until(() => window.horse.RF.mode === 'foot', 'dismount');
    await run(30, 'on foot');
    await ev(`window.horse.rfToggle()`); await until(() => window.horse.RF.mode === 'seated', 'walk back + mount', 2400);
    await run(30, 'remounted');
  });
  await part('cart', async () => {
    await ev(`window.horse.toggleCart()`); await p.waitForFunction(() => window.horse.CART.on || (window.horse.ANIMALS && window.horse.ANIMALS[0].cart.on), null, { timeout: 180000 });
    await p.waitForTimeout(300);
    await ev(`window.horse.setGait(1, true)`); await run(120, 'cart walk');
    await ev(`window.horse.setGait(2, true)`); await run(120, 'cart trot');
    await ev(`document.getElementById('tL').click()`); await run(240, 'cart turn');
    await ev(`window.horse.setGait(0, true)`); await run(150, 'cart stop');
    await ev(`window.horse.toggleCart()`); await run(30, 'unhitched');
  });
  await part('long horse', async () => {
    await ev(`document.getElementById('tack').click()`); await run(10, 'rider off');
    for (let i = 0; i < 3; i++) { const n0 = await ev(`(window.horse.LONG || window.horse.ANIMALS[0].long).n`);
      await ev(`document.getElementById('lp1').click()`);
      await p.waitForFunction(n0 => (window.horse.LONG || window.horse.ANIMALS[0].long).n === n0 + 1, n0, { timeout: 180000 }); }
    await p.waitForTimeout(300);
    await run(30, 'long stand');
    await ev(`document.getElementById('gaitMode').click()`);
    for (const [g, n] of [[1, 120], [2, 120], [4, 150]]) { await ev(`window.horse.setGait(${g}, true)`); await run(n, 'long gait' + g); }
    await ev(`document.getElementById('tR').click()`); await run(150, 'long turn');
    await ev(`window.horse.setGait(0, true)`); await run(150, 'long stop');
  });

  const rec = await p.evaluate(() => window.__rec.frames);
  for (const [n, s] of parts) console.log(`  [${n}: ${s}]`);
  console.log(`${rec.length} snapshots, page errors: ${errs.length ? JSON.stringify(errs) : 'none'}`);
  await b.close();

  if (mode === 'record') { fs.writeFileSync(GOLD, JSON.stringify({ page: path.basename(file), frames: rec })); console.log('recorded ->', GOLD, (fs.statSync(GOLD).size / 1024).toFixed(0) + ' KB', 'in', sec(T0)); process.exit(errs.length ? 1 : 0); }

  const gold = JSON.parse(fs.readFileSync(GOLD, 'utf8')).frames;
  const TOL = Number(process.env.TOL || 2e-4);
  let fails = 0;
  const ch = {};
  const cmp = (name, a, b, label, i) => {
    if (!a && !b) return; const c = ch[name] ||= { max: 0, at: '' };
    if (!a || !b || a.length !== b.length) { c.max = Infinity; c.at = `${label} #${i} (missing / length ${a && a.length} vs ${b && b.length})`; return; }
    for (let k = 0; k < a.length; k++) { const d = Math.abs(a[k] - b[k]); if (d > c.max) { c.max = d; c.at = `${label} #${i} [${k}]`; } }
  };
  if (rec.length !== gold.length) { console.log(`FAIL snapshot count ${rec.length} vs golden ${gold.length}`); fails++; }
  for (let i = 0; i < Math.min(rec.length, gold.length); i++) {
    const a = rec[i], g = gold[i];
    for (const k of ['st', 'bones', 'clump', 'rider', 'cart', 'long']) cmp(k, a[k], g[k], g.label, i);
  }
  for (const [k, c] of Object.entries(ch)) { const ok = c.max <= TOL; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'} ${k.padEnd(6)} max error ${c.max === Infinity ? 'shape mismatch' : c.max.toExponential(2)}${ok ? '' : ' at ' + c.at}`); }
  if (errs.length) fails++;
  console.log(`\n${fails ? fails + ' FAILED' : 'matches golden 1.6'} in ${sec(T0)}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
