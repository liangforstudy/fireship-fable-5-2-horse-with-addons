// 1.7.10-Skin: faint leg edge at the gallop with very short gaps (0.5 m sliders). The top edge of each section's legs
// is sunk just under the one skin's tube; the tube blends between neighbouring sections' frames near each joint, so
// wherever that blend reaches under a leg (short gaps), the leg edge has to blend the same way or it pokes out when the
// sections tilt against each other in the gallop wave. Gallops (stepped at 60 fps) with 5 sections, every gap at the
// given length, and measures every frame how far each leg-edge vertex sits from where the tube's own frames carry the
// same point (mm). Also renders a close-up of the second section's legs to /tmp/legedge_<gap>.png.
// Needs index.html made from horse-skin.html (README sed lines, with `window.horse = { upd: updateHorse,`).
// Run: node legedge1.js [gaps, default 0.5,1.08]   (env SIDE=-1: picture from the other side)   Passes at max drift < 1 mm.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const {chromium} = require(PW);
const gaps = (process.argv[2] || '0.5,1.08').split(',').map(Number), T0 = Date.now();
(async () => {
  const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: 900, height: 600}}); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForFunction(() => window.horse, null, {timeout: 180000});
  await p.evaluate(() => document.getElementById('lp1').click());
  await p.waitForFunction(() => horse.LONG.n === 1 && horse.SKIN.built, null, {timeout: 300000});
  await p.waitForTimeout(3000);
  console.log('load + first section:', ((Date.now() - T0) / 1000).toFixed(1), 's');
  let fail = 0;
  for (const G of gaps) {
    const r = await p.evaluate(([G, SIDE]) => {
      window.requestAnimationFrame = () => 0; const h = horse, L = h.LONG, S = h.SKIN;
      for (const id of ['gFB', 'gBF', 'gFF', 'gBB']) { const e = document.getElementById(id); e.value = G; e.dispatchEvent(new Event('input')); }
      h.setLongCount(5); document.querySelector('[data-g="4"]').click();
      const J_CUT = -0.35;   // horse-skin.html J_CUT (where the body is opened up)
      const step = () => { h.upd(1 / 60); h.updLong(1 / 60); h.scene.updateMatrixWorld(true); };
      for (let i = 0; i < 120; i++) step();
      const sm = t => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
      let worst = 0, sum = 0, cnt = 0, inBlend = 0;
      const Mx = new h.camera.matrixWorld.constructor(), P = h.camera.position.clone(), Q = P.clone(), E = P.clone();
      for (let f = 0; f < 90; f++) {
        step();
        const A = S.A, n = L.n, last = A.length - 1;
        const frame = j => j === 0 ? S.holdF : j === n + 1 ? S.holdB : L.sections[j - 1][(L.sections[j - 1].kind || L.sections[j - 1].type)].bones[0];
        for (let k = 1; k <= n; k++) {
          const Sx = L.sections[k - 1], K = Sx[(Sx.kind || Sx.type)], m = K.meshes[0], g = m.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
          for (let v = 0; v < pos.count; v += 3) {
            // (1.7.11-Gait: front-type legs have 12 leg bones, his own front-leg chain)
            let wl = 0; for (let c = 0; c < 4; c++) { const i = si.getComponent(v, c), w = sw.getComponent(v, c); if (w > 0 && i >= 1 && i <= (K === Sx.F ? (K.bones.length > 12 ? 12 : 6) : 8)) wl += w; }
            if (wl > 0.001) continue;    // only the edge that rides the trunk
            P.fromBufferAttribute(pos, v); const X = P.x + A[k].T;
            Q.copy(P); m.applyBoneTransform(v, Q); Q.applyMatrix4(m.matrixWorld);   // where the leg edge is drawn
            // where the tube's frames carry this point (same weights as buildPiece)
            const sp = J_CUT - X; let w0 = 0, w1 = 1, w2 = 0;
            if (sp < A[k - 1].st[1]) { const st = A[k - 1].st, u = sm((sp - st[0]) / (st[1] - st[0])); w0 = 1 - u; w1 = u; }
            else if (k < last && sp > A[k].st[0]) { const st = A[k].st, u = sm((sp - st[0]) / (st[1] - st[0])); w1 = 1 - u; w2 = u; }
            if (w0 > 0.001 || w2 > 0.001) inBlend++;
            E.set(0, 0, 0);
            for (const [j, w] of [[k - 1, w0], [k, w1], [k + 1, w2]]) { if (w <= 0) continue;
              Mx.copy(frame(j).matrixWorld).multiply(new h.camera.matrixWorld.constructor().makeTranslation(A[k].T - A[j].T, 0, 0));
              E.addScaledVector(P.clone().applyMatrix4(Mx), w); }
            const d = Q.distanceTo(E) * 1000; worst = Math.max(worst, d); sum += d; cnt++;
          }
        }
      }
      // close-up of the 2nd section's legs from his left
      const K = L.sections[1][(L.sections[1].kind || L.sections[1].type)].group, c = K.getWorldPosition(P.clone()), yaw = K.rotation.y;
      h.controls.target.set(c.x + Math.cos(yaw) * 0.35, 1.0, c.z - Math.sin(yaw) * 0.35);
      const sd = SIDE; h.camera.position.set(h.controls.target.x - sd * Math.sin(yaw) * 1.6, 1.25, h.controls.target.z - sd * Math.cos(yaw) * 1.6);
      h.camera.lookAt(h.controls.target); h.renderer.render(h.scene, h.camera); h.renderer.render(h.scene, h.camera);
      return { worst: worst.toFixed(2), mean: (sum / Math.max(1, cnt)).toFixed(3), edge: cnt, inBlend, png: h.renderer.domElement.toDataURL('image/png') };
    }, [G, +(process.env.SIDE || 1)]);
    require('fs').writeFileSync(`/tmp/legedge_${G}.png`, Buffer.from(r.png.split(',')[1], 'base64'));
    const ok = +r.worst < 1; if (!ok) fail++;
    console.log(`gap ${G} m: leg edge vs tube, worst ${r.worst} mm, mean ${r.mean} mm over ${r.edge} vertex-frames (${r.inBlend} inside a frame blend) - ${ok ? 'ok' : 'FAIL'}`);
  }
  console.log(`${fail ? fail + ' FAILED' : 'all passed'}${errs.length ? ', script errors ' + errs.length : ''} - total ${((Date.now() - T0) / 1000).toFixed(1)} s`);
  await b.close(); process.exit(fail || errs.length ? 1 : 0);
})();
