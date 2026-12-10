// pmreplay4.js - recorder.html (P7 replay Phase 5): EVERY transition in the registry (PMX_T, whatever entries it has
// now or later), on and off, recorded and replayed. A new transition that breaks replay fails here.
//  - each kept frame shown again must match what was live when it was kept: every object's world matrix and
//    visibility, the pushmi shader values, the ring's fade, the puffs (as pmreplay2.js)
//  - screenshots: at 4 points through each run the live picture is kept (rendered from the live camera) and compared
//    with the replayed frame rendered from the same camera (replay locks its own camera; that is left out on purpose)
// Thresholds: state ~2 mm (compact rotations); pictures: mean difference under 0.35 / 255 and under 0.2% of pixels off
// by more than 40 (edges shift by under a pixel; good runs measured up to 0.22 / 0.07%, a missing ring fade 0.45 / 0.4%). Rendering stubbed except for the screenshots (~0.45 s each).
// node pmreplay4.js [page] [keys,...]. Needs the /tmp/t server on :8765 (README). ~1.5 min headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../recorder.html', out = 'pmreplay4.html';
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
  const p = await b.newPage({ viewport: { width: 390, height: 600 }, deviceScaleFactor: 1 }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });
  await p.goto('http://localhost:8765/' + out);
  await p.waitForFunction(() => window.horse && window.__frame && window.pmx && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  const H = (f, a) => p.evaluate(f, a), step = n => H(n => { for (let i = 0; i < n; i++) window.__frame(performance.now()); }, n);
  const keys = process.argv[3] ? process.argv[3].split(',') : await H(() => Object.keys(pmx.PMX_T));
  console.log(T() + ' loaded; transitions: ' + keys.join(', '));
  await H(() => {
    window.__manual = true; window.__dt = 1 / 60; horse.REC.secs = 60;
    const R = horse.renderer, gl = R.getContext(), render = R.render.bind(R); R.render = () => {};
    window.__shot = () => { render(horse.scene, horse.camera); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    window.__pix = (a, b) => { let s = 0, big = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); s += d; if (d > 40) big++; } return { mean: s / (a.length / 4), big: big / (a.length / 4) }; };
    window.__snap = () => { const R = horse.REC, s = []; horse.scene.updateMatrixWorld();
      for (const o of R.list) { let v = o.visible; for (let q = o.parent; v && q; q = q.parent) v = q.visible;
        const e = o.matrixWorld.elements; s.push(v ? 1 : 0); if (v) s.push(e[12], e[13], e[14], e[0], e[1], e[2], e[4], e[5], e[6]); else s.push(0, 0, 0, 0, 0, 0, 0, 0, 0); }
      const L = horse.recPmU(); if (L.length) s.push(...horse.recPuSave(L, new Array(R.pmU.k).fill(0)));
      s.push(pmx.PMX.ring && pmx.PMX.ring.visible ? pmx.PMX.ring.material.opacity : 0);
      const pts = []; for (const F of [pmx.PMX.sp, pmx.PMX.poof]) { if (!F) continue; const G = F.P.geometry, P = G.attributes.position.array, C = G.attributes.color.array, Z = G.attributes.aSize && G.attributes.aSize.array;
        let any = false; for (let i = 3; i < C.length; i += 4) if (C[i] > 0.002) any = true; pts.push(any ? F.P.material.size : 0);
        for (let i = 0; i < C.length / 4; i++) { const a = C[i * 4 + 3] > 0.002 ? C[i * 4 + 3] : 0; pts.push(a ? 1 : 0, a ? P[i * 3] : 0, a ? P[i * 3 + 1] : 0, a ? P[i * 3 + 2] : 0, a, a ? C[i * 4] : 0, a && Z ? Z[i] : 0); } }
      return { s, pts }; };
    window.__cmp = (A, B) => { const a = A.s, b = B.s; if (a.length !== b.length || A.pts.length !== B.pts.length) return { len: 1 }; let m = 0, vis = 0, pm = 0, at = -1; const N = horse.REC.list.length * 10;
      for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (i < N && i % 10 === 0) { if (d) vis++; continue; } if (d > m) { m = d; at = i; } }
      for (let i = 0; i < A.pts.length; i++) pm = Math.max(pm, Math.abs(A.pts[i] - B.pts[i])); return { m, vis, pm, at }; };
  });
  for (const k of keys) for (const dir of ['on', 'off']) {
    const ok0 = await H(k => { const T = pmx.PMX_T[k]; if (!T.avail()) return false; pmx.start(k); return true; }, k);
    if (!ok0) { check(false, `${k} ${dir}: can't start here (avail false)`); continue; }
    await p.waitForFunction(() => !pmx.PMX.preparing, null, { timeout: 120000 });
    const name = await H(k => pmx.PMX_T[k].name, k);
    const n = await H(() => { const R = horse.REC, keep = window.__keep = []; let steps = 0;
      while ((pmx.PMX.style || steps < 2 || (pmx.PMX.sp && pmx.PMX.sp.live) || (pmx.PMX.poof && pmx.PMX.poof.t >= 0)) && steps < 1200) { const n0 = R.frames.length; window.__frame(performance.now()); steps++;
        if (R.frames.length > n0) { const e = { f: R.frames[R.frames.length - 1], s: window.__snap() }; keep.push(e);
          if (keep.length % 12 === 6) { e.cam = { p: horse.camera.position.clone(), q: horse.camera.quaternion.clone() }; e.img = window.__shot(); } } }   // a picture of every 12th, live, from the camera as it was
      return keep.length; });
    const r = await H(() => { const R = horse.REC; horse.BENCH.paused = true; let worst = { m: 0, pm: 0 }, bad = 0; const pics = [];
      for (const e of window.__keep) { const i = R.frames.indexOf(e.f); if (i < 0 || i >= R.frames.length - 1) continue; horse.recGo(i); window.__frame(performance.now());
        const c = window.__cmp(e.s, window.__snap()); if (c.len || c.vis) bad++; worst.m = Math.max(worst.m, c.m || 0); worst.pm = Math.max(worst.pm, c.pm || 0);
        if (e.img) { const cp = horse.camera.position.clone(), cq = horse.camera.quaternion.clone(); horse.camera.position.copy(e.cam.p); horse.camera.quaternion.copy(e.cam.q); horse.camera.updateMatrixWorld();
          const d = window.__pix(e.img, window.__shot()); pics.push(d); horse.camera.position.copy(cp); horse.camera.quaternion.copy(cq); } }
      horse.recGo(R.frames.length - 1); horse.BENCH.paused = false; return { worst, bad, pics }; });
    check(n > 15 && r.bad === 0 && r.worst.m < 2e-3 && r.worst.pm < 0.013, `${name} (${k}) ${dir}: ${n} kept frames match live (largest diff ${r.worst.m.toExponential(1)}, puffs ${r.worst.pm.toExponential(1)}, ${r.bad} frames with visibility differences)`);
    const pm = Math.max(0, ...r.pics.map(d => d.mean)), pb = Math.max(0, ...r.pics.map(d => d.big));
    check(r.pics.length >= 2 && pm < 0.35 && pb < 0.002, `${name} (${k}) ${dir}: ${r.pics.length} pictures replayed = live (worst mean diff ${pm.toFixed(2)} / 255, ${(pb * 100).toFixed(2)}% pixels off by > 40)`);
    await step(30);
  }
  console.log(T() + (fail ? ' ' + fail + ' FAILED' : ' all passed')); await b.close(); process.exit(fail ? 1 : 0);
})();
