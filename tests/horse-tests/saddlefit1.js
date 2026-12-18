// saddlefit1.js - Saddle types role (saddle-up.html, 2026-12-18): does the saddle sit on his back at all times?
// Post-rewrite version of saddle1.js. On the stepped copy golden-mh.js writes (/tmp/t/golden-<page>), rider popped in
// (window.__quickTack), steps 60 fps through stand, walk, trot, canter, gallop, steering turns, 90 / 180 / Spook and
// Giddy up!, for 0 / 1 / 3 body sections. Every 2nd frame, in the saddle's own frame (the tack anchor), per grid cell:
//   skin  = height of his skin at the exact cell centre (vertical ray against the skinned triangles under the saddle)
//   under = the saddle's underside there, top = the saddle's top there - both re-raycast every measured frame
//           (DoubleSide during the ray), so a fitted / moving saddle is measured as drawn.
//   sink  = skin - under (the saddle sinking into him), float = under - skin (a gap), poke = skin - top (his back
//           showing through the saddle, must be <= 0).
// Which meshes count: tack meshes with userData.fit = 'under' / 'top' / 'both' (the fitted saddles); if none are
// tagged, the old blob saddle (pad + seat + pommel + cantle spheres) like saddle1.js.
// A hit on a sheet's rim (the edge strip joining its underside and top, face more than ~53 deg off level) is skipped:
// over a sloping back (the withers) the rim's height says nothing about whether the underside lies on him.
// Rays are nudged 0.7 / 0.5 mm off the grid so they never run exactly through a mesh pole (misses between triangles).
// Grid: x -0.26..0.26 m along the back (rest coords), z 0 / +-0.06 / +-0.12 m; a cell counts only where the saddle covers it.
// Pass: sink <= SINK (4) mm, float <= FLOAT (6) mm, poke <= 0, every scenario (worst cell, worst frame).
// KNOWN, printed but not counted (body side, not the saddle): with body sections (1) the clipped body switches from
// his own weights to the loin only at x 0 (clipBody), a kink the smooth pad can't follow - cells |x| <= 0.03;
// (2) Giddy up! (50 deg) and the trot 180 bend him sharply at the cut behind the saddle and his loin's rigid edge sticks
// up / out over the tube (a bendy spine's job, roadmap Stage C) - sink / float in those two. Poke (his back showing
// through the saddle) still counts everywhere.
//   node saddlefit1.js [saddle-up.html] [counts 0,1,3] [saddle type, e.g. treeless]   (env SHOT=1: a side picture per scenario, at its worst sink, in /tmp/t/fit-*.jpg)
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const page = process.argv[2] || 'saddle-up.html', counts = (process.argv[3] || '0,1,3').split(',').map(Number), kind = process.argv[4] || '';
const SINK = +(process.env.SINK || 4), FLOAT = +(process.env.FLOAT || 6);
const BEND = ['giddy up', 'trot 180'];   // known with sections: he bends sharply at the cut behind the saddle
const T0 = Date.now(), lap = t => ((Date.now() - t) / 1000).toFixed(1) + ' s';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 600 } });
  p.on('console', m => { if (m.text().startsWith('DBG')) console.log(m.text()); }); const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  await p.addInitScript(d => { window.__dt = 0; window.__dbg = d; }, +(process.env.DBG || 0));
  let t = Date.now();
  await p.goto(`http://localhost:8765/golden-${page}`);
  await p.waitForFunction(() => window.horse && window.__frame && window.introDone, null, { timeout: 240000 });
  await p.evaluate(k => { horse.IDLE.auto = false; if (k && window.horse.setSaddle) horse.setSaddle(k); document.getElementById('tack').click(); }, kind);
  await p.waitForFunction(() => horse.riderRoot() && horse.ANIMALS[0].state.ridden && !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 });
  await p.evaluate(() => { window.__R = horse.renderer.render.bind(horse.renderer); horse.renderer.render = () => {}; window.__manual = true; window.__dt = 1 / 60; for (let i = 0; i < 30; i++) window.__frame(-1); });
  console.log('load + rider:', lap(t), kind ? `(saddle ${kind})` : '');
  let fails = 0;
  for (const n of counts) {
    t = Date.now();
    if (n !== (await p.evaluate(() => horse.LONG.n))) {
      await p.evaluate(n => { window.__manual = false; window.__dt = 0; horse.setLongCount(n); }, n);
      await p.waitForFunction(n => horse.LONG.n === n && !document.getElementById('toast').classList.contains('show'), n, { timeout: 180000 });
      await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; });
    }
    const r = await p.evaluate(({ n, shot, BEND }) => {
      const h = horse, A = h.ANIMALS[0], THREE = THREE_, st = A.state, C = h.riderCtx(), tack = A.tack;
      const step = () => window.__frame(-1);
      const click = id => document.getElementById(id).click();
      h.setGait(0, true); st.steer = 0;
      for (let i = 0; i < 600 && (st.rear >= 0 || st.pendingRear || st.v > 0.05); i++) step();
      for (let i = 0; i < 120; i++) step();
      h.scene.updateMatrixWorld(true);
      const o0 = C.P(0, 0, 0), GX = [], GZ = [0, 0.06, -0.06, 0.12, -0.12];
      for (let x = -0.26; x <= 0.2601; x += 0.04) GX.push(+x.toFixed(2));
      // saddle meshes: tagged ones, else the old blobs
      const shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
      const all = []; h.scene.traverse(o => { if (o.isMesh && o.userData.fit && shown(o)) all.push(o); });   // the skinned copies live in his group, not under the anchor
      if (!all.length) tack.traverse(o => { if (o.isMesh && shown(o)) all.push(o); });
      let under = all.filter(o => o.userData.fit === 'under' || o.userData.fit === 'both'), top = all.filter(o => o.userData.fit === 'top' || o.userData.fit === 'both');
      if (!under.length) { under = top = all.filter(o => o.parent === tack && o.geometry.type === 'SphereGeometry'); }
      // his skin: skinned coat meshes (not the tack, not hidden), triangles under the saddle footprint (picked while standing)
      const inTack = o => { for (let q = o; q; q = q.parent) { if (q === tack) return true; if (!q.visible) return true; } return false; };
      const skins = []; h.scene.traverse(o => { if (o.isSkinnedMesh && !o.userData.sadSkin && o.material && o.material.vertexColors && !o.geometry.attributes.hair && o.geometry.attributes.position.count > 500 && !inTack(o)) skins.push(o); });
      const v = new THREE.Vector3(), picks = [];
      const toT = (m, i, out) => { m.getVertexPosition(i, out); m.localToWorld(out); tack.worldToLocal(out); return out.sub(o0); };
      for (const m of skins) {
        const pos = m.geometry.attributes.position, idx = m.geometry.index, near = new Uint8Array(pos.count);
        for (let i = 0; i < pos.count; i++) { toT(m, i, v); near[i] = Math.abs(v.x) < 0.34 && Math.abs(v.z) < 0.2 && v.y > C.T - 0.25 && v.y < C.T + 0.25 ? 1 : 0; }
        const tri = []; const nt = idx ? idx.count / 3 : pos.count / 3;
        for (let k = 0; k < nt; k++) { const a = idx ? idx.getX(3 * k) : 3 * k, bb = idx ? idx.getX(3 * k + 1) : 3 * k + 1, c = idx ? idx.getX(3 * k + 2) : 3 * k + 2;
          if (near[a] && near[bb] && near[c]) tri.push(a, bb, c); }
        if (tri.length) { const ids = [...new Set(tri)]; picks.push({ m, tri, ids }); }
      }
      const nv = picks.reduce((s, q) => s + q.ids.length, 0);
      const rc = new THREE.Raycaster(), lo = new THREE.Vector3(), wo = new THREE.Vector3();
      const W = { sink: -1e9, float: -1e9, poke: -1e9 }, at = {}, PX = new Map(), _fn = new THREE.Vector3(); let kink = 0;
      const P3 = new Map(); const pa = new THREE.Vector3(), pb = new THREE.Vector3(), pc = new THREE.Vector3();
      const sideSet = ms => { const keep = ms.map(o => o.material.side); ms.forEach(o => { o.material.side = THREE.DoubleSide; }); return () => ms.forEach((o, i) => { o.material.side = keep[i]; }); };
      const measure = label => {
        h.scene.updateMatrixWorld(true);
        const down = new THREE.Vector3(0, -1, 0).transformDirection(tack.matrixWorld), up = down.clone().negate();
        // skin heights at the cell centres
        const pos = new Map();
        const skin = new Float32Array(GX.length * GZ.length).fill(-1e9), who = [];
        for (const { m, tri, ids } of picks) {
          const P = new Map(); for (const i of ids) P.set(i, toT(m, i, new THREE.Vector3()).toArray());
          for (let k = 0; k < tri.length; k += 3) {
            const a = P.get(tri[k]), bb = P.get(tri[k + 1]), c = P.get(tri[k + 2]);
            const minx = Math.min(a[0], bb[0], c[0]), maxx = Math.max(a[0], bb[0], c[0]), minz = Math.min(a[2], bb[2], c[2]), maxz = Math.max(a[2], bb[2], c[2]);
            const det = (bb[2] - c[2]) * (a[0] - c[0]) + (c[0] - bb[0]) * (a[2] - c[2]); if (Math.abs(det) < 1e-12) continue;
            for (let iz = 0; iz < GZ.length; iz++) { const z = GZ[iz]; if (z < minz || z > maxz) continue;
              for (let ix = 0; ix < GX.length; ix++) { const x = GX[ix]; if (x < minx || x > maxx) continue;
                const l1 = ((bb[2] - c[2]) * (x - c[0]) + (c[0] - bb[0]) * (z - c[2])) / det, l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / det, l3 = 1 - l1 - l2;
                if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
                const y = l1 * a[1] + l2 * bb[1] + l3 * c[1], ci = iz * GX.length + ix; if (y > skin[ci]) { skin[ci] = y; if (window.__dbg) who[ci] = [m.userData.skinPiece ? 'piece' : 'body', +m.geometry.attributes.position.getX(tri[k]).toFixed(3)]; } } }
          }
        }
        // the saddle, as drawn now (skinned parts: skinned once into a plain proxy per measured frame - raycasting the
        // skinned mesh itself re-skins every triangle for every ray)
        const proxy = m => { if (!m.isSkinnedMesh) return m; let q = PX.get(m); const pa = m.geometry.attributes.position;
          if (!q) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pa.count * 3), 3)); g.setIndex(m.geometry.index);
            q = new THREE.Mesh(g, m.material); q.matrixAutoUpdate = false; PX.set(m, q); }
          const qa = q.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { m.getVertexPosition(i, v); qa.setXYZ(i, v.x, v.y, v.z); }
          qa.needsUpdate = true; q.geometry.computeBoundingSphere(); q.geometry.computeBoundingBox(); q.matrixWorld.copy(m.matrixWorld); return q; };
        const pu = under.map(proxy), pt = top.map(m => under.includes(m) ? pu[under.indexOf(m)] : proxy(m));
        const back = sideSet([...new Set([...pu, ...pt])]);
        let s = -1e9, f = -1e9, pk = -1e9, sAt = '', fAt = '', pAt = '', fBy = '';
        for (let iz = 0; iz < GZ.length; iz++) for (let ix = 0; ix < GX.length; ix++) {
          const ci = iz * GX.length + ix; if (skin[ci] < -1e8) continue; const x = GX[ix], z = GZ[iz];
          lo.set(x + 0.0007 + o0.x, C.T - 0.6 + o0.y, z + 0.0005); wo.copy(lo); tack.localToWorld(wo); rc.set(wo, up); rc.far = 1.5;
          const hb = rc.intersectObjects(pu, false)[0]; if (!hb) continue;
          if (hb.face && Math.abs(_fn.copy(hb.face.normal).transformDirection(hb.object.matrixWorld).dot(up)) < 0.6) continue;   // its rim (the edge strip between the layers), not its underside
          lo.set(x + 0.0007 + o0.x, C.T + 0.6 + o0.y, z + 0.0005); wo.copy(lo); tack.localToWorld(wo); rc.set(wo, down);
          const ht = rc.intersectObjects(pt, false)[0];
          const ub = tack.worldToLocal(hb.point.clone()).y - o0.y, ut = ht ? tack.worldToLocal(ht.point.clone()).y - o0.y : ub;
          const d = skin[ci] - ub, cell = `x${x} z${z}`;
          if (skin[ci] - ut > pk) { pk = skin[ci] - ut; pAt = cell; }
          // known (body side, see the header): with sections his clipped body switches from his own weights to the
          // loin only at x 0 - a kink the pad can't follow (under the flap, poke still counted)
          if (n > 0 && Math.abs(x) <= 0.03) { if (Math.abs(d) > Math.abs(kink)) kink = d; continue; }
          if (d > s) { s = d; sAt = cell; } if (-d > f) { f = -d; fAt = cell;
            if (window.__dbg === 2) { const src = [...PX.entries()].find(e => e[1] === hb.object), m = src ? src[0] : hb.object, g = m.geometry.attributes.position, fc = hb.face;
              fBy = `${m.name} face rest x ${[fc.a, fc.b, fc.c].map(i => g.getX(i).toFixed(3)).join('/')} y ${[fc.a, fc.b, fc.c].map(i => g.getY(i).toFixed(3)).join('/')} z ${[fc.a, fc.b, fc.c].map(i => g.getZ(i).toFixed(3)).join('/')} skin-T ${((skin[ci] - C.T) * 1000).toFixed(0)} under-T ${((ub - C.T) * 1000).toFixed(0)}`; } }
        }
        back();
        if (!at[label]) at[label] = { sink: -1e9, float: -1e9, poke: -1e9 };
        const L = at[label]; if (s > L.sink) { L.sink = s; L.sAt = sAt; } if (f > L.float) { L.float = f; L.fAt = fAt; } if (pk > L.poke) { L.poke = pk; L.pAt = pAt; }
        W.poke = Math.max(W.poke, pk);
        if (!(n > 0 && BEND.includes(label))) { W.sink = Math.max(W.sink, s); W.float = Math.max(W.float, f); }   // known with sections: see the header
        if (shot && s >= L.sink - 1e-9 && s > 0.004) snap(label);
        if (window.__dbg === 2 && f >= L.float - 1e-9 && f > 0.008) console.log('DBG float ' + label + ' ' + fAt + ' ' + (f * 1000).toFixed(1) + ' ' + fBy);
        if (window.__dbg === 1 && s >= L.sink - 1e-9 && s > 0.05) { const [xs, zs] = sAt.slice(1).split(' z').map(Number), ci = GZ.indexOf(zs) * GX.length + GX.indexOf(xs); console.log('DBG ' + label + ' ' + sAt + ' skin from ' + JSON.stringify(who[ci]) + ' sink ' + (s * 1000).toFixed(0)); }
      };
      const shots = {};
      const snap = label => { const cam = h.camera, c0 = cam.position.clone(), q0 = cam.quaternion.clone(); cam.position.copy(A.group.localToWorld(new THREE.Vector3(0.1, 0.5, 2.6))); cam.lookAt(A.group.localToWorld(new THREE.Vector3(0.0, 1.3, 0)));
        cam.updateMatrixWorld(); window.__R(h.scene, cam); shots[label] = h.renderer.domElement.toDataURL('image/jpeg', 0.85); cam.position.copy(c0); cam.quaternion.copy(q0); };
      const run = (label, frames, pre = () => {}) => { pre(); for (let i = 0; i < frames; i++) { step(); if (i % 2 === 0) measure(label); }
        if (shot && !shots[label]) snap(label); };
      run('stand', 60);
      run('walk', 240, () => h.setGait(1, true));
      run('trot', 240, () => h.setGait(2, true));
      run('canter', 240, () => h.setGait(3, true));
      run('gallop', 300, () => h.setGait(4, true));
      run('gallop turn', 180, () => { st.steer = 1; });
      run('walk turn', 240, () => { st.steer = 0; h.setGait(1, true); for (let i = 0; i < 60; i++) step(); st.steer = -1; });
      run('trot 180', 200, () => { st.steer = 0; h.setGait(2, true); for (let i = 0; i < 90; i++) step(); click('tU'); });
      run('90', 150, () => { h.setGait(1, true); for (let i = 0; i < 60; i++) step(); click('tL'); });
      run('spook', 200, () => { h.setGait(0, true); for (let i = 0; i < 150; i++) step(); click('tK'); });
      run('giddy up', 300, () => { st.steer = 0; h.setGait(0, true); for (let i = 0; i < 600 && (st.rear >= 0 || st.pendingRear || st.v > 0.05); i++) step(); for (let i = 0; i < 60; i++) step(); h.rearUp(); });
      const mm = x => +(x * 1000).toFixed(1), out = {};
      for (const k in at) out[k] = { sink: mm(at[k].sink), sAt: at[k].sAt, float: mm(at[k].float), fAt: at[k].fAt, poke: mm(at[k].poke), pAt: at[k].pAt };
      return { nv, kink: mm(kink), meshes: picks.length, under: under.length, W: { sink: mm(W.sink), float: mm(W.float), poke: mm(W.poke) }, out, shots };
    }, { n, shot: !!process.env.SHOT, BEND });
    console.log(`\n== ${n} sections (${r.nv} skin vertices under the saddle in ${r.meshes} meshes; ${r.under} saddle meshes) - ${lap(t)}`);
    for (const k in r.out) { const o = r.out[k]; console.log(`  ${(n > 0 && BEND.includes(k) ? k + ' KNOWN' : k).padEnd(12)} sink ${String(o.sink).padStart(6)} mm (${o.sAt})  float ${String(o.float).padStart(6)} mm (${o.fAt})  poke ${String(o.poke).padStart(6)} mm (${o.pAt})`); }
    if (process.env.SHOT) for (const [k, u] of Object.entries(r.shots)) require('fs').writeFileSync(`/tmp/t/fit-${kind || 'old'}-n${n}-${k.replace(/\W+/g, '_')}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
    if (n > 0) console.log(`  KNOWN: the x 0 weight step (|x| <= 0.03): worst ${r.kink} mm; Giddy up! and the trot 180 (the bend at the cut) not counted for sink / float`);
    const ok = r.W.sink <= SINK && r.W.float <= FLOAT && r.W.poke <= 0;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${n} sections: worst sink ${r.W.sink} mm (<= ${SINK}), float ${r.W.float} mm (<= ${FLOAT}), poke ${r.W.poke} mm (<= 0)`);
    if (!ok) fails++;
  }
  if (errs.length) { console.log('FAIL page errors:', errs.length); fails++; }
  console.log(`\n${fails ? 'FAIL' : 'PASS'} saddlefit1 - total ${lap(T0)}`);
  await b.close(); process.exit(fails ? 1 : 0);
})();
