// dbltap1.js - horse-main.html 1.8.13 (user, 2026-12-10): double tap on the drawer's pill (split handle) jumps the
// drawer to its top; double tap on text (hints, headings) no longer does.
// Needs the plain copy in the /tmp/t server (:8765), saved as horse-main.html:
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../horse-main.html > /tmp/t/horse-main.html
// `node dbltap1.js [page]` ~40 s.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const page = process.argv[2] || 'horse-main';
(async () => {
  const out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => { if (!/setPointerCapture/.test(e.message)) errs.push(e.message); });   // the synthetic pill taps have no real pointer to capture
  await p.goto(`http://localhost:8765/${page}.html`);
  await p.waitForFunction(() => window.pmx && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.waitForTimeout(3000);
  const dbl = async (x, y) => { await p.touchscreen.tap(x, y); await p.waitForTimeout(120); await p.touchscreen.tap(x, y); await p.waitForTimeout(900); };
  const scrollTo = y => p.evaluate(y => { document.getElementById('panel').scrollTop = y; }, y);
  const top = () => p.evaluate(() => document.getElementById('panel').scrollTop);
  for (const sel of ['#panel p.hint', '#panel h2, #panel h3']) {
    await scrollTo(600); await p.waitForTimeout(300);
    const r = await p.evaluate(sel => { const els = [...document.querySelectorAll(sel)], pn = document.getElementById('panel').getBoundingClientRect();
      const e = els.find(e => { const b = e.getBoundingClientRect(); return b.height > 0 && b.top > pn.top + 10 && b.bottom < pn.bottom - 10; }); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + 12, y: b.top + b.height / 2 }; }, sel);
    if (!r) { ok(false, 'found a ' + sel + ' on screen'); continue; }
    const before = await top(); await dbl(r.x, r.y); const after = await top();
    ok(before > 100 && Math.abs(after - before) < 5, `double tap on ${sel} stays put (${before} -> ${after})`);
  }
  await scrollTo(600); await p.waitForTimeout(300);
  const s = await p.evaluate(() => { const b = document.getElementById('split').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  // headless frames are slow (two real taps land seconds apart), so the pill's two taps are sent back to back
  const before = await top();
  await p.evaluate(({ x, y }) => { const sp = document.getElementById('split');
    for (let i = 0; i < 2; i++) for (const t of ['pointerdown', 'pointerup']) sp.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: y, pointerType: 'touch', pointerId: 99 })); }, s);
  let after = await top(); for (let i = 0; i < 10 && after > 5; i++) { await p.waitForTimeout(500); after = await top(); }
  ok(before > 100 && after < 5, `double tap on the pill jumps to the top (${before} -> ${after})`);
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(out.join('\n')); await b.close();
})();
