// Test scenes: Figure 8 (what Auto does in the middle) and Stack 3 / Stack 4 (layers reached, Stand pressed, each
// layer rests lower than standing). node scenes2.js [page] [unused] [eight,stack3,stack4] (env PW, CHROME, SERVE_DIR as crossing1.js). Stepped at 60 fps, rendering stubbed.
// Walk over himself; every frame: highest section lift, and where his rump is against the crossing line.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../crossing-test.html', N = +(process.argv[3] || 60), out = 'scenes2.html';
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace('const rdt = Math.min(0.05,', 'const rdt = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ').replace('window.horse.REC = REC;', 'window.horse.REC = REC; window.horse.CORNER = CORNER;');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const p = await b.newPage({ viewport: { width: 390, height: 600 } }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });
  await p.goto('http://localhost:8765/' + out); await p.waitForFunction(() => window.horse && window.__frame && horse.BENCH, null, { timeout: 180000 });
  await p.evaluate(n => { window.__manual = true; window.__dt = 1 / 60; window.__rr = horse.renderer.render; horse.renderer.render = () => {}; horse.BENCH.n = n; horse.BENCH.repeat = false; }, N);
  for (const k of (process.argv[4] || 'eight,stack3,stack4').split(',')) {
    const t1 = Date.now(), id = { eight: 'scEight', stack3: 'scStack3', stack4: 'scStack4' }[k];
    await p.evaluate(id => document.getElementById(id).click(), id);
    await p.waitForFunction(k => horse.SCENE && horse.SCENE.kind === k, k, { timeout: 300000 }).catch(() => {});
    let moves = new Set(), r = null;
    for (let i = 0; i < (k === 'eight' ? 20 : 160); i++) {
      r = await p.evaluate(() => { const m = []; for (let i = 0; i < 30; i++) { __frame(performance.now()); const C = horse.CORNER; if (C.last) m.push(C.last.move); }
        const L = horse.LONG, lifts = L.sections.map(s => s[s.type].lift || 0); let d = 0; for (const q of L.path) if (q.hop) d = Math.max(d, q.hop.depth || 1);
        return { m, v: horse.state.v, depth: d, top: Math.max(...lifts), fired: horse.SCENE.fired, restW: horse.CORNER.restW }; });
      r.m.forEach(x => moves.add(x));
      if (k !== 'eight' && r.fired && r.v < 0.05 && r.restW > 0.95) break;
    }
    if (k === 'eight') check(true, `eight: moves ${[...moves].join(', ') || 'none (went straight on / round)'}, speed ${(r.v * 3.6).toFixed(0)} km/h (${((Date.now() - t1) / 1000).toFixed(0)} s)`);
    else { const want = +k.slice(5) - 1, rest = HOOF_TOP => 0;
      check(r.depth >= want && r.fired && r.v < 0.05, `${k}: deepest layer ${r.depth} (want ${want}), stood ${r.fired && r.v < 0.05}, resting ${r.restW.toFixed(2)}, top section lift ${r.top.toFixed(2)} m (stood up on air would be ~${(1.4 * want).toFixed(1)}) (${((Date.now() - t1) / 1000).toFixed(0)} s)`);
      check(r.top < 1.4 * want - 0.5, `${k}: top layer rests down on the stack`); }
  }
  console.log(((Date.now() - t0) / 1000).toFixed(0) + 's ' + (fail ? fail + ' FAILED' : 'all passed')); await b.close(); process.exit(fail ? 1 : 0);
})();
