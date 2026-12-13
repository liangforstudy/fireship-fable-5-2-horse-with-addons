// Test scenes > Angle: Walk over himself at 30-150°; he goes over (or says why not), comes down, no errors, finishes.
// node crossangle1.js [page] [sections] [angles] (env PW, CHROME, SERVE_DIR as crossing1.js). Stepped at 60 fps, rendering stubbed.
// Walk over himself; every frame: highest section lift, and where his rump is against the crossing line.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../crossing-test.html', N = +(process.argv[3] || 60), out = 'crossangle1.html';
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
  const angs = (process.argv[4] || '30,45,60,90,120,150').split(',');
  for (const a of angs) {
    const t1 = Date.now();
    await p.evaluate(a => { horse.BENCH.repeat = false; document.querySelector(`[data-scang="${a}"]`).click(); document.getElementById('bStart').click(); }, a);
    await p.waitForFunction(() => horse.BENCH.on && horse.BENCH.phase === 'settle' && !horse.BENCH.busy, null, { timeout: 300000 });
    let top = 0, went = false, end = null;
    for (let k = 0; k < 300 && !end; k++) {
      const r = await p.evaluate(() => { let top = 0, went = false; for (let i = 0; i < 30; i++) { __frame(performance.now());
        const { BENCH: B, LONG: L, CORNER: C } = horse; if (C.X && C.X.kind !== 'push') went = true;
        for (let j = 0; j < L.n; j++) top = Math.max(top, L.sections[j][(L.sections[j].kind || L.sections[j].type)].lift || 0); }
        const B = horse.BENCH; return { top, went, done: B.phase === 'done', move: horse.CORNER.last ? horse.CORNER.last.move : 'none',
          lift: Math.max(0, ...horse.LONG.sections.map(s => s[(s.kind || s.type)].lift || 0)) }; });
      top = Math.max(top, r.top); went ||= r.went; if (r.done) end = r;
    }
    check(end && went && top > 0.5 && end.lift < 0.05, `${a}°: ${end ? 'finished' : 'TIMED OUT'}, went over ${went} (last move ${end ? end.move : '?'}), most lift ${top.toFixed(2)} m, lift at the end ${end ? end.lift.toFixed(2) : '?'} m (${((Date.now() - t1) / 1000).toFixed(0)} s)`);
  }
  console.log(((Date.now() - t0) / 1000).toFixed(0) + 's ' + (fail ? fail + ' FAILED' : 'all passed')); await b.close(); process.exit(fail ? 1 : 0);
})();
