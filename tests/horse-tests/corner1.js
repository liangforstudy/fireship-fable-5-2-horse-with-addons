// Cornered by his own body (1.7.10-Long, agent 1). node corner1.js [page] [counts] [moves]
// For each section count and move (180 / spook, from a stand and from a walk), runs Cornered = Clip (old) and Auto
// (wall-following; 'ring' = trot with left held for 40 s, the fence) stepped at 60 fps with a seeded Math.random, and measures self-clearance every 3rd frame: the
// smallest distance between two parts of his body that are more than 3 m apart along it (his front = 2 points ahead
// of the cut point, the rest = path samples to his rump). < 0.75 m = two bodies overlap (clipping). Measured until
// Auto first falls back to clipping through (after that his whole body follows the crossing on purpose).
// chan / chanwalk: his body laid out as a 2.2 m channel with a dead end, gallop / walk in: he must stop > 1.5 m short
// of the end, then Auto clips. 90x2: 90 left, wait, 90 left again (walked, no spin).
// Also prints which side he picked and why, how long the move took, the final heading error, and saves a top view
// mid-turn and at the end to /tmp/corner_<n>_<move>_<mode>_{mid,end}.png. Needs the /tmp/t server on :8765 (README). 
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../long-horse-test.html';
const counts = (process.argv[3] || '3,10,30').split(',').map(Number), moves = (process.argv[4] || '180,spook,180walk,ring,90x2,chan,chanwide,chanwalk').split(',');
let src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', "window.__frame = frame; window.horse = { hopK: typeof hopK === 'function' ? hopK : null, ");
fs.writeFileSync('/tmp/t/corner.html', src);
(async () => {
  const T0 = Date.now();
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fails = 0;
  for (const n of counts) {
    const t1 = Date.now();
    const p = await b.newPage({ viewport: { width: 640, height: 900 } }); p.on('pageerror', e => console.log('ERR', e.message));
    await p.addInitScript(() => { let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await p.goto('http://localhost:8765/corner.html'); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
    await p.evaluate(n => horse.setLongCount(n), n);
    await p.waitForFunction(n => horse.LONG.n === n && !document.querySelector('#toast.show'), n, { timeout: 300000 });
    await p.evaluate(() => {
      window.__manual = true; window.__dt = 1 / 60; const h = horse, st = h.state, L = h.LONG, C = h.CORNER, R = h.renderer;
      const draw = R.render.bind(R); R.render = () => {}; window.__draw = draw;
      document.getElementById('panel').style.display = 'none'; window.dispatchEvent(new Event('resize'));
      window.T = {
        F: k => { for (let i = 0; i < k; i++) window.__frame(0); },
        clear() {
          const P = L.path, end = L.sAt[L.n] + 1.0, pts = [];
          const c = Math.cos(st.yaw), s = Math.sin(st.yaw), ch = Math.cos(st.headF), sh = Math.sin(st.headF);
          const yF = C.liftF || 0, yC = C.liftC || 0;
          pts.push({ x: st.x + c * 0.45 + ch * 0.5, z: st.z - s * 0.45 - sh * 0.5, s: -1.3, y: yC }, { x: st.x + c * 0.05, z: st.z - s * 0.05, s: -0.4, y: (C.liftJ || 0) + 0.3 * (yC - (C.liftJ || 0)) });
          let acc = 0, next = 0;
          for (let i = 1; i < P.length && next <= end; i++) { const dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dz); if (d < 1e-6) continue;
            while (next <= acc + d && next <= end) { const u = (next - acc) / d, a = P[i - 1], b = P[i], y = q => (q[2] || 0) * (q.hop && h.hopK ? h.hopK(q.hop) : 1) - (q.st ? q.st * Math.min(1, Math.max(0, (st.time - q.stT) / 0.6)) : 0);
            let px = 0, pz = 0; for (const [q, w] of [[a, 1 - u], [b, u]]) if (q.pT !== undefined) { const r = Math.min(1, Math.max(0, (st.time - q.pT) / 0.8)); px += (q.px || 0) * r * w; pz += (q.pz || 0) * r * w; }
            pts.push({ x: a[0] + dx * u + px, z: a[1] + dz * u + pz, s: next, y: y(a) * (1 - u) + y(b) * u, down: !!(a.hop && a.hop.w < 1) }); next += 0.25; } acc += d; }
          let m = 1e9, at = null;
          for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { if (pts[j].s - pts[i].s <= 3) continue;   // (distance in 3D: one over the other - stepping over / stooping - counts its height)
            const d = Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z, pts[i].y - pts[j].y) + (pts[i].down && pts[j].s > end - 1.2 ? 0.35 : 0);   // (1.8.8: he lands right behind his own rump after crossing, on purpose: 0.4 m is enough there)
            if (d < m) { m = d; at = [pts[i].s, pts[j].s]; } }
          return { m, at };
        },
        start(mv, mode) {   // fresh straight horse at the origin facing +x, then the move
          document.querySelector(`[data-corner="${mode}"]`).click();
          h.setGait(0); st.v = 0; st.x = st.z = 0; st.yaw = st.headF = 0; st.bend = 0; st.omegaF = 0; st.turnTo = null; st.turnResume = -1; st.spookT = -1; L.path.length = 0; C.clipT = 0; C.stuck = 0; st.steer = 0; C.X = C.R = C.aim = C.last = null; C.liftJ = C.liftJraw = C.liftC = C.liftF = C.pitchF = C.foldF = C.restW = 0; C.hump = false;
          T.F(120); if (mv === '180walk') { h.setGait(1, true); T.F(60 * 8); }
          T.h0 = st.headF; T.xlog = null; T.vx = undefined; T.vh = 0; T.gait0 = st.gait; T.worst = { m: 1e9 }; T.frames = 0; T.wf = 0;
          T.ring = mv === 'ring' ? 60 * 40 : mv.startsWith('chan') ? 60 * 30 : 0;
          if (mv.startsWith('chan')) {   // his body laid out as a channel (strands 2.2 m apart) with a dead end ahead
            const Lb = L.sAt[L.n] + 1, Ls = Math.max(6, (Lb - 12) / 3), P = [];
            const seg = (x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0), k = Math.ceil(d / 0.05); for (let i = P.length ? 1 : 0; i <= k; i++) P.push([x0 + (x1 - x0) * i / k, z0 + (z1 - z0) * i / k]); };
            const arc = (cx, cz, r, a0, a1) => { const k = Math.ceil(Math.abs(a1 - a0) * r / 0.05); for (let i = 1; i <= k; i++) { const a = a0 + (a1 - a0) * i / k; P.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); } };
            const W = mv === 'chanwide' ? 2.2 : mv === 'channarrow' ? 0.78 : 1.1; T.W = W;   // strands at -W and +W: a gap of 2W
            seg(0, 0, -Ls * 0.6, 0); arc(-Ls * 0.6, -W / 2, W / 2, Math.PI / 2, 3 * Math.PI / 2); seg(-Ls * 0.6, -W, Ls, -W); arc(Ls, 0, W, -Math.PI / 2, Math.PI / 2); seg(Ls, W, -3 * Ls, W);
            L.path.length = 0; P.forEach(q => L.path.push(q)); st.x = 0.35; st.z = mv === 'channarrow' ? 0 : 0.1; T.Ls = Ls; T.vmax = 0;
            h.setGait(mv === 'chanwalk' ? 1 : 4, true);
          }
          else if (mv === 'ring') { h.setGait(2, true); st.steer = 1; } else if (mv === 'spook') h.spook(); else if (mv === '90x2') { h.turnBy(1); T.second = true; } else h.turnBy(2);
          T.stuckAt = null;
          T.H = C.H ? { side: C.H.side, why: C.H.why } : null;
        },
        busy: () => T.ring ? T.frames < T.ring || (st.steer = 0) : !!(C.H || st.turnTo !== null || st.spookT >= 0 || st.turnResume >= 0),
        run(until) { const h = horse, st = h.state;   // step until done (or until he has turned `until` rad), tracking the closest moment
          while (T.frames < 60 * 150 && (T.busy() || T.second || T.frames < 30)) {
            if (T.second && !T.busy()) { T.second = false; T.F(30); h.turnBy(1); }   // 90 done: press 90 again
            if (until && Math.abs(st.headF - T.h0) > (T.ring ? 4 * until : until)) return false;
            T.F(1); T.frames++; if (C.clipT > 0 && T.stuckAt === null) T.stuckAt = { t: T.frames / 60, x: st.x, worst: T.worst.m, end: T.Ls + T.W };
            if (T.Ls && st.x > 2 && st.x < Math.max(4, T.Ls - 14)) T.vmax = Math.max(T.vmax, st.v);
            if (T.stuckAt) continue;   // the clip rung passes through on purpose, and the rest of his body follows it: stop measuring
            if (C.X && !T.xlog) T.xlog = `planned ${C.X.kind} at ${(T.frames / 60).toFixed(1)} s T0 ${C.X.T0?.toFixed(1)} T1 ${C.X.T1?.toFixed(1)} a1 ${C.X.a1?.toFixed(2)} a2 ${C.X.a2?.toFixed(2)} v ${st.v.toFixed(1)}`;
            if (C.X && C.X.a1 !== undefined && T.vx === undefined) { const P0 = L.path[0]; if ((P0[0] - C.X.ox) * C.X.fx + (P0[1] - C.X.oz) * C.X.fz > C.X.a1 - 1) T.vx = st.v; }   // his front over his body
            if (C.hump && T.vx !== undefined) T.vh = Math.max(T.vh || 0, st.v);   // (from his front reaching it: braking down to it before is fine)
            if (T.frames % 3 === 0) { const c = T.clear(); if (c.m < T.worst.m) { T.worst = c; T.wf = T.frames; } } }
          return true;
        },
        view() {   // top view over his whole body
          let x0 = st.x, x1 = st.x, z0 = st.z, z1 = st.z; const end = L.sAt[L.n] + 1; let acc = 0;
          for (let i = 1; i < L.path.length && acc < end; i++) { const q = L.path[i]; acc += Math.hypot(q[0] - L.path[i - 1][0], q[1] - L.path[i - 1][1]);
            x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
          const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, Rr = Math.max(x1 - x0, (z1 - z0) * 1.33, 7) + 3, cam = h.camera;
          h.controls.enabled = false; h.controls.update = () => {};
          cam.position.set(cx, Rr * 0.95 + 2, cz + 0.01); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld();
          window.__draw(h.scene, cam);
        },
      };
    });
    const cv = () => p.evaluate(() => { const r = horse.renderer.domElement.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: Math.min(r.height, innerHeight) }; });
    for (const mv of moves) for (const mode of (process.env.MODES || 'clip,auto').split(',')) {
      if (mv.startsWith('chan') && n < 30) continue;   // too short to lay out a channel
      const t0 = Date.now(), tag = `${n}_${mv}_${mode}`;
      await p.evaluate(([mv, mode]) => T.start(mv, mode), [mv, mode]);
      if (!(await p.evaluate(() => T.run(2.0)))) { await p.evaluate(() => T.view()); await p.screenshot({ path: `/tmp/corner_${tag}_mid.png`, clip: await cv() }); }
      const r = await p.evaluate(() => { T.run(0); if (!T.stuckAt) { T.F(90); const a = T.clear(); if (a.m < T.worst.m) T.worst = a; }
        const st = horse.state, err = Math.abs(Math.abs(st.headF - T.h0) - Math.PI), C = horse.CORNER;
        return { vx: T.vx, vh: T.vh, xlog: T.xlog, move: C.last && C.last.move, vmax: T.vmax, stuckAt: T.stuckAt, H: T.H, last: C.last && C.last.end, secs: (T.frames / 60).toFixed(1), worst: T.worst.m.toFixed(2), at: T.worst.at, wf: T.wf, err: (err * 57.3).toFixed(1), gait: st.gait, gait0: T.gait0 }; });
      await p.evaluate(() => T.view()); await p.screenshot({ path: `/tmp/corner_${tag}_end.png`, clip: await cv() });
      const chan = mv.startsWith('chan');
      const ok = mode === 'clip' || (+r.worst >= 0.75 && (mv === 'ring' || chan || mode === 'back' || (+r.err < 3 && r.gait === r.gait0)) && (!chan || !r.stuckAt || r.stuckAt.end - r.stuckAt.x > 1.5) && (r.vx === undefined || (r.vx < 1.6 && r.vh < 1.6)));   // crossing himself at a walk
      if (!ok) fails++;
      console.log(`n=${n} ${mv} ${mode}: ${ok ? 'ok ' : 'FAIL'} min clearance ${r.worst} m (s ${r.at ? r.at.join('/') : '-'} at ${(r.wf / 60).toFixed(1)} s), took ${r.secs} s, heading err ${r.err} deg, gait ${r.gait0}->${r.gait}` +
        (r.move ? `, move: ${r.move}` : '') + (process.env.XLOG && r.xlog ? ` [${r.xlog}]` : '') + (r.vx !== undefined ? `, crossing at ${(r.vx * 3.6).toFixed(0)} km/h (fastest while his body crosses ${(r.vh * 3.6).toFixed(0)})` : '') + (chan && r.vmax ? `, fastest in the gap ${(r.vmax * 3.6).toFixed(0)} km/h` : '') + (r.stuckAt ? (chan ? `, stopped ${(r.stuckAt.end - r.stuckAt.x).toFixed(1)} m before the dead end,` : ', cornered,') + ` Auto clipped at ${r.stuckAt.t.toFixed(1)} s` : '') + (r.H ? `, side ${r.H.side > 0 ? 'left' : 'right'} (${r.H.why}), ended ${r.last}` : '') + `  [${((Date.now() - t0) / 1000).toFixed(0)} s]`);
    }
    console.log(`  n=${n} page + build ${((Date.now() - t1) / 1000).toFixed(0)} s total`);
    await p.close();
  }
  console.log(fails ? `${fails} FAILED` : 'all ok', `total ${((Date.now() - T0) / 1000).toFixed(0)} s`);
  await b.close(); process.exit(fails ? 1 : 0);
})();
