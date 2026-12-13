// Crossing fork 1.8.7.6: the harder crossings. node crossmore1.js [page] [cases] (env as crossing1.js). Stepped 60 fps, not drawn.
//  fast: gallop over himself with Cross = Keep going.  ring: 90 sections, trot with left held, so he crosses the same
//  spots again and again.  back: his tail has just passed and the stretch has come down, then he backs up 4 m.
// Per frame: 3D clearance between body parts > 3 m apart along him (his height now, hops included), biggest section
// height change in a frame, anything not a number. Old pages (no hops) run too, to compare.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../crossing-test.html', cases = (process.argv[3] || 'fast,ring,back').split(',');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/crossmore1.html', fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ').replace('window.horse.REC = REC;', "window.horse.REC = REC; Object.assign(window.horse, { CORNER, pathAt, PT, V3 });"));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); let fail = 0;
  for (const c of cases) { const t0 = Date.now();
    const p = await b.newPage({ viewport: { width: 390, height: 600 } }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });
    await p.goto('http://localhost:8765/crossmore1.html'); await p.waitForFunction(() => window.horse && window.__frame && horse.BENCH, null, { timeout: 180000 });
    await p.evaluate(n => { window.__manual = true; window.__dt = 1 / 60; horse.renderer.render = () => {}; horse.BENCH.n = n; horse.BENCH.repeat = false; }, c === 'ring' ? 90 : 60);
    await p.evaluate(() => document.getElementById('bStart').click());
    await p.waitForFunction(() => horse.BENCH.phase === 'settle' && !horse.BENCH.busy, null, { timeout: 300000 });
    await p.evaluate(c => { const H = horse; window.M = { clear: 9, at: null, jump: 0, nan: 0, hops: new Set(), downs: 0, lift: 0, f: 0, vmax: 0, under: 0 };
      if (c === 'fast') document.getElementById('crossB').click();
      const va = new H.V3();
      window.go = k => { for (let i = 0; i < k; i++) { __frame(0); M.f++; const L = H.LONG, ys = [];
        if (c === 'fast' && H.BENCH.phase === 'go' && H.state.gait !== 4) H.setGait(4, true);
        let top = 0; for (let j = 0; j < L.n; j++) { const K = L.sections[j][(L.sections[j].kind || L.sections[j].type)]; ys.push(K.group.position.y); top = Math.max(top, K.lift || 0); if (!isFinite(K.group.position.y + K.group.position.x)) M.nan++; }
        M.top = top; M.lift = Math.max(M.lift, top); M.vmax = Math.max(M.vmax, H.CORNER.X ? H.state.v : 0); if (M.ys) ys.forEach((y, j) => { const d = Math.abs(y - M.ys[j]); if (d > M.jump) { M.jump = d; M.jf = M.f; } }); M.ys = ys;
        for (const q of L.path) if (q.hop) { if (!M.hops.has(q.hop)) M.hops.add(q.hop); } M.ws = [...M.hops].map(h => +h.w.toFixed(2));
        if (M.f % 6 === 0) { const end = L.sAt[L.n] + 0.6, P = []; for (let s = 0; s < end; s += 0.4) { H.pathAt(s, va); P.push([va.x, va.z, H.PT.l - H.PT.st, s]); }
          for (let a = 0; a < P.length; a++) for (let d = a + 8; d < P.length; d++) { const dx = P[a][0] - P[d][0], dz = P[a][1] - P[d][1]; if (dx * dx + dz * dz > 0.6) continue; const q = Math.hypot(dx, dz, P[a][2] - P[d][2]); if (q < M.clear) { M.clear = q; M.at = [P[a][3], P[d][3], M.f]; } if (q < 0.5) M.under++; } } } };
    }, c);
    const go = k => p.evaluate(k => go(k), k);
    if (c === 'fast') for (let i = 0; i < 40; i++) await go(30);
    if (c === 'ring') { await go(400); await p.evaluate(() => { horse.BENCH.phase = 'off'; document.querySelector('[data-corner="jump"]').click(); horse.setGait(2, true); horse.state.steer = 1; }); for (let i = 0; i < 60; i++) { await p.evaluate(() => { horse.state.steer = 1; }); await go(60); } await p.evaluate(() => { horse.state.steer = 0; }); await go(60 * 45); }
    if (c === 'back') { for (let i = 0; i < 300; i++) { await go(15); if (await p.evaluate(() => horse.BENCH.Lb - horse.BENCH.sC - horse.BENCH.walk < 0)) break; } await go(10);
      const t = await p.evaluate(() => { const t = M.top; horse.CORNER.R = { kind: 'back', left: 4, went: 0, chk: 0, resume: 1 }; return t; }); console.log('  lift before backing ' + t.toFixed(2)); await go(60 * 4); console.log('  lift while backed up ' + await p.evaluate(() => M.top.toFixed(2))); await go(120); await p.evaluate(() => horse.setGait(1, true)); await go(60 * 8); }
    const r = await p.evaluate(() => ({ ...M, hops: M.hops.size, ys: 0 }));
    const ok = !r.nan && r.jump < 0.4 && r.clear > 0.35;   // (he lands right behind his tail, as the user timed it: ~0.4-0.5 m) if (!ok) fail++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${c}: closest ${r.clear.toFixed(2)} m at ${r.at}, overlaps ${r.under}, most lift ${r.lift.toFixed(2)}, at the end ${r.top.toFixed(2)}, biggest step ${(r.jump * 100).toFixed(1)} cm (frame ${r.jf}), crossing speed ${(r.vmax * 3.6).toFixed(0)} km/h, hops ${r.hops} [${r.ws || ''}] ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    await p.close(); }
  await b.close(); process.exit(fail ? 1 : 0);
})();
