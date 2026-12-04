// 1.7.9-Rider: saddle on the back. With the rider on, steps the page at a fixed 60 fps through stand, walk, trot,
// canter, gallop, steering turns, the 90 / 180 / Spook buttons and Giddy up!, for 0 / 1 / 3 body sections, and
// every 2nd frame measures, in the saddle's own frame, the horse's skin under the saddle footprint against the
// underside of the pad + seat:
//   sink  = how far the skin rises above the saddle's underside (mm, the saddle sinking into the body)
//   float = how far the underside hangs above the skin (mm, a gap under the saddle)
//   poke  = how far the skin rises above the saddle's TOP (mm, the back showing through the saddle; must be <= 0)
// Grid: x -0.26..0.26 m (along the back), z 0 / +-0.06 / +-0.12 m. A cell counts only where the saddle covers it.
// Pass: sink <= 4 mm and float <= 6 mm everywhere, all scenarios (worst cell, worst frame).
// Needs index.html (README sed lines, `upd: updateHorse`) on :8765. Run: node saddle1.js [page, default index.html] [counts 0,1,3]
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const page = process.argv[2] || 'index.html', counts = (process.argv[3] || '0,1,3').split(',').map(Number);
const SINK = +(process.env.SINK || 4), FLOAT = +(process.env.FLOAT || 6);
const T0 = Date.now(), lap = t => ((Date.now() - t) / 1000).toFixed(1) + ' s';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 600 } });
  const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  let t = Date.now();
  await p.goto('http://localhost:8765/' + page); await p.waitForFunction(() => window.horse, null, { timeout: 180000 });
  await p.evaluate(() => document.getElementById('tack').click());
  await p.waitForFunction(() => horse.riderRoot() && !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 });
  await p.evaluate(() => document.getElementById('lp1').click());
  await p.waitForFunction(() => horse.LONG.n === 1 && !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 });
  await p.waitForTimeout(800);
  console.log('load + rider + first section:', lap(t));
  let fails = 0;
  const rows = [];
  for (const n of counts) {
    t = Date.now();
    const r = await p.evaluate(n => {
      window.requestAnimationFrame = () => 0;
      const h = horse, THREE = THREE_, st = h.state, C = h.riderCtx(), tack = h.riderRoot().parent;
      const step = () => { h.upd(1 / 60); h.updLong(1 / 60); };
      const click = id => document.getElementById(id).click(), gait = g => document.querySelector(`[data-g="${g}"]`).click();
      h.setLongCount(n); gait(0); st.steer = 0;
      for (let i = 0; i < 400 && (st.rear >= 0 || st.pendingRear); i++) step();
      for (let i = 0; i < 120; i++) step();
      h.scene.updateMatrixWorld(true);
      // grid in the saddle frame; x/z as in the horse's rest coords (tack local = rest - REST.body)
      const o0 = C.P(0, 0, 0), GX = [], GZ = [0, 0.06, -0.06, 0.12, -0.12], HW = 0.02;
      for (let x = -0.26; x <= 0.2601; x += 0.04) GX.push(+x.toFixed(2));
      // the saddle is rigid in its frame: top and underside of pad + seat + pommel + cantle per cell, by rays
      const seat = tack.children.filter(c => c.isMesh && c.geometry.type === 'SphereGeometry');
      const rc = new THREE.Raycaster(), lo = new THREE.Vector3(), wo = new THREE.Vector3(), wd = new THREE.Vector3();
      const down = new THREE.Vector3(0, -1, 0).transformDirection(tack.matrixWorld), up = down.clone().negate();
      const cellTop = [], cellBot = [];
      for (const z of GZ) for (const x of GX) {
        lo.set(x + o0.x, C.T + 0.5 + o0.y, z); wo.copy(lo); tack.localToWorld(wo); rc.set(wo, down); rc.far = 2;
        const ht = rc.intersectObjects(seat, false)[0];
        lo.set(x + o0.x, C.T - 0.5 + o0.y, z); wo.copy(lo); tack.localToWorld(wo); rc.set(wo, up);
        const hb = rc.intersectObjects(seat, false)[0];
        cellTop.push(ht ? tack.worldToLocal(ht.point.clone()).y - o0.y : null);
        cellBot.push(hb ? tack.worldToLocal(hb.point.clone()).y - o0.y : null);
      }
      // the body's skin meshes, and the vertices that lie under the saddle (picked once, while standing)
      const under = o => { for (let q = o; q; q = q.parent) { if (q === tack) return true; if (!q.visible) return true; } return false; };
      const meshes = []; h.scene.traverse(o => { if (o.isSkinnedMesh && o.material && o.material.vertexColors && !o.geometry.attributes.hair && o.geometry.attributes.position.count > 500 && !under(o)) meshes.push(o); });
      const v = new THREE.Vector3(), picks = [];
      for (const m of meshes) { const pos = m.geometry.attributes.position, ids = [];
        for (let i = 0; i < pos.count; i++) { m.getVertexPosition(i, v); m.localToWorld(v); tack.worldToLocal(v); v.sub(o0);
          if (Math.abs(v.x) < 0.32 && Math.abs(v.z) < 0.16 && v.y > C.T - 0.2 && v.y < C.T + 0.2) ids.push(i); }
        if (ids.length) picks.push({ m, ids }); }
      const nv = picks.reduce((a, q) => a + q.ids.length, 0);
      const W = { sink: -1e9, float: -1e9, poke: -1e9 }, at = {};
      const measure = label => {
        h.scene.updateMatrixWorld(true);
        const sk = new Float32Array(GX.length * GZ.length).fill(-1e9);
        for (const { m, ids } of picks) for (const i of ids) { m.getVertexPosition(i, v); m.localToWorld(v); tack.worldToLocal(v); v.sub(o0);
          const ix = Math.round((v.x - GX[0]) / 0.04); if (ix < 0 || ix >= GX.length || Math.abs(v.x - GX[ix]) > HW) continue;
          for (let k = 0; k < GZ.length; k++) if (Math.abs(v.z - GZ[k]) <= HW) { const c = k * GX.length + ix; if (v.y > sk[c]) sk[c] = v.y; } }
        let s = -1e9, f = -1e9, pk = -1e9, sAt = '', fAt = '';
        for (let c = 0; c < sk.length; c++) { if (cellBot[c] === null || sk[c] < -1e8) continue;
          const d = sk[c] - cellBot[c]; const cell = `x${GX[c % GX.length]} z${GZ[Math.floor(c / GX.length)]}`;
          if (d > s) { s = d; sAt = cell; } if (-d > f) { f = -d; fAt = cell; } pk = Math.max(pk, sk[c] - cellTop[c]); }
        const L = label;
        if (!at[L]) at[L] = { sink: -1e9, float: -1e9, poke: -1e9 };
        if (s > at[L].sink) { at[L].sink = s; at[L].sAt = sAt; } if (f > at[L].float) { at[L].float = f; at[L].fAt = fAt; } at[L].poke = Math.max(at[L].poke, pk);
        W.sink = Math.max(W.sink, s); W.float = Math.max(W.float, f); W.poke = Math.max(W.poke, pk);
      };
      const run = (label, frames, every = 2, pre = () => {}) => { pre(); for (let i = 0; i < frames; i++) { step(); if (i % every === 0) measure(label); } };
      run('stand', 60);
      run('walk', 240, 2, () => gait(1));
      run('trot', 240, 2, () => gait(2));
      run('canter', 240, 2, () => gait(3));
      run('gallop', 300, 2, () => gait(4));
      run('gallop turn', 180, 2, () => { st.steer = 1; });
      run('walk turn', 240, 2, () => { st.steer = 0; gait(1); for (let i = 0; i < 60; i++) step(); st.steer = -1; });
      run('trot 180', 200, 2, () => { st.steer = 0; gait(2); for (let i = 0; i < 90; i++) step(); click('tU'); });
      run('90', 150, 2, () => { gait(1); for (let i = 0; i < 60; i++) step(); click('tL'); });
      run('spook', 200, 2, () => { gait(0); for (let i = 0; i < 150; i++) step(); click('tK'); });
      run('giddy up', 300, 2, () => { st.steer = 0; gait(0); for (let i = 0; i < 400 && (st.rear >= 0 || st.pendingRear || st.v > 0.05); i++) step(); for (let i = 0; i < 60; i++) step(); h.rearUp(); });
      const mm = x => +(x * 1000).toFixed(1), out = {};
      for (const k in at) out[k] = { sink: mm(at[k].sink), sAt: at[k].sAt, float: mm(at[k].float), fAt: at[k].fAt, poke: mm(at[k].poke) };
      return { nv, meshes: picks.length, W: { sink: mm(W.sink), float: mm(W.float), poke: mm(W.poke) }, out };
    }, n);
    console.log(`\n== ${n} sections (${r.nv} skin vertices under the saddle, ${r.meshes} meshes) - ${lap(t)}`);
    for (const k in r.out) { const o = r.out[k]; console.log(`  ${k.padEnd(12)} sink ${String(o.sink).padStart(6)} mm (${o.sAt})  float ${String(o.float).padStart(6)} mm (${o.fAt})  poke ${o.poke} mm`); }
    const ok = r.W.sink <= SINK && r.W.float <= FLOAT && r.W.poke <= 0;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${n} sections: worst sink ${r.W.sink} mm (<= ${SINK}), float ${r.W.float} mm (<= ${FLOAT}), poke ${r.W.poke} mm (<= 0)`);
    if (!ok) fails++;
    rows.push([n, r.W]);
  }
  if (errs.length) { console.log('FAIL script errors:', errs.length); fails++; }
  console.log(`\n${fails ? 'FAIL' : 'PASS'} saddle1 - total ${lap(T0)}`);
  await b.close(); process.exit(fails ? 1 : 0);
})();
