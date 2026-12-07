// Gait transitions (1.7.3-Gait): legs must not get stuck on the ground or drag the body down when the gait changes.
// node trans1.js <page.html>   (needs the /tmp/t server on :8765, see README; env PW, CHROME). ~40 s headless.
// For each case: hold gait A 5 s, switch to B (as the user would), run 4 s. Prints and checks:
//  - longest stance of any leg, as a multiple of the normal stance (duty * T) of the slower gait: <= 1.6
//  - biggest body sink from over-reach (dropF / dropH): < 0.05 m
//  - biggest slip of a planted hoof (not in a skid): < 0.05 m
//  - at a steady trot afterwards: clean diagonals (FL+HR and FR+HL land within 0.06 of a stride of each other)
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || '../../gait-fix.html', out = 'trans1-' + file.split('/').pop();
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.__G = G; window.horse = { ');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
const CASES = [[4, 2], [3, 2], [2, 4], [4, 3], [4, 1], [3, 1], [2, 0], [1, 0]];
(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 320, height: 240 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/' + out); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  console.log(`load ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  let fails = 0;
  for (const [A, Bg] of CASES) {
    const t1 = Date.now();
    const r = await p.evaluate(([A, Bg]) => {
      window.__manual = true; window.__dt = 1 / 60; const h = horse, st = h.state, G = window.__G, KEYS_T = [0.80 * 1.45, 0.63 * 1.10, 0.42 * 0.70, 0.31 * 0.56, 0.21 * 0.44];
      h.BRAIN.on = false; h.renderer.render = () => {}; h.setGait(0, true); for (let i = 0; i < 200; i++) window.__frame(0);
      h.setGait(A, true); for (let i = 0; i < 300; i++) window.__frame(0);
      h.setGait(Bg, true, true);   // no slide: this test is about the legs in a plain slow-down (slides: slidestop1.js)
      const on = h.legs.map(L => L.stance ? 0 : -1); let maxSt = 0, drop = 0, slip = 0, skidSeen = 0; const land = [[], [], [], []];
      for (let i = 0; i < 240; i++) { window.__frame(0);
        drop = Math.max(drop, st.dropF, st.dropH); skidSeen = Math.max(skidSeen, st.skid);
        h.legs.forEach((L, k) => {
          if (L.stance) { if (on[k] < 0) { on[k] = 0; if (i > 150) land[k].push(st.phase); } else on[k] += 1 / 60;
            if (st.skid < 0.05 && st.v > 0.3) slip = Math.max(slip, L.gNow.distanceTo(L.lock)); if (st.v > 0.3 && !st.idle) maxSt = Math.max(maxSt, on[k]); }
          else on[k] = -1; });
      }
      const norm = KEYS_T[Math.min(A, Bg)] > 0 ? KEYS_T[Math.max(1, Math.min(A, Bg))] : 1;   // normal stance of the slower moving gait
      let diag = -1;
      if (Bg === 2) { const d = (a, c) => { if (!a.length || !c.length) return 1; let m = 1; for (const x of a) for (const y of c) m = Math.min(m, Math.abs(x - y - Math.round(x - y))); return m; };
        diag = Math.max(d(land[0], land[3]), d(land[1], land[2])); }
      return { maxSt: maxSt / norm, drop, slip, diag, skid: skidSeen, v: st.v };
    }, [A, Bg]);
    const ok = r.maxSt <= 1.6 && r.drop < 0.05 && r.slip < 0.05 && (r.diag < 0 || r.diag < 0.06);
    if (!ok) fails++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${A}->${Bg}: longest stance ${r.maxSt.toFixed(2)}x, sink ${(r.drop * 100).toFixed(1)} cm, slip ${(r.slip * 100).toFixed(1)} cm` +
      (r.diag >= 0 ? `, trot diagonals ${r.diag.toFixed(3)}` : '') + `, max skid ${r.skid.toFixed(2)}, end v ${r.v.toFixed(2)}  (${((Date.now() - t1) / 1000).toFixed(1)} s)`);
  }
  console.log(`${fails ? fails + ' FAILED' : 'all ok'} - total ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await b.close(); process.exit(fails ? 1 : 0);
})();
