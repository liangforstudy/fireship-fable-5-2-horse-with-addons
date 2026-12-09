// pushmi1.js - pushmi-pullyu.html P1a (short pushmi-pullyu): toggle on / off, the back front's hooves stay planted
// (no worse than his own front hooves) at walk / trot / canter / gallop, swing and land, no NaN, the back front sits
// behind him at the mirrored distance, Pushmi-pullyu is unavailable with body sections or the cart, sections / cart
// are unavailable while it's on, and turning it off gives back his hind legs and tail.
// Needs the stepped copy pm.html in the /tmp/t server (:8765):
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g; s#window.horse = { #window.horse = { upd: updateHorse, #' ../../pushmi-pullyu.html > /tmp/t/pm.html
// `node pushmi1.js` ~40 s.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/pm.html'); await p.waitForFunction(() => window.horse, null, { timeout: 120000 });
  const res = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; const h = horse, out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
    const V = h.legs[0].lock.constructor, wp = b => { const v = new V(); b.getWorldPosition(v); return v; };
    const step = n => { for (let i = 0; i < n; i++) h.upd(1 / 60); };
    step(20); h.refreshAvail();
    ok(h.canUse('pmBtn'), 'Pushmi-pullyu available on a plain horse');
    document.getElementById('pmBtn').click(); step(30); h.refreshAvail();
    ok(h.PM.on && h.PM.root.visible, 'turns on');
    ok(!h.canUse('lp1') && !h.canUse('cartBtn'), 'body sections and cart unavailable while on');
    document.getElementById('lp1').click(); ok(h.LONG.n === 0, 'section + does nothing while on');
    // the back front's forelegs stand behind him, mirrored about the waist
    const mf = h.legs.filter(l => l.front).map(l => wp(l.bones[5])), pf = h.PM.legs.map(l => wp(l.bones[5]));
    const fwd = new V(Math.cos(h.state.yaw), 0, -Math.sin(h.state.yaw)), gap = mf[0].clone().sub(pf[0]).dot(fwd);
    ok(gap > 1.2 && gap < 1.9, `back front stands ${gap.toFixed(2)} m behind his front legs (1.2-1.9)`);
    for (const g of [1, 2, 3, 4]) {
      document.querySelector('[data-g="' + g + '"]').click();
      const sets = { pm: h.PM.legs, own: h.legs.filter(l => l.front) }, R = {};
      for (const k in sets) R[k] = { slip: 0, prev: [null, null], was: [true, true], swings: 0, lifts: 0 };
      let nan = false;
      for (let i = 0; i < 360; i++) {
        h.upd(1 / 60);
        for (const k in sets) sets[k].forEach((l, j) => {
          const r = R[k], hp = wp(l.bones[l.bones.length - 1]); if (!isFinite(hp.x + hp.y + hp.z)) nan = true;
          if (l.stance && r.was[j] && r.prev[j] && i > 120) r.slip = Math.max(r.slip, Math.hypot(hp.x - r.prev[j].x, hp.z - r.prev[j].z));
          if (!l.stance && r.was[j]) r.swings++; if (!l.stance) r.lifts = Math.max(r.lifts, hp.y);
          r.prev[j] = hp; r.was[j] = l.stance;
        });
      }
      ok(!nan, `gait ${g}: no NaN`);
      ok(R.pm.swings >= 4 && R.pm.lifts > 0.12, `gait ${g}: back front steps (${R.pm.swings} lift-offs, hoof up to ${R.pm.lifts.toFixed(2)} m)`);
      ok(R.pm.slip <= R.own.slip * 1.1 + 0.002, `gait ${g}: planted hooves slip ${(R.pm.slip * 100).toFixed(2)} cm/frame max (his own front: ${(R.own.slip * 100).toFixed(2)})`);
    }
    document.querySelector('[data-g="0"]').click(); step(240);
    ok(h.PM.legs.every(l => l.stance), 'stands on all four again after Stand');
    document.getElementById('pmBtn').click(); step(5); h.refreshAvail();
    ok(!h.PM.on && !h.PM.root.visible && h.B.femL.scale.x === 1 && h.canUse('lp1') && h.canUse('cartBtn'), 'turns off: hind legs back, sections and cart available');
    h.setLongCount(1); h.refreshAvail();
    ok(h.LONG.n === 1 && !h.canUse('pmBtn'), `with a body section: Pushmi-pullyu unavailable (sections ${h.LONG.n})`);
    return out;
  });
  res.push((errs.length ? 'FAIL ' : 'PASS ') + 'no page errors ' + JSON.stringify(errs));
  console.log(res.join('\n')); const f = res.filter(r => r.startsWith('FAIL')).length;
  console.log(`\n${f ? f + ' failed' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); await b.close(); process.exit(f ? 1 : 0);
})();
