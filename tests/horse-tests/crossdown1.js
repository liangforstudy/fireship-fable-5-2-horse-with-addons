// Crossing fork: the stretch that went over his body comes down once his tail has passed under it.
// node crossdown1.js [page] [sections] (env PW, CHROME, SERVE_DIR as crossing1.js). Stepped at 60 fps, rendering stubbed.
// Walk over himself; every frame: highest section lift, and where his rump is against the crossing line.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../crossing-test.html', N = +(process.argv[3] || 60), out = 'crossdown1.html';
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace('const rdt = Math.min(0.05,', 'const rdt = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ').replace('window.horse.REC = REC;', 'window.horse.REC = REC; window.horse.CORNER = CORNER;');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const p = await b.newPage({ viewport: { width: 390, height: 600 } }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });
  await p.goto('http://localhost:8765/' + out); await p.waitForFunction(() => window.horse && window.__frame && horse.BENCH, null, { timeout: 180000 });
  await p.evaluate(n => { window.__manual = true; window.__dt = 1 / 60; window.__rr = horse.renderer.render; horse.renderer.render = () => {}; horse.BENCH.n = n; horse.BENCH.repeat = false; }, N);
  await p.evaluate(() => document.getElementById('bStart').click());
  await p.waitForFunction(() => horse.BENCH.on && horse.BENCH.phase === 'settle' && !horse.BENCH.busy, null, { timeout: 300000 });
  const rows = [];
  for (let k = 0; k < 200; k++) {
    rows.push(...await p.evaluate(() => { const o = []; for (let i = 0; i < 30; i++) { __frame(performance.now());
      const { BENCH: B, LONG: L, CORNER: C } = horse; let top = 0, y = 0, hi = 0; const ys = [];
      for (let j = 0; j < L.n; j++) { const K = L.sections[j][(L.sections[j].kind || L.sections[j].type)]; top = Math.max(top, K.lift || 0); ys.push(K.group.position.y); }
      // rump = path distance still to go to the crossing (from how far he has walked)
      o.push({ t: B.t, left: B.Lb - B.sC - B.walk, top, ys, w: Math.min(1, ...L.path.map(q => q.hop ? q.hop.w : 1)), hump: C.hump, ph: B.phase }); } return o; }));
    if (process.env.SHOT && rows[rows.length - 1].left < 1 && k % 2 === 0) { await p.evaluate(() => { horse.renderer.render = __rr; __frame(performance.now()); }); await p.screenshot({ path: `/tmp/down-${(k + '').padStart(3, '0')}.png` }); await p.evaluate(() => horse.renderer.render = () => {}); }   // SHOT=1: pictures
    if (rows[rows.length - 1].ph === 'done') break;
  }
  let iUp = rows.findIndex(r => r.top > 0.9), last = rows.map(r => r.top > 0.02).lastIndexOf(true), i1 = -1, jump = 0;
  for (let i = iUp; i < rows.length; i++) if (rows[i].w < 1) { i1 = i; break; }
  for (let i = Math.max(1, i1); i < Math.min(rows.length, last + 5); i++) rows[i].ys.forEach((y, j) => jump = Math.max(jump, Math.abs(y - rows[i - 1].ys[j])));
  check(iUp >= 0, `he goes over (lift ${Math.max(...rows.map(r => r.top)).toFixed(2)} m)`);
  check(i1 > 0 && rows[i1].left > 0.4 && rows[i1].left < 0.7, `stays up while his body is under it (starts down at ${i1 > 0 ? (rows[i1].left + 6).toFixed(2) : '?'} m to go, user's frame 990: 6.5)`);
  check(last < rows.length - 1 && last - i1 < 22, `then comes all the way down (${((last - i1) / 60).toFixed(2)} s; lift at the end ${rows[rows.length - 1].top.toFixed(2)} m)`);
  check(jump < 0.13, `smoothly: at most ${(jump * 100).toFixed(1)} cm a frame`);
  check(!rows[rows.length - 1].hump, 'no longer held to a walk');
  console.log(((Date.now() - t0) / 1000).toFixed(0) + 's ' + (fail ? fail + ' FAILED' : 'all passed')); await b.close(); process.exit(fail ? 1 : 0);
})();
