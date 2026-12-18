// saddleup1.js - Saddle up step 2 (user, 2026-12-13): Add rider plays the saddle up scene in saddle-up.html (Anthro).
// On the stepped copy golden-mh.js writes (/tmp/t/golden-<page>), with window.__quickTack = false so the scene plays:
// he walks in ~12 m carrying the tack, puts the saddle on, does up the girth, puts the bridle on, gets on.
// Checks the stages, the tack item (held -> worn), the end state, and that tapping Delete rider mid-scene jumps to the
// end (seated, tack on). Saves pictures to /tmp/t/sad-*.png. Run golden-mh.js (any scenario) on the page first.
//   node saddleup1.js [saddle-up.html]
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const page = process.argv[2] || 'saddle-up.html';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 600 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__dt = 0; window.__quickTack = false; });
  await p.goto(`http://localhost:8765/golden-${page}`);
  if (process.env.SADDLE) { await p.waitForFunction(() => window.horse && window.horse.setSaddle, null, { timeout: 240000 }); await p.evaluate(k => horse.setSaddle(k), process.env.SADDLE); }   // Saddle types: env SADDLE=treeless ...
  await p.waitForFunction(() => window.horse && window.__frame && window.introDone, null, { timeout: 240000 });
  await p.evaluate(() => { horse.IDLE.auto = false; document.getElementById('tack').click(); });
  await p.waitForFunction(() => horse.DUF && horse.DUF.on && horse.DUF.sad, null, { timeout: 120000 });
  ok(true, 'Add rider starts the saddle up scene');
  await p.evaluate(() => { window.__R = horse.renderer.render.bind(horse.renderer); horse.renderer.render = () => {}; window.__manual = true; window.__dt = 1 / 60; });
  const st = () => p.evaluate(() => { const A = horse.ANIMALS[0], D = horse.DUF, t = A.tackSet;
    return { st: D.on ? (D.stage === 'run' ? D.seq[D.i] : D.stage) : 'end', t: D.t, at: t.at + (t.by ? ':' + t.by.name : ''), d: Math.hypot(A.rider.rf.x - A.group.position.x, A.rider.rf.z - A.group.position.z),
      ridden: A.state.ridden, mode: A.rider.rf.mode, onBody: A.tack.parent === A.B.body, bitsHome: A.bitMk.every(m => m.parent !== A.rider.handMk[0] && m.parent !== A.rider.handMk[1]),
      reins: A.reins.every(l => l.visible), look: A.state.lookYaw, cur: A.state.curious || 0, label: document.getElementById('tack').textContent, hv: A.state.v }; });
  const s0 = await st();
  ok(s0.d > 10 && !s0.ridden && s0.at === 'held:rider' && !s0.bitsHome, `starts ~12 m out, holding the tack (${s0.d.toFixed(1)} m, ${s0.at})`);
  const stages = [], items = []; const shots = { walkIn: 0, place: 0.8, buckle: 0.7, bridleOn: 1.6, mount: 1 }; const done = {}; let n = 0, last, minD = 99, lookMax = 0, curMax = 0;
  while (n < 5000) {
    await p.evaluate(() => { for (let k = 0; k < 10; k++) window.__frame(-1); }); n += 10; const s = await st(); last = s; minD = Math.min(minD, s.d); if (s.st === 'place' || s.st === 'buckle') { lookMax = Math.max(lookMax, Math.abs(s.look)); curMax = Math.max(curMax, s.cur); }
    if (stages[stages.length - 1] !== s.st) stages.push(s.st);
    if (items[items.length - 1] !== s.at) items.push(s.at);
    const w = shots[s.st]; if (w !== undefined && !done[s.st] && (s.st === 'walkIn' ? s.d < 7 : s.st === 'mount' ? n % 60 === 0 && s.mode === 'mount' : s.t >= w)) {
      done[s.st] = true; await p.evaluate(() => { const g = horse.ANIMALS[0].group.position; const far = horse.DUF.stage === 'walkIn'; horse.camera.position.set(g.x + (far ? 3 : -1.0), 2.2, g.z - (far ? 11 : 6)); horse.camera.lookAt(g.x, 1.0, g.z - (far ? 3 : 0)); window.__R(horse.scene, horse.camera); });
      await p.screenshot({ path: `/tmp/t/sad-${s.st}.png`, clip: { x: 0, y: 0, width: 540, height: 600 } }); }
    if (s.st === 'end') break;
  }
  console.log('  stages: ' + stages.join(' -> ') + `  (${(n / 60).toFixed(1)} s)`);
  console.log('  tack item: ' + items.join(' -> '));
  ok(JSON.stringify(stages) === JSON.stringify(['walkIn', 'place', 'buckle', 'bridleOn', 'mount', 'end']), 'stages: walk in, saddle, girth, bridle, mount');
  ok(items[0] === 'held:rider' && items[items.length - 1] === 'worn:horse', 'tack item: held by the rider -> worn on his back');
  ok(last.ridden && last.mode === 'seated' && last.onBody && last.bitsHome && last.reins && /Delete/.test(last.label), 'at the end: seated, tack on, bit rings and reins back, button says Delete rider ' + JSON.stringify(last));
  ok(last.hv < 0.05, 'the horse stood still');
  ok(lookMax > 0.6 && curMax > 0.5, `step 3: he turns his head round to watch the rider while he's saddled (look ${lookMax.toFixed(2)}, curious ${curMax.toFixed(2)})`);
  // skip: Delete rider (plays the unsaddle) -> skip it -> Add rider -> skip mid-walk
  await p.evaluate(() => { const b = document.getElementById('tack'); b.click(); b.click(); });
  const off = await st(); ok(!off.ridden && off.st === 'end', 'unsaddle skipped: rider gone');
  await p.evaluate(() => { window.__manual = false; window.__dt = 0; document.getElementById('tack').click(); });
  await p.waitForFunction(() => horse.DUF.on && horse.DUF.sad, null, { timeout: 60000 });
  await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; for (let k = 0; k < 240; k++) window.__frame(-1); document.getElementById('tack').click(); for (let k = 0; k < 5; k++) window.__frame(-1); });
  const sk = await st();
  ok(sk.st === 'end' && sk.ridden && sk.mode === 'seated' && sk.onBody && sk.bitsHome && sk.reins && sk.at === 'worn:horse', 'tapping again mid-scene jumps to the end (seated, tack on) ' + JSON.stringify(sk));
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  console.log(`\n${fails ? fails + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); await b.close(); process.exit(fails ? 1 : 0);
})();
