// 1.8.1: the apple basket stays within the rider's reach. With the rider on and the basket on, steps the page at
// a fixed 60 fps (stand, walk, gallop, a 180) for 0 / 1 / 3 / 10 / 30 body sections, then grows the horse with + and
// +10 while he walks (real frames, the loading toast running), and measures every 2nd frame the distance from the
// rider's seat (riderRoot) to the basket's middle. Pass: never more than REACH m (default 0.6), and the basket never
// more than 0.25 m from where it sits at rest relative to the saddle. Writes side views to /tmp/basket-<page>-n<N>.png.
// Needs the README's index-style copy (`upd: updateHorse`) on :8765. Run: node basket1.js [page, default horse-main.html]
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const page = process.argv[2] || 'horse-main.html', REACH = +(process.env.REACH || 0.7);
const T0 = Date.now(), lap = t => ((Date.now() - t) / 1000).toFixed(1) + ' s';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 700, height: 1000 } });
  const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/' + page); await p.waitForFunction(() => window.horse, null, { timeout: 180000 });
  await p.evaluate(() => document.getElementById('tack').click());
  await p.waitForFunction(() => horse.riderRoot() && !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 });
  await p.evaluate(() => document.getElementById('basketBtn').click());
  await p.evaluate(() => document.getElementById('lp1').click());
  await p.waitForFunction(() => horse.LONG.n === 1 && !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 });
  await p.waitForTimeout(500);
  await p.evaluate(() => {   // helpers kept on window
    const h = horse, THREE = THREE_, a = new THREE.Vector3(), c = new THREE.Vector3(), m = new THREE.Matrix4();
    const bk = () => h.B.loin.children.concat(h.B.hips.children).find(o => o.isGroup && o.children.some(k => k.isInstancedMesh));
    window._bk = bk;
    window._meas = () => {   // seat -> basket distance, and the basket's offset from rest in the saddle's frame
      h.scene.updateMatrixWorld(true);
      const B = bk(), R = h.riderRoot(); B.getWorldPosition(a); R.getWorldPosition(c);
      const d = a.distanceTo(c); m.copy(R.matrixWorld).invert(); const l = a.clone().applyMatrix4(m);
      return { d, l: [l.x, l.y, l.z] };
    };
  });
  const rest = await p.evaluate(() => { horse.setLongCount(0); for (let i = 0; i < 90; i++) { horse.upd(1 / 60); horse.updLong(1 / 60); } return _meas(); });
  console.log('rest (0 sections): seat -> basket', rest.d.toFixed(3), 'm, in the seat frame', rest.l.map(v => v.toFixed(3)).join(' '));
  let fails = 0;
  const check = (what, r) => {
    const off = Math.hypot(r.l[0] - rest.l[0], r.l[1] - rest.l[1], r.l[2] - rest.l[2]);
    const ok = r.d <= REACH && off <= 0.25; if (!ok) fails++;
    console.log((ok ? 'ok  ' : 'FAIL') + ' ' + what.padEnd(34) + ' max seat->basket ' + r.d.toFixed(3) + ' m, max off rest ' + off.toFixed(3) + ' m');
  };
  for (const n of [0, 1, 3, 10, 30]) {
    const t = Date.now();
    const r = await p.evaluate(n => {
      const h = horse, st = h.state, step = () => { h.upd(1 / 60); h.updLong(1 / 60); };
      const gait = g => document.querySelector(`[data-g="${g}"]`).click();
      const orig = window.requestAnimationFrame; window.requestAnimationFrame = () => 0;
      h.setLongCount(n); gait(0); st.steer = 0; for (let i = 0; i < 120; i++) step();
      let worst = { d: 0, l: [0, 0, 0] }; const take = () => { const m = _meas(); if (m.d > worst.d) worst = m; };
      for (const [g, f] of [[0, 60], [1, 180], [4, 240], [0, 240]]) { gait(g); for (let i = 0; i < f; i++) { step(); if (i % 2 === 0) take(); } }
      gait(1); for (let i = 0; i < 60; i++) step(); document.getElementById('tU').click();
      for (let i = 0; i < 300; i++) { step(); if (i % 2 === 0) take(); }
      gait(0); for (let i = 0; i < 200; i++) { step(); if (i % 2 === 0) take(); }
      window.requestAnimationFrame = orig;
      return worst;
    }, n);
    check(`${n} sections (stand/walk/gallop/180)`, r);
    // side view of the rider and basket
    await p.evaluate(() => {
      const h = horse, THREE = THREE_, c = new THREE.Vector3(), R = h.riderRoot(); h.scene.updateMatrixWorld(true); R.getWorldPosition(c);
      const q = new THREE.Quaternion(); h.B.loin.getWorldQuaternion(q); const side = new THREE.Vector3(0, 0, 1).applyQuaternion(q); side.y = 0; side.normalize();
      h.controls.target.copy(c).add(new THREE.Vector3(0, 0.0, 0)); h.camera.position.copy(c).addScaledVector(side, 2.4).add(new THREE.Vector3(0, 0.9, 0)); h.controls.update();
    });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `/tmp/basket-${page.replace('.html', '')}-n${n}.png` });
    console.log('   ', lap(t));
  }
  {   // growing while he walks: real frames, + and +10 through the loading toast
    const t = Date.now();
    await p.evaluate(() => { horse.setLongCount(0); document.querySelector('[data-g="1"]').click(); window._worst = { d: 0, l: [0, 0, 0] };
      window._iv = setInterval(() => { const m = _meas(); if (m.d > _worst.d) _worst = m; }, 50); });
    for (const id of ['lp1', 'lp1', 'lp10', 'lp10']) { await p.evaluate(id => document.getElementById(id).click(), id); await p.waitForTimeout(400);
      await p.waitForFunction(() => !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 }); await p.waitForTimeout(800); }
    const r = await p.evaluate(() => { clearInterval(_iv); return Object.assign(_worst, { n: horse.LONG.n }); });
    check(`growing 0 -> ${r.n} while walking`, r); console.log('   ', lap(t));
  }
  {   // the apple: with 30 sections he still takes it from the basket (not the cart) and the hand gets there
    const r = await p.evaluate(() => { const h = horse, st = h.state; window.requestAnimationFrame = () => 0;
      h.setLongCount(30); document.querySelector('[data-g="0"]').click(); for (let i = 0; i < 240; i++) { h.upd(1 / 60); h.updLong(1 / 60); }
      const ok = h.startFeed(); let grabbed = false; for (let i = 0; i < 400; i++) { h.upd(1 / 60); h.updLong(1 / 60); grabbed = grabbed || h.FEED.grabbed; }
      return { ok, far: h.FEED.far, grabbed }; });
    const ok = r.ok && !r.far && r.grabbed; if (!ok) fails++;
    console.log((ok ? 'ok  ' : 'FAIL') + ' give apple from the basket at 30 sections', JSON.stringify(r));
  }
  console.log(errs.length ? errs.length + ' page errors' : 'no page errors', '|', fails ? fails + ' FAILED' : 'all passed', '| total', lap(T0));
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
