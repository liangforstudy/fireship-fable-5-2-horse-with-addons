// anim2.js - animations.html 1.8.39-Anim (user, 2026-12-11): on his back - Apple basket and Snout thumb war.
//  - Lie down is a pose; Apple basket / Thumb war only from lying, and he rolls back to lying after
//  - he rolls over: both halves' bodies upside down (the body bone's up axis points down), back on the ground
//  - Apple basket: the basket shows on his belly, an apple appears in a mouth
//  - Thumb war: the waist squeezes in, the noses get close enough and the wrestle starts; the waist goes back after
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
  for (const [id, name] of [[6, 'Apple basket'], [7, 'Thumb war']]) {
    await p.evaluate(id => { horse.refreshAvail(); document.getElementById('pmIdle' + id).click(); }, id);
    await p.waitForFunction(id => horse.IDLE.id === id && horse.IDLE.w >= 1, id, { timeout: 400000 });
    let r = await look();
    ok(r.upA < -0.8 && r.upB < -0.8, `${name} (from lying): rolled onto his back (body up axis ${r.upA.toFixed(2)} / ${r.upB.toFixed(2)})`);
    if (id === 6) {
      ok(r.basket, `${name}: basket on his belly`);
      let apple = false; for (let i = 0; i < 60 && !apple; i++) { await p.waitForTimeout(300); apple = (await look()).apple; }
      ok(apple, `${name}: an apple in a mouth`);
    } else {   // the waist squeezes in; once the noses are close enough the wrestle starts
      await p.waitForFunction(() => horse.IDLE.tw > 0.5, null, { timeout: 400000 }).catch(() => {});
      r = await look(); const tw = await p.evaluate(() => ({ tw: horse.IDLE.tw, W: horse.PM.W }));
      ok(tw.W > 0.2 && r.nose < 0.75 && tw.tw > 0.5, `${name}: waist squeezes in (${tw.W.toFixed(2)}), noses close (${r.nose.toFixed(2)} m), wrestling (${tw.tw.toFixed(2)})`);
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
    ok(still && Math.hypot(q[0] - p0[0], q[1] - p0[1]) > 0.1 && Math.abs(W) < 0.002, `Walk while lying: gets up in place, then walks off (${Math.hypot(q[0] - p0[0], q[1] - p0[1]).toFixed(2)} m), waist back (${W.toFixed(3)})`);
    await p.evaluate(() => horse.setGait(0));
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  console.log(out.join('\n')); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
  await b.close();
})();
