// anim5.js - animations.html 1.8.40-Anim (user, 2026-12-12): Pushmi-pullyu transitions while lying.
//  - one-head Lie down -> Pop -> pushmi lying (never stood up, didn't move); back with Squeeze; and both ways with Magic
//  - Ring out / Ring in / Camera hidden while he lies (Show hidden buttons off), Pop / Magic still there
//  - the Pushmi-pullyu button with Last pressed = Ring plays Pop instead while he lies
//  - getting up: the Pushmi-pullyu button is unavailable
// Plain copy in the /tmp/t server (:8765): sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../animations.html > /tmp/t/animations.html
// `node anim5.js` - several minutes headless.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
(async () => {
  const t0 = Date.now(), out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/animations.html');
  await p.waitForFunction(() => window.horse && document.getElementById('loader').classList.contains('done'), null, { timeout: 400000 });
  await p.evaluate(() => { horse.IDLE.auto = false; }); await p.waitForTimeout(2000);
  await p.waitForFunction(() => horse.hIdleOk(), null, { timeout: 120000 });
  await p.evaluate(() => { horse.refreshAvail(); document.getElementById('pmIdle15').click(); });
  await p.waitForFunction(() => horse.IDLE.id === 15 && horse.IDLE.w >= 1, null, { timeout: 400000 });
  await p.waitForTimeout(1500);
  const hid = await p.evaluate(() => { horse.refreshAvail(); const na = id => document.getElementById(id).classList.contains('na');
    return { ring: na('pmxWipe') && na('pmxWipeIn') && na('pmxRear'), keep: !na('pmxPinch') && !na('pmxSpread'), btn: horse.canUse('pmBtn') }; });
  ok(hid.ring, 'lying: Ring out / Ring in / Camera hidden');
  ok(hid.keep && hid.btn, 'lying: Pop, Magic and the Pushmi-pullyu button available');
  // watch every frame while a transition runs: the idle never ends, he never rises, never moves
  const run = async (btn, wantPm, wantId, label) => {
    const r = await p.evaluate(async ([btn]) => {
      const st = horse.state, x0 = st.x, z0 = st.z, I = horse.IDLE, P = window.pmx.PMX, chestY = () => horse.B.chest.matrixWorld.elements[13];
      const y0 = chestY(); let maxUp = 0, broke = '', moved = 0, saw = false, n = 0;
      document.getElementById(btn).click();
      await new Promise(res => { const f = () => { n++;
        if (P.style || P.preparing) saw = true;
        if (!I.id || I.out || I.w < 1) broke = broke || `id ${I.id} out ${I.out} w ${I.w.toFixed(2)}`;
        maxUp = Math.max(maxUp, chestY() - y0); moved = Math.max(moved, Math.hypot(st.x - x0, st.z - z0));
        if ((saw && !P.style && !P.preparing) || n > 3000) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
      return { saw, broke, maxUp, moved, pm: horse.PM.on, id: I.id, w: I.w, out: I.out, n };
    }, [btn]);
    ok(r.saw && r.pm === wantPm && r.id === wantId && r.w >= 1 && !r.out, `${label}: lying as the ${wantPm ? 'pushmi-pullyu' : 'one-head horse'} after (id ${r.id}, ${r.n} frames)`);
    ok(!r.broke, `${label}: the lying pose held the whole way ${r.broke}`);
    ok(r.maxUp < 0.15, `${label}: never stood up (chest rose at most ${(r.maxUp * 100).toFixed(1)} cm)`);
    ok(r.moved < 0.01, `${label}: didn't move (${(r.moved * 100).toFixed(1)} cm)`);
    await p.waitForTimeout(800);
  };
  await run('pmxPinch', true, 4, 'Pop');
  await run('pmxPinch', false, 15, 'Squeeze');
  await run('pmxSpread', true, 4, 'Magic 1 -> 2');
  await run('pmxSpread', false, 15, 'Magic 2 -> 1');
  // the Pushmi-pullyu button: Last pressed = Ring -> Pop instead
  const pick = await p.evaluate(async () => {
    document.querySelector('[data-pmpick="last"]').click(); window.pmx.setDef('wipe', 'out');
    let style = ''; horse.refreshAvail(); document.getElementById('pmBtn').click(); style = window.pmx.PMX.style;
    await new Promise(res => { const f = () => window.pmx.PMX.style ? requestAnimationFrame(f) : res(); requestAnimationFrame(f); });
    document.querySelector('[data-pmpick="odds"]').click();
    return { style, pm: horse.PM.on, id: horse.IDLE.id };
  });
  ok(pick.style === 'pinch' && pick.pm && pick.id === 4, `Pushmi-pullyu button, Last pressed = Ring: played ${pick.style}, lying pushmi after (id ${pick.id})`);
  // getting up: button unavailable
  const up = await p.evaluate(async () => { horse.IDLE.out = true; await new Promise(r => setTimeout(r, 300)); horse.refreshAvail();
    return { btn: horse.canUse('pmBtn'), ring: document.getElementById('pmxWipe').classList.contains('na') }; });
  ok(!up.btn, 'getting up: the Pushmi-pullyu button is unavailable');
  await p.waitForFunction(() => !horse.IDLE.id, null, { timeout: 400000 });
  const st = await p.evaluate(() => { horse.refreshAvail(); return !document.getElementById('pmxWipe').classList.contains('na'); });
  ok(st, 'standing again: Ring out back');
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  console.log(out.join('\n')); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
  await b.close();
})();
