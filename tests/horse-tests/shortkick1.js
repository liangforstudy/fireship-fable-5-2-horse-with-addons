// shortkick1.js - pushmi-short-kick.html 1.8.39-ShortKick: Ring out (1 -> 2 and 2 -> 1) holds the kick a moment after
// the ring passes his hind legs (user, 2026-12-12: he dropped them at once), lands smoothly with one thump, and the
// transition waits for the landing before it ends. Stepped copy in the /tmp/t server (:8765):
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g; s#window.horse = { #window.horse = { upd: updateHorse, #' ../../pushmi-short-kick.html > /tmp/t/sk.html
// `node shortkick1.js [sk]` ~25 s.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const page = process.argv[2] || 'sk';
(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:8765/${page}.html`); await p.waitForFunction(() => window.horse && window.pmx, null, { timeout: 120000 });
  await p.evaluate(() => { pmx.PMX.ringNext = 'out'; document.getElementById('pmxWipe').click(); });   // first press builds the back head
  await p.waitForFunction(() => pmx.PMX.style === 'wipe', null, { timeout: 120000 });
  const res = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const h = horse, X = pmx.PMX, out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
    const step = () => { h.upd(1 / 60); pmx.update(1 / 60); };
    const run = name => {   // from the frame the ring starts
      let legT = null, holdEnd = null, thumps = 0, th = false, maxDrop = 0, prev = 0, n = 0;
      while (X.style && n++ < 900) { step(); if (!X.style) break;
        const kw = X.k / (28 * Math.PI / 180);
        if (legT === null && X.off > X.hip + 0.3) legT = X.t;
        if (legT !== null && holdEnd === null && kw < 0.98) holdEnd = X.t;
        if (X.thumped && !th) { th = true; thumps++; }
        if (prev > 0) maxDrop = Math.max(maxDrop, prev - kw); prev = kw; }
      ok(legT !== null && holdEnd - legT >= 0.2, `${name}: holds the kick ${(holdEnd - legT).toFixed(2)} s after the ring passes his legs (>= 0.2)`);
      ok(maxDrop < 0.1, `${name}: lands smoothly (biggest drop in one frame ${maxDrop.toFixed(3)})`);
      ok(thumps === 1 && X.k === 0 && !X.style, `${name}: one thump, no hinge left, finished`);
    };
    run('1 -> 2'); ok(h.PM.on, 'two heads now');
    for (let i = 0; i < 30; i++) step();
    X.ringNext = 'out'; h.refreshAvail(); document.getElementById('pmxWipe').click(); run('2 -> 1'); ok(!h.PM.on, 'one head again');
    return out;
  });
  console.log(res.join('\n')); console.log(errs.length ? 'FAIL page errors: ' + errs.join(' / ') : 'PASS no page errors');
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`); await b.close();
})();
