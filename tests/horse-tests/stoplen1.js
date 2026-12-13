// Slow stop on a long horse (1.7.11-Gait). node stoplen1.js [page] [counts, default 0,3,10,30] [gaits, default 1,2,4]
// Stepped at 60 fps, rendering stubbed. For each section count and gait: set off, hold 10 s, press Stand, then for
// 10 s measure when the body stops (v < 0.03) and when each leg group last moves faster than 15 deg/s.
// Pass: (1) the body stops at the same time for every count (within 1 frame); (2) every section leg pair (front- and
// back-type) is still within 0.25 s of the body stopping - only his own legs may square up after that; (3) while the
// body brakes (v < 0.6) no back pair moves faster than 2800 deg/s (no snap into the standing pose; the old code peaked
// at 2523 at the gallop with 30 sections, a galloping swing is that fast). Needs the /tmp/t server on :8765 (README). ~20 s headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../gait-fix.html', out = 'stoplen1.html';
const NS = (process.argv[3] || '0,3,10,30').split(',').map(Number), GS = (process.argv[4] || '1,2,4').split(',').map(Number);
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 320, height: 240 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/' + out); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  await p.evaluate(() => { horse.renderer.render = () => {}; });
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const bodyStop = {};
  for (const N of NS) {
    while (await p.evaluate(() => horse.LONG.n) < N) { const n0 = await p.evaluate(() => horse.LONG.n);
      await p.evaluate(() => document.getElementById('lp1').click()); await p.waitForFunction(n0 => horse.LONG.n > n0, n0, { timeout: 180000 }); }
    for (const GA of GS) {
      const r = await p.evaluate(GA => {
        window.__manual = true; window.__dt = 1 / 60; const h = horse, L = h.LONG, B = h.B;
        h.setGait(0, true); for (let i = 0; i < 300; i++) window.__frame(0);
        h.setGait(GA, true); for (let i = 0; i < 600; i++) window.__frame(0);
        const nm = ['humL','radL','canL','pasL','humR','radR','canR','pasR','femL','tibL','hcanL','hpasL','femR','tibR','hcanR','hpasR'];
        const groups = [['own F', nm.slice(0, 8).map(n => B[n])], ['own B', nm.slice(8).map(n => B[n])],
          ...L.sections.slice(0, L.n).map((S, i) => ['s' + i + (S.kind || S.type), S[(S.kind || S.type)].bones.slice(1, (S.kind || S.type) === 'B' ? 9 : 7)])];
        const prev = groups.map(([, bs]) => bs.map(x => x.quaternion.clone())), last = groups.map(() => 0), peak = groups.map(() => 0);
        let vStop = -1; h.setGait(0, true);
        for (let f = 1; f <= 600; f++) { window.__frame(0); if (vStop < 0 && h.state.v < 0.03) vStop = f / 60;
          groups.forEach(([g, bs], j) => { let m = 0; bs.forEach((x, k) => { m = Math.max(m, x.quaternion.angleTo(prev[j][k]) * 57.3 * 60); prev[j][k].copy(x.quaternion); });
            if (m > 15) last[j] = f / 60; if (h.state.v < 0.6 && j > 1 && g.endsWith('B')) peak[j] = Math.max(peak[j], m); }); }
        const secLast = Math.max(0, ...last.slice(2)), worst = groups.slice(2).reduce((w, [g], j) => last[j + 2] > w[1] ? [g, last[j + 2]] : w, ['-', 0]);
        return { vStop, own: [last[0], last[1]], secLast, worst, peak: Math.max(0, ...peak.slice(2)) };
      }, GA);
      await p.evaluate(() => { window.__manual = false; window.__dt = 0; requestAnimationFrame(window.__frame); });
      (bodyStop[GA] ||= []).push(r.vStop);
      const name = `n=${N} gait ${GA}`;
      console.log(`     ${name}: body stops ${r.vStop.toFixed(2)} s, own legs still at F ${r.own[0].toFixed(2)} / B ${r.own[1].toFixed(2)} s, sections still at ${r.secLast.toFixed(2)} s (last: ${r.worst[0]}), braking peak ${r.peak.toFixed(0)} deg/s`);
      if (N > 0) { check(r.secLast <= r.vStop + 0.25, `${name}: section legs still within 0.25 s of the body stopping`);
        check(r.peak <= 2800, `${name}: no snap while braking (back pairs <= 2800 deg/s)`); }
    }
  }
  for (const [g, v] of Object.entries(bodyStop)) check(Math.max(...v) - Math.min(...v) <= 1 / 60 + 1e-9, `gait ${g}: body stop time the same for every count (${v.map(x => x.toFixed(2)).join(' / ')} s)`);
  await b.close(); console.log(fail ? `${fail} FAILED` : 'all passed', `(${((Date.now() - t0) / 1000).toFixed(0)} s)`); process.exit(fail ? 1 : 0);
})();
