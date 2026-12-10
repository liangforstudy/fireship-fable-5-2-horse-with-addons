// pmreplay2.js - recorder.html 1.8.16-Recorder (P7 replay support, Phases 1-2: Ring and Pinch). Stepped at 60 fps,
// rendering stubbed (like pmreplay1.js). For every frame the recorder keeps while a transition runs, notes what was
// live right then (every object's world matrix and visibility, the pushmi shader values, the ring's fade); then goes
// back and shows each kept frame and checks it matches (within the recording's compact rotations, ~1 mm).
// node pmreplay2.js [page] [wipe,pinch,spread]. Needs the /tmp/t server on :8765 (README). ~1 min headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../recorder.html', out = 'pmreplay2.html';
const which = (process.argv[3] || 'wipe,pinch,spread,poof').split(','), BTN = { wipe: 'pmxWipe', pinch: 'pmxPinch', spread: 'pmxSpread' };
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace('const rdt = Math.min(0.05,', 'const rdt = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ')
  .replace('window.horse.REC = REC;', 'window.horse.REC = REC; window.horse.recPmU = recPmU; window.horse.recPuSave = recPuSave;');
for (const k of ['const rdt = window.__dt', 'window.__manual', 'window.__frame = frame', 'window.horse.recPmU']) if (!src.includes(k)) { console.log('FAIL test copy: ' + k + ' not patched in'); process.exit(1); }
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const p = await b.newPage({ viewport: { width: 390, height: 800 } }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; }); p.on('console', m => { if (m.text().startsWith('bad')) console.log(m.text()); });
  await p.goto('http://localhost:8765/' + out);
  await p.waitForFunction(() => window.horse && window.__frame && window.pmx && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; horse.renderer.render = () => {}; horse.REC.secs = 60; });
  const step = n => p.evaluate(n => { for (let i = 0; i < n; i++) window.__frame(performance.now()); }, n);
  const H = (f, a) => p.evaluate(f, a);
  console.log(T() + ' loaded');
  await H(() => {
    // what is drawn: [visible, world position, world x / y axes] per object (only drawn ones count), pushmi uniforms, ring fade
    window.__snap = () => { const R = horse.REC, s = []; horse.scene.updateMatrixWorld();
      for (const o of R.list) { let v = o.visible; for (let q = o.parent; v && q; q = q.parent) v = q.visible;
        const e = o.matrixWorld.elements; s.push(v ? 1 : 0); if (v) s.push(e[12], e[13], e[14], e[0], e[1], e[2], e[4], e[5], e[6]); else s.push(0, 0, 0, 0, 0, 0, 0, 0, 0); }
      const L = horse.recPmU(); if (L.length) s.push(...horse.recPuSave(L, new Array(R.pmU.k).fill(0)));
      s.push(pmx.PMX.ring && pmx.PMX.ring.visible ? pmx.PMX.ring.material.opacity : 0);
      // the puffs (Phase 3): each showing puff's place, fade, size; a hidden one counts only as hidden
      window.__pts = []; for (const F of [pmx.PMX.sp, pmx.PMX.poof]) { if (!F) continue; const G = F.P.geometry, P = G.attributes.position.array, C = G.attributes.color.array, Z = G.attributes.aSize && G.attributes.aSize.array;
        let any = false; for (let i = 3; i < C.length; i += 4) if (C[i] > 0.002) any = true;
        window.__pts.push(any ? F.P.material.size : 0); for (let i = 0; i < C.length / 4; i++) { const a = C[i * 4 + 3] > 0.002 ? C[i * 4 + 3] : 0; window.__pts.push(a ? 1 : 0, a ? P[i * 3] : 0, a ? P[i * 3 + 1] : 0, a ? P[i * 3 + 2] : 0, a, a ? C[i * 4] : 0, a && Z ? Z[i] : 0); } }
      return s.concat(window.__pts); };
    window.__cmp = (a, b) => { if (a.length !== b.length) return { len: a.length + ' vs ' + b.length }; let m = 0, vis = 0, at = -1, pm = 0;
      const np = window.__pts.length, e0 = a.length - np;
      for (let i = e0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > pm) pm = d; }   // puffs: mm / 1/255 / 1/80 steps
      for (let i = 0; i < e0; i++) { const d = Math.abs(a[i] - b[i]); if (i < horse.REC.list.length * 10 && i % 10 === 0) { if (d) vis++; continue; } if (d > m) { m = d; at = i; } }
      return { m, vis, at, pm }; };
  });
  await H(() => { horse.PM.ready = false; });
  for (const k of which) for (const dir of ['on', 'off']) {
    if (BTN[k]) await H(b => document.getElementById(b).click(), BTN[k]); else await H(k => pmx.start(k), k);
    await p.waitForFunction(() => !pmx.PMX.preparing, null, { timeout: 120000 });
    // run it, noting the live state at every kept frame
    const n = await H(async () => { const R = horse.REC, keep = window.__keep = []; let steps = 0;
      while ((pmx.PMX.style || steps < 2 || (pmx.PMX.sp && pmx.PMX.sp.live) || (pmx.PMX.poof && pmx.PMX.poof.t >= 0)) && steps < 900) { const n0 = R.frames.length; window.__frame(performance.now()); steps++;
        if (R.frames.length > n0) keep.push([R.frames[R.frames.length - 1], window.__snap()]); }
      return keep.length; });
    // look back at each one
    const r = await H(() => { const R = horse.REC; horse.BENCH.paused = true; let worst = { m: 0 }, bad = 0, len = '';
      window.__keep.forEach(([f, s], j) => { const i = R.frames.indexOf(f); if (i < 0 || i >= R.frames.length - 1) return;   /* the newest one = back to live, which is the live state now */ horse.recGo(i); window.__frame(performance.now());
        const c = window.__cmp(s, window.__snap()); if (c.len) { len = c.len; bad++; return; } if (c.vis) bad++; if (c.pm > (worst.pm || 0)) worst.pm = c.pm; if (c.m > worst.m) worst = { ...c, i, j, vis: c.vis, pm: Math.max(c.pm, worst.pm || 0) }; if (c.vis || c.m > 2e-3) console.log('bad', j, '/', window.__keep.length, JSON.stringify(c), R.list[Math.floor(c.at / 10)]?.name, R.list[Math.floor(c.at / 10)]?.type); });
      horse.recGo(R.frames.length - 1); horse.BENCH.paused = false; return { worst, bad, len, n: window.__keep.length }; });
    check(n > 20 && r.bad === 0 && r.worst.m < 2e-3 && (r.worst.pm || 0) < 0.013, `${k} ${dir}: ${r.n} kept frames replay as they were live (largest diff ${r.worst.m.toExponential(1)} at ${r.worst.at}, puffs ${(r.worst.pm || 0).toExponential(1)}, ${r.bad} frames with visibility / size differences ${r.len})`);
    await step(30);
  }
  console.log(T() + (fail ? ' ' + fail + ' FAILED' : ' all passed')); await b.close(); process.exit(fail ? 1 : 0);
})();
