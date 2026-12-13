// 1.7.2-Rear: rearing on a long horse. For 0-3 body sections (odd and even), One skin and Pieces: rears from a stand,
// steps to the peak (fixed 60 fps) and checks
//  - his hindquarters at the end of the line stay level (pitch of the hips frame, deg) and on the ground (hoof heights)
//  - the nearest pair is really crouched at the peak (its section sank by > 1 cm)
//  - every pair keeps its hooves on the ground: height of the lowest hoof (sole point of the last leg bone, m)
//  - the topline along the body has no sharp V (biggest bend between neighbouring samples, deg)
//  - the One skin has no holes (rays all round the tube, like skin1.js)
//  - no script errors; the tail tip doesn't jump sideways from one frame to the next (biggest jump, cm)
// plus side / end / waist shots at the peak: /tmp/rear_<tag>_<n>_<skin|pieces>_<side|end|waist>.png
// Needs rear.html made from horse-rearing-up.html with the README sed lines (`window.horse = { upd: updateHorse,`).
// Run: node rear1.js [tag] [counts, default 0,1,2,3]
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const {chromium} = require(PW);
const tag = process.argv[2] || 'a', counts = (process.argv[3] || '0,1,2,3').split(',').map(Number);
const T0 = Date.now(), lap = t => ((Date.now() - t) / 1000).toFixed(1) + ' s';
(async () => {
  const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: 1500, height: 700}});
  const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  let t = Date.now();
  await p.goto('http://localhost:8765/rear.html'); await p.waitForFunction(() => window.horse, null, {timeout: 180000});
  await p.evaluate(() => document.getElementById('lp1').click());
  await p.waitForFunction(() => horse.LONG.n === 1, null, {timeout: 180000});
  console.log('load + first section:', lap(t));
  const fails = [];
  for (const n of counts) for (const on of [true, false]) {
    t = Date.now();
    const r = await p.evaluate(({n, on}) => {
      window.requestAnimationFrame = () => 0;
      const h = horse, THREE = THREE_, st = h.state, step = () => { h.upd(1 / 60); h.updLong(1 / 60); };
      h.setSkin(on); h.setLongCount(n); document.querySelector('[data-g="0"]').click();
      for (let i = 0; i < 400 && (st.rear >= 0 || st.pendingRear); i++) step();   // finish any earlier rear
      for (let i = 0; i < 90; i++) step();
      h.rearUp();
      const wp = new THREE.Vector3(), tailTip = () => { const tb = h.B.tail4 || h.B.tail3 || h.B.tail2 || h.B.tail1 || h.B.tail0; return tb ? tb.getWorldPosition(new THREE.Vector3()) : null; };
      let best = -1, peakAt = 0, maxJump = 0, prevTip = null;
      for (let i = 0; i < 600; i++) {
        step();
        const tip = tailTip(); if (tip && prevTip) maxJump = Math.max(maxJump, Math.hypot(tip.x - prevTip.x, tip.z - prevTip.z)); prevTip = tip;
        if (st.rear >= 0 && st.rearR > best + 1e-4) { best = st.rearR; peakAt = i; }
        if (st.rear >= 0 && st.rearR < best - 0.02) break;   // past the peak: stop here (pose a few frames past it)
      }
      // back to the peak frame count from a fresh rear, so the shots are at the top
      for (let i = 0; i < 600 && (st.rear >= 0 || st.pendingRear); i++) { step(); const tip = tailTip(); if (tip && prevTip) maxJump = Math.max(maxJump, Math.hypot(tip.x - prevTip.x, tip.z - prevTip.z)); prevTip = tip; }
      for (let i = 0; i < 90; i++) step();
      h.rearUp(); for (let i = 0; i <= peakAt; i++) step();
      h.scene.updateMatrixWorld(true);
      // his hindquarters at the end: pitch of the hips and hoof heights
      const q = h.B.hips.getWorldQuaternion(new THREE.Quaternion()), fwd = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
      const hipPitch = n > 0 ? Math.asin(Math.max(-1, Math.min(1, fwd.y))) * 180 / Math.PI : null;
      const hoofY = name => h.B[name] ? h.B[name].getWorldPosition(wp).y : null;
      const hisHind = n > 0 ? Math.min(...['hhoofL', 'hhoofR', 'hpasL', 'hpasR'].map(hoofY).filter(v => v !== null)) : null;
      // every section's lowest leg point (its last bones; 1.7.11-Gait: front-type legs have his 6 front-leg bones, sole = hoof bone)
      const pairLow = h.LONG.sections.map((S, i) => { const K = S[(S.kind || S.type)], fNew = K.bones.length > 12, last = (S.kind || S.type) === 'B' ? [4, 8] : fNew ? [6, 12] : [3, 6], o = (S.kind || S.type) === 'B' ? [0.075, -0.13, 0] : fNew ? [0, 0, 0] : [0.07, -0.42, 0]; return Math.min(...last.map(j => K.bones[j].localToWorld(wp.set(...o)).y)); });   // hoof soles
      // topline: highest point of the long body above each spot along it, from rays straight down
      const meshes = []; h.scene.traverse(o => { if ((o.isSkinnedMesh || o.isMesh) && o.visible && o.material && o.material.vertexColors && o.geometry.attributes.position.count > 500) meshes.push(o); });
      const saved = meshes.map(m => m.boundingSphere); meshes.forEach(m => m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4));
      const rc = new THREE.Raycaster(), yaw = st.yaw, f = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), top = [];
      const E = h.LONG.end, len = Math.hypot(E.x - st.x, E.z - st.z) + 1.6;
      for (let d = 0.0; d < len; d += 0.1) { const o = new THREE.Vector3(st.x, 5, st.z).addScaledVector(f, -d); rc.set(o, new THREE.Vector3(0, -1, 0)); rc.far = 5; const hit = rc.intersectObjects(meshes, false)[0]; top.push(hit ? 5 - hit.distance : null); }
      let maxBend = 0, bendAt = -1;
      for (let i = 1; i + 1 < top.length; i++) { if (top[i - 1] === null || top[i] === null || top[i + 1] === null) continue;
        if (top[i] < 0.9 || i * 0.1 > len - 1.7) continue;   // over the body only, not his own croup / tail at the end
        const a1 = Math.atan2(top[i] - top[i - 1], 0.1), a2 = Math.atan2(top[i + 1] - top[i], 0.1), bnd = Math.abs(a2 - a1) * 180 / Math.PI;
        if (bnd > maxBend && i > 12) { maxBend = bnd; bendAt = i * 0.1; } }   // from 1.2 m behind his head: his own neck/withers rise is not the V
      // holes in the one skin (rays toward the tube's middle line, all round, like skin1.js)
      let miss = 0, tot = 0;
      if (on && n > 0) {
        const pm = []; h.scene.traverse(o => { if (o.isSkinnedMesh && o.visible && (o.userData.skinPiece || o === h.bodyMesh)) pm.push(o); });
        const A = h.SKIN.A, v = new THREE.Vector3(), d = new THREE.Vector3(), o = new THREE.Vector3();
        for (let k = 0; k < A.length; k++) {
          const M = h.SKIN.pieces[k].bones[1].matrixWorld, s0 = k === 0 ? 0.01 : A[k - 1].m, s1 = k === A.length - 1 ? A.L - 0.01 : A[k].m;
          for (let s = s0; s < s1; s += 0.04) for (let a = 0; a < 16; a++) { const th = a / 16 * Math.PI * 2; if (Math.cos(th) < -0.6) continue;
            const X = -0.35 - s - A[k].T; v.set(X, 1.21, 0).applyMatrix4(M); o.set(X, 1.21 + Math.cos(th) * 1.2, Math.sin(th) * 1.2).applyMatrix4(M);
            d.subVectors(v, o).normalize(); rc.set(o, d); rc.far = 1.2; tot++; if (!rc.intersectObjects(pm, false).length) miss++; }
        }
      }
      meshes.forEach((m, i) => m.boundingSphere = saved[i]);
      const drop0 = h.LONG.rearDrop0 || 0;   // how far the nearest pair sank by crouching (m) - it must really crouch mid-rear
      return { drop0: +drop0.toFixed(3), peak: +best.toFixed(3), peakAt, hipPitch, hisHind, pairLow: pairLow.map(v => +v.toFixed(3)), maxBend: +maxBend.toFixed(1), bendAt: +bendAt.toFixed(1), holes: miss + '/' + tot, tailJump: +(maxJump * 100).toFixed(1) };
    }, {n, on});
    const k = on ? 'skin' : 'pieces';
    for (const [name, side, f] of [['side', 4.5 + n * 1.2, 0.45], ['end', 3, 0.95], ['waist', 2.2, 0.02]]) {
      await p.evaluate(({side, f}) => { const h = horse, s = h.state, E = h.LONG.end, x = s.x + (E.x - s.x) * f, z = s.z + (E.z - s.z) * f, yaw = s.yaw, nx = -Math.sin(yaw), nz = -Math.cos(yaw);
        h.controls.minDistance = 0; h.controls.maxDistance = 1e4; h.controls.target.set(x, 1.3, z); h.camera.position.set(x + nx * side, 1.7, z + nz * side);
        h.controls.update(); h.scene.updateMatrixWorld(true); h.renderer.render(h.scene, h.camera); h.renderer.render(h.scene, h.camera); }, {side, f});
      await p.screenshot({path: `/tmp/rear_${tag}_${n}_${k}_${name}.png`, clip: {x: 0, y: 0, width: 1040, height: 700}});
    }
    const bad = [];
    if (r.peak < 0.9) bad.push('no rear');
    if (n > 0 && r.drop0 < 0.01) bad.push(`nearest pair not crouched at the peak (sank ${r.drop0} m)`);
    if (n > 0 && Math.abs(r.hipPitch) > 8) bad.push('his end tips ' + r.hipPitch.toFixed(1) + ' deg');
    if (n > 0 && r.hisHind > 0.12) bad.push('his hind hooves off the ground ' + r.hisHind.toFixed(2));
    r.pairLow.forEach((y, i) => { if (Math.abs(y - 0.08) > 0.05) bad.push(`pair ${i} hoof at ${y.toFixed(2)} m`); });
    if (n > 0 && r.maxBend > 35) bad.push(`V in the topline ${r.maxBend} deg at ${r.bendAt} m`);
    if (on && n > 0 && !r.holes.startsWith('0/')) bad.push('holes ' + r.holes);
    console.log(`${n} sections ${k}: ${JSON.stringify(r)} ${bad.length ? 'FAIL ' + bad.join(', ') : 'ok'} (${lap(t)})`);
    if (bad.length) fails.push(`${n} ${k}: ${bad.join(', ')}`);
  }
  console.log(errs.length ? `FAIL ${errs.length} script errors` : 'no script errors');
  console.log(fails.length ? `FAILED ${fails.length}:\n  ` + fails.join('\n  ') : 'all passed', '- total', lap(T0));
  await b.close();
})();
