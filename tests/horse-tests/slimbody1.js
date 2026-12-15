// slimbody1.js - slim-body.html 2.0.04-Slim (user, 2026-12-15).
// Body = Classic (default): the one-head horse stays classic, the pushmi-pullyu slims (user: "the regular horse and the
// long one don't have a slim, the small horse and the pushmi will"):
//  - one-head horse: classic buffers; pushmi-pullyu: the waist's underside rises >= 12 cm at the join (mesh vertices),
//    the back half is slim too, both ears stay on the heads (ears-only render), the replay hook keeps it,
//    Dev > Slim body > Slimness 0.5 slims him half-way, back to one horse = classic buffers,
//    a free herd horse added while he is two-headed keeps the classic body
// Body = Slim (button saves + reloads): topline unchanged, waist and pushmi join pinched (field), ears, rider's ankles not
// inside his knees.
// Writes its own test copy into /tmp/t (served on :8765, README "Setup"). node slimbody1.js [page]
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const page = process.argv[2] || path.join(__dirname, '../../slim-body.html');
const SERVE = process.env.SERVE_DIR || '/tmp/t', PORT = process.env.PORT || 8765;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
fs.writeFileSync(path.join(SERVE, 'slimtest.html'), fs.readFileSync(page, 'utf8')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace('window.horse = { ', 'window.horse = { field, topY, sideZ, BODY, SLIMB, REC_X, ANIMALS_: ANIMALS, '));
const URL0 = `http://localhost:${PORT}/slimtest.html`;
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ready = () => p.waitForFunction(() => window.horse && window.introDone, null, { timeout: 240000 });
  const measure = () => p.evaluate(() => { const H = horse, out = {};
    for (const x of [0.25, 0, -0.2]) { const t = H.topY(x); let y = 0.6; while (y < t && H.field(x, y, 0) > 0) y += 0.002;
      let w = 0; for (let yy = y; yy < t; yy += 0.01) w = Math.max(w, H.sideZ(x, yy)); out[x] = { top: t, depth: t - y, half: w }; }
    return out; });
  const belly = () => p.evaluate(() => { const A = horse.ANIMALS_[0], P = A.mesh.geometry.attributes.position.array; let lo = 9;   // underside of his trunk at the join (x 0), from the mesh as drawn
    for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i]) < 0.012 && Math.abs(P[i + 2]) < 0.04 && P[i + 1] > 0.6) lo = Math.min(lo, P[i + 1]); return lo; });
  const earsOnly = () => p.evaluate(() => { const H = horse, sc = H.scene;   // render only the ears: every lit pixel must sit near an ear bone
    H.controls.target.set(0, 1.2, 0); H.camera.position.set(0.3, 1.5, 5.5); H.camera.lookAt(H.controls.target); H.controls.update(); H.camera.updateMatrixWorld(true);
    sc.updateMatrixWorld(true); const bones = [], keep = new Set(), V = H.camera.position.constructor;
    const shown = q => { for (; q; q = q.parent) if (!q.visible) return false; return true; };
    sc.traverse(o => { if (o.isBone && /^ear[LR]$/.test(o.name) && shown(o)) { bones.push(o); o.traverse(c => keep.add(c)); } });
    const vis = []; sc.traverse(o => { if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && !keep.has(o)) { vis.push([o, o.visible]); o.visible = false; } });
    const bg = sc.background, fog = sc.fog; sc.background = null; sc.fog = null; H.renderer.setClearColor(0x000000, 1);
    H.renderer.render(sc, H.camera); const g = H.renderer.getContext(), W = g.drawingBufferWidth, Hh = g.drawingBufferHeight, px = new Uint8Array(W * Hh * 4);
    g.readPixels(0, 0, W, Hh, g.RGBA, g.UNSIGNED_BYTE, px);
    for (const [o, v] of vis) o.visible = v; sc.background = bg; sc.fog = fog;
    const bp = bones.map(b => { const q = b.getWorldPosition(new V()).project(H.camera); return [(q.x * 0.5 + 0.5) * W, (q.y * 0.5 + 0.5) * Hh]; });
    const rad = 0.35 / H.camera.position.distanceTo(H.controls.target) * Hh;
    let lit = 0, far = 0; for (let y = 0; y < Hh; y += 2) for (let x = 0; x < W; x += 2) { const k = (y * W + x) * 4; if (px[k] + px[k + 1] + px[k + 2] < 30) continue; lit++;
      if (!bp.some(b => Math.hypot(b[0] - x, b[1] - y) < rad)) far++; }
    return { bones: bones.length, lit, far }; });
  const earOk = e => e.bones >= 4 && e.lit > 50 && e.far <= e.lit * 0.02;

  // ---------- Body = Classic (default) ----------
  await p.goto(URL0); await p.evaluate(() => localStorage.removeItem('horseTurnsBody')); await p.reload(); await ready();
  const ui = await p.evaluate(() => ({ body: horse.BODY, on: [...document.querySelectorAll('[data-body].on')].map(b => b.dataset.body) }));
  ok(ui.body === 'classic' && ui.on.join() === 'classic', `Classic is the default (${JSON.stringify(ui)})`);
  const C = await measure();
  const b0 = await belly();
  ok(await p.evaluate(() => { const A = horse.ANIMALS_[0], G = A.slimG || A.slimJob; return !!G && A.mesh.geometry.attributes.position === (A.slimG ? A.slimG.base.position : A.slimJob.g.attributes.position); }), 'one-head horse: the classic body (slim offsets worked out in the background)');
  await p.evaluate(() => { horse.IDLE.auto = false; horse.pmSet(true); });
  await p.waitForFunction(() => horse.ANIMALS_[0].slimG.p >= 1, null, { timeout: 180000 }); await p.waitForTimeout(500);
  const b1 = await belly();
  ok(b1 - b0 >= 0.12, `pushmi-pullyu: his waist's underside at the join rose ${((b1 - b0) * 100).toFixed(1)} cm (classic ${b0.toFixed(3)} -> ${b1.toFixed(3)} m)`);
  ok(await p.evaluate(() => { const A = horse.ANIMALS_[0]; return A.dup.mesh.geometry.attributes.position !== A.slimG.base.position; }), 'the back half is slim too (its own blended buffer)');
  const e1 = await earsOnly(); console.log('  ears only: ' + JSON.stringify(e1));
  ok(earOk(e1), 'slim pushmi-pullyu: every ear stays on its head (none hanging under the jaw)');
  const rec = await p.evaluate(() => horse.REC_X.slim.rec());
  ok(Array.isArray(rec) && rec[0] === 1, `replay keeps the slimness (REC_X.slim: ${JSON.stringify(rec)})`);
  await p.evaluate(() => { const s = document.getElementById('slimAmt'); s.value = 0.5; s.dispatchEvent(new Event('input')); }); await p.waitForTimeout(800);
  const half = await p.evaluate(() => horse.ANIMALS_[0].slimG.shown), bh = await belly();
  ok(Math.abs(half - 0.5) < 0.01 && Math.abs((bh - b0) - 0.5 * (b1 - b0)) < 0.02, `Slimness 0.5: half-way (shown ${half}, waist up ${((bh - b0) * 100).toFixed(1)} cm)`);
  await p.evaluate(() => { const s = document.getElementById('slimAmt'); s.value = 1; s.dispatchEvent(new Event('input')); });
  await p.evaluate(() => horse.pmSet(false));
  await p.waitForFunction(() => horse.ANIMALS_[0].slimG.p <= 0, null, { timeout: 180000 }); await p.waitForTimeout(300);
  const classicBack = await p.evaluate(() => { const A = horse.ANIMALS_[0]; return A.mesh.geometry.attributes.position === A.slimG.base.position; });
  ok(classicBack && Math.abs(await belly() - b0) < 1e-4, 'back to one horse: the classic body again');
  await p.evaluate(() => horse.pmSet(true)); await p.waitForFunction(() => horse.ANIMALS_[0].slimG.p >= 1, null, { timeout: 180000 });
  const herd = await p.evaluate(() => { document.getElementById('addHorse').click(); const A = horse.ANIMALS_[0], N = horse.ANIMALS_.filter(c => c.free)[0]; return !!N && N.mesh.geometry.attributes.position === A.slimG.base.position; });
  ok(herd, 'a free herd horse added while he is two-headed keeps the classic body');
  await p.evaluate(() => horse.pmSet(false));

  // ---------- Body = Slim ----------
  await p.evaluate(() => document.querySelector('[data-body="slim"]').click());
  await p.waitForFunction(() => window.horse && window.horse.BODY === 'slim', null, { timeout: 240000 }).catch(() => {}); await ready();
  const ui2 = await p.evaluate(() => ({ body: horse.BODY, saved: localStorage.getItem('horseTurnsBody'), on: [...document.querySelectorAll('[data-body].on')].map(b => b.dataset.body) }));
  ok(ui2.body === 'slim' && ui2.saved === 'slim' && ui2.on.join() === 'slim', `pressing Slim saves it and reloads into the slim body (${JSON.stringify(ui2)})`);
  const S = await measure(), f = v => v.toFixed(3);
  ok([0.25, 0, -0.2].every(x => Math.abs(S[x].top - C[x].top) <= 0.015), `topline unchanged within 1.5 cm (x 0.25 / 0 / -0.2: ${[0.25, 0, -0.2].map(x => f(S[x].top - C[x].top)).join(' / ')} m)`);
  ok(S[-0.2].depth < 0.6 * C[0.25].depth && S[-0.2].half < 0.6 * C[0.25].half, `waist (x -0.2): depth ${f(S[-0.2].depth)} / half width ${f(S[-0.2].half)} vs chest ${f(C[0.25].depth)} / ${f(C[0.25].half)} (< 60%)`);
  ok(S[0].depth < 0.75 * C[0.25].depth && S[0].half < 0.6 * C[0.25].half, `pushmi join (x 0): depth ${f(S[0].depth)} / half width ${f(S[0].half)} (< 75% / 60% of the chest)`);
  await p.evaluate(() => { horse.IDLE.auto = false; horse.pmSet(true); });
  await p.waitForFunction(() => horse.pmIdleOk && horse.pmIdleOk(), null, { timeout: 180000 }); await p.waitForTimeout(1500);
  const e2 = await earsOnly(); console.log('  ears only: ' + JSON.stringify(e2));
  ok(earOk(e2), 'Body Slim pushmi-pullyu: every ear stays on its head');
  await p.evaluate(() => horse.pmSet(false)); await p.waitForTimeout(1500);
  await p.evaluate(() => document.getElementById('tack').click());
  await p.waitForFunction(() => horse.riderCtx() && horse.riderCtx().legPts, null, { timeout: 240000 });
  const legs = await p.evaluate(() => horse.riderCtx().legPts.map(L => ({ knee: Math.abs(L.knee[2]), ank: Math.abs(L.ank[2]) })));
  ok(legs.every(L => L.ank >= L.knee - 1e-6), `rider's ankles not further in than his knees (${JSON.stringify(legs.map(L => [+L.knee.toFixed(3), +L.ank.toFixed(3)]))})`);
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  await p.evaluate(() => localStorage.removeItem('horseTurnsBody'));
  console.log(`\n${fails ? fails + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); await b.close(); process.exit(fails ? 1 : 0);
})();
