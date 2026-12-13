// Crossing fork (1.8.7-Crossing): the Walk over himself test scene, test camera and replay recorder.
// node crossing1.js [page] - stepped at 60 fps, rendering stubbed. Checks:
//  - nothing starts on load; keys 1-5 still pick the gaits (the test camera is on numpad 1 / 3 / 0 only)
//  - recorder: nothing kept while he stands still, frames kept (30 a second) while he walks, with their hoof sounds
//  - step back / forward replays the same kept frames, and coming back to live puts him back exactly as he was
//  - replay forward from the oldest frame plays every recorded hoof sound once
//  - on a past frame the game camera stays locked on him (same offset on every frame)
//  - Walk over himself grows his body to 60 sections, lays it out and he goes across (stoop + jump); main's own Test
//    scene buttons hand the camera back to Free and stop it
//  - no haptic tick switch on any button in the Dev drawer (iPhone user agent), still on buttons elsewhere
// Needs the /tmp/t server on :8765 (README). ~2 min headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../crossing-test.html', out = 'crossing1.html';
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace('const rdt = Math.min(0.05,', 'const rdt = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ')
  .replace('window.horse.REC = REC;', 'window.horse.REC = REC; window.horse.SND = SND; window.horse.horseObj = (typeof ANIMALS !== "undefined" ? ANIMALS[0].group : horse); window.horse.CORNER = CORNER;');
for (const k of ['const rdt = window.__dt', 'window.__manual', 'window.__frame = frame', 'window.horse.SND = SND']) if (!src.includes(k)) { console.log('FAIL test copy: ' + k + ' not patched in'); process.exit(1); }
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const p = await b.newPage({ viewport: { width: 390, height: 800 } }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });
  await p.goto('http://localhost:8765/' + out); await p.waitForFunction(() => window.horse && window.__frame && window.horse.BENCH, null, { timeout: 180000 });
  await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; horse.renderer.render = () => {}; });
  const step = n => p.evaluate(n => { for (let i = 0; i < n; i++) window.__frame(performance.now()); }, n);
  const H = f => p.evaluate(f);
  const sig = () => H(() => { let s = 0, k = 1; horse.scene.updateMatrixWorld(); horse.scene.traverse(o => { const e = o.matrixWorld.elements; s += (e[12] * 3 + e[13] * 5 + e[14] * 7 + e[0] * 11 + e[5] * 13) * k; k = k % 13 + 1; }); return s.toFixed(6); });
  console.log(T() + ' loaded');

  await step(60);
  check(!(await H(() => horse.BENCH.on)), 'nothing starts on load');
  await p.keyboard.press('Digit3'); await step(2); const g3 = await H(() => horse.state.gait);
  await p.keyboard.press('Digit1'); await step(2); const g1 = await H(() => horse.state.gait);
  check(g3 === 2 && g1 === 0, `keys 3 / 1 pick Trot / Stand (gait ${g3} / ${g1})`);
  await step(240);   // settle to a stand
  const n0 = await H(() => horse.REC.frames.length); await step(120); const n1 = await H(() => horse.REC.frames.length);
  check(n1 === n0, `standing still: nothing kept (${n0} -> ${n1} frames, bar says "${await H(() => document.getElementById('bTime').textContent)}")`);
  await H(() => horse.setGait(1, true)); await step(240);
  const w = await H(() => ({ n: horse.REC.frames.length, snd: horse.REC.frames.reduce((a, f) => a + (f.snd ? f.snd.length : 0), 0) }));
  check(w.n - n1 >= 100 && w.n - n1 <= 140, `walking 4 s: ${w.n - n1} frames kept (30 a second = ~120)`);
  check(w.snd >= 8, `walking 4 s: ${w.snd} hoof sounds kept with their frames`);

  // step back / forward / back to live
  await p.click('#devBtn'); await p.click('#bPlayV');
  const live = await sig(); const back = [];
  for (let i = 0; i < 10; i++) { await p.click('#bPrevV'); await step(1); back.push(await sig()); }
  check(back.every(s => s !== live) && new Set(back).size === 10, 'step back 10: 10 different past frames');
  const fwd = []; for (let i = 0; i < 9; i++) { await p.click('#bNextV'); await step(1); fwd.push(await sig()); }
  check(fwd.every((s, i) => s === back[8 - i]), 'step forward again: the same frames in reverse order');
  await p.click('#bNextV'); await step(1);
  check((await sig()) === live && await H(() => horse.REC.pos) === -1, 'last step forward: back to live, exactly as he was');
  await p.click('#bNextV'); await step(1);
  check((await sig()) !== live, 'next step forward from live: a new live frame');

  // camera locked on him on past frames
  const cams = [];
  for (const v of [5, 60, 20]) { await H(v => { const s = document.getElementById('bScrub'); s.value = v; s.dispatchEvent(new Event('input')); }, v); await step(2);
    cams.push(await H(() => { const c = horse.camera.position, h = horse.horseObj.position; return [(c.x - h.x).toFixed(4), (c.z - h.z).toFixed(4)].join(','); })); }
  check(new Set(cams).size === 1, `past frames: camera keeps the same offset from him (${cams.join(' | ')})`);

  // replay forward from the oldest frame: every hoof sound once
  await H(() => { const s = document.getElementById('bScrub'); s.value = 0; s.dispatchEvent(new Event('input')); }); await step(1);
  const want = await H(() => { horse.__n = 0; const o = horse.SND.hoof; horse.SND.hoof = (...a) => { if (horse.REC.pos >= 0) horse.__n++; return o(...a); };   // (only replayed ones, not his live steps after)
    return horse.REC.frames.slice(1).reduce((a, f) => a + (f.snd ? f.snd.filter(x => x[0] === 'hoof').length : 0), 0); });
  await p.click('#bPlayV'); let k = 0; while (k < 60 * 30 && await H(() => horse.REC.pos >= 0)) { await step(30); k += 30; }
  const got = await H(() => horse.__n);
  check(got === want && want > 0, `replay from the oldest frame: ${got} of ${want} recorded hoof sounds played`);

  // Walk over himself
  await H(() => horse.setGait(0, true)); await step(120);
  await p.click('#bStart'); console.log(T() + ' Walk over himself pressed (growing to 60 sections)');
  await p.waitForFunction(() => horse.BENCH.on && horse.BENCH.phase === 'settle' && !horse.BENCH.busy, null, { timeout: 300000 });
  check(await H(() => horse.LONG.n) >= 60, `body grown to ${await H(() => horse.LONG.n)} sections`);
  check(await H(() => horse.BENCH.view) === 'over', 'test camera on Side');
  let crossed = false; for (let i = 0; i < 40 && !crossed; i++) { await step(30); crossed = await H(() => horse.BENCH.crossed); }
  const mv = await H(() => horse.CORNER.last && horse.CORNER.last.move);
  check(crossed, `he goes across his own body (${mv})`);
  await step(240); check(await H(() => horse.BENCH.walk) > 4, `walks on over it (${(await H(() => horse.BENCH.walk)).toFixed(1)} m)`);
  await p.click('#scStuck'); await step(5);
  check(await H(() => horse.BENCH.phase === 'off' && horse.BENCH.view === 'free'), "main's Test scene button: crossing scene stops, camera back on Free");
  console.log(T() + ' main page done');

  // haptics: none in the Dev drawer
  const q = await b.newPage({ viewport: { width: 390, height: 800 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5 Mobile/15E148 Safari/604.1' });
  await q.goto('http://localhost:8765/' + out); await q.waitForFunction(() => window.horse && window.horse.BENCH, null, { timeout: 180000 }); await q.waitForTimeout(1000);
  const hp = await q.evaluate(() => ({ dev: document.querySelectorAll('#dev .hapOv').length, all: document.querySelectorAll('.hapOv').length }));
  check(hp.dev === 0 && hp.all > 10, `iPhone haptics: ${hp.dev} tick switches in Dev, ${hp.all} elsewhere`);

  console.log(`${T()} ${fail ? fail + ' FAILED' : 'all passed'}`); await b.close(); process.exit(fail ? 1 : 0);
})();
