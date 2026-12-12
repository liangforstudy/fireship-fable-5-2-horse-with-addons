// duffle1.js - duffle-bag.html 1.8.19-Duffle (user, 2026-12-11): 🍎 Snack, the duffle bag scenes.
//  - each scene (Apple / Empty / Golden light) runs from Dev > Duffle bag to the end with no page errors
//  - he gets off, the saddle comes off and goes back on, the flaps open (and are hidden again at the end)
//  - Apple: one apple leaves the stash and the horse's mouth comes to his hand
//  - Golden light: the flashlight's light comes on and goes off again
//  - he ends up back in the saddle, saddle back exactly where it was
//  Screenshots (desktop viewport) to /tmp/duf_*.png. Pass SHOTS=0 to skip them.
// Needs the plain copy in the /tmp/t server (:8765):
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../duffle-bag.html > /tmp/t/duffle-bag.html
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
(async () => {
  const t0 = Date.now(), out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m), shots = process.env.SHOTS !== '0';
  const only = process.argv[2];
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/duffle-bag.html');
  await p.waitForFunction(() => window.horse && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.evaluate(() => document.getElementById('tack').click());
  await p.waitForFunction(() => horse.RF.mode === 'seated' && horse.state.ridden && horse.riderRoot(), null, { timeout: 120000 }); await p.waitForTimeout(1500);
  // a side view of the near (left) side
  const cam = () => p.evaluate(() => { const c = horse.camera, V = c.position.constructor; horse.B.body.getWorldPosition(c.position); const t = c.position.clone();
    c.position.add(new V(0.9, 2.1, -4.6)); horse.controls.target.copy(t); c.lookAt(t); horse.controls.update && horse.controls.update(); });
  for (const ver of only ? [only] : ['apple', 'empty', 'golden']) {
    const tp0 = await p.evaluate(() => { const t = horse.tack(); return t ? [t.position.x, t.position.y, t.position.z] : null; });
    const n0 = await p.evaluate(() => { horse.dufBuild(); return horse.DUF.n; });
    const started = await p.waitForFunction(v => horse.dufStart(v), ver, { timeout: 30000, polling: 500 }).then(() => true, () => false);   // retried: right after getting on it can refuse once
    ok(started, `${ver}: starts`);
    const seen = { foot: false, saddleOff: false, open: false, meet: 9, light: 0, phases: new Set() };
    const shot = {};
    for (let k = 0; k < 900; k++) {
      const s = await p.evaluate(() => { const D = horse.DUF, V = horse.camera.position.constructor;
        let meet = 9; if (D.meet && D.meetW > 0.5) { meet = horse.FEED.mouth.getWorldPosition(new V()).distanceTo(D.meet); }
        return { fv: D.flaps && D.flaps[0].mO.visible, on: D.on, stage: D.stage, ph: D.seq[D.i], t: D.t, mode: horse.RF.mode, off: D.saddleOff, open: D.openE, meet, light: D.pl ? D.pl.intensity : 0 }; });
      if (s.stage === 'run' && /^stool/.test(s.ph) && !s.fv) seen.stoolGone = true;
      if (s.mode === 'duffle') seen.foot = true; if (s.off) seen.saddleOff = true; if (s.open > 0.9) seen.open = true;
      seen.meet = Math.min(seen.meet, s.meet); seen.light = Math.max(seen.light, s.light); if (s.ph) seen.phases.add(s.ph);
      if (shots && s.stage === 'run') {
        const key = s.ph === 'saddleOff' && s.t > 2.0 ? 'saddle' : s.ph === 'unzip' && s.t > 1.3 ? 'unzip' : s.ph === 'open' && s.t > 0.8 ? 'open'
          : s.ph === 'apple' && s.t > 1.3 && s.t < 1.6 ? 'feed' : s.ph === 'empty' && s.t > 2.2 ? 'shrug' : s.ph === 'golden' && s.t > 0.5 && s.t < 0.9 ? 'flood'
          : s.ph === 'golden' && s.t > 2.1 && s.t < 2.5 ? 'flashlight' : null;
        if (key && !shot[key]) { shot[key] = 1; await cam(); await p.waitForTimeout(80); await p.screenshot({ path: `/tmp/duf_${ver}_${key}.png` }); }
      }
      if (!s.on && k > 5) break;
      await p.waitForTimeout(100);
    }
    const end = await p.evaluate(() => { const t = horse.tack(); return { on: horse.DUF.on, mode: horse.RF.mode, ridden: horse.state.ridden, par: t.parent === horse.B.body, tp: [t.position.x, t.position.y, t.position.z], n: horse.DUF.n,
      flaps: horse.DUF.flaps.some(f => f.mO.visible) }; });
    ok(seen.foot && seen.saddleOff && seen.open, `${ver}: got off, saddle off, bag opened (${[...seen.phases].join(' > ')})`);
    ok(!end.on && end.mode === 'seated' && end.ridden, `${ver}: back in the saddle at the end (${end.mode})`);
    ok(end.par && tp0 && Math.hypot(end.tp[0] - tp0[0], end.tp[1] - tp0[1], end.tp[2] - tp0[2]) < 1e-6, `${ver}: saddle back where it was`);
    ok(!end.flaps, `${ver}: zip hidden again`);
    if (ver === 'apple') { ok(end.n === n0 - 1 && n0 > 40, `apple: one apple out of the stash (${n0} -> ${end.n})`); ok(seen.meet < 0.12, `apple: mouth reaches his hand (${seen.meet.toFixed(3)} m)`); }
    if (ver !== 'apple') ok(!seen.stoolGone, `${ver}: the open zip stays while he uses the stool`);
    if (ver === 'empty') ok(end.n === n0, `empty: the stash untouched (${end.n})`);
    if (ver === 'golden') { ok(seen.light > 1, `golden: the light comes on (${seen.light.toFixed(1)})`); ok(end.n === n0, `golden: empty bag, no apple fed (${end.n})`); }
  }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(out.join('\n')); console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`); await b.close();
})();
