// duffreplay1.js - duffle-bag.html 1.8.21-Duffle b (AGENTS.md section 9, the replay rule): the 🍎 Snack in Dev > Replay.
//  - the whole Snack is recorded although his hooves stand still through most of it: a kept frame every ~1/30 s from the
//    stop to back in the saddle, including the frame it ends in (no gap longer than 0.1 s of his time)
//  - each kept frame shown again matches what was live when it was kept: every object's world matrix and visibility
//    (the saddle, flashlight, stool and apple change parent), the zip / leather shader values, the slack skin and the
//    zip's teeth, the flashlight's light, which apples are gone, the reins' line
//  - the crunch is recorded (Apple)
//  - screenshots (desktop viewport): at a few points the live picture is kept and compared with the replayed frame
//    rendered from the same camera (mean under 0.35 / 255, under 0.2% of pixels off by more than 40, as pmreplay4.js)
//  - back to live is exact, and the Snack still ends normally afterwards (back in the saddle, saddle back where it was)
// Rendering stubbed except the screenshots. node duffreplay1.js [page] [apple,empty,golden]. Needs the /tmp/t server on
// :8765 (README). ~2-4 min a scene headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../duffle-bag.html', out = 'duffreplay1.html';
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace('const rdt = Math.min(0.05,', 'const rdt = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ')
  .replace('window.horse.REC = REC;', 'window.horse.REC = REC; window.horse.DUF_U = DUF_U; window.horse.reins = () => (typeof ANIMALS !== "undefined" ? ANIMALS[0].reins : reins); window.horse.sndPend = sndPend;');
for (const k of ['const rdt = window.__dt', 'window.__manual', 'window.__frame = frame', 'window.horse.DUF_U']) if (!src.includes(k)) { console.log('FAIL test copy: ' + k + ' not patched in'); process.exit(1); }
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });
  await p.goto('http://localhost:8765/' + out);
  await p.waitForFunction(() => window.horse && window.__frame && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.evaluate(() => document.getElementById('tack').click());
  await p.waitForFunction(() => horse.RF.mode === 'seated' && horse.state.ridden && horse.riderRoot() && horse.tack() && horse.tack().visible && (() => { try { return horse.riderArmsF().length; } catch (e) { return 0; } })(), null, { timeout: 120000 }); await p.waitForTimeout(1500);
  const H = (f, a) => p.evaluate(f, a);
  console.log(T() + ' loaded, rider on');
  await H(dbg => {
    window.__manual = true; window.__DBG = dbg; window.__dt = 1 / 60; horse.REC.secs = 60;
    const R = horse.renderer, gl = R.getContext(), render = R.render.bind(R); R.render = () => {};
    window.__shot = () => { render(horse.scene, horse.camera); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    window.__pix = (a, b) => { let s = 0, big = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); s += d; if (d > 40) big++; } return { mean: s / (a.length / 4), big: big / (a.length / 4) }; };
    window.__side = () => { const c = horse.camera, V = c.position.constructor; horse.B.body.getWorldPosition(c.position); const t = c.position.clone();
      c.position.add(new V(0.9, 2.1, -4.6)); c.lookAt(t); c.updateMatrixWorld(); };   // the near side, like duffle1.js
    window.__snap = () => { const R = horse.REC, D = horse.DUF, U = horse.DUF_U, s = []; horse.scene.updateMatrixWorld();
      for (const o of R.list) { let v = o.visible; for (let q = o.parent; v && q; q = q.parent) v = q.visible;
        const e = o.matrixWorld.elements; s.push(v ? 1 : 0); if (v) s.push(e[12], e[13], e[14], e[0], e[1], e[2], e[4], e[5], e[6]); else s.push(0, 0, 0, 0, 0, 0, 0, 0, 0); }
      const x = [U.uDuf.value.x, U.uDufZ.value.x, U.uDufZ.value.y, U.uDufS.value, U.uArmR.value];
      if (U.uArmR.value > 0) for (const v of U.uArm.value) x.push(v.x, v.y, v.z); else for (let i = 0; i < 18; i++) x.push(0);
      if (D.built) { x.push(D.pl.intensity, D.glow.material.opacity, D.lens.material.emissiveIntensity, D.apples.filter(a => a.gone).length);
        for (const F of D.flaps) { const on = F.mO.visible; for (const a of [F.pos.array, F.ePos.array]) for (let i = 0; i < a.length; i++) x.push(on ? a[i] : 0); } }
      for (const l of horse.reins()) if (l.visible) x.push(...l.geometry.attributes.position.array);
      return { s, x }; };
    window.__cmp = (A, B) => {   // the list only grows: objects added after a frame was kept must be hidden on it
      const a = A.s, b = B.s; if (A.x.length !== B.x.length || b.length < a.length) return { len: 1 }; let m = 0, vis = 0, xm = 0, xat = -1, mat = -1;
      for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (i % 10 === 0) { if (d) vis++; continue; } if (d > m) { m = d; mat = (i / 10) | 0; } }
      for (let i = a.length; i < b.length; i += 10) if (b[i]) vis++;
      for (let i = 0; i < A.x.length; i++) { const d = Math.abs(A.x[i] - B.x[i]); if (d > xm) { xm = d; xat = i; } } return { m, vis, xm, xat, mat }; };
  }, !!process.env.DBG);   // DBG=1: list the objects that differ on the first bad frame
  const vers = process.argv[3] ? process.argv[3].split(',') : ['apple', 'golden', 'empty'];
  for (const ver of vers) {
    const st = await H(v => { const tp = horse.tack().position.clone(); for (let i = 0; i < 600 && !horse.dufStart(v); i++) window.__frame(performance.now());   // right after getting on it can refuse a moment
      return { on: horse.DUF.on, tp: [tp.x, tp.y, tp.z] }; }, ver);
    if (!st.on) { check(false, `${ver}: Snack starts`); continue; }
    const n = await H(() => { const R = horse.REC, D = horse.DUF, keep = window.__keep = []; let steps = 0, after = 0, gap = 0, lastT = 0, simT = 0, crunch = 0, endKept = false;
      R.frames.length = 0; R.pos = -1;
      while ((D.on || after < 20) && steps < 4000) { if (!D.on) after++; const n0 = R.frames.length, wasOn = D.on; window.__frame(performance.now()); steps++; simT += 1 / 60;
        if (R.frames.length > n0) { const f = R.frames[R.frames.length - 1]; if (wasOn || !endKept) { gap = Math.max(gap, simT - lastT); lastT = simT; if (!D.on) endKept = true; }
          crunch += (f.snd || []).filter(s => s[0] === 'crunch').length;
          const e = { f, s: window.__snap(), ph: D.stage === 'run' ? D.seq[D.i] : D.stage }; keep.push(e);
          if (keep.length % 70 === 35) { window.__side(); e.cam = { p: horse.camera.position.clone(), q: horse.camera.quaternion.clone() }; e.img = window.__shot(); } } }
      window.__run = { steps, gap, crunch, endKept }; window.__live0 = window.__snap(); return keep.length; });
    const run = await H(() => window.__run);
    check(n > (run.steps / 2) * 0.8 && run.gap < 0.1 && run.endKept, `${ver}: whole Snack recorded standing still - ${n} kept frames in ${run.steps} steps, longest gap ${run.gap.toFixed(3)} s, end frame kept ${run.endKept}`);
    if (ver === 'apple') check(run.crunch >= 2, `apple: the crunches are recorded (${run.crunch})`);
    const r = await H(() => { const R = horse.REC; horse.BENCH.paused = true; let worst = { m: 0, xm: 0, xat: -1, ph: '' }, bad = 0; const pics = [], phases = new Set();
      for (const e of window.__keep) { const i = R.frames.indexOf(e.f); if (i < 0 || i >= R.frames.length - 1) continue; horse.recGo(i); window.__frame(performance.now());
        const sn = window.__snap(), c = window.__cmp(e.s, sn); if (c.len || c.vis || c.m > 2e-3) { bad += (c.len || c.vis) ? 1 : 0; if (window.__DBG && !window.__dbgOut) { const o = []; horse.REC.list.forEach((ob, j) => { const a = e.s.s.slice(j * 10, j * 10 + 10), b2 = sn.s.slice(j * 10, j * 10 + 10); if (!a.length) a.push(...new Array(10).fill(0)); const d = Math.max(...a.map((v, k) => Math.abs(v - b2[k]))); if (d > 2e-3) { const path = []; for (let q = ob; q && path.length < 5; q = q.parent) path.push((q.name || q.type) + (q === horse.tack() ? '[TACK]' : '')); o.push(e.ph + ' #' + j + ' vis ' + a[0] + '/' + b2[0] + ' d ' + d.toFixed(3) + ' ' + path.join('<')); } }); window.__dbgOut = o.slice(0, 25); } } phases.add(e.ph); worst.m = Math.max(worst.m, c.m || 0); if ((c.xm || 0) > worst.xm) { worst.xm = c.xm; worst.xat = c.xat; worst.ph = e.ph; }
        if (e.img) { horse.camera.position.copy(e.cam.p); horse.camera.quaternion.copy(e.cam.q); horse.camera.updateMatrixWorld(); const d = window.__pix(e.img, window.__shot()); d.ph = e.ph; pics.push(d); } }
      return { worst, bad, pics, phases: [...phases], dbg: window.__dbgOut }; });
    if (r.dbg) console.log(r.dbg.join('\n'));
    check(r.bad === 0 && r.worst.m < 2e-3 && r.worst.xm < 2e-3, `${ver}: kept frames shown again = live (objects ${r.worst.m.toExponential(1)}, Snack state ${r.worst.xm.toExponential(1)} at #${r.worst.xat} in ${r.worst.ph}, ${r.bad} frames with visibility differences; ${r.phases.join(' > ')})`);
    const pm = Math.max(0, ...r.pics.map(d => d.mean)), pb = Math.max(0, ...r.pics.map(d => d.big));
    check(r.pics.length >= 3 && pm < 0.35 && pb < 0.002, `${ver}: ${r.pics.length} pictures replayed = live (worst mean diff ${pm.toFixed(2)} / 255, ${(pb * 100).toFixed(2)}% pixels off by > 40; ${r.pics.map(d => d.ph + ' ' + d.mean.toFixed(2)).join(', ')})`);
    // half way back, then forward to live: exact; then he carries on normally
    const lv = await H(() => { const R = horse.REC; horse.recGo(Math.floor(R.frames.length / 2)); window.__frame(performance.now());   // (still paused)
      horse.recGo(R.frames.length - 1); window.__frame(performance.now()); const c = window.__cmp(window.__live0, window.__snap()); horse.BENCH.paused = false; return c; });
    check(!lv.len && !lv.vis && lv.m < 1e-9 && lv.xm < 1e-9, `${ver}: back to live = exactly as before looking back (objects ${(lv.m || 0).toExponential(1)}, Snack state ${(lv.xm || 0).toExponential(1)})`);
    const end = await H(tp0 => { for (let i = 0; i < 60; i++) window.__frame(performance.now()); const t = horse.tack(); return { on: horse.DUF.on, mode: horse.RF.mode, par: t.parent === horse.B.body,
      d: Math.hypot(t.position.x - tp0[0], t.position.y - tp0[1], t.position.z - tp0[2]) }; }, st.tp);
    check(!end.on && end.mode === 'seated' && end.par && end.d < 1e-6, `${ver}: back in the saddle, saddle on him where it was (${end.mode}, ${end.d.toExponential(1)} m)`);
  }
  console.log(T() + (fail ? ' ' + fail + ' FAILED' : ' all passed')); await b.close(); process.exit(fail ? 1 : 0);
})();
