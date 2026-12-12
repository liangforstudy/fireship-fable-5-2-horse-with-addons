// anim2.js - animations.html 1.8.39-Anim (user, 2026-12-11): on his back - Apple basket and Snout thumb war.
//  - Lie down is a pose; Apple basket / Thumb war only from lying, and he rolls back to lying after
//  - he rolls over: both halves' bodies upside down (the body bone's up axis points down), back on the ground
//  - Apple basket: the basket shows on his belly, an apple appears in a mouth
//  - High five: a front hoof from each end meets the other's above his belly (clop), then he rolls back to lying by himself
//  - when told to stop he rolls back onto his belly; Walk while lying: he gets up in place first, then walks
// Plain copy in the /tmp/t server (:8765): sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../animations.html > /tmp/t/animations.html
// `node anim2.js` ~9 min headless (run with a long timeout).
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
(async () => {
  const t0 = Date.now(), out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/animations.html');
  await p.waitForFunction(() => window.horse && document.getElementById('loader').classList.contains('done'), null, { timeout: 400000 });
  await p.evaluate(() => { horse.IDLE.auto = false; horse.pmSet(true); });
  await p.waitForFunction(() => horse.PM.on && horse.PM.built, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const look = () => p.evaluate(() => { const V = horse.camera.position.constructor, Q = horse.B.body.quaternion.constructor;
    const up = n => new V(0, 1, 0).applyQuaternion(n.getWorldQuaternion(new Q())).y, w = o => o.getWorldPosition(new V());
    return { upA: up(horse.B.body), upB: up(horse.PM.bones.body), nose: w(horse.IDLE.mB || horse.B.head).distanceTo(w(horse.IDLE.mC || horse.PM.bones.head)),
      basket: !!(horse.IDLE.basket && horse.IDLE.basket.visible), apple: !!(horse.IDLE.apple && horse.IDLE.apple.visible), y: w(horse.B.body).y }; });
  const y0 = (await look()).y;
  const lie = async () => { await p.waitForFunction(() => horse.pmIdleOk(), null, { timeout: 120000 }); await p.evaluate(() => { horse.refreshAvail(); document.getElementById('pmIdle4').click(); });
    await p.waitForFunction(() => horse.IDLE.id === 4 && horse.IDLE.w >= 1, null, { timeout: 400000 }); };
  await lie();
  ok(await p.evaluate(() => { horse.refreshAvail(); return !document.getElementById('pmIdle6').classList.contains('na') && document.getElementById('pmIdle1').classList.contains('na'); }), 'Lie down is a pose: on-his-back idles offered, standing ones hidden');
  for (const [id, name] of [[6, 'Apple basket'], [7, 'High five']]) {
    await p.evaluate(id => { horse.refreshAvail(); document.getElementById('pmIdle' + id).click(); }, id);
    await p.waitForFunction(id => horse.IDLE.id === id && horse.IDLE.w >= 1, id, { timeout: 400000 });
    let r = await look();
    ok(r.upA < -0.8 && r.upB < -0.8, `${name} (from lying): rolled onto his back (body up axis ${r.upA.toFixed(2)} / ${r.upB.toFixed(2)})`);
    if (id === 6) {
      ok(r.basket, `${name}: basket on his belly`);
      let apple = false; for (let i = 0; i < 60 && !apple; i++) { await p.waitForTimeout(300); apple = (await look()).apple; }
      ok(apple, `${name}: an apple in a mouth`);
    } else {   // High five: a front hoof from each end meets the other's above his belly, with a clop; then he rolls back by himself
      await p.waitForFunction(() => horse.IDLE.t7 && horse.IDLE.t - horse.IDLE.t7 >= 3.0, null, { timeout: 400000 });
      const h = await p.evaluate(() => { const V = horse.camera.position.constructor, B = horse.B, C = horse.PM.bones, s = horse.IDLE.side;
        const a = (s > 0 ? B.hoofR : B.hoofL).getWorldPosition(new V()), c = (s > 0 ? C.hoofL : C.hoofR).getWorldPosition(new V()); return { d: a.distanceTo(c), y: Math.min(a.y, c.y), clap: horse.IDLE.clap === horse.IDLE.n7 }; });
      ok(h.d < 0.25 && h.y > 0.9 && h.clap, `${name}: the hooves meet above his belly (${h.d.toFixed(2)} m apart, ${h.y.toFixed(2)} m up), clop`);
      await p.waitForFunction(() => horse.IDLE.id === 4, null, { timeout: 400000 });
      ok(true, `${name}: rolls back by himself when it's done`);
      continue;
    }
    await p.evaluate(id => document.getElementById('pmIdle' + id).click(), id);   // stop: rolls back onto his belly
    await p.waitForFunction(() => horse.IDLE.id === 4, null, { timeout: 400000 }); await p.waitForTimeout(500);
    r = await look();
    ok(r.upA > 0.9 && r.y < y0 - 0.5 && !r.basket, `${name}: rolls back and lies again (up ${r.upA.toFixed(2)}, body ${r.y.toFixed(2)} m)`);
  }
  {   // Walk while lying: gets up in place first, then walks; the waist is back after the thumb war
    await p.waitForFunction(() => !horse.IDLE.wDirty, null, { timeout: 200000 });
    const p0 = await p.evaluate(() => [horse.state.x, horse.state.z]);
    await p.evaluate(() => horse.setGait(1)); await p.waitForFunction(() => horse.IDLE.out, null, { timeout: 60000 });
    let still = true; while (await p.evaluate(() => horse.IDLE.id > 0)) { const q = await p.evaluate(() => [horse.state.x, horse.state.z]); if (Math.hypot(q[0] - p0[0], q[1] - p0[1]) > 0.02) still = false; await p.waitForTimeout(1500); }
    await p.waitForTimeout(8000); const q = await p.evaluate(() => [horse.state.x, horse.state.z]), W = await p.evaluate(() => horse.PM.W);
    ok(still && Math.hypot(q[0] - p0[0], q[1] - p0[1]) > 0.1 && Math.abs(W) < 0.002, `Walk while lying: gets up in place, then walks off (${Math.hypot(q[0] - p0[0], q[1] - p0[1]).toFixed(2)} m), waist unchanged (${W.toFixed(3)})`);
    await p.evaluate(() => horse.setGait(0));
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  console.log(out.join('\n')); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
  await b.close();
})();
