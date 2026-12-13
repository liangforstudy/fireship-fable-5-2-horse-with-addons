// hfoot1.js - saddle-up.html remodel R3 (user, 2026-12-13): the Horse-like rider on foot is the small horse (rider.hb).
// Horse-like rider added, gets off -> the small horse appears beside the horse (old rider hidden); the rider joystick
// walks / trots him, a full push canters; let go: he stops; the rider's on-foot position follows him; Get on: he walks
// himself to the mounting spot, then the old Horse-like rider takes over and mounts. Saves /tmp/t/hfoot-*.png.
// Run golden-mh.js (any scenario) on the page first (stepped copy).   node hfoot1.js [saddle-up.html]
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const page = process.argv[2] || 'saddle-up.html';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 600 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__dt = 0; });
  await p.goto(`http://localhost:8765/golden-${page}`);
  await p.waitForFunction(() => window.horse && window.__frame && window.introDone, null, { timeout: 240000 });
  await p.evaluate(() => { horse.IDLE.auto = false; document.getElementById('bodyType').click(); document.getElementById('tack').click(); });
  await p.waitForFunction(() => { const A = horse.ANIMALS[0]; return A.rider.form === 'equine' && A.rider.arms && A.tack && A.tack.visible && A.rider.rf.mode === 'seated' && A.state.ridden; }, null, { timeout: 120000 });
  await p.waitForTimeout(500);
  await p.evaluate(() => { document.getElementById('loader').style.display = 'none'; window.__R = horse.renderer.render.bind(horse.renderer); horse.renderer.render = () => {}; window.__manual = true; window.__dt = 1 / 60; for (let k = 0; k < 20; k++) window.__frame(-1); document.getElementById('offBtn').click(); });
  const st = () => p.evaluate(() => { const A = horse.ANIMALS[0], R = A.rider, N = R.hb, w = A.group.position.clone();
    if (N) N.group.getWorldPosition(w); return { mode: R.rf.mode, shown: !!R.hfShown, hbVis: !!(N && N.wrap.visible), rootVis: R.root.visible, gait: N ? N.state.gait : -1, v: N ? N.state.v : 0,
      x: w.x, z: w.z, rx: R.rf.x, rz: R.rf.z, dH: Math.hypot(w.x - A.group.position.x, w.z - A.group.position.z), ridden: A.state.ridden }; });
  const step = n => p.evaluate(n => { for (let k = 0; k < n; k++) window.__frame(-1); }, n);
  const shot = async name => { await p.evaluate(() => { const A = horse.ANIMALS[0], N = A.rider.hb, w = A.group.position.clone(); if (N && N.wrap.visible) N.group.getWorldPosition(w);
      horse.camera.position.set(w.x + 2.5, 2.0, w.z - 5.5); horse.camera.lookAt(w.x, 0.6, w.z); window.__R(horse.scene, horse.camera); }); await p.screenshot({ path: `/tmp/t/hfoot-${name}.png`, clip: { x: 0, y: 0, width: 540, height: 600 } }); };
  let s; for (let i = 0; i < 60; i++) { await step(10); s = await st(); if (s.mode === 'foot') break; }
  await step(5); s = await st();
  ok(s.mode === 'foot' && s.shown && s.hbVis && !s.rootVis, 'off his feet in Horse-like form: the small horse shows, the old rider is hidden ' + JSON.stringify({ mode: s.mode, shown: s.shown, hb: s.hbVis, root: s.rootVis }));
  ok(s.dH > 1.0, `he stands clear of the horse's body (${s.dH.toFixed(2)} m from its centre)`);
  await shot('off');
  const s0 = s;
  await p.evaluate(() => { horse.ANIMALS[0].rider.rf.joy.x = 0; horse.ANIMALS[0].rider.rf.joy.y = 0.45; });
  let gw = 0; for (let i = 0; i < 18; i++) { await step(10); s = await st(); gw = Math.max(gw, s.gait); } await shot('walk');
  const dWalk = Math.hypot(s.x - s0.x, s.z - s0.z);
  ok(gw === 1 && dWalk > 1.0, `a gentle push walks him (gait ${gw}, ${dWalk.toFixed(2)} m)`);
  ok(Math.hypot(s.rx - s.x, s.rz - s.z) < 0.08, `the rider position follows the small horse (${Math.hypot(s.rx - s.x, s.rz - s.z).toFixed(3)} m behind: one frame)`);
  await p.evaluate(() => { horse.ANIMALS[0].rider.rf.joy.y = 0.8; }); let gt = 0; for (let i = 0; i < 12; i++) { await step(10); gt = Math.max(gt, (await st()).gait); }
  ok(gt === 2, `a bigger push trots (gait ${gt})`);
  await p.evaluate(() => { horse.ANIMALS[0].rider.rf.joy.y = 1; }); let gc = 0, vc = 0; for (let i = 0; i < 15; i++) { await step(10); const q = await st(); gc = Math.max(gc, q.gait); vc = Math.max(vc, q.v); } await shot('canter');
  ok(gc === 3, `a full push canters (gait ${gc}, ${vc.toFixed(1)} m/s inside his 0.6x wrapper)`);
  await p.evaluate(() => { horse.ANIMALS[0].rider.rf.joy.x = 1; horse.ANIMALS[0].rider.rf.joy.y = 0; }); const y0 = await p.evaluate(() => horse.ANIMALS[0].rider.hb.state.yaw); await step(120);
  const y1 = await p.evaluate(() => horse.ANIMALS[0].rider.hb.state.yaw);
  ok(Math.abs(y1 - y0) > 0.5, `push sideways: he turns (${(y1 - y0).toFixed(2)} rad)`);
  await p.evaluate(() => { horse.ANIMALS[0].rider.rf.joy.x = 0; horse.ANIMALS[0].rider.rf.joy.y = 0; }); await step(240); s = await st();
  ok(s.gait === 0 && s.v < 0.1, `let go: he stops (v ${s.v.toFixed(2)})`);
  await p.evaluate(() => { horse.ANIMALS[0].rider.rf.auto = true; });   // (Get on from anywhere: the button wants him within 4 m first)
  let mounted = false, maxD = 0; for (let i = 0; i < 200 && !mounted; i++) { await step(10); s = await st(); mounted = s.mode === 'seated' && s.ridden; }
  ok(mounted && !s.hbVis && s.rootVis, 'Get on: he walks to the spot, the old rider takes over and mounts; the small horse is hidden ' + JSON.stringify({ mode: s.mode, hb: s.hbVis, root: s.rootVis }));
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  console.log(`\n${fails ? fails + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); await b.close(); process.exit(fails ? 1 : 0);
})();
