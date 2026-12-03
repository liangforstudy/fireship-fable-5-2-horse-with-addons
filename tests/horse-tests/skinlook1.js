// 1.7.2-Skin coat look: One skin (Relief on / off) vs Pieces from the same camera at near / mid / far, standing, so the shape relief and
// coat texture of the two can be compared (user's iPhone shots 2026-12-03: One skin read smooth, flat and lighter).
// Also prints the mean brightness and the local contrast (mean |pixel - 5x5 blur|) of the long body in each shot.
// Needs index.html made from horse-skin.html (README sed lines, with `window.horse = { upd: updateHorse,`).
// Run: node skinlook1.js [tag] [sections]   -> /tmp/look_<tag>_<dist>_<skin|plain|pieces>.png
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const {chromium} = require(PW);
const tag = process.argv[2] || 'a', N = +(process.argv[3] || 7), T0 = Date.now(), lap = (t) => ((Date.now() - t) / 1000).toFixed(1) + ' s';
(async () => {
  const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: 1500, height: 700}});
  const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  p.on('console', m => { const t = m.text(); if (m.type() === 'error' || /built in/.test(t)) console.log(m.type(), t.slice(0, 300)); });
  let t = Date.now();
  await p.goto('http://localhost:8765/index.html'); await p.waitForFunction(() => window.horse, null, {timeout: 180000});
  await p.evaluate(() => document.getElementById('lp1').click());
  await p.waitForFunction(() => horse.LONG.n === 1, null, {timeout: 180000});
  console.log('load + first section:', lap(t)); t = Date.now();
  await p.evaluate(N => { window.requestAnimationFrame = () => 0; const h = horse; h.setLongCount(N);
    document.querySelector('[data-g="0"]').click(); for (let i = 0; i < 30; i++) { h.upd(1 / 60); h.updLong(1 / 60); } }, N);
  console.log(N + ' sections:', lap(t)); t = Date.now();
  const stats = {};
  for (const [dist, D, H] of [['near', 2.6, 1.7], ['mid', 6.5, 2.8], ['far', 15, 5.5]]) for (const k of ['skin', 'plain', 'pieces']) {
    const on = k !== 'pieces', relief = k === 'skin';
    const r = await p.evaluate(({on, relief, D, H}) => {
      const h = horse; h.SKIN.relief = relief; h.setSkin(on); h.updLong(1 / 60);
      const s = h.state, E = h.LONG.end, x = s.x + (E.x - s.x) * 0.5, z = s.z + (E.z - s.z) * 0.5, yaw = s.yaw, nx = -Math.sin(yaw), nz = -Math.cos(yaw);
      // from his left, a little toward his head, looking at the middle of the long body
      h.controls.minDistance = 0; h.controls.maxDistance = 1e4; h.controls.target.set(x, 1.05, z);
      h.camera.position.set(x + nx * D + Math.cos(yaw) * D * 0.25, H, z + nz * D - Math.sin(yaw) * D * 0.25);
      h.controls.update(); h.scene.updateMatrixWorld(true); h.renderer.render(h.scene, h.camera); h.renderer.render(h.scene, h.camera);
      // brightness / contrast of the body: read back the canvas, keep brownish (coat) pixels in the middle band
      const c = h.renderer.domElement, W = c.width, Hh = c.height, gl = h.renderer.getContext(), px = new Uint8Array(W * Hh * 4);
      gl.readPixels(0, 0, W, Hh, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const L = new Float32Array(W * Hh), m = new Uint8Array(W * Hh);
      for (let i = 0; i < W * Hh; i++) { const R = px[i * 4], G = px[i * 4 + 1], B = px[i * 4 + 2]; L[i] = 0.3 * R + 0.59 * G + 0.11 * B; m[i] = R > G * 1.15 && R > B * 1.3 && R > 40 ? 1 : 0; }
      let sum = 0, con = 0, n = 0;
      for (let y = 3; y < Hh - 3; y++) for (let x2 = 3; x2 < W - 3; x2++) { const i = y * W + x2; if (!m[i]) continue;
        let bl = 0, ok = 1; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const j = i + dy * W + dx; if (!m[j]) ok = 0; bl += L[j]; }
        if (!ok) continue; sum += L[i]; con += Math.abs(L[i] - bl / 25); n++; }
      return { mean: n ? sum / n : 0, contrast: n ? con / n : 0, px: n };
    }, {on, relief, D, H});
    stats[dist + '_' + k] = r;
    await p.screenshot({path: `/tmp/look_${tag}_${dist}_${k}.png`});
  }
  const f = q => `mean ${q.mean.toFixed(1)} contrast ${q.contrast.toFixed(2)}`;
  for (const d of ['near', 'mid', 'far']) console.log(`${d}: One skin + Relief ${f(stats[d + '_skin'])} | plain ${f(stats[d + '_plain'])} | Pieces ${f(stats[d + '_pieces'])}`);
  console.log('shots:', lap(t));
  console.log(errs.length ? `FAIL ${errs.length} errors` : 'no script errors', '- total', lap(T0));
  await b.close();
})();
