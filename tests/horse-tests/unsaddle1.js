// unsaddle1.js - Saddle up step 1 (user, 2026-12-13): Delete rider plays the unsaddle scene in saddle-up.html.
// Steps the scene on the stepped copy golden-mh.js writes (/tmp/t/golden-<page>) and checks: he stops, gets off,
// undoes the girth, takes the bridle off, lifts the saddle, walks away carrying the tack, then rider and tack are gone.
// Also: tapping Delete rider again mid-scene jumps to the end. Saves pictures to /tmp/t/uns-*.png.
// Run golden-mh.js (any scenario) on the page first so the stepped copy exists.
//   node unsaddle1.js [saddle-up.html]
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const page = process.argv[2] || 'saddle-up.html';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 600 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__dt = 0; });
  await p.goto(`http://localhost:8765/golden-${page}`);
  if (process.env.SADDLE) { await p.waitForFunction(() => window.horse && window.horse.setSaddle, null, { timeout: 240000 }); await p.evaluate(k => horse.setSaddle(k), process.env.SADDLE); }   // Saddle types: env SADDLE=treeless ...
  await p.waitForFunction(() => window.horse && window.__frame && window.introDone, null, { timeout: 240000 });
  const addRider = async () => { await p.evaluate(() => document.getElementById('tack').click());
    await p.waitForFunction(() => horse.riderRoot() && horse.RF.mode === 'seated' && horse.ANIMALS[0].tackSet && horse.ANIMALS[0].state.ridden && horse.ANIMALS[0].rider.arms && horse.ANIMALS[0].tack.visible, null, { timeout: 120000 }); };
  await p.evaluate(() => { horse.IDLE.auto = false; }); await addRider();
  await p.evaluate(() => { horse.dufBuild(); window.__R = horse.renderer.render.bind(horse.renderer); horse.renderer.render = () => {}; }); await p.waitForTimeout(500);
  await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; for (let k = 0; k < 30; k++) window.__frame(-1); });
  await p.evaluate(() => document.getElementById('tack').click());
  ok(await p.evaluate(() => horse.DUF.on && horse.DUF.uns), 'Delete rider starts the unsaddle scene');
  const stages = [], items = [], shots = {}; let n = 0, maxD = 0, last;
  const shotAt = { unbuckle: 0.8, bridleOff: 1.3, lift: 1.4, walkOff: 1.2 };
  while (n < 4000) {
    const s = await p.evaluate(() => { for (let k = 0; k < 10; k++) window.__frame(-1); const A = horse.ANIMALS[0], D = horse.DUF, t = A.tackSet;
      const st = D.on ? (D.stage === 'run' ? D.seq[D.i] : D.stage) : 'end';
      return { st, t: D.t, at: t.at + (t.by ? ':' + t.by.name : ''), d: Math.hypot(A.rider.rf.x - A.group.position.x, A.rider.rf.z - A.group.position.z),
        vis: A.tack.visible, ridden: A.state.ridden, label: document.getElementById('tack').textContent }; });
    n += 10; last = s; maxD = Math.max(maxD, s.d);
    if (stages[stages.length - 1] !== s.st) { stages.push(s.st); s.t0 = n; }
    if (items[items.length - 1] !== s.at) items.push(s.at);
    const want = shotAt[s.st]; if (want !== undefined && !shots[s.st] && (s.st === 'walkOff' ? s.d > 2.5 : s.t >= want)) {
      shots[s.st] = true; await p.evaluate(() => { horse.camera.position.set(horse.ANIMALS[0].group.position.x - 1.2, 2.2, horse.ANIMALS[0].group.position.z - 5.5); horse.camera.lookAt(horse.ANIMALS[0].group.position.x, 1.0, horse.ANIMALS[0].group.position.z); window.__R(horse.scene, horse.camera); });
      await p.screenshot({ path: `/tmp/t/uns-${s.st}.png` }); }
    if (s.st === 'end') break;
  }
  console.log('  stages: ' + stages.join(' -> ') + `  (${(n / 60).toFixed(1)} s)`);
  console.log('  tack item: ' + items.join(' -> '));
  ok(JSON.stringify(stages) === JSON.stringify(['stop', 'dismount', 'unbuckle', 'bridleOff', 'lift', 'walkOff', 'end']) || JSON.stringify(stages) === JSON.stringify(['dismount', 'unbuckle', 'bridleOff', 'lift', 'walkOff', 'end']), 'stages in order');
  ok(items[0] === 'worn:horse' && items[1] === 'held:rider', 'tack item: worn -> held by the rider (back to worn-and-hidden at the end, as before)');
  ok(maxD > 8, `he walks off with it (got ${maxD.toFixed(1)} m from the horse)`);
  ok(!last.ridden && !last.vis && /Add/.test(last.label), 'at the end: rider and tack gone, button says Add rider');
  // tap again mid-scene = jump to the end
  await p.evaluate(() => { window.__manual = false; }); await addRider(); await p.evaluate(() => { window.__manual = true; for (let k = 0; k < 30; k++) window.__frame(-1); });
  await p.evaluate(() => document.getElementById('tack').click());
  await p.evaluate(() => { for (let k = 0; k < 300; k++) window.__frame(-1); });
  const mid = await p.evaluate(() => horse.DUF.on && horse.DUF.uns);
  await p.evaluate(() => document.getElementById('tack').click());
  const sk = await p.evaluate(() => { for (let k = 0; k < 5; k++) window.__frame(-1); const A = horse.ANIMALS[0]; return { on: horse.DUF.on, ridden: A.state.ridden, vis: A.tack.visible, onBody: A.tack.parent === A.B.body, bits: A.bitMk.every(m => m.parent !== A.rider.handMk[0] && m.parent !== A.rider.handMk[1]) }; });
  ok(mid && !sk.on && !sk.ridden && !sk.vis && sk.onBody && sk.bits, 'tapping again mid-scene jumps to the end ' + JSON.stringify(sk));
  await p.evaluate(() => { window.__manual = false; }); await addRider();
  const back = await p.evaluate(() => { const A = horse.ANIMALS[0]; return { vis: A.tack.visible, at: A.tackSet.at, bits: A.bitMk.every(m => m.visible) }; });
  ok(back.vis && back.at === 'worn' && back.bits, 'Add rider afterwards: tack back on, bit rings showing ' + JSON.stringify(back));
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  console.log(`\n${fails ? fails + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); await b.close(); process.exit(fails ? 1 : 0);
})();
