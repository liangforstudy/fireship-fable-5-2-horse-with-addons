// anim2.js - animations.html 1.8.39-Anim (user, 2026-12-11): on his back - Apple basket and Snout thumb war.
//  - he rolls over: both halves' bodies upside down (the body bone's up axis points down), back on the ground
//  - Apple basket: the basket shows on his belly, an apple appears in a mouth
//  - Thumb war: both noses come in toward the middle (closer than lying normally)
//  - when told to stop he rolls back and gets up
// Plain copy in the /tmp/t server (:8765): sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../animations.html > /tmp/t/animations.html
// `node anim2.js` ~7 min headless.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
(async () => {
  const t0 = Date.now(), out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/animations.html');
  await p.waitForFunction(() => window.horse && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.evaluate(() => { horse.IDLE.auto = false; horse.pmSet(true); });
  await p.waitForFunction(() => horse.PM.on && horse.PM.built, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const look = () => p.evaluate(() => { const V = horse.camera.position.constructor, Q = horse.B.body.quaternion.constructor;
    const up = n => new V(0, 1, 0).applyQuaternion(n.getWorldQuaternion(new Q())).y, w = o => o.getWorldPosition(new V());
    return { upA: up(horse.B.body), upB: up(horse.PM.bones.body), nose: w(horse.IDLE.mB || horse.B.head).distanceTo(w(horse.IDLE.mC || horse.PM.bones.head)),
      basket: !!(horse.IDLE.basket && horse.IDLE.basket.visible), apple: !!(horse.IDLE.apple && horse.IDLE.apple.visible), y: w(horse.B.body).y }; });
  const y0 = (await look()).y;
  for (const [id, name] of [[6, 'Apple basket'], [7, 'Thumb war']]) {
    await p.evaluate(id => document.getElementById('pmIdle' + id).click(), id);
    await p.waitForFunction(() => horse.IDLE.w >= 1, null, { timeout: 180000 });
    let r = await look();
    ok(r.upA < -0.8 && r.upB < -0.8, `${name}: rolled onto his back (body up axis ${r.upA.toFixed(2)} / ${r.upB.toFixed(2)})`);
    if (id === 6) {
      ok(r.basket, `${name}: basket on his belly`);
      let apple = false; for (let i = 0; i < 40 && !apple; i++) { await p.waitForTimeout(300); apple = (await look()).apple; }
      ok(apple, `${name}: an apple in a mouth`);
    } else ok(r.nose < 1.6, `${name}: noses come in toward the middle (${r.nose.toFixed(2)} m apart)`);
    await p.evaluate(id => document.getElementById('pmIdle' + id).click(), id);
    await p.waitForFunction(() => !horse.IDLE.id, null, { timeout: 180000 }); await p.waitForTimeout(500);
    r = await look();
    ok(r.upA > 0.95 && Math.abs(r.y - y0) < 0.03 && !r.basket, `${name}: rolls back and gets up (up ${r.upA.toFixed(2)}, body ${r.y.toFixed(2)} m)`);
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  console.log(out.join('\n')); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
  await b.close();
})();
