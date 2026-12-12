// anim3.js - animations.html 1.8.39-Anim (user, 2026-12-11): one-head horse idles.
//  - Groom / Rest a hoof / Stretch and look back each bend his neck; Rest a hoof lifts a hind heel
//  - Lie down: halfway (kneeling) both front knees are on the grass
//  - Sit: his hind end goes down, his chest stays up; Lie down: he sinks onto his belly, hind legs beside the belly
//    (thighs tipped out), tail on the grass; Roll: onto his back with the tail on the grass (not up in the air), then up
//  - the horse idle buttons hide with the pushmi-pullyu on (and the pushmi ones without it); a rider blocks them
// Plain copy in the /tmp/t server (:8765): sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../animations.html > /tmp/t/animations.html
// `node anim3.js` ~8 min headless.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
(async () => {
  const t0 = Date.now(), out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/animations.html');
  await p.waitForFunction(() => window.horse && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.evaluate(() => { horse.IDLE.auto = false; }); await p.waitForTimeout(1500);
  const look = () => p.evaluate(() => { const V = horse.camera.position.constructor, Q = horse.B.body.quaternion.constructor, B = horse.B, w = o => o.getWorldPosition(new V());
    const f = n => Math.abs(n.rotation.y) + Math.abs(n.rotation.z) + Math.abs(n.rotation.x);
    return { neck: f(B.neck1) + f(B.neck2) + f(B.head), chest: w(B.chest).y, hips: w(B.loin).y, body: w(B.body).y, up: new V(0, 1, 0).applyQuaternion(B.body.getWorldQuaternion(new Q())).y,
      heel: Math.max(w(B.hhoofL).y, w(B.hhoofR).y), tip: w(B.tail4).y, hock: Math.abs(B.body.worldToLocal(w(B.hcanR)).z) }; });
  const rest = await look();
  const ui = await p.evaluate(() => { horse.refreshAvail(); return { h: !document.getElementById('pmIdle11').classList.contains('na'), pm: document.getElementById('pmIdle1').classList.contains('na') }; });
  ok(ui.h && ui.pm, `one-head horse: horse idle buttons shown, pushmi ones hidden (${JSON.stringify(ui)})`);
  const play = async (id, until) => { await p.evaluate(id => { horse.refreshAvail(); document.getElementById('pmIdle' + id).click(); }, id); await p.waitForFunction(until, null, { timeout: 300000 }); return look(); };
  const stop = async () => { await p.evaluate(() => { horse.IDLE.out = true; }); await p.waitForFunction(() => !horse.IDLE.id, null, { timeout: 300000 }); await p.waitForTimeout(300); };
  let r = await play(11, () => horse.IDLE.t > 3); ok(r.neck > rest.neck + 0.3, `Groom: neck curls round (${rest.neck.toFixed(2)} -> ${r.neck.toFixed(2)})`); await stop();
  r = await play(12, () => horse.IDLE.t > 2.5); ok(r.neck > rest.neck + 0.2 && r.heel > rest.heel + 0.02, `Rest a hoof: head low, a hind heel up (${rest.heel.toFixed(2)} -> ${r.heel.toFixed(2)} m)`); await stop();
  r = await play(13, () => horse.IDLE.t > 6); ok(r.neck > rest.neck + 0.3, `Stretch and look back: looks round (${r.neck.toFixed(2)})`); await stop();
  r = await play(14, () => horse.IDLE.w >= 1); ok(r.hips < rest.hips - 0.35 && r.chest > rest.chest - 0.15, `Sit: hind end down, chest up (hips ${rest.hips.toFixed(2)} -> ${r.hips.toFixed(2)}, chest ${rest.chest.toFixed(2)} -> ${r.chest.toFixed(2)} m)`); await stop();
  {   // knees on the grass while he kneels (both front knees folded, quarters still up) - they used to float
    await p.evaluate(() => { horse.refreshAvail(); document.getElementById('pmIdle15').click(); });
    await p.waitForFunction(() => horse.IDLE.w * 3.6 >= 2.0, null, { timeout: 300000 });
    const k = await p.evaluate(() => { const V = horse.camera.position.constructor, B = horse.B; return [B.canL, B.canR].map(b => b.getWorldPosition(new V()).y); });
    ok(Math.max(...k) < 0.16, `Lie down: kneeling, both front knees on the grass (${k.map(v => v.toFixed(2)).join(' / ')} m)`);
    await p.waitForFunction(() => horse.IDLE.w >= 1, null, { timeout: 300000 });
  }
  r = await look(); ok(r.body < rest.body - 0.6, `Lie down: on his belly (${rest.body.toFixed(2)} -> ${r.body.toFixed(2)} m)`);
  ok(r.hock > 0.28 && r.tip < 0.2, `Lie down: hind legs beside the belly (hock ${r.hock.toFixed(2)} m out), tail on the grass (tip ${r.tip.toFixed(2)} m)`); await stop();
  r = await play(16, () => horse.IDLE.w >= 1); ok(r.up < -0.6, `Roll: on his back (up ${r.up.toFixed(2)})`);
  ok(r.tip < 0.2, `Roll: tail lies on the grass, not up in the air (tip ${r.tip.toFixed(2)} m)`); await stop();
  r = await look(); ok(r.up > 0.95 && Math.abs(r.body - rest.body) < 0.03, `...and back up (${r.body.toFixed(2)} m)`);
  await p.evaluate(() => document.getElementById('tack').click()); await p.waitForFunction(() => horse.state.ridden, null, { timeout: 60000 }); await p.waitForTimeout(1000);
  ok(await p.evaluate(() => !horse.pmIdleStart(11)), 'a rider blocks the horse idles');
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  console.log(out.join('\n')); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
  await b.close();
})();
