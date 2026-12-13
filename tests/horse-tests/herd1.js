// herd1.js - one duplicate system, phase B (M4 "+ Add horse", user 2026-12-13): a free horse beside him, a duplicate with
// its own body, legs, hair and state, updated by the same code (updateAnimal). Checks, on the stepped copy golden-mh.js
// writes (run golden-mh.js on the page first):
//  - Dev > Herd > + Add horse makes horse 2: 4 legs, 4 hooves, body + mane + tail meshes, its own hair materials
//  - he walks off; horse 2 stays where it is, its planted hooves don't move
//  - horse 2 idles on its own (Random idles: one starts by itself after standing still) while he stands
//  - no page errors.   node herd1.js [Rewrite.html]   ~30 s
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const page = process.argv[2] || 'Rewrite.html';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__dt = 0; });
  await p.goto(`http://localhost:8765/golden-${page}`);
  await p.waitForFunction(() => window.horse && window.__frame && window.introDone, null, { timeout: 240000 });
  await p.evaluate(() => { horse.renderer.render = () => {}; document.getElementById('addHorse').click(); });
  await p.waitForTimeout(300); await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; });
  const s0 = await p.evaluate(() => { const N = horse.ANIMALS.find(c => c.free); let sk = 0; N.group.traverse(o => { if (o.isSkinnedMesh) sk++; });
    return { name: N.name, legs: N.legs.length, hooves: N.hoofMeshes.length, sk, hair: N.hairU.length, own: N.hairU.every(u => !horse.ANIMALS[0].hairU.includes(u)), x: N.state.x, z: N.state.z }; });
  ok(s0.legs === 4 && s0.hooves === 4 && s0.sk === 4 && s0.hair === 3 && s0.own, 'horse 2 built: ' + JSON.stringify(s0));
  const hoofW = () => p.evaluate(() => { const N = horse.ANIMALS.find(c => c.free), V = N.group.position.constructor; return N.hoofMeshes.map(m => m.getWorldPosition(new V()).toArray()); });
  const h0 = await hoofW();
  await p.evaluate(() => { horse.setGait(1, true); for (let i = 0; i < 240; i++) window.__frame(-1); });
  const s1 = await p.evaluate(() => { const A = horse.ANIMALS[0], N = horse.ANIMALS.find(c => c.free); return { a: Math.hypot(A.state.x, A.state.z), nx: N.state.x, nz: N.state.z, nv: N.state.v }; });
  const h1 = await hoofW(), slide = Math.max(...h0.map((h, i) => Math.hypot(h[0] - h1[i][0], h[2] - h1[i][2])));
  ok(s1.a > 2, `he walked off (${s1.a.toFixed(2)} m)`);
  ok(Math.hypot(s1.nx - s0.x, s1.nz - s0.z) < 1e-6 && s1.nv === 0, 'horse 2 stays where it is ' + JSON.stringify(s1));
  ok(slide < 0.02, `horse 2's hooves stay planted (moved ${(slide * 100).toFixed(1)} cm)`);
  await p.evaluate(() => { horse.setGait(0, true); });
  let idled = 0, mine = 0;
  for (let k = 0; k < 160 && !idled; k++) { const r = await p.evaluate(() => { for (let i = 0; i < 10; i++) window.__frame(-1); const N = horse.ANIMALS.find(c => c.free), A = horse.ANIMALS[0]; return [N.idle.id, A.idle.id]; });
    if (r[0]) idled = r[0]; mine = r[1]; }
  ok(idled > 0, `horse 2 starts an idle on its own (id ${idled}; his own: ${mine})`);
  // M4: Control - switch to horse 2, he walks off, horse 1 keeps running where he is; add-ons are horse 1's only; H back
  const c0 = await p.evaluate(() => { const A = horse.ANIMALS[0]; return { x: A.state.x, z: A.state.z, t: A.state.time }; });
  await p.evaluate(() => { horse.setGait(0, true); document.querySelector('#herdCtl [data-horse="1"]').click(); });
  const sw = await p.evaluate(() => { horse.refreshAvail(); const na = id => document.getElementById(id).classList.contains('na');
    return { ctl: horse.PLAYER.animal.name, on: document.querySelector('#herdCtl .on').textContent, na: ['tack', 'cartBtn', 'pmBtn', 'lp1'].map(na), why: !document.querySelector('[data-why="h1"]').classList.contains('na') }; });
  ok(sw.ctl === 'horse 2' && sw.on === 'Horse 2', 'Control: Horse 2 ' + JSON.stringify(sw));
  ok(sw.na.every(Boolean) && sw.why, 'rider / cart / pushmi / long horse unavailable on horse 2, with the hint');
  const n0 = await p.evaluate(() => { const N = horse.ANIMALS.find(c => c.free); return { x: N.state.x, z: N.state.z }; });
  await p.evaluate(() => { horse.setGait(1, true); for (let i = 0; i < 240; i++) window.__frame(-1); });
  const c1 = await p.evaluate(() => { const A = horse.ANIMALS[0], N = horse.ANIMALS.find(c => c.free); return { ax: A.state.x, az: A.state.z, at: A.state.time, av: A.state.v, nd: Math.hypot(N.state.x, N.state.z) }; });
  ok(Math.hypot(c1.ax - c0.x, c1.az - c0.z) < 0.05 && c1.at > c0.t + 3, `horse 1 stays and keeps running (clock ${c0.t.toFixed(1)} -> ${c1.at.toFixed(1)} s)`);
  ok(Math.abs(c1.nd - Math.hypot(n0.x, n0.z)) > 2, `horse 2 walks off under control (${Math.hypot(n0.x, n0.z).toFixed(2)} -> ${c1.nd.toFixed(2)} m from the start)`);
  await p.keyboard.press('KeyH');
  ok(await p.evaluate(() => horse.PLAYER.animal === horse.ANIMALS[0] && document.querySelector('#herdCtl .on').textContent === 'Horse 1'), 'H: back to horse 1');
  // hair detail by distance (user's iPhone: 10 horses ~20 fps) and - Remove horse
  const lod = await p.evaluate(() => { const N = horse.ANIMALS.find(c => c.free); for (let i = 0; i < 3; i++) window.__frame(-1);
    const st = () => JSON.stringify(N.hairMeshes.map(m => [m.geometry.drawRange.count, m.castShadow])), before = st(); N.state.x += 40; for (let i = 0; i < 3; i++) window.__frame(-1);
    const far = N.hairMeshes.map(m => [m.geometry.drawRange.count, m.geometry.index.count, m.castShadow]);
    const A1 = horse.ANIMALS[0], H = window.horse.HAIR || { maneDens: 0.45, tailDens: 0.25 }; const near = (A1.hairMeshes || []).map(m => { const fv = H.foreDens ?? 1, want = m.userData.forelock ? (fv <= 0.5 ? fv / 0.5 * 0.46 : 0.46 + (fv - 0.5) / 0.5 * 0.54) : m.userData.mane ? H.maneDens : H.tailDens; return want === 1 ? m.geometry.drawRange.count === Infinity : Math.abs(m.geometry.drawRange.count / m.geometry.index.count - want) < 0.01; });
    N.state.x -= 40; for (let i = 0; i < 3; i++) window.__frame(-1); const back = [st() === before];
    return { far, near, back }; });
  ok(lod.far.length === 3 && lod.far.every(([c, n, sh]) => c > 0 && c <= n * 0.26 && !sh), 'horse 2 at ~40 m: a quarter of its density share, no hair shadows ' + JSON.stringify(lod.far));
  ok(lod.near.every(Boolean), 'horse 1 (controlled) draws its Mane / Tail density share, no distance cut');
  ok(lod.back.every(Boolean), 'horse 2 back where it was: its hair detail as before');
  const rm = await p.evaluate(() => { horse.addHorse(); const n0 = horse.ANIMALS.filter(c => c.free).length; horse.setControl(horse.ANIMALS.filter(c => c.free)[0]);
    const N = horse.PLAYER.animal; horse.removeHorse(); const gone = !N.group.parent && !horse.ANIMALS.includes(N);
    const ctl1 = horse.PLAYER.animal === horse.ANIMALS[0]; horse.removeHorse(); for (let i = 0; i < 5; i++) window.__frame(-1); horse.refreshAvail();
    return { n0, gone, ctl1, left: horse.ANIMALS.filter(c => c.free).length, pills: document.querySelectorAll('#herdCtl [data-horse]').length, btnNa: document.getElementById('removeHorse').classList.contains('na') }; });
  ok(rm.n0 === 2 && rm.gone && rm.ctl1, 'Remove horse: the controlled free horse goes, control back to horse 1 ' + JSON.stringify(rm));
  ok(rm.left === 0 && rm.pills === 1 && rm.btnNa, 'Remove horse again: the last one goes; only Horse 1 left, the button hides');
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  console.log(`\n${fails ? fails + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); await b.close(); process.exit(fails ? 1 : 0);
})();
