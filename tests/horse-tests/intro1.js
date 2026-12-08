// Opening scene. node intro1.js [page] (env PW, CHROME, SERVE_DIR as divider1.js; server on :8765). Stepped at 60 fps.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../horse-main.html';
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/intro1.html', fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace('const rdt = Math.min(0.05,', 'const rdt = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.__manual = true; window.horse = { '));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0; const check = (ok, m) => { console.log((ok ? 'ok   ' : 'FAIL ') + m); if (!ok) fail++; };
  const p = await b.newPage({ viewport: { width: 390, height: 700 } }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });
  const load = async (q, tap, wait = 300) => { await p.goto('http://localhost:8765/intro1.html' + q, { waitUntil: tap ? 'commit' : 'load' }); if (tap) { await p.waitForSelector('#loaderSub'); await p.waitForTimeout(wait); await p.mouse.click(200, 350); } await p.waitForFunction(() => window.horse && horse.INTRO && document.querySelector('#loader.done'), null, { timeout: 180000 });
    await p.waitForTimeout(800); if (process.env.SHOT && q) { await p.screenshot({ path: '/tmp/intro.png' }); } await p.evaluate(() => { horse.renderer.render = () => {}; window.__dt = 1 / 60; }); };
  const run = s => p.evaluate(s => { const o = []; for (let i = 0; i < s * 60; i++) { __frame(performance.now()); const c = horse.camera.position, t = horse.controls.target, h = horse.state;
    o.push({ g: h.gait, v: h.v, az: Math.atan2(c.x - t.x, c.z - t.z), el: c.y - t.y, d: c.distanceTo(t), o: horse.INTRO.orbit }); } return o; }, s);
  const turned = o => { let s = 0; for (let i = 1; i < o.length; i++) { let d = o[i].az - o[i - 1].az; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; s += d; } return s * 180 / Math.PI; };
  await load(''); let o = await run(1); check(o.at(-1).g === 0 && o.at(-1).v === 0 && Math.abs(turned(o)) < 0.1, 'no tap while loading: starts standing');
  const camD = await p.evaluate(() => horse.controls.getAzimuthalAngle() * 180 / Math.PI); check(Math.abs(camD - 21.6) > 5, `no tap: default camera (azimuth ${camD.toFixed(1)})`);
  for (const w of [100, 300]) { await load('', true, w); o = await run(1); check(o[0].g === 4 && o[0].o === -2 && Math.abs(turned(o)) < 0.1 && await p.evaluate(() => document.documentElement.classList.contains('mini')), `tapped while loading (${w} ms): opening scene plays, the tap presses nothing`); }
  await load('?intro'); const az0 = await p.evaluate(() => { const c = horse.camera.position, t = horse.controls.target; return Math.atan2(c.x - t.x, c.z - t.z); });
  const cam0 = await p.evaluate(() => [horse.controls.getAzimuthalAngle() * 180 / Math.PI, 90 - horse.controls.getPolarAngle() * 180 / Math.PI, horse.camera.position.distanceTo(horse.controls.target)]);
  check(Math.abs(cam0[0] - 21.6) < 0.5 && Math.abs(cam0[1] - 1.1) < 0.5 && Math.abs(cam0[2] - 7.37) < 0.05, `opening shot: azimuth ${cam0[0].toFixed(1)}, elevation ${cam0[1].toFixed(1)}, ${cam0[2].toFixed(2)} m`);
  o = await run(36); const at = g => o.findIndex(f => f.g === g) / 60;
  const tTrot = o.findIndex(f => f.g === 2 && f.v < 3.5) / 60;
  check(o[0].g === 4 && o[0].v > 10.9 && at(2) > 2.9 && at(2) < 3.2 && !o.some(f => f.g === 3), `gallops, then trots at ${at(2).toFixed(1)} s`);
  check(Math.abs(at(1) - tTrot - 5) < 0.2, `walks ${(at(1) - tTrot).toFixed(2)} s after settling into the trot (at ${at(1).toFixed(1)} s)`);
  check(at(0) > at(1) && o.at(-1).g === 0 && o.at(-1).v < 0.01, `stands (Stand at ${at(0).toFixed(1)} s)`);
  const o0 = o.findIndex(f => f.o >= 0); check(o0 > 0 && o[o0].g === 0 && o[o0].v < 0.01 && Math.abs(turned(o.slice(0, o0))) < 0.1, `camera still until he stands, orbit starts at ${(o0 / 60).toFixed(1)} s`);
  let da = o.at(-1).az - az0; da = Math.atan2(Math.sin(da), Math.cos(da)) * 180 / Math.PI;
  check(Math.abs(Math.abs(turned(o)) - 360) < 2 && Math.abs(da) < 1.5 && o.at(-1).o < 0, `one lap (${turned(o).toFixed(1)} deg), ends ${da.toFixed(2)} deg from the start view`);
  check(Math.max(...o.map(f => f.d)) - Math.min(...o.map(f => f.d)) < 0.05, 'camera distance steady');
  const act = { 'gait key (Walk)': () => p.keyboard.press('Digit2'), 'same gait key (Gallop)': () => p.keyboard.press('Digit5'), steering: () => p.keyboard.down('KeyA'), 'turn 90': () => p.keyboard.press('KeyQ'), 'Giddy up!': () => p.keyboard.press('Space') };
  for (const [n, f] of Object.entries(act)) { await load('?intro'); await run(1.5); await f(); await run(0.1); const a = await p.evaluate(() => [horse.INTRO.gait, horse.INTRO.orbit, horse.state.gait]); await run(3); await p.keyboard.up('KeyA');
    const g = await p.evaluate(() => horse.state.gait); check(a[0] < 0 && a[1] < 0 && (n[0] !== 's' || g === 4), `${n}: the player has him (${a}, gait ${g} later)`); }
  for (const n of ['drag', 'wheel']) { await load('?intro'); await run(1.5); await p.mouse.move(60, 200);
    if (n === 'drag') { await p.mouse.down(); await p.mouse.move(90, 200, { steps: 3 }); await p.mouse.up(); } else await p.mouse.wheel(0, 100);
    await run(1); const q = await run(30); check(q.at(-1).o < 0 && Math.abs(turned(q)) < 1 && q.at(-1).g === 0, `camera ${n}: orbit off (${turned(q).toFixed(2)} deg), he still slows to a stand, no orbit after`); }
  console.log(fail ? fail + ' FAILED' : 'all passed'); await b.close(); process.exit(fail ? 1 : 0);
})();
