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
  ok(s0.legs === 4 && s0.hooves === 4 && s0.sk === 3 && s0.hair === 2 && s0.own, 'horse 2 built: ' + JSON.stringify(s0));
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
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  console.log(`\n${fails ? fails + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); await b.close(); process.exit(fails ? 1 : 0);
})();
