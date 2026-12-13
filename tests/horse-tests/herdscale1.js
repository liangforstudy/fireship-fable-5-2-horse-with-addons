// herdscale1.js - M5 scale per animal (Dev > Herd > Size): a 0.6x horse walks, trots and gallops with no foot slide.
// Adds a 0.6x and a 1.0x free horse, drives each (Control) walk -> trot -> gallop, records every hoof's world position
// each frame; a hoof is planted while it stays within 1.5 cm x size of its lowest height; slide = how far it moves along
// the ground during one planted spell. The small horse must slide no more than 0.6x what the full-size one does (+1 mm),
// be 0.6x tall, and cover 0.6x the ground at the same gait. On the stepped copy golden-mh.js writes. node herdscale1.js
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const page = process.argv[2] || 'Rewrite.html';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.__dt = 0; });
  await p.goto(`http://localhost:8765/golden-${page}`); await p.waitForFunction(() => window.horse && window.__frame && window.introDone, null, { timeout: 240000 });
  await p.evaluate(() => { horse.renderer.render = () => {}; horse.IDLE.auto = false; const s = document.getElementById('hSz');
    s.value = 0.6; s.dispatchEvent(new Event('input')); document.getElementById('addHorse').click(); });   // the full-size one is added just before its own run (same start state)
  await p.waitForTimeout(300); await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; });
  const res = {};
  for (const [k, idx] of [['small', 0], ['full', 1]]) {
    res[k] = await p.evaluate(i => { if (i === 1) { const s = document.getElementById('hSz'); s.value = 1; s.dispatchEvent(new Event('input')); document.getElementById('addHorse').click(); }
      const N = horse.ANIMALS.filter(c => c.free)[i], V = horse.camera.position.constructor, w = new V(); N.idle.auto = false; horse.setControl(N);
      const p0 = N.B.body.getWorldPosition(new V()).clone(), height = p0.y; const tr = N.hoofMeshes.map(() => []);
      const run = (g, n) => { horse.setGait(g, true); for (let f = 0; f < n; f++) { window.__frame(-1); N.hoofMeshes.forEach((m, j) => { m.getWorldPosition(w); tr[j].push([w.x, w.y, w.z]); }); } };
      run(1, 200); run(2, 200); run(4, 220); const p1 = N.B.body.getWorldPosition(new V()); horse.setGait(0, true); for (let f = 0; f < 150; f++) window.__frame(-1);
      let worst = 0, hiLow = 0; for (const t of tr) { hiLow = Math.max(hiLow, Math.min(...t.map(q => q[1]))); const lo = Math.min(...t.map(q => q[1])), th = lo + 0.015 * (N.scale || 1); let st = null;
        for (const q of t) { if (q[1] <= th) { if (!st) st = q; else worst = Math.max(worst, Math.hypot(q[0] - st[0], q[2] - st[2])); } else st = null; } }
      return { scale: N.scale || 1, height: +height.toFixed(3), dist: +Math.hypot(p1.x - p0.x, p1.z - p0.z).toFixed(2), slideCm: +(worst * 100).toFixed(2), hoofLow: +hiLow.toFixed(3) }; }, idx);
  }
  console.log('  ' + JSON.stringify(res));
  ok(Math.abs(res.small.height / res.full.height - 0.6) < 0.01, `0.6x horse is 0.6x tall (${res.small.height} vs ${res.full.height} m)`);
  ok(Math.abs(res.small.dist / res.full.dist - 0.6) < 0.03, `walk -> trot -> gallop covers 0.6x the ground (${res.small.dist} vs ${res.full.dist} m)`);
  ok(res.small.slideCm <= res.full.slideCm * 0.6 + 0.1, `no extra foot slide: worst planted slide ${res.small.slideCm} cm vs full-size ${res.full.slideCm} cm (x0.6 = ${(res.full.slideCm * 0.6).toFixed(2)})`);
  ok(res.small.hoofLow < 0.08 && res.full.hoofLow < 0.1, `every hoof reaches the ground (lowest point of the highest hoof: ${res.small.hoofLow} / ${res.full.hoofLow} m; saddle-up.html fix: the 0.6x horse's legs were folded, hooves ~0.5 m up)`);
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  console.log(`\n${fails ? fails + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); await b.close(); process.exit(fails ? 1 : 0);
})();
