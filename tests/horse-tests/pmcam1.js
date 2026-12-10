// pmcam1.js - pushmi-pullyu.html 1.8.17-Pushmi: the camera on a lead switch (user, 2026-12-10).
// Short (no sections): the camera doesn't move at the 180 (also stretched / squeezed, where his root jumps), stays on that
// end while he walks off, a second 180 hands back with no jump, turning the pushmi-pullyu off eases back to him.
// 1-11 sections: it flies to the new leader (no big single-frame move, arrives in time, same angle and distance after,
// pulls back half way); two 180s in a row and a Spook at a gallop. 12+ sections: one cut, same angle and distance.
// Snap (old): the old jump, to show the test can see it. The recorder keeps the camera point (f.cf).
// Runs the real main loop (frame) stepped at 60 fps. Needs the stepped copy pm.html in the /tmp/t server (:8765):
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g; s#window.horse = { #window.horse = { upd: updateHorse, #' ../../pushmi-pullyu.html > /tmp/t/pm.html
// `node pmcam1.js [page]` ~2-4 min (rendering in swiftshader).
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const page = process.argv[2] || 'pm.html';
(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/' + page); await p.waitForFunction(() => window.horse, null, { timeout: 120000 });
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; horse.renderer.render = () => {}; });   // rendering stubbed (speed)
  await p.waitForTimeout(200);
  const run = fn => p.evaluate(fn);
  const lib = `
    const h = horse, out = window._out || (window._out = []), ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
    window._T = window._T || performance.now() + 1000;
    const fr = n => { for (let i = 0; i < n; i++) { window._T += 1000 / 60; h.frame(window._T); } };
    const C = h.camera.position, G = h.controls.target;
    const snap = () => ({ c: C.clone(), g: G.clone() });
    const az = () => Math.atan2(C.x - G.x, C.z - G.z) * 180 / Math.PI, dist = () => C.distanceTo(G);
    const flipWatch = (frames, btn = 'tU') => { let mx = 0, prev = snap(); document.getElementById(btn).click();
      for (let i = 0; i < frames; i++) { fr(1); const s = snap(); mx = Math.max(mx, s.c.distanceTo(prev.c), s.g.distanceTo(prev.g)); prev = s; } return mx; };
    const gait = g => document.querySelector('[data-g="' + g + '"]').click();
    const mode = m => document.querySelector('[data-pmcam="' + m + '"]').click();
    const O = () => { const v = G.clone(); v.x -= h.state.x; v.z -= h.state.z; v.y = 0; return v; };   // the target's own offset from him (0.15 m at load)
    const rootP = () => { const v = C.clone(); v.setFromMatrixPosition(h.PM.root.matrixWorld); return v; };
  `;
  const R = async body => { const r = await p.evaluate(lib + body + '; out'); return r; };
  // short
  console.log((await R(`fr(30); h.pmSet(true); fr(240);
    ok(h.PM.on, 'pushmi-pullyu on');
    for (const W of [0, -0.3, 0.2]) { h.PM.W = W; fr(60); gait(0); fr(90);
      const jump = flipWatch(1); ok(jump < 0.05, 'short, waist ' + W + ': camera moved ' + (jump * 100).toFixed(1) + ' cm on the 180 frame (< 5)');
      ok(h.PMC.back === true, 'short: camera follows the end it was on'); document.getElementById('tU').click(); fr(2); ok(h.PMC.back === false, 'second 180: back on him'); }
    h.PM.W = 0; fr(60);
    { gait(0); fr(60); const o0 = O(); const j = flipWatch(1); gait(1); fr(180); const d = Math.hypot(G.x - rootP().x - o0.x, G.z - rootP().z - o0.z);
      ok(j < 0.05 && d < 0.05, 'short, walking off: still looks at that end (' + (d * 100).toFixed(1) + ' cm off its root) while he walks the other way, v ' + h.state.v.toFixed(2));
      const j2 = flipWatch(30); ok(j2 < 0.12, 'second 180 while walking: biggest frame move ' + (j2 * 100).toFixed(1) + ' cm (< 12)'); }
    { gait(0); fr(120); h.PM.W = -0.3; fr(60); const o0 = O(); document.getElementById('tU').click(); fr(2); let mx = 0, prev = snap(); h.pmSet(false);
      for (let i = 0; i < 90; i++) { fr(1); const s = snap(); mx = Math.max(mx, s.g.distanceTo(prev.g)); prev = s; }
      const d = Math.hypot(G.x - h.state.x - o0.x, G.z - h.state.z - o0.z); ok(mx < 0.06 && d < 0.05, 'off after a 180: eased back to him (biggest frame move ' + (mx * 100).toFixed(1) + ' cm, ends ' + (d * 100).toFixed(1) + ' cm off)');
      ok(h.PMC.back === false, 'off: camera end flag cleared'); h.PM.W = 0; }
    { mode('snap'); h.pmSet(true); fr(120); h.PM.W = -0.3; fr(60); gait(0); fr(60); const j = flipWatch(1);
      ok(j > 0.3, 'Snap (old) still jumps (' + (j * 100).toFixed(0) + ' cm) - the test can see a snap'); h.PM.W = 0; mode('auto'); fr(30); h.pmSet(false); fr(30); }`)).join('\n'));
  // with sections
  for (const n of [5, 11, 12, 30]) {
    await R(`out.length = 0; gait(0); h.setLongCount(${n}); fr(200); h.pmSet(true); fr(200); gait(0); fr(120);`);
    const r = await R(`
      const a0 = az(), d0 = dist(), g0 = G.clone(); let mx = 0, pull = 0, prev = snap(); const x0 = h.state.x, z0 = h.state.z, o0 = O();
      document.getElementById('tU').click(); fr(1); const gap = Math.hypot(h.state.x - x0, h.state.z - z0); let first = snap().g.distanceTo(g0);
      for (let i = 0; i < 100; i++) { fr(1); const s = snap(); mx = Math.max(mx, s.g.distanceTo(prev.g)); pull = Math.max(pull, dist() / d0); prev = s; }
      const off = Math.hypot(G.x - h.state.x - o0.x, G.z - h.state.z - o0.z);
      const da = Math.abs(((az() - a0 + 540) % 360) - 180), dd = Math.abs(dist() / d0 - 1);
      if (${n} <= 11) {
        ok(h.PMC.back === false, '${n} sections: not the short-horse stay');
        ok(first < 0.3 && mx < Math.max(0.4, gap * 0.12), '${n} sections: flies over ' + gap.toFixed(1) + ' m (first frame ' + (first * 100).toFixed(0) + ' cm, biggest frame ' + (mx * 100).toFixed(0) + ' cm)');
        ok(pull > 1.03, '${n} sections: pulls back half way (x' + pull.toFixed(2) + ')');
      } else {
        ok(Math.abs(first - gap) < 0.3, '${n} sections: cuts straight over in one frame (' + first.toFixed(1) + ' m, gap ' + gap.toFixed(1) + ' m)');
        ok(pull < 1.001, '${n} sections: no pull-back on a cut');
      }
      ok(off < 0.15, '${n} sections: ends on the new leader (' + (off * 100).toFixed(0) + ' cm off) within 100 frames');
      ok(da < 1 && dd < 0.01, '${n} sections: same angle (' + da.toFixed(2) + ' deg) and distance (' + (dd * 100).toFixed(2) + '%) after');
      if (${n} === 5) {   // two 180s in a row, mid-flight, and a Spook at a gallop
        gait(0); fr(90); let m2 = 0, pv = snap(); document.getElementById('tU').click();
        for (let i = 0; i < 130; i++) { if (i === 20) document.getElementById('tU').click(); fr(1); const s = snap(); m2 = Math.max(m2, s.g.distanceTo(pv.g)); pv = s; }
        ok(m2 < 0.6 && Math.hypot(G.x - h.state.x - o0.x, G.z - h.state.z - o0.z) < 0.15, '5 sections: two 180s in a row - biggest frame ' + (m2 * 100).toFixed(0) + ' cm, ends on him');
        gait(4); fr(150); let m3 = 0, pv3 = snap(); const v0 = h.state.v; h.spook();
        for (let i = 0; i < 110; i++) { fr(1); const s = snap(); m3 = Math.max(m3, s.g.distanceTo(pv3.g)); pv3 = s; }
        ok(m3 < 0.9 && Math.hypot(G.x - h.state.x - o0.x, G.z - h.state.z - o0.z) < 0.4, '5 sections: Spook at a gallop (v ' + v0.toFixed(1) + ') flies too - biggest frame ' + (m3 * 100).toFixed(0) + ' cm');
        gait(0); fr(150);
        const f = h.REC && h.REC.frames; if (f) ok(!f.length || f[f.length - 1].cf, 'recorder keeps the camera point');
      }
      h.pmSet(false); fr(30); h.setLongCount(0); fr(120);`);
    console.log(r.join('\n'));
  }
  console.log(errs.length ? 'FAIL page errors ' + JSON.stringify(errs) : 'PASS no page errors');
  await b.close(); console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
})();
