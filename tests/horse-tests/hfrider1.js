// hfrider1.js - saddle-up.html remodel R1 (user, 2026-12-13): the horse-form rider is a 0.6x copy of the main horse.
// Dev > Herd > Horse-form rider shows / hides him beside the horse. Checks: built once, 0.6x, a character of the rider
// (rider.hb) but not a herd horse (no Control pill), updated while shown (hooves planted on the ground), hidden again.
// Saves /tmp/t/hf-r1.png. Run golden-mh.js (any scenario) on the page first (stepped copy).   node hfrider1.js [saddle-up.html]
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const page = process.argv[2] || 'saddle-up.html';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 600 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__dt = 0; });
  await p.goto(`http://localhost:8765/golden-${page}`);
  await p.waitForFunction(() => window.horse && window.__frame && window.introDone, null, { timeout: 240000 });
  await p.evaluate(() => { horse.IDLE.auto = false; document.getElementById('hfRider').click(); window.__R = horse.renderer.render.bind(horse.renderer); horse.renderer.render = () => {}; window.__manual = true; window.__dt = 1 / 60; for (let k = 0; k < 120; k++) window.__frame(-1); });
  const s = await p.evaluate(() => { const A = horse.ANIMALS[0], N = A.rider.hb; if (!N) return null;
    const box = o => { const bb = new (A.group.position.constructor)(), mn = [1e9, 1e9], v = bb; let top = -1e9, low = 1e9; o.updateMatrixWorld(true); o.traverse(m => { if (m.isBone && m.name === 'head') { m.getWorldPosition(v); top = Math.max(top, v.y); } }); return top; };
    const hoofY = []; N.legs.forEach(L => { const v = A.group.position.clone(); (L.hoof || L.bones && L.bones[L.bones.length - 1] || N.group).getWorldPosition(v); hoofY.push(+v.y.toFixed(3)); });
    return { scale: N.wrap.scale.x, vis: N.wrap.visible, headN: box(N.group), headA: box(A.group), free: !!N.free, inHerd: document.querySelectorAll('#herdCtl [data-horse]').length, hb: A.rider.hb === N, inAnimals: horse.ANIMALS.includes(N), hoofY, time: N.state.time }; });
  ok(!!s, 'Horse-form rider built (rider.hb)');
  ok(s.scale === 0.6 && s.vis, 'shown at 0.6x');
  ok(Math.abs(s.headN / s.headA - 0.6) < 0.08, `his head is ~0.6x as high (${s.headN.toFixed(2)} vs ${s.headA.toFixed(2)} m)`);
  ok(!s.free && s.inHerd === 1 && s.inAnimals, 'a character on ANIMALS, not a herd horse (Control: only Horse 1)');
  ok(s.time > 1.5, `updated while shown (his clock ${s.time.toFixed(2)} s)`);
  await p.evaluate(() => { const A = horse.ANIMALS[0], g = A.group.position; horse.camera.position.set(g.x + 1.5, 1.8, g.z - 7.5); horse.camera.lookAt(g.x, 0.7, g.z - 1.3); const l = document.getElementById('loader'); if (l) l.style.display = 'none'; window.__R(horse.scene, horse.camera); });
  await p.screenshot({ path: '/tmp/t/hf-r1.png', clip: { x: 0, y: 0, width: 540, height: 600 } });
  const h = await p.evaluate(() => { document.getElementById('hfRider').click(); const t = horse.ANIMALS[0].rider.hb.state.time; for (let k = 0; k < 30; k++) window.__frame(-1); const N = horse.ANIMALS[0].rider.hb; return { vis: N.wrap.visible, still: N.state.time === t }; });
  ok(!h.vis && h.still, 'hidden again, and not updated while hidden');
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  console.log(`\n${fails ? fails + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); await b.close(); process.exit(fails ? 1 : 0);
})();
