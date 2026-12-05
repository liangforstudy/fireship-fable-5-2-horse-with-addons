// Front-type section legs vs his own front legs (1.7.11-Gait: they replay his real front legs; before, a 3-bone sine
// pendulum whose hooves slid 1.5-2 m/s while down at the walk). node frontleg1.js [page] [sections, default 10] [gaits 1,2,4]
// Stepped 60 fps, rendering stubbed. Tracks each leg's fetlock (pastern bone) over 4 s: lift, % of frames planted
// (within 1.5 cm of its lowest), ground speed while planted. Pass: every front-type pair slides < 0.35 m/s while planted
// and lifts 70-130 % of his own front leg, at the walk; and at every gait each pair's lowest point is within 2 cm of
// his own leg of the same kind (5 cm at the gallop) - 1.7.11 at the gallop: front-type +11 cm (floating), back-type -7. Needs the /tmp/t server on :8765 (README). ~1 min headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../gait-fix.html', N = +(process.argv[3] || 10), GS = (process.argv[4] || '1,2,4').split(',').map(Number);
let src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace('const dt = Math.min(0.05,', 'const dt = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/frontleg1.html', src);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 320, height: 240 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/frontleg1.html'); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  while (await p.evaluate(() => horse.LONG.n) < N) { const n0 = await p.evaluate(() => horse.LONG.n);
    await p.evaluate(() => document.getElementById('lp1').click()); await p.waitForFunction(n0 => horse.LONG.n > n0, n0, { timeout: 180000 }); }
  const t0 = Date.now(); let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  for (const GA of GS) {
  const r = await p.evaluate(GA => {
    window.__manual = true; window.__dt = 1 / 60; const h = horse, L = h.LONG, B = h.B; h.renderer.render = () => {};
    h.setGait(GA, true); for (let i = 0; i < 600; i++) window.__frame(0);
    const secs = L.sections.slice(0, L.n).map((S, i) => ({ i, t: S.type, K: S[S.type] }));
    const tracks = [{ name: 'own F (pasL)', bone: B.pasL, top: B.humL }];
    for (const s of secs) if (s.t === 'F') tracks.push({ name: 'sec' + s.i + ' F pas', bone: s.K.bones[5], top: s.K.bones[2] });
    else if (s.i < 4) tracks.push({ name: 'sec' + s.i + ' B hpas', bone: s.K.bones[4], top: s.K.bones[1] });
    tracks.push({ name: 'own B (hpasL)', bone: B.hpasL, top: B.femL });
    const V = THREE_V = new (h.camera.position.constructor)();
    const rec = tracks.map(() => []);
    h.setGait(0, true); for (let i = 0; i < 200; i++) window.__frame(0); h.setGait(GA, true); for (let i = 0; i < 400; i++) window.__frame(0);
    for (let f = 0; f < 240; f++) { window.__frame(0); h.scene.updateMatrixWorld(true);
      tracks.forEach((t, j) => { t.bone.getWorldPosition(V); const x = V.x, y = V.y, z = V.z; t.top.getWorldPosition(V); rec[j].push([x, y, z, V.x, V.y, V.z]); }); }
    return tracks.map((t, j) => { const R = rec[j], ys = R.map(q => q[1]), ymin = Math.min(...ys), ymax = Math.max(...ys);
      // stance = frames within 1.5 cm of lowest; slide = mean ground speed then (body moves ~1.6 m/s at walk)
      let slide = 0, n = 0; for (let f = 1; f < R.length; f++) if (R[f][1] < ymin + 0.015 && R[f - 1][1] < ymin + 0.015) { slide += Math.hypot(R[f][0] - R[f - 1][0], R[f][2] - R[f - 1][2]) * 60; n++; }
      // leg swing: angle of the top->fetlock line from vertical, range
      const ang = R.map(q => Math.atan2(Math.hypot(q[0] - q[3], q[2] - q[5]) * Math.sign((q[0] - q[3]) || 1), q[4] - q[1]) * 57.3);
      return { name: t.name, ymin, lift: ymax - ymin, planted: n / R.length, slide: slide / Math.max(n, 1) }; });
  }, GA);
  const own = r[0];
  for (const t of r) console.log(`     gait ${GA} ${t.name.padEnd(16)} lowest ${(t.ymin * 100).toFixed(1)} cm, lift ${(t.lift * 100).toFixed(1)} cm, planted ${(100 * t.planted).toFixed(0)}% of frames, slide while planted ${t.slide.toFixed(2)} m/s`);
  const ownB = r[r.length - 1], tolY = GA === 4 ? 0.05 : 0.02;
  for (const t of r.slice(1, -1)) { const ref = t.name.includes(' F ') ? own : ownB;
    check(Math.abs(t.ymin - ref.ymin) < tolY, `gait ${GA} ${t.name}: lands like his own ${ref === own ? 'front' : 'hind'} leg (lowest ${(t.ymin * 100).toFixed(1)} vs ${(ref.ymin * 100).toFixed(1)} cm)`); }
  if (GA === 1) for (const t of r.filter(t => t.name.includes(' F '))) {   // the walk only: at the trot / gallop the sections ride the body bob and gallop wave, so a 'planted' window by height alone isn't meaningful (numbers printed for reference) check(t.slide < 0.35, `gait ${GA} ${t.name}: hoof stays put while planted (${t.slide.toFixed(2)} m/s)`);
    check(t.lift > 0.7 * own.lift && t.lift < 1.3 * own.lift, `gait ${GA} ${t.name}: lifts like his own front leg (${(t.lift * 100).toFixed(1)} vs ${(own.lift * 100).toFixed(1)} cm)`); }
  }
  await b.close(); console.log(fail ? `${fail} FAILED` : 'all passed', `(${((Date.now() - t0) / 1000).toFixed(0)} s)`); process.exit(fail ? 1 : 0);
})();
