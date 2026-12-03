// Long horse P0: leg order (F B F B rule) and the joins between the front, the sections and the moved hindquarters.
// Needs index.html made from long-horse-test.html (see README: same sed lines, file swapped).
// Prints the leg order for 1-6 added pairs in both odd modes, the topline height along the back (standing and at
// the gallop) with the biggest step between neighbouring samples, and saves side views to /tmp/long5_*.png.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const {chromium} = require(PW);
(async () => {
  const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: 1400, height: 600}}); p.on('pageerror', e => console.log('ERR', e.message));
  p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForFunction(() => window.horse, null, {timeout: 120000});
  // grow 1 section through the real button (builds shapes with the toast), then wait for it
  await p.evaluate(() => document.getElementById('lp1').click());
  await p.waitForFunction(() => horse.LONG.n === 1, null, {timeout: 120000});
  const order = await p.evaluate(() => {
    const h = horse, out = [];
    for (const odd of ['FBB', 'FFB']) { h.LONG.odd = odd; for (let n = 1; n <= 6; n++) out.push(`${odd} n=${n}: ${h.longOrder(n)}`); }
    h.LONG.odd = 'FBB'; return out;
  });
  console.log(order.join('\n'));
  const shot = async (name, side) => {
    await p.evaluate((side) => {
      const h = horse, E = h.LONG.end, s = h.state;
      const cx = (s.x + E.x) / 2, cz = (s.z + E.z) / 2, R = Math.hypot(s.x - E.x, s.z - E.z) / 2 + 1.6;
      h.controls.target.set(cx, 1.0, cz);
      if (side) h.camera.position.set(cx, 1.3, cz + R * 1.9); else h.camera.position.set(cx + R * 0.6, R * 0.9 + 1.5, cz + R * 1.1);
      h.controls.minDistance = 0; h.controls.maxDistance = 1e4; h.controls.update();
      h.renderer.render(h.scene, h.camera); h.renderer.render(h.scene, h.camera);   // twice: the first only updates skeletons when stepped by hand
    }, side);
    await p.screenshot({path: `/tmp/long5_${name}.png`});
  };
  const run = async (n, gait, frames, label, turn) => {
    const r = await p.evaluate(({n, gait, frames, turn}) => {
      window.requestAnimationFrame = () => 0;
      const h = horse, s = h.state; h.setLongCount(n);
      document.querySelector(`[data-g="${gait}"]`).click();
      for (let i = 0; i < frames; i++) { if (turn && i === 60) document.getElementById('tL').click(); h.upd(1 / 60); h.updLong(1 / 60); }
      h.scene.updateMatrixWorld(true);
      // topline: drop rays straight down every 5 cm along the line through the middle of the body
      // every visible body part (horse, sections, joins); spheres widened so posed skinned meshes aren't skipped
      const meshes = [], seen = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
      h.scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && seen(o) && (o.geometry.attributes.position.count > 3000 || o.userData.skinPiece) && o.geometry.attributes.color) meshes.push(o); });
      const saved = meshes.map(m => m.boundingSphere); meshes.forEach(m => { if (m.isSkinnedMesh) m.boundingSphere = new THREE_.Sphere(new THREE_.Vector3(), 1e4); });
      const rc = new THREE_.Raycaster(), prof = [];
      const c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
      // walk from the withers back along the recorded path, then down the hips piece
      const P = h.LONG.path, pts = [];
      for (let x = 0.2; x > -0.45; x -= 0.05) pts.push([s.x + c * x, s.z - sn * x]);
      let acc = 0; pts.push([P[0][0], P[0][1]]);
      for (let i = 1; i < P.length && acc < n * 0.78; i++) { const d = Math.hypot(P[i][0] - P[i-1][0], P[i][1] - P[i-1][1]); acc += d; if (Math.hypot(P[i][0] - pts[pts.length-1][0], P[i][1] - pts[pts.length-1][1]) >= 0.05) pts.push([P[i][0], P[i][1]]); }
      const E = h.LONG.end, ec = Math.cos(E.yaw), es = Math.sin(E.yaw);
      for (let x = 0.05; x <= 0.36; x += 0.05) pts.push([E.x - ec * x, E.z + es * x]);   // on to the top of the croup
      for (const [x, z] of pts) {
        rc.set(new THREE_.Vector3(x, 3, z), new THREE_.Vector3(0, -1, 0));
        const hit = rc.intersectObjects(meshes, false).find(i => i.point.y > 0.7); prof.push(hit ? +hit.point.y.toFixed(3) : null);
      }
      meshes.forEach((m, i) => { if (m.isSkinnedMesh) m.boundingSphere = saved[i]; });
      let maxStep = 0, at = -1, gaps = 0;
      for (let i = 1; i < prof.length; i++) { if (prof[i] == null || prof[i - 1] == null) { gaps++; continue; } const d = Math.abs(prof[i] - prof[i - 1]); if (d > maxStep) { maxStep = d; at = i; } }
      return {prof, maxStep: +maxStep.toFixed(3), at, gaps, order: h.longOrder(n), hipsDist: +Math.hypot(s.x - E.x, s.z - E.z).toFixed(2)};
    }, {n, gait, frames, turn});
    console.log(`${label}: order ${r.order}, max topline step ${r.maxStep} m at sample ${r.at}/${r.prof.length}, gaps ${r.gaps}, hips ${r.hipsDist} m behind`);
    console.log('  topline: ' + r.prof.map(v => v == null ? '-' : v.toFixed(2)).join(' '));
    return r;
  };
  await p.evaluate(async () => { window.THREE_ = await import('/node_modules/three/build/three.module.js'); });
  await run(2, 0, 30, 'stand, 2 added (F B F B)'); await shot('stand2_side', true); await shot('stand2', false);
  await run(3, 0, 30, 'stand, 3 added (F B B)'); await shot('stand3_side', true);
  await run(4, 4, 400, 'gallop, 4 added'); await shot('gallop4_side', true); await shot('gallop4', false);
  await run(4, 2, 300, 'trot turn, 4 added', true); await shot('turn4', false);
  await b.close();
})();
