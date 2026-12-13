// Long horse canter / gallop check (1.7.2 fix). One case per run: node gaitstop2.js <page.html> <out-name.html> <sections> <lead 0|1> <gait 2-4>
// Sets off into the gait, holds it, stops, trot -> gait -> trot -> walk. Prints the biggest one-frame jump of any replayed
// hind leg (back-type sections + his own hind legs) next to his front legs, and how far they are from standing after the
// stop. Compare with sections 0 (no replay): 1.7.2 matches it (1.7.1 at 3 sections: gallop->trot 74 deg vs 29, walk
// after canter 70 vs 13). Needs the /tmp/t server on :8765 (README). ~1 min per case headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const [file, out, NN, LL, GG] = process.argv.slice(2);
let src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 320, height: 240 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/' + out); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  const n = +NN;
  while (await p.evaluate(() => horse.LONG.n) < n) { const n0 = await p.evaluate(() => horse.LONG.n);
    await p.evaluate(() => { document.getElementById('lp1').click(); });
    await p.waitForFunction(n0 => horse.LONG.n > n0, n0, { timeout: 180000 }); }
  const r = await p.evaluate(([lead, G]) => {
    window.__manual = true; window.__dt = 1 / 60; const h = horse, B = h.B, L = h.LONG;
    h.BRAIN.lead = lead;
    const HR = ['femL', 'tibL', 'hcanL', 'hpasL', 'femR', 'tibR', 'hcanR', 'hpasR'];
    const sec = L.sections.slice(0, L.n).filter(S => (S.kind || S.type) === "B");
    const cur = () => [...sec.map(S => HR.map((_, k) => S.bones[1 + k].quaternion.clone())), HR.map(nm => B[nm].quaternion.clone())];
    const ref = () => HR.map(nm => B[nm].quaternion.clone());  // reference: hind legs before replay? (own hind is replayed too) -> use front legs
    const FR = ['humL','radL','canL','pasL','humR','radR','canR','pasR'];
    const fr = () => FR.map(nm => B[nm].quaternion.clone());
    const F = (k) => { for (let i = 0; i < k; i++) window.__frame(0); };
    const popRun = (frames) => { let pop = 0, fpop = 0, prev = cur(), pf = fr(); for (let i = 0; i < frames; i++) { window.__frame(0); const c = cur(), f = fr();
      c.forEach((g, j) => g.forEach((q, k) => pop = Math.max(pop, q.angleTo(prev[j][k]) * 57.3))); f.forEach((q, k) => fpop = Math.max(fpop, q.angleTo(pf[k]) * 57.3)); prev = c; pf = f; } return `${pop.toFixed(1)} (front legs ${fpop.toFixed(1)})`; };
    const out = [];
    h.setGait(0, true); F(240); const stand = cur();
    const off = () => cur().map((g, j) => Math.max(...g.map((q, k) => q.angleTo(stand[j][k]))) * 57.3).map(x => x.toFixed(1)).join('/');
    h.setGait(G, true); out.push('set off stand->G jump ' + popRun(120));
    out.push('steady G jump ' + popRun(240));
    h.setGait(0, true); const res = [];
    for (let i = 1; i <= 480; i++) { window.__frame(0); if ([60, 120, 180, 240, 360, 480].includes(i)) res.push(`${i / 60}s ${off()} v${h.state.v.toFixed(2)}`); }
    out.push('stop: ' + res.join(' | '));
    h.setGait(2, true); F(240); h.setGait(G, true); out.push('trot->G jump ' + popRun(180));
    h.setGait(2, true); out.push('G->trot jump ' + popRun(180));
    h.setGait(1, true); out.push('trot->walk jump ' + popRun(180));
    return out.join('\n  ');
  }, [+LL, +GG]);
  console.log(`n=${n} lead=${LL} gait=${GG}:\n  ${r}`);
  await b.close();
})();
