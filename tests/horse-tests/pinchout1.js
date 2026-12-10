// pinchout1.js - Pinch one to two from the tail root (in horse-main.html since 1.8.17; the pushmi-pinch-out.html fork
// was deleted 2026-12-11). Was pushmi-pinch-out.html 1.8.16-PinchOut (user, 2026-12-10): Pinch one to two from the tail root.
// On and off end in the right state; the tail's scale, the back head's neck length and the waist are put back.
// Needs the plain copy in the /tmp/t server (:8765), saved as pinchout.html:
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../horse-main.html > /tmp/t/pinchout.html
// `node pinchout1.js` ~1 min.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
(async () => {
  const out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/pinchout.html');
  await p.waitForFunction(() => window.pmx && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.waitForTimeout(3000);
  await p.evaluate(() => { horse.PM.ready = true; });   // skip the first-press build toast (pmprep1.js covers it)
  const wait = f => p.waitForFunction(f, null, { timeout: 90000 });
  let r = await p.evaluate(() => { document.getElementById('pmxPinch').click(); return pmx.PMX.style; });
  ok(r === 'pinch', 'one to two starts');
  await wait(() => horse.PM.on || !pmx.PMX.style);
  r = await p.evaluate(() => ({ nb: pmx.NK.b, tail: horse.B.tail0.scale.x }));
  ok(Math.abs(r.nb - 0.35) < 0.05 && r.tail === 1, 'at the snap: back head neck short, tail scale back ' + JSON.stringify(r));
  await wait(() => !pmx.PMX.style);
  r = await p.evaluate(() => ({ on: horse.PM.on, nb: pmx.NK.b, W: horse.PM.W, tail: horse.B.tail0.scale.x }));
  ok(r.on && r.nb === 1 && Math.abs(r.W) < 1e-6 && r.tail === 1, 'ends: pushmi-pullyu, neck / waist / tail back ' + JSON.stringify(r));
  await p.evaluate(() => document.getElementById('pmxPinch').click()); await wait(() => !pmx.PMX.style);
  r = await p.evaluate(() => ({ on: horse.PM.on, nb: pmx.NK.b, tail: horse.B.tail0.scale.x }));
  ok(!r.on && r.nb === 1 && r.tail === 1, 'two to one still ends right ' + JSON.stringify(r));
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(out.join('\n')); await b.close();
})();
