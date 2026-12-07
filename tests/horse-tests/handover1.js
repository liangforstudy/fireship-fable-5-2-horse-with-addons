// 1.8.3: apple handover picker (Meet halfway / Wait, then reach / Old) and Giddy up! with the cart behind a long horse.
// node handover1.js [page] - self-contained copy (stepped 60 fps, like pulse1.js), on the /tmp/t server :8765.
// Handover: rider on, basket on, one Give apple per mode; per frame the arm's stretch (1 = no stretch; poseArm instrumented)
// and the lips -> apple distance when he bites. Pass: Meet never stretches (<= 1.01) and the lips reach the apple
// (< 6 cm); Wait stretches less than Old; every mode's lips reach the apple. Side views /tmp/handover-<mode>.png.
// Cart: plain horse + cart: Giddy up! hidden and does nothing; 1 section (6 legs) + cart: shown, he rears, the cart
// stays hitched (no jump > 5 cm in a frame). ~3 min headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../horse-main.html', out = 'handover1.html';
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ')
  .replace('  const d = clamp(d0, Math.abs(a - b)', '  if (w > 0) window.__k = Math.max(window.__k || 0, k);\n  const d = clamp(d0, Math.abs(a - b)');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now(); const log = m => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's ' + m);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 700, height: 1000 } }); const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/' + out); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  await p.evaluate(() => document.getElementById('tack').click());
  await p.waitForFunction(() => horse.riderRoot() && !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 });
  await p.evaluate(() => { document.getElementById('basketBtn').click(); const R = horse.renderer, real = R.render.bind(R);
    window.__draw = on => { R.render = on ? real : () => {}; }; __draw(false); }); log('rider on');   // drawn only for the pictures
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const res = {};
  for (const mode of ['old', 'meet', 'wait']) {
    await p.evaluate(m => document.querySelector(`[data-hand="${m}"]`).click(), mode);
    const r = await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; const F = horse.FEED, V = THREE_.Vector3; F.next = 1e9;
      for (let i = 0; i < 120; i++) __frame(0);
      horse.startFeed(); let k = 1, bite = null, shotT = null, best = 9;
      for (let i = 0; i < 420 && F.t >= 0; i++) { window.__k = 0; const was = F.eaten; __frame(0); k = Math.max(k, window.__k || 1);
        if (!F.eaten && F.grabbed) { const d = F.mouth.getWorldPosition(new V()).distanceTo(F.apple.getWorldPosition(new V())); if (d < best) { best = d; shotT = F.t; } }
        if (!was && F.eaten && bite === null) bite = best; }
      return { k, bite, shotT }; });
    res[mode] = r;
    // picture at the closest moment
    await p.evaluate(T => { const F = horse.FEED; F.next = 1e9; for (let i = 0; i < 60; i++) __frame(0); horse.startFeed(); while (F.t >= 0 && F.t < T) __frame(0);
      const h = horse, c = new THREE_.Vector3(); h.scene.updateMatrixWorld(true); h.riderRoot().getWorldPosition(c);
      const q = new THREE_.Quaternion(); h.B.loin.getWorldQuaternion(q); const side = new THREE_.Vector3(0.25, 0, 1).applyQuaternion(q); side.y = 0; side.normalize();
      h.controls.target.copy(c).add(new THREE_.Vector3(0.35, -0.05, 0).applyQuaternion(q)); h.camera.position.copy(h.controls.target).addScaledVector(side, 3.0).add(new THREE_.Vector3(0, 0.9, 0)); h.controls.update(); __draw(true); __frame(0); __draw(false); }, r.shotT);
    await p.screenshot({ path: `/tmp/handover-${mode}.png` });
    await p.evaluate(() => { const F = horse.FEED; for (let i = 0; i < 420 && F.t >= 0; i++) __frame(0); window.__manual = false; }); await p.waitForTimeout(300);
    console.log(`     ${mode}: max arm stretch ${r.k.toFixed(2)}, lips -> apple at the bite ${(r.bite * 100).toFixed(1)} cm`);
  }
  check(res.meet.k <= 1.01, 'Meet halfway: no arm stretch');
  check(res.wait.k < res.old.k - 0.2, 'Wait, then reach: stretches less than Old');
  for (const m of ['old', 'meet', 'wait']) check(res[m].bite < 0.06, m + ': lips reach the apple');
  log('handover done');
  // Giddy up! with the cart
  await p.evaluate(() => horse.toggleCart());
  await p.waitForFunction(() => horse.CART.built && horse.CART.on && !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 });
  let r = await p.evaluate(() => { window.__manual = true; for (let i = 0; i < 60; i++) __frame(0); horse.refreshAvail();
    const btn = document.getElementById('rear'), hidden = !horse.canUse(btn); btn.click(); for (let i = 0; i < 30; i++) __frame(0);
    return { hidden, reared: horse.state.rear >= 0 || horse.state.pendingRear }; });
  check(r.hidden && !r.reared, 'plain horse in the shafts: Giddy up! hidden and does nothing ' + JSON.stringify(r));
  await p.evaluate(() => { window.__manual = false; document.getElementById('lp1').click(); });
  await p.waitForFunction(() => horse.LONG.n === 1 && !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 });
  await p.waitForTimeout(500);
  r = await p.evaluate(() => { window.__manual = true; for (let i = 0; i < 120; i++) __frame(0); horse.refreshAvail();
    const btn = document.getElementById('rear'), shown = horse.canUse(btn), g = horse.CART.group, a = new THREE_.Vector3(), b = new THREE_.Vector3();
    btn.click(); let reared = false, jump = 0; g.getWorldPosition(a);
    for (let i = 0; i < 300; i++) { __frame(0); reared ||= horse.state.rear >= 0; g.getWorldPosition(b); jump = Math.max(jump, a.distanceTo(b)); a.copy(b); }
    return { shown, reared, jump: +(jump * 100).toFixed(2), attached: horse.CART.on }; });
  check(r.shown && r.reared && r.attached && r.jump < 5, '6 legs + cart: Giddy up! shown, he rears, cart stays hitched (biggest jump in a frame, cm) ' + JSON.stringify(r));
  await p.evaluate(() => { const h = horse, c = new THREE_.Vector3(); for (let i = 0; i < 400 && h.state.rear < 0.9; i++) { if (h.state.rear < 0 && !h.state.pendingRear) h.rearUp(); __frame(0); }
    h.scene.updateMatrixWorld(true); h.B.loin.getWorldPosition(c); const q = new THREE_.Quaternion(); h.B.loin.getWorldQuaternion(q);
    const side = new THREE_.Vector3(0, 0, 1).applyQuaternion(q); side.y = 0; side.normalize();
    h.controls.target.copy(c).add(new THREE_.Vector3(-1.0, -0.3, 0).applyQuaternion(q)); h.camera.position.copy(h.controls.target).addScaledVector(side, 5).add(new THREE_.Vector3(0, 1, 0)); h.controls.update(); __draw(true); __frame(0); __draw(false); });
  await p.screenshot({ path: '/tmp/handover-rear-cart.png' });
  log((errs.length ? errs.length + ' page errors | ' : 'no page errors | ') + (fail ? fail + ' FAILED' : 'all passed'));
  await b.close(); process.exit(fail || errs.length ? 1 : 0);
})();
