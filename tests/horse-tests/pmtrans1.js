// pmtrans1.js - Dev > Pushmi transitions (pushmi-pullyu.html / pushmi-backing.html, 2026-12-09): Wipe, Poof and
// Rear and land each turn the pushmi-pullyu on and then off again, end cleanly (no transition left running, his hind
// legs / tail and the back head's forelegs back to normal), Wipe moves the cut and shows its ring mid-way, no NaN, no
// page errors. Then a few live screenshots mid-Wipe (/tmp/pmtrans-*.png, by eye).
// Needs the stepped copy in the /tmp/t server (:8765):
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g; s#window.horse = { #window.horse = { upd: updateHorse, #' ../../pushmi-pullyu.html > /tmp/t/pushmi-pullyu.html
// `node pmtrans1.js [pushmi-pullyu|pushmi-backing]` ~1 min.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const page = process.argv[2] || 'pushmi-pullyu';
(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:8765/${page}.html`); await p.waitForFunction(() => window.horse && window.pmx, null, { timeout: 120000 });
  const res = await p.evaluate(() => {
    const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0;
    const h = horse, X = pmx.PMX, out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
    const step = s => { for (let i = 0; i < Math.round(s * 60); i++) { h.upd(1 / 60); pmx.update(1 / 60); } };
    const sane = () => [h.state.x, h.state.z, h.state.yaw].every(Number.isFinite);
    const press = id => { h.refreshAvail(); const can = h.canUse(id); document.getElementById(id).click(); return can; };
    step(0.5);
    for (const id of ['pmxWipe', 'pmxPoof', 'pmxRear']) {
      ok(press(id), `${id} available (off)`);
      if (id === 'pmxWipe') {
        ok(X.style === 'wipe' && h.PM.on, 'wipe running, pushmi on');
        step(0.05); const off0 = X.off;
        ok(off0 > X.sh && off0 > X.hip, `cut starts behind the back head's shoulders (${off0.toFixed(2)} m back; shoulders ${X.sh.toFixed(2)}, hips ${X.hip.toFixed(2)})`);
        ok(X.nw === 1, 'back head\'s neck stretched out level at the start');
        ok(h.PM.bones.scapL.scale.x < 0.01 && h.PM.tailMeshes.every(m => m.visible), 'at the start (scap ' + h.PM.bones.scapL.scale.x.toFixed(3) + ', tail ' + h.PM.tailMeshes.map(m => m.visible) + '): back forelegs not grown yet, his tail still there');
        step(0.5); ok(X.off < off0 && X.ring.material.opacity > 0.3, `mid-way: cut at ${X.off.toFixed(2)} m, ring showing`);
      }
      if (id === 'pmxRear') { // camera swings in beside his front, then back to where it was (from what it looks at)
        const off0 = h.camera.position.clone().sub(h.controls.target); let near = 9, wmax = 0, swappedClose = false;
        for (let i = 0; i < 7 * 60; i++) { step(1 / 60); wmax = Math.max(wmax, X.cam.w); if (X.swapped && !swappedClose) swappedClose = X.cam.w > 0.98; }
        ok(wmax > 0.98 && swappedClose, `camera swung in fully (max ${wmax.toFixed(2)}) and the swap happened while in close`);
        step(1 / 60); const d = h.camera.position.clone().sub(h.controls.target).sub(off0).length();
        ok(X.cam.w === 0 && !X.cam.active && d < 1e-6, `camera back where it was (${d.toExponential(1)} m off)`);
      } else if (id === 'pmxWipe') { // on: the neck lifts slowly after the ring, and the wipe waits for it
        let prev = X.nw, maxStep = 0;
        for (let i = 0; i < 3 * 60 && X.style; i++) { step(1 / 60); if (X.style) { maxStep = Math.max(maxStep, Math.abs(X.nw - prev)); prev = X.nw; } }
        ok(maxStep < 0.04, `neck lifts smoothly (biggest change in one frame ${maxStep.toFixed(3)}, under 0.04)`);
      } else step(1.5);
      ok(!X.style && h.PM.on, `${id}: on, transition finished`);
      ok(h.PM.bones.scapL.scale.x === 1 && h.PM.tailMeshes.every(m => !m.visible), `${id}: back forelegs full size, tail hidden`);
      step(0.3); ok(press(id), `${id} available (on)`);
      step(id === 'pmxRear' ? 8 : 1.6);
      ok(!X.style && !h.PM.on, `${id}: off, transition finished`);
      ok(h.PM.tailMeshes.every(m => m.visible), `${id}: tail back`);
      ok(sane(), `${id}: no NaN`);
      step(0.3);
    }
    window.requestAnimationFrame = raf; raf(() => 0);
    return out;
  });
  console.log(res.join('\n'));
  // live, by eye: a Wipe on
  await p.evaluate(() => { document.getElementById('pmxWipe').click(); });
  for (let i = 0; i < 4; i++) { await p.screenshot({ path: `/tmp/pmtrans-${i}.png` }); }
  await p.waitForFunction(() => !pmx.PMX.style, null, { timeout: 60000 });
  console.log(errs.length ? 'FAIL page errors: ' + errs.join(' | ') : 'PASS no page errors');
  console.log(`${page}: ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  await b.close();
  if (res.some(r => r.startsWith('FAIL')) || errs.length) process.exit(1);
})();
