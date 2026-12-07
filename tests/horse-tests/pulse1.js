// Amber pulse on the 90 / 180 / Spook buttons while their turn runs (1.7.11-Gait), and on Giddy up! from the press until
// he's back on all fours (1.7.12-Gait; from a trot it pulses while he slows to a stand first).
// node pulse1.js [page] - stepped at 60 fps. For each of 90 left, 90 right, 180 (standing and at a gallop, which slows
// first), Spook: the pressed button gets .busy with the turnPulse animation and goes amber within the first pulse;
// no other turn / Giddy up! button pulses; when the turn is done (or pressed again to cancel) the pulse is gone.
// Needs the /tmp/t server on :8765 (README). ~40 s headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../gait-fix.html', out = 'pulse1.html';
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now(); const log = m => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's ' + m);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 800 } }); p.on('pageerror', e => console.log('ERR', e.message));
  log('launch'); await p.goto('http://localhost:8765/' + out); log('loaded'); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; horse.renderer.render = () => {}; });   // rendering stubbed: stepped logic only
  const ids = ['tL', 'tR', 'tU', 'tK', 'rear'];
  const look = () => p.evaluate(ids => ids.map(id => { const e = document.getElementById(id), s = getComputedStyle(e);
    return { id, busy: e.classList.contains('busy'), anim: s.animationName, bg: s.backgroundColor }; }), ids);
  const step = n => p.evaluate(n => { for (let i = 0; i < n; i++) window.__frame(0); }, n);
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const amberSeen = async id => { for (let i = 0; i < 24; i++) { await p.waitForTimeout(50);   // CSS animation runs on wall time
      const bg = await p.evaluate(id => getComputedStyle(document.getElementById(id)).backgroundColor, id);
      const m = bg.match(/[\d.]+/g).map(Number); if (m[0] > 200 && m[1] > 120 && m[1] < 200 && m[2] < 120) return bg; } return null; };
  for (const [name, id, gait, act] of [['90 left', 'tL', 0], ['90 right', 'tR', 0], ['180 standing', 'tU', 0], ['180 at a gallop', 'tU', 4],
    ['Spook', 'tK', 0], ['90 left, pressed again to cancel', 'tL', 0, 'cancel'], ['Giddy up! standing', 'rear', 0, 'rear'], ['Giddy up! from a trot', 'rear', 2, 'rear']]) {
    await p.evaluate(g => horse.setGait(g, true), gait); await step(gait ? 240 : 60);
    await p.click('#' + id); await step(2);
    const a = await look(), me = a.find(x => x.id === id);
    check(me.busy && me.anim === 'turnPulse', `${name}: ${id} pulses (${me.anim})`);
    if (act === 'rear') console.log(`     ${await p.evaluate(() => horse.state.pendingRear ? 'waiting to stand' : 'rearing')}`);
    check(a.every(x => x.id === id || (!x.busy && x.anim === 'none')), `${name}: no other turn / Giddy up! button pulses`);
    const amber = await amberSeen(id); check(!!amber, `${name}: goes amber within one pulse (${amber})`);
    if (act === 'cancel') { await p.click('#' + id); await step(2); }
    else if (act === 'rear') { let f = 0; while (f < 60 * 20 && await p.evaluate(() => horse.state.rear >= 0 || horse.state.pendingRear)) { await step(30); f += 30; }
      console.log(`     back on all fours after ${(f / 60).toFixed(1)} s`); }
    else { let f = 0; while (f < 60 * 20 && await p.evaluate(() => horse.state.turnTo !== null)) { await step(30); f += 30; }
      console.log(`     turn done after ${(f / 60).toFixed(1)} s`); }
    await p.evaluate(() => horse.setGait(0, true)); await step(240);
    const z = await look(); check(z.every(x => !x.busy && x.anim === 'none'), `${name}: pulse gone after`);
  }
  await b.close(); console.log(fail ? `${fail} FAILED` : 'all passed', `(${((Date.now() - t0) / 1000).toFixed(0)} s)`); process.exit(fail ? 1 : 0);
})();
