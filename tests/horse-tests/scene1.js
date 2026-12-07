// In-game test scenes (1.8.0-Long, agent 1). node scene1.js [page] [counts] [scenes] [modes]
// Presses the drawer's Test scene buttons for every Cornered option, stepped at 60 fps with a seeded Math.random:
//  gallop-<stop>: "Gallop at himself" with Stop = none / near / over / past (Stand pressed for you at that moment)
//  stuck-<gap>-<move>: "Stuck between halves" (gap tight / narrow / wide), then 180 / spook / walk on
// For each run it prints: closest two parts of his body (3D, > 3 m apart along it; < 0.75 m = clipping, measured
// until a clip rung starts, as corner1.js), when Stop fired and at what speed, how far past his body's centre line his
// front ended, top speed while his front was over his body, what he did (plan kinds seen), final gait / speed, and
// whether he was still busy after 40 s (stuck). Saves an end top view to /tmp/scene_<n>_<scene>_<mode>.png.
// Needs the /tmp/t server on :8765 (README).
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../long-horse-test.html';
const counts = (process.argv[3] || '60').split(',').map(Number);
const scenes = (process.argv[4] || 'gallop-none,gallop-near,gallop-over,gallop-past,stuck-tight-180,stuck-tight-spook,stuck-tight-walk,stuck-narrow-180,stuck-wide-walk').split(',');
const modes = (process.argv[5] || 'auto,steer,jump,stoop,push,back,untangle,clip').split(',');
let src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ');
fs.writeFileSync('/tmp/t/scene.html', src);
(async () => {
  const T0 = Date.now();
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fails = 0;
  for (const n of counts) {
    const p = await b.newPage({ viewport: { width: 640, height: 900 } }); const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
    await p.addInitScript(() => { let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await p.goto('http://localhost:8765/scene.html'); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
    await p.evaluate(n => horse.setLongCount(n), n);
    await p.waitForFunction(n => horse.LONG.n === n && !document.querySelector('#toast.show'), n, { timeout: 300000 });
    await p.evaluate(f => { window.__fast = f; }, !!process.env.FAST);
    await p.evaluate(() => {
      window.__manual = true; window.__dt = 1 / 60; const h = horse, st = h.state, L = h.LONG, C = h.CORNER, R = h.renderer;
      const draw = R.render.bind(R); R.render = () => {}; window.__draw = draw;
      window.T = {
        F: k => { for (let i = 0; i < k; i++) window.__frame(0); },
        clear() {   // as corner1.js
          const P = L.path, end = L.sAt[L.n] + 1.0, pts = [];
          const c = Math.cos(st.yaw), s = Math.sin(st.yaw), ch = Math.cos(st.headF), sh = Math.sin(st.headF);
          const yC = C.liftC || 0;
          pts.push({ x: st.x + c * 0.45 + ch * 0.5, z: st.z - s * 0.45 - sh * 0.5, s: -1.3, y: yC }, { x: st.x + c * 0.05, z: st.z - s * 0.05, s: -0.4, y: (C.liftJ || 0) + 0.3 * (yC - (C.liftJ || 0)) });
          let acc = 0, next = 0;
          for (let i = 1; i < P.length && next <= end; i++) { const dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dz); if (d < 1e-6) continue;
            while (next <= acc + d && next <= end) { const u = (next - acc) / d, a = P[i - 1], b = P[i], y = q => (q[2] || 0) - (q.st ? q.st * Math.min(1, Math.max(0, (st.time - q.stT) / 0.6)) : 0);
            let px = 0, pz = 0; for (const [q, w] of [[a, 1 - u], [b, u]]) if (q.pT !== undefined) { const r = Math.min(1, Math.max(0, (st.time - q.pT) / 0.8)); px += (q.px || 0) * r * w; pz += (q.pz || 0) * r * w; }
            pts.push({ x: a[0] + dx * u + px, z: a[1] + dz * u + pz, s: next, y: y(a) * (1 - u) + y(b) * u }); next += 0.25; } acc += d; }
          let m = 1e9; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { if (pts[j].s - pts[i].s <= 3) continue;
            const d = Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z, pts[i].y - pts[j].y); if (d < m) { m = d; T.pair = pts[i].s.toFixed(1) + '/' + pts[j].s.toFixed(1); } }
          return m;
        },
        run(scene, mode) {
          T.lr = 0;
          document.querySelector(`[data-corner="${mode}"]`).click();
          if (C.slow === !!window.__fast) document.getElementById('crossB').click();   // FAST=1: Cross = Keep going
          st.x = st.z = 0; st.yaw = st.headF = 0; st.v = 0; h.setGait(0); T.F(30);
          const [kind, a1, a2] = scene.split('-');
          if (kind === 'gallop') { document.querySelector(`[data-scstop="${a1}"]`).click(); document.getElementById('scGallop').click(); }
          else { document.querySelector(`[data-scgap="${a1}"]`).click(); document.getElementById('scStuck').click(); T.F(60); if (a2 === '180') h.turnBy(2); else if (a2 === 'spook') h.spook(); else if (a2 === 'lr' || a2 === 'rl') T.lr = a2 === 'lr' ? 1 : -1; else h.setGait(1, true); }
          const S = h.SCENE, loc = (x, z) => (x - S.ox) * S.c - (z - S.oz) * S.s;
          const r = { worst: 1e9, kinds: new Set(), clipAt: null, stopAt: null, vOver: 0, maxLift: 0, nan: false };
          let f = 0, quiet = 0;
          for (; f < 60 * 40; f++) {
            if (T.lr) { const ph = Math.floor(f / 300); st.steer = ph > 3 ? 0 : (ph % 2 ? -T.lr : T.lr); if (ph > 3) T.lr = 0; }   // lr: hold ◀ 5 s, ▶ 5 s, ◀ 5 s, ▶ 5 s
            const fired0 = S.fired; T.F(1);
            if (!fired0 && S.fired && st.gait === 0) r.stopAt = { t: f / 60, v: st.v, x: loc(st.x, st.z) - S.D };
            if (C.X) r.kinds.add(C.X.kind); if (C.R) r.kinds.add('back/untangle'); if (C.H) r.kinds.add('steer');
            if (C.clipT > 0 && !r.clipAt) r.clipAt = f / 60;
            if (C.liftJ > 0.05) r.vOver = Math.max(r.vOver, st.v);
            r.maxLift = Math.max(r.maxLift, C.liftJ || 0);
            if (!isFinite(st.x) || !isFinite(st.v)) { r.nan = true; break; }
            if (!r.clipAt && f % 3 === 0) { const m = T.clear(); if (m < r.worst) { r.worst = m; r.at = `${(f / 60).toFixed(1)} s ${C.H ? 'H:' + C.H.phase : ''}${C.X ? ' X:' + C.X.kind : ''}${C.R ? ' R' : ''} v ${st.v.toFixed(2)} turned ${((st.headF) * 57.3).toFixed(0)} deg pair ${T.pair}`; } }
            const busy = C.H || (C.X && st.gait > 0) || C.R || st.turnTo !== null || st.spookT >= 0 || C.clipT > 0 || st.v > 0.05 || (!S.fired);
            quiet = busy ? 0 : quiet + 1; if (quiet > 90) break;
            if (kind === 'stuck' && a2 === 'walk' && f > 60 * 25) break;
            if (kind === 'gallop' && loc(st.x, st.z) - S.D > 12) { r.ran = true; r.round = !S.fired; break; }   // ran on past it (Stop: Don't)
            if (kind === 'gallop' && f > 60 * 25 && st.gait > 0 && loc(st.x, st.z) < S.D) { r.ran = r.away = true; break; }   // went round / away along his body, never over it
          }
          r.t = f / 60; r.endX = kind === 'gallop' ? loc(st.x, st.z) - S.D : loc(st.x, st.z); r.gait = st.gait; r.v = st.v; r.busy = quiet <= 90 && !(kind === 'stuck' && a2 === 'walk') && !r.ran; r.kinds = [...r.kinds].join('+') || '-';
          r.why = [C.H && 'H', C.X && 'X:' + C.X.kind + (C.X.phase ? '/' + C.X.phase : ''), C.R && 'R', st.turnTo !== null && 'turnTo', st.spookT >= 0 && 'spook', C.clipT > 0 && 'clipT', st.v > 0.05 && 'moving', !S.fired && 'stop not fired', C.hump && 'hump'].filter(Boolean).join(' ');
          r.rest = C.restW || 0; r.lift = C.liftJ || 0; return r;
        },
        view() {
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
    console.log(`${n} sections, body ${(await p.evaluate(() => horse.LONG.sAt[horse.LONG.n] + 1)).toFixed(1)} m`);
    for (const sc of scenes) for (const mode of modes) {
      const t1 = Date.now();
      const r = await p.evaluate(([sc, mode]) => T.run(sc, mode), [sc, mode]);
      if (process.env.SHOTS) { await p.evaluate(() => T.view()); await p.screenshot({ path: `/tmp/scene_${n}_${sc}_${mode}.png` }); }
      const S_STOP = sc => sc.startsWith('gallop') && !sc.endsWith('none');
      const clipOk = mode === 'clip' || r.worst >= 0.75;
      const ok = clipOk && !r.nan && !r.busy;
      if (!ok) fails++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${sc.padEnd(18)} ${mode.padEnd(8)} closest ${r.worst > 1e8 ? '-' : r.worst.toFixed(2)} m${process.env.AT && r.at ? ' (' + r.at + ')' : ''}, did ${r.kinds}` + (r.clipAt !== null ? `, clip rung at ${r.clipAt.toFixed(1)} s` : '') +
        (r.stopAt ? `, Stop at ${r.stopAt.t.toFixed(1)} s ${(r.stopAt.v * 3.6).toFixed(0)} km/h (front ${r.stopAt.x.toFixed(1)} m from line)` : '') + (r.round ? ', went round the end of that stretch (never over it, so Stop never fired)' : '') + (r.away ? ', went off along his body (never over it' + (S_STOP(sc) ? ', so Stop never fired' : '') + ')' : '') + (r.vOver ? `, fastest over his body ${(r.vOver * 3.6).toFixed(0)} km/h` : '') +
        `, ended ${sc.startsWith('gallop') ? 'front ' + r.endX.toFixed(1) + ' m past line' : 'at ' + r.endX.toFixed(1) + ' m'}, gait ${r.gait} v ${r.v.toFixed(2)}${r.lift > 0.05 ? `, on his body (lift ${r.lift.toFixed(2)} rest ${r.rest.toFixed(2)})` : ''}` +
        `${r.busy ? ', STILL BUSY after 40 s (' + r.why + ')' : ''}${r.nan ? ', NaN' : ''} in ${r.t.toFixed(1)} s  [${((Date.now() - t1) / 1000).toFixed(0)} s]`);
    }
    if (errs.length) fails++;
    await p.close();
  }
  console.log(`${fails ? fails + ' FAILED' : 'all ok'} in ${((Date.now() - T0) / 1000).toFixed(0)} s`);
  await b.close(); process.exit(fails ? 1 : 0);
})();
