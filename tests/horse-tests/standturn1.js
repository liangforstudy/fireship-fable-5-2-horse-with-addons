// Standing turns with ◀ ▶ on a long horse (1.7.12-Long, agent 1). node standturn1.js [page]  (env PW, CHROME; ~40 s)
// 1. Out in the open, holding ◀ while standing turns his front on the spot (regression: 1.7.11-Long didn't turn at all).
// 2. His body laid out beside him (a 2.2 m channel): holding the key toward it, he turns slower the closer his head /
//    chest gets and stops touching it (surface gap >= -0.02 m, never into it); the other way turns at full speed.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const file = path.resolve(process.argv[2] || __dirname + '/../../long-horse-test.html');
let src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ');
fs.writeFileSync('/tmp/t/standturn.html', src);
(async () => {
  const T0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/standturn.html'); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  await p.evaluate(() => horse.setLongCount(30)); await p.waitForFunction(() => horse.LONG.n === 30 && !document.querySelector('#toast.show'), null, { timeout: 300000 });
  const r = await p.evaluate(() => {
    window.__manual = true; window.__dt = 1 / 60; const h = horse, st = h.state, L = h.LONG, C = h.CORNER; h.renderer.render = () => {};
    const F = k => { for (let i = 0; i < k; i++) window.__frame(0); };
    const reset = () => { h.setGait(0); st.v = 0; st.x = st.z = 0; st.yaw = st.headF = 0; st.bend = 0; st.omegaF = 0; st.turnTo = null; st.steer = 0; L.path.length = 0; C.X = C.R = C.aim = null; };
    document.querySelector('[data-corner="auto"]').click();
    const out = {};
    // 1. open ground
    reset(); F(120); let h0 = st.headF; st.steer = 1; F(120); st.steer = 0; F(30); out.open = (st.headF - h0) * 57.3;
    // 2. channel: strands at z = -1.1 and +1.1, he stands between them facing +x
    const lay = () => { reset(); const P = []; const W = 1.1, Ls = 12;
      const seg = (x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0), k = Math.ceil(d / 0.05); for (let i = P.length ? 1 : 0; i <= k; i++) P.push([x0 + (x1 - x0) * i / k, z0 + (z1 - z0) * i / k]); };
      const arc = (cx, cz, r, a0, a1) => { const k = Math.ceil(Math.abs(a1 - a0) * r / 0.05); for (let i = 1; i <= k; i++) { const a = a0 + (a1 - a0) * i / k; P.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); } };
      seg(0, 0, -Ls * 0.6, 0); arc(-Ls * 0.6, -W / 2, W / 2, Math.PI / 2, 3 * Math.PI / 2); seg(-Ls * 0.6, -W, Ls, -W); arc(Ls, 0, W, -Math.PI / 2, Math.PI / 2); seg(Ls, W, -3 * Ls, W);
      P.forEach(q => L.path.push(q)); st.x = 0.35; st.z = 0; F(60); };
    for (const sg of [1, -1]) {
      lay(); h0 = st.headF; let gmin = 9, t1 = null, h5 = 0; const log = [];
      st.steer = sg;
      for (let f = 0; f < 60 * 8; f++) { F(1); const g = C.touch ? C.touch.gap : 9; gmin = Math.min(gmin, g); if (f === 60 * 5) h5 = st.headF;
        if (t1 === null && Math.abs(st.headF - h0) > 0.35) t1 = f / 60; if (f % 60 === 0) log.push(`${(f/60)}s ${((st.headF - h0) * 57.3).toFixed(0)}deg gap ${g.toFixed(2)} k ${C.touch ? C.touch.k.toFixed(2) : '-'}`); }
      st.steer = 0; const late = Math.abs(st.headF - h5) * 57.3;
      const turned = (st.headF - h0) * 57.3; h0 = st.headF; st.steer = -sg; F(60); st.steer = 0; const back = Math.abs(st.headF - h0) * 57.3;
      // 3. from resting against it, walk: he walks along beside his body (fence), not across it
      if (sg > 0) { st.steer = sg; F(60 * 4); st.steer = 0; C.last = null; const x0 = st.x, z0 = st.z; let gw = 9;
        h.setGait(1); for (let f = 0; f < 60 * 6; f++) { F(1); if (C.X) break; if (f % 6 === 0) { const P = L.path, c = Math.cos(st.yaw), s2 = Math.sin(st.yaw), ch = Math.cos(st.headF), sh = Math.sin(st.headF);
          const cx = st.x + c * 0.45 + ch * 0.5, cz = st.z - s2 * 0.45 - sh * 0.5; h.selfGrid();
          for (const q of P.slice(0, 1)) {} const near = h.CORNER.grid ? [...h.CORNER.grid.values()].flat().filter(p => p.s > 3) : []; for (const p of near) gw = Math.min(gw, Math.hypot(p.x - cx, p.z - cz)); } }
        out.walk = { what: (C.X ? C.X.kind : '-') + '/' + (C.last && C.last.move) + ' head ' + (st.headF*57.3).toFixed(0) + ' free ' + (C.free||0).toFixed(1), across: !!C.X || !!(C.last && C.last.move), moved: Math.hypot(st.x - x0, st.z - z0), gw }; h.setGait(0); F(120); }
      out[sg > 0 ? 'left' : 'right'] = { late, turned, gmin, t20: t1, back, log };
    }
    return out; });
  let ok = Math.abs(r.open) > 20 && Math.abs(r.open) < 33; console.log(`${ok ? 'PASS' : 'FAIL'} open ground: held 2 s, turned ${r.open.toFixed(0)} deg (want 20 .. 33: stops at the 30 deg elbow with his body behind)`);
  for (const k of ['left', 'right']) { const q = r[k], o = q.gmin >= -0.02 && (q.gmin < 0.1 || Math.abs(q.turned) < 33) && q.late < 1 && q.back > 15;   // touching it, or stopped by the 30 deg elbow first ok = ok && o;
    console.log(`${o ? 'PASS' : 'FAIL'} channel, held ${k} 8 s: turned ${q.turned.toFixed(0)} deg (last 3 s: ${q.late.toFixed(1)}, want < 1: resting against it), closest ${q.gmin.toFixed(2)} m (want -0.02 .. 0.1: touching, not into it), then away 1 s: ${q.back.toFixed(0)} deg (want > 15)\n   ${q.log.join(' | ')}`); }
  { const w = r.walk, o = !w.across && w.moved > 4 && w.gw > 0.5; ok = ok && o;
    console.log(`${o ? 'PASS' : 'FAIL'} walk on from resting against it (6 s): moved ${w.moved.toFixed(1)} m (want > 4), went across: ${w.across} (want false) [${w.what}], chest closest to his body ${w.gw.toFixed(2)} m centre to centre (want > 0.5)`); }
  console.log(ok ? 'all passed' : 'FAILED', `in ${((Date.now() - T0) / 1000).toFixed(0)} s`);
  await b.close(); process.exit(ok ? 0 : 1);
})();
