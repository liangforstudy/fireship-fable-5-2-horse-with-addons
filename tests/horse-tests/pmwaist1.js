// pmwaist1.js - pushmi-waist-fix.html (2.0.04-Waist): the two-legged pushmi-pullyu's waist.
// Bug (2026-12-16, docs/look/pushmi-two-leg-waist-overlap-2026-12-16.png): squeezed past the closest point, each half's
// trunk reached past the join, so both coats fought in a box at his waist. For a few squeeze amounts (legs part way in,
// all the way in) each half's body is drawn ALONE on black from the side, and the test counts its pixels on the OTHER
// half's side of the join (more than 2 cm past it), above 1.05 m (the standing pair's leg comes down under the join on purpose). Before the fix: ~20% of
// the half's pixels; now: under 1% (only the top of the standing pair's slid leg, which is leg skin and not cut).
//   node pmwaist1.js [page]   (default ../../pushmi-waist-fix.html). Pictures: /tmp/pmwaist1-<squeeze>-<half>.png. ~2 min.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const fs = require('fs'), path = require('path');
const page = path.resolve(__dirname, process.argv[2] || '../../pushmi-waist-fix.html');
const SERVE = process.env.SERVE_DIR || '/tmp/t', PORT = process.env.PORT || 8765;
fs.writeFileSync(path.join(SERVE, 'pmwaist1.html'), fs.readFileSync(page, 'utf8')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/'));
let fails = 0; const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

(async () => {
  const T0 = Date.now();
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const qk of [0.45, 0.7]) {
    const p = await b.newPage({ viewport: { width: 1000, height: 700 } });
    p.on('pageerror', e => { console.log('PAGEERR', e.message); fails++; });
    await p.goto(`http://localhost:${PORT}/pmwaist1.html`);
    await p.waitForFunction(() => window.horse && window.horse.bodyMesh, null, { timeout: 300000 });
    await p.waitForTimeout(2000);
    await p.evaluate(() => window.horse.pmSet(true)); await p.waitForTimeout(6000);
    await p.evaluate(qk => { const A = window.horse.PLAYER.animal; setInterval(() => { A.pm.W = A.pm.Wmax; A.pm.K = A.pm.Wmax + 0.52 * qk; }, 5); }, qk);
    await p.waitForTimeout(20000);   // legs finish going in, the standing pair walks in under his middle
    for (const half of ['front', 'back']) {
      const r = await p.evaluate(half => {
        const H = window.horse, A = H.PLAYER.animal, R = H.renderer, S = H.scene, C = H.camera, T = H.camera.position.constructor;
        const me = half === 'front' ? A.mesh : A.dup.mesh;
        const join = A.pm.pW.clone(), fwd = A.pm.nW.clone();   // the join plane in the world (pmPlanes)
        const side = new T(0, 0, 1).transformDirection(A.group.matrixWorld);
        const cam = C.clone(); cam.position.copy(join).addScaledVector(side, 5.5); cam.lookAt(join); cam.aspect = R.domElement.width / R.domElement.height; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
        const vis = []; S.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.visible && o !== me) { vis.push(o); o.visible = false; } });
        const bg = S.background, fog = S.fog; S.background = null; S.fog = null; R.setClearColor(0x000000, 1);
        R.render(S, cam);
        const gl = R.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const url = R.domElement.toDataURL('image/png');
        for (const o of vis) o.visible = true; S.background = bg; S.fog = fog;
        // the join, and 2 cm past it toward the other half, on screen
        // the join plane contains the camera's line of sight, so it is a line on screen: through the join and along u
        // (it tips a little with his sink / tilt). Count pixels on the other half's side, 2 cm past it
        const P2 = v => { const q = v.clone().project(cam); return [(q.x * 0.5 + 0.5) * w, (q.y * 0.5 + 0.5) * h]; };
        const dir = half === 'front' ? -1 : 1;   // the front half (his) must stay ahead of the join: nothing behind it
        const u = new T().crossVectors(fwd, side).normalize(), a = P2(join.clone().addScaledVector(fwd, dir * 0.02));
        const b2 = P2(join.clone().addScaledVector(fwd, dir * 0.02).add(u)), far = P2(join.clone().addScaledVector(fwd, dir));
        const cr = (x, y) => (b2[0] - a[0]) * (y - a[1]) - (b2[1] - a[1]) * (x - a[0]), sgn = Math.sign(cr(far[0], far[1]));
        const yq = join.clone(); yq.y = 1.05; const yLeg = P2(yq)[1];   // trunk only: the standing pair (leg and elbow, up to ~1 m) comes down under the join on purpose
        let over = 0, body = 0;
        for (let y = Math.floor(yLeg); y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (px[i] + px[i + 1] + px[i + 2] < 12) continue; body++; if (cr(x, y) * sgn > 0) over++; }
        return { over, body, url };
      }, half);
      fs.writeFileSync(`/tmp/pmwaist1-${qk}-${half}.png`, Buffer.from(r.url.split(',')[1], 'base64'));
      ok(r.body > 5000 && r.over < r.body * 0.01, `squeeze ${qk}, ${half} half drawn alone: ${r.over} trunk pixels past the join (of ${r.body})`);
    }
    await p.close();
  }
  console.log(fails ? `${fails} FAILED` : 'all passed', `- ${((Date.now() - T0) / 1000).toFixed(1)} s`);
  await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
