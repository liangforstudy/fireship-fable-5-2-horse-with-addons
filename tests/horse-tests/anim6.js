// anim6.js - animations.html 1.8.41-Anim (user, 2026-12-12): Pushmi-pullyu transitions while sitting.
//  - one-head Sit -> Pop -> pushmi Sit with the back half sitting, back with Squeeze, both ways with Magic: the Sit holds,
//    his back end stays down, he doesn't move; Ring / Camera hidden while sitting
//  - pushmi sitting on his own front end: the ends flip silently, then Squeeze gives a one-head horse sitting on his hindquarters
// Plain copy in the /tmp/t server (:8765): sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../animations.html > /tmp/t/animations.html
// `node anim6.js` - several minutes headless.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
(async () => {
  const t0 = Date.now(), out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/animations.html');
  await p.waitForFunction(() => window.horse && document.getElementById('loader').classList.contains('done'), null, { timeout: 400000 });
  await p.evaluate(() => { horse.IDLE.auto = false; }); await p.waitForTimeout(2000);
  const rearY = () => p.evaluate(() => (horse.PM.on ? horse.PM.bones.chest : horse.B.hips).matrixWorld.elements[13]);
  const standY = await rearY();
  await p.waitForFunction(() => horse.hIdleOk(), null, { timeout: 120000 });
  await p.evaluate(() => { horse.refreshAvail(); document.getElementById('pmIdle14').click(); });
  await p.waitForFunction(() => horse.IDLE.id === 14 && horse.IDLE.w >= 1, null, { timeout: 400000 });
  await p.waitForTimeout(800);
  const sitY = await rearY();
  const hid = await p.evaluate(() => { horse.refreshAvail(); const na = id => document.getElementById(id).classList.contains('na');
    return { ring: na('pmxWipe') && na('pmxWipeIn') && na('pmxRear'), keep: !na('pmxPinch') && !na('pmxSpread'), btn: horse.canUse('pmBtn') }; });
  ok(hid.ring, 'sitting: Ring out / Ring in / Camera hidden');
  ok(hid.keep && hid.btn, 'sitting: Pop, Magic and the Pushmi-pullyu button available');
  const run = async (btn, wantPm, wantId, label) => {
    const r = await p.evaluate(async ([btn]) => {
      const st = horse.state, x0 = st.x, z0 = st.z, I = horse.IDLE, P = window.pmx.PMX;
      const ry = () => (horse.PM.on ? horse.PM.bones.chest : horse.B.hips).matrixWorld.elements[13];
      let maxY = ry(), broke = '', moved = 0, saw = false, n = 0;
      document.getElementById(btn).click();
      await new Promise(res => { const f = () => { n++;
        if (P.style || P.preparing) saw = true;
        if (!I.id || I.out || I.w < 1) broke = broke || `id ${I.id} out ${I.out} w ${I.w.toFixed(2)}`;
        maxY = Math.max(maxY, ry()); moved = Math.max(moved, Math.hypot(st.x - x0, st.z - z0));
        if ((saw && !P.style && !P.preparing) || n > 3000) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
      return { saw, broke, maxY, moved, pm: horse.PM.on, id: I.id, w: I.w, out: I.out, role: I.role, n };
    }, [btn]);
    ok(r.saw && r.pm === wantPm && r.id === wantId && r.w >= 1 && !r.out && (wantId !== 5 || r.role === 1), `${label}: sitting as the ${wantPm ? 'pushmi-pullyu (back half sits)' : 'one-head horse'} after (id ${r.id}, ${r.n} frames)`);
    ok(!r.broke, `${label}: the sitting pose held the whole way ${r.broke}`);
    ok(r.maxY < sitY + 0.5 * (standY - sitY), `${label}: the back end stayed down (highest ${r.maxY.toFixed(2)} m; sitting ${sitY.toFixed(2)}, standing ${standY.toFixed(2)})`);
    ok(r.moved < 0.01, `${label}: didn't move (${(r.moved * 100).toFixed(1)} cm)`);
    await p.waitForTimeout(500);
  };
  await run('pmxPinch', true, 5, 'Pop');
  await run('pmxPinch', false, 14, 'Squeeze');
  await run('pmxSpread', true, 5, 'Magic 1 -> 2');
  await run('pmxSpread', false, 14, 'Magic 2 -> 1');
  // pushmi sitting on his own front end: the ends flip silently first, then Squeeze -> one-head Sit
  await p.evaluate(() => { horse.IDLE.out = true; }); await p.waitForFunction(() => !horse.IDLE.id, null, { timeout: 400000 });
  await p.evaluate(() => horse.pmSet(true)); await p.waitForFunction(() => horse.pmIdleOk(), null, { timeout: 120000 });
  await p.evaluate(() => { horse.refreshAvail(); document.getElementById('pmIdle5').click(); horse.IDLE.role = 0; horse.IDLE.dur = 1e9; });
  await p.waitForFunction(() => horse.IDLE.id === 5 && horse.IDLE.w >= 1, null, { timeout: 400000 });
  const f0 = await p.evaluate(async () => { horse.refreshAvail(); const btn = horse.canUse('pmBtn'), I = horse.IDLE, P = window.pmx.PMX;
    const chestY = horse.B.chest.matrixWorld.elements[13], backY = horse.PM.bones.chest.matrixWorld.elements[13];
    let broke = '', saw = false, n = 0;
    document.getElementById('pmxPinch').click(); const role = I.role;
    await new Promise(res => { const f = () => { n++; if (P.style) saw = true;
      if (!I.id || I.out || I.w < 1) broke = broke || `id ${I.id} out ${I.out} w ${I.w.toFixed(2)}`;
      if ((saw && !P.style) || n > 3000) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
    return { btn, chestY, backY, role, broke, pm: horse.PM.on, id: I.id, w: I.w, hips: horse.B.hips.matrixWorld.elements[13] }; });
  ok(f0.btn && f0.chestY < f0.backY, `pushmi sitting on his front end: Pushmi-pullyu button available (his end ${f0.chestY.toFixed(2)} m, back end ${f0.backY.toFixed(2)} m)`);
  ok(f0.role === 1 && !f0.broke && !f0.pm && f0.id === 14 && f0.w >= 1, `... ends flipped (role ${f0.role}), Squeeze -> sitting one-head horse (id ${f0.id}) ${f0.broke}`);
  ok(f0.hips < sitY + 0.5 * (standY - sitY), `... sitting on his hindquarters after (hips ${f0.hips.toFixed(2)} m)`);
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  console.log(out.join('\n')); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
  await b.close();
})();
