// 1.7-Skin continuous skin: build times, no script errors, triangle counts, and close-ups of every join along a
// long horse (his front, between sections, his hindquarters) standing / walking / galloping / turning, with
// Body = One skin and Pieces side by side. Also checks the skin has no holes: rays fired at the body from all round
// along its length must all hit it.
// Needs index.html made from horse-skin.html (README sed lines, with `window.horse = { upd: updateHorse,`).
// Run: node skin1.js [tag]   -> /tmp/skin_<tag>_*.png
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const {chromium} = require(PW);
const tag = process.argv[2] || 'a', T0 = Date.now(), lap = (t) => ((Date.now() - t) / 1000).toFixed(1) + ' s';
(async () => {
  const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: 900, height: 560}});
  const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  p.on('console', m => { const t = m.text(); if (m.type() === 'error' || /built in/.test(t)) console.log(m.type(), t.slice(0, 300)); });
  let t = Date.now();
  await p.goto('http://localhost:8765/index.html'); await p.waitForFunction(() => window.horse, null, {timeout: 180000});
  await p.evaluate(() => document.getElementById('lp1').click());
  await p.waitForFunction(() => horse.LONG.n === 1, null, {timeout: 180000});
  console.log('load + first section:', lap(t));
  const pose = (n, g, frames, turn) => p.evaluate(({n, g, frames, turn}) => {
    window.requestAnimationFrame = () => 0; const h = horse; h.setLongCount(n);
    document.querySelector(`[data-g="${g}"]`).click();
    for (let i = 0; i < frames; i++) { if (turn && i === 40) document.getElementById('tL').click(); h.upd(1 / 60); h.updLong(1 / 60); }
  }, {n, g, frames, turn});
  const shot = async (name, f, side) => {
    await p.evaluate(({f, side}) => {
      const h = horse, s = h.state, E = h.LONG.end, x = s.x + (E.x - s.x) * f, z = s.z + (E.z - s.z) * f, yaw = s.yaw;
      // look at the body side-on from his left (or from above-behind)
      const nx = -Math.sin(yaw), nz = -Math.cos(yaw);
      h.controls.minDistance = 0; h.controls.maxDistance = 1e4; h.controls.target.set(x, 1.15, z);
      if (side === 'top') h.camera.position.set(x + nx * 0.9, 2.9, z + nz * 0.9); else h.camera.position.set(x + nx * side, 1.45, z + nz * side);
      h.controls.update(); h.scene.updateMatrixWorld(true); h.renderer.render(h.scene, h.camera); h.renderer.render(h.scene, h.camera);
    }, {f, side});
    await p.screenshot({path: `/tmp/skin_${tag}_${name}.png`});
  };
  // holes: rays from outside toward the body's middle line, all round, every 4 cm along the tube; count misses
  const holes = () => p.evaluate(() => {
    const h = horse, THREE = THREE_, rc = new THREE.Raycaster(), meshes = [];
    h.scene.updateMatrixWorld(true);
    h.scene.traverse(o => { if (o.isSkinnedMesh && o.visible && (o.userData.skinPiece || o === h.bodyMesh)) meshes.push(o); });
    const saved = meshes.map(m => m.boundingSphere); meshes.forEach(m => m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4));
    let miss = 0, tot = 0; const A = h.SKIN.A, L = A.L, P = h.LONG.path;
    // point on the body line at distance s behind the cut, from the anchors' frames
    const fr = (k) => h.SKIN.pieces[k].bones[1].matrixWorld, v = new THREE.Vector3(), d = new THREE.Vector3(), o = new THREE.Vector3();
    for (let k = 0; k < A.length; k++) {
      const s0 = k === 0 ? 0.01 : A[k - 1].m, s1 = k === A.length - 1 ? L - 0.01 : A[k].m;
      for (let s = s0; s < s1; s += 0.04) for (let a = 0; a < 16; a++) {
        const th = a / 16 * Math.PI * 2; if (Math.cos(th) < -0.6) continue;   // skip straight up from below (legs in the way)
        const X = -0.35 - s - A[k].T; v.set(X, 1.21, 0).applyMatrix4(fr(k)); o.set(X, 1.21 + Math.cos(th) * 1.2, Math.sin(th) * 1.2).applyMatrix4(fr(k));
        d.subVectors(v, o).normalize(); rc.set(o, d); rc.far = 1.2;
        tot++; if (!rc.intersectObjects(meshes, false).length) miss++;
      }
    }
    meshes.forEach((m, i) => m.boundingSphere = saved[i]);
    return {miss, tot};
  });
  t = Date.now();
  const info = await p.evaluate(() => { const h = horse; return { skinMs: h.SKIN.ms, pieces: h.SKIN.pieces.length, cache: h.SKIN.cache.size,
    tris: h.SKIN.pieces.map(q => q.meshes.map(m => m.geometry.index.count / 3).join('/')).slice(0, 3),
    legs: Object.entries(h.SKIN.legs).map(([k, l]) => k + ' ' + l.map(x => x.tris).join('/')), ext: h.SKIN.legExt }; });
  console.log('skin info', JSON.stringify(info));
  for (const [g, fr, name, turn] of [[0, 30, 'stand'], [1, 200, 'walk'], [4, 300, 'gallop'], [2, 240, 'turn', true]]) {
    await pose(3, g, fr, turn);
    const hl = await holes(); console.log(`${name}: holes ${hl.miss}/${hl.tot}`);
    for (const on of [true, false]) {
      await p.evaluate(on => { horse.setSkin(on); horse.updLong(1 / 60); }, on);
      const k = on ? 'skin' : 'pieces';
      await shot(`${name}_${k}_side`, 0.5, 6);
      if (name === 'stand' || name === 'gallop') for (const [v, f] of [['front', 0.12], ['mid', 0.5], ['end', 0.9]]) await shot(`${name}_${k}_${v}`, f, 2.0);
    }
    await p.evaluate(() => horse.setSkin(true));
  }
  console.log('poses + shots:', lap(t));
  console.log(errs.length ? `FAIL ${errs.length} errors` : 'no script errors', '- total', lap(T0));
  await b.close();
})();
