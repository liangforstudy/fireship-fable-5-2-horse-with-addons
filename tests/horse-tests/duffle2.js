// duffle2.js - duffle-bag.html: no shaking while he unzips / zips (user 2026-12-12 bug: jitter when zipping).
// Watches both of the rider's wrists every frame: how often a wrist's motion reverses (> 0.5 mm both ways).
// PASS: under 3% of frames in Unzip and Zip, and no single jump over 2 cm. Needs the /tmp/t server like duffle1.js.
const t0 = Date.now();
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 480, height: 320 } })).newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8765/duffle-bag.html');
await p.waitForFunction(() => window.horse && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
await p.evaluate(() => document.getElementById('tack').click());
await p.waitForFunction(() => horse.RF.mode === 'seated' && horse.state.ridden && horse.riderRoot(), null, { timeout: 120000 });
await p.waitForFunction(() => horse.dufStart('empty'), null, { timeout: 60000, polling: 500 });
for (const ph of ['unzip', 'close', 'zip']) {
  await p.waitForFunction(ph => horse.DUF.seq[horse.DUF.i] === ph, ph, { timeout: 300000, polling: 50 });
  const r = await p.evaluate(() => new Promise(res => { const D = horse.DUF, hist = []; let n = 0, acc = 0, cnt = 0, mx = 0;
    const tick = () => { const w = horse.riderArmsF()[D.R].bH.getWorldPosition(new horse.camera.position.constructor()), w2 = horse.riderArmsF()[D.L].bH.getWorldPosition(new horse.camera.position.constructor()), snap = [w.x, w.y, w.z, w2.x, w2.y, w2.z]; hist.push(snap); if (hist.length >= 3) { const [a, b2, c] = hist.slice(-3);
        for (let k = 0; k < c.length; k++) { const v1 = b2[k] - a[k], v2 = c[k] - b2[k]; cnt++; if (v1 * v2 < 0 && Math.abs(v1) > 0.0005 && Math.abs(v2) > 0.0005) { acc++; mx = Math.max(mx, Math.abs(v2)); } } }
      if (++n < 25) requestAnimationFrame(tick); else res('reversals ' + (acc / cnt * 100).toFixed(2) + '%  max ' + (mx * 1000).toFixed(2) + ' mm'); };
    requestAnimationFrame(tick); }));
  const rev = +r.match(/reversals ([\d.]+)/)[1], mx = +r.match(/max ([\d.]+)/)[1];
  if (ph !== 'close') console.log((rev < 3 && mx < 20 ? 'PASS ' : 'FAIL ') + ph + ': hands steady (' + r + ')'); else console.log('info close: ' + r);
}
console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s'); await b.close(); })();
