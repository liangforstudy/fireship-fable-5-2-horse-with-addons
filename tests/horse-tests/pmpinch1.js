// pmpinch1.js - pushmi-pullyu.html (user, 2026-12-10): Pinch transition
//  - Pinch on / off from its Dev button and from the Pushmi-pullyu button; swaps once, at its shortest
//  - his hindquarters (loin bone) end back where they were; the pushmi-pullyu's length (waist) is kept both ways
// Needs the plain copy in the /tmp/t server (:8765), saved as pmlive.html:
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../pushmi-pullyu.html > /tmp/t/pmlive.html
// `node pmpinch1.js` ~1 min.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
(async () => {
  const out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/pmlive.html');
  await p.waitForFunction(() => window.pmx && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.waitForTimeout(3000);
  await p.evaluate(() => { horse.PM.ready = true; });   // skip the first-press build toast (pmprep1.js covers it)
  const wait = f => p.waitForFunction(f, null, { timeout: 90000 });
  const l0 = await p.evaluate(() => horse.B.loin.position.toArray());
  let r = await p.evaluate(() => { document.getElementById('pmxPinch').click(); return { s: pmx.PMX.style, on: horse.PM.on }; });
  ok(r.s === 'pinch' && !r.on, 'Pinch on starts as a horse ' + JSON.stringify(r));
  await wait(() => horse.PM.on || !pmx.PMX.style);
  r = await p.evaluate(() => ({ t: pmx.PMX.t, W: horse.PM.W }));
  ok(r.t > 0.9 && r.t < 1.1 && r.W > 0.1, 'swaps at its shortest ' + JSON.stringify(r));
  await wait(() => !pmx.PMX.style);
  r = await p.evaluate(l0 => ({ on: horse.PM.on, W: horse.PM.W, loin: horse.B.loin.position.toArray().every((v, i) => Math.abs(v - l0[i]) < 1e-6) }), l0);
  ok(r.on && Math.abs(r.W) < 1e-6 && r.loin, 'Pinch on ends: pushmi-pullyu at his length, loin back ' + JSON.stringify(r));
  await p.evaluate(() => { horse.PM.W = horse.PM.K = -0.2; });   // stretched a bit: kept through off and on
  r = await p.evaluate(() => { document.getElementById('pmBtn').click(); return pmx.PMX.style; });
  ok(r === 'pinch', 'Pushmi-pullyu button uses Pinch (' + r + ')');
  await wait(() => !pmx.PMX.style);
  r = await p.evaluate(l0 => ({ on: horse.PM.on, W: horse.PM.W, loin: horse.B.loin.position.toArray().every((v, i) => Math.abs(v - l0[i]) < 1e-6) }), l0);
  ok(!r.on && Math.abs(r.W + 0.2) < 1e-6 && r.loin, 'Pinch off ends: a horse, loin back, length kept ' + JSON.stringify(r));
  await p.evaluate(() => document.getElementById('pmBtn').click()); await wait(() => !pmx.PMX.style);
  r = await p.evaluate(() => ({ on: horse.PM.on, W: horse.PM.W }));
  ok(r.on && Math.abs(r.W + 0.2) < 1e-6, 'on again: same length ' + JSON.stringify(r));
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(out.join('\n')); await b.close();
})();
