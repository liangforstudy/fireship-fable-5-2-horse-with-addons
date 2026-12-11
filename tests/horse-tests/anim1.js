// anim1.js - animations.html 1.8.39-Anim (user, 2026-12-11): pushmi-pullyu idle animations, pose set A.
//  - each of Nuzzle / Lean and giggle / Stretch and peek plays from Dev > Pushmi idles and bends both necks
//  - Nuzzle brings the two noses together beside the waist
//  - Lie down sinks him onto his belly and he gets back up
//  - Sit: one end sits (front legs folded like a dog's hind legs), the other stands straight
//  - walking off ends an idle at once; with the saddle on (Add rider) idles can't start; Random idles starts one by itself
// Needs the plain copy in the /tmp/t server (:8765):
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../animations.html > /tmp/t/animations.html
// `node anim1.js` ~4 min headless.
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
  const bend = () => p.evaluate(() => { const B = horse.B, b = horse.PM.bones, f = n => Math.abs(n.rotation.y) + Math.abs(n.rotation.z) + Math.abs(n.rotation.x);
    const V = horse.camera.position.constructor, m = (h) => h.getWorldPosition(new V());
    return { a: f(B.neck1) + f(B.neck2) + f(B.head), b: f(b.neck1) + f(b.neck2) + f(b.head), nose: m(horse.IDLE.mB || B.head).distanceTo(m(horse.IDLE.mC || b.head)) }; });
  const rest = await bend();
  for (const [id, name] of [[1, 'Nuzzle'], [2, 'Lean and giggle'], [3, 'Stretch and peek']]) {
    await p.evaluate(id => { horse.refreshAvail(); document.getElementById('pmIdle' + id).click(); }, id);
    await p.waitForFunction(() => horse.IDLE.t > 3, null, { timeout: 120000 });
    const r = await bend();
    ok(r.a > rest.a + 0.2 && r.b > rest.b + 0.2, `${name}: both necks bend (${rest.a.toFixed(2)}/${rest.b.toFixed(2)} -> ${r.a.toFixed(2)}/${r.b.toFixed(2)})`);
    if (id === 1) ok(r.nose < 0.45, `Nuzzle: noses meet (${r.nose.toFixed(2)} m apart)`);
    if (id === 3) {   // walking off ends it quickly
      await p.evaluate(() => horse.setGait(1)); await p.waitForFunction(() => !horse.IDLE.id, null, { timeout: 60000 });
      ok(true, 'walking off ends the idle'); await p.evaluate(() => horse.setGait(0)); await p.waitForFunction(() => horse.pmIdleOk(), null, { timeout: 60000 });
    } else { await p.evaluate(() => { horse.IDLE.out = true; }); await p.waitForFunction(() => !horse.IDLE.id, null, { timeout: 60000 }); }
  }
  {   // Lie down: he sinks onto his belly, then gets up again when told to stop
    const y0 = await p.evaluate(() => horse.B.body.getWorldPosition(new horse.camera.position.constructor()).y);
    await p.evaluate(() => document.getElementById('pmIdle4').click());
    await p.waitForFunction(() => horse.IDLE.w >= 1, null, { timeout: 120000 }); await p.waitForTimeout(500);
    const y1 = await p.evaluate(() => horse.B.body.getWorldPosition(new horse.camera.position.constructor()).y);
    ok(y0 - y1 > 0.6, `Lie down: body sinks onto the belly (${y0.toFixed(2)} -> ${y1.toFixed(2)} m)`);
    await p.evaluate(() => document.getElementById('pmIdle4').click()); await p.waitForFunction(() => !horse.IDLE.id, null, { timeout: 120000 }); await p.waitForTimeout(500);
    const y2 = await p.evaluate(() => horse.B.body.getWorldPosition(new horse.camera.position.constructor()).y);
    ok(Math.abs(y2 - y0) < 0.03, `Lie down: gets back up (${y2.toFixed(2)} m)`);
  }
  {   // Sit: the sitting end's chest goes down, the standing end's legs stay straight under it
    await p.evaluate(() => { document.getElementById('pmIdle5').click(); horse.IDLE.role = 0; });
    await p.waitForFunction(() => horse.IDLE.w >= 1, null, { timeout: 120000 }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const V = horse.camera.position.constructor, L = horse.PM.legs[0], w = o => o.getWorldPosition(new V());
      return { his: w(horse.B.chest).y, other: w(horse.PM.bones.chest).y, slant: Math.abs(w(L.bones[1]).x - w(L.bones[5]).x) }; });
    ok(r.his < r.other - 0.3, `Sit: the sitting end is down, the other up (chests ${r.his.toFixed(2)} / ${r.other.toFixed(2)} m)`);
    ok(r.slant < 0.25, `Sit: standing legs straight under the shoulder (hoof ${r.slant.toFixed(2)} m from the elbow along him)`);
    await p.evaluate(() => { horse.IDLE.out = true; }); await p.waitForFunction(() => !horse.IDLE.id, null, { timeout: 120000 });
  }
  await p.evaluate(() => document.getElementById('tack').click());
  await p.waitForFunction(() => horse.state.ridden, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const blocked = await p.evaluate(() => { horse.refreshAvail(); return { start: horse.pmIdleStart(1), ok: horse.pmIdleOk(), na: document.getElementById('pmIdle1').classList.contains('na') }; });
  ok(!blocked.start && blocked.na, 'saddle on: idles can\'t start, buttons hidden ' + JSON.stringify(blocked));
  await p.evaluate(() => document.getElementById('tack').click());
  await p.evaluate(() => { horse.IDLE.auto = true; horse.IDLE.next = 1; horse.IDLE.still = 0; });
  await p.waitForFunction(() => horse.IDLE.id > 0, null, { timeout: 60000 }).then(() => ok(true, 'Random idles starts one by itself'), () => ok(false, 'Random idles starts one by itself'));
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  console.log(out.join('\n')); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
  await b.close();
})();
