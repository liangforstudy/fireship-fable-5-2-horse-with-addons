// Long horse walk <-> stand check (1.7.1 fix). One case per run: node stopstart1.js <page.html> <out-name.html> <sections> <lead 0|1>
// Trots 4 s, stops, then walks off. Prints how far the back-type section legs and his own hind legs are from the
// standing pose 1-6 s after stopping (expect ~2.6 deg by 2 s; before the fix the 2nd pair stayed ~16 deg off), and
// the biggest one-frame jump of any replayed leg bone while setting off (expect ~10 deg = normal hoof flick; was 30-44).
// Needs the /tmp/t server on :8765 (README). ~1.5 min per case headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const [file, out, NN, LL] = process.argv.slice(2);
let src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ');
fs.writeFileSync((process.env.SERVE_DIR || "/tmp/t") + "/" + out, src);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 640, height: 480 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/' + out); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  for (const n of [+NN]) {
    while (await p.evaluate(() => horse.LONG.n) < n) { const n0 = await p.evaluate(() => horse.LONG.n);
      await p.evaluate(() => { if (window.__manual) { window.__manual = false; requestAnimationFrame(window.__frame); } document.getElementById('lp1').click(); });
      await p.waitForFunction(n0 => horse.LONG.n > n0, n0, { timeout: 180000 }); }
    for (const lead of [+LL]) {
      const r = await p.evaluate(([lead]) => {
        window.__manual = true; window.__dt = 1 / 60; const h = horse, B = h.B, L = h.LONG;
        h.BRAIN.lead = lead;
        const HR = ['femL', 'tibL', 'hcanL', 'hpasL', 'femR', 'tibR', 'hcanR', 'hpasR'];
        const sec = L.sections.slice(0, L.n).map((S, i) => [i, S]).filter(([i, S]) => (S.kind || S.type) === 'B');
        const cur = () => [...sec.map(([i, S]) => HR.map((_, k) => S.bones[1 + k].quaternion.clone())), HR.map(nm => B[nm].quaternion.clone())];
        h.setGait(0, true); for (let i = 0; i < 240; i++) window.__frame(0);
        const stand = cur(), off = () => cur().map((g, j) => Math.max(...g.map((q, k) => q.angleTo(stand[j][k]))) * 57.3);
        h.setGait(2, true); for (let i = 0; i < 240; i++) window.__frame(0);
        h.setGait(0, true); const res = [];
        for (let i = 1; i <= 360; i++) { window.__frame(0); if ([60, 120, 180, 240, 360].includes(i)) res.push(`${i / 60}s ` + off().map(x => x.toFixed(1)).join('/')); }
        // setting off: the biggest jump of any replayed leg bone in one frame (a pop) over the first 1.5 s of walk
        h.setGait(1, true); let pop = 0, prev = cur();
        for (let i = 0; i < 90; i++) { window.__frame(0); const c = cur(); c.forEach((g, j) => g.forEach((q, k) => pop = Math.max(pop, q.angleTo(prev[j][k]) * 57.3))); prev = c; }
        h.setGait(0, true); for (let i = 0; i < 240; i++) window.__frame(0);
        return `order ${h.longOrder(L.n)}, off standing pose [back sections / own hind] after stop: ${res.join(' | ')} ; walk-off biggest 1-frame jump ${pop.toFixed(1)} deg`;
      }, [lead]);
      console.log(`n=${n} lead=${lead === 0 ? 'front' : 'behind'}: ${r}`);
    }
  }
  await b.close();
})();
