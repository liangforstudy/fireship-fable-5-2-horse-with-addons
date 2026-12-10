// pmspread1.js - pushmi-pullyu.html 1.8.11-Pushmi (user, 2026-12-10): Spread transition replaces the Poof button
//  - Spread on / off from its Dev button and from the Pushmi-pullyu button; ends in the right state, leg cut uniforms reset
//  - with body sections the Pushmi-pullyu button falls back to the old Poof
// Needs the plain copy in the /tmp/t server (:8765), saved as pmlive.html:
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../pushmi-pullyu.html > /tmp/t/pmlive.html
// `node pmspread1.js` ~1 min.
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
  ok(await p.evaluate(() => !document.getElementById('pmxPoof') && !!document.getElementById('pmxSpread')), 'Poof button gone, Spread there');
  let r = await p.evaluate(() => { document.getElementById('pmxSpread').click(); return { s: pmx.PMX.style, on: horse.PM.on, mark: document.getElementById('pmxSpread').classList.contains('on') }; });
  ok(r.s === 'spread' && r.on && r.mark, 'Spread on starts ' + JSON.stringify(r));
  await wait(() => !pmx.PMX.style);
  r = await p.evaluate(() => ({ on: horse.PM.on, mode: horse.PM.uA.uPmLegMode.value, fem: horse.B.femL.scale.x }));
  ok(r.on && r.mode === 0, 'Spread on ends as pushmi-pullyu ' + JSON.stringify(r));
  r = await p.evaluate(() => { document.getElementById('pmBtn').click(); return pmx.PMX.style; });
  ok(r === 'spread', 'Pushmi-pullyu button uses Spread (' + r + ')');
  await wait(() => !pmx.PMX.style);
  r = await p.evaluate(() => ({ on: horse.PM.on, c1: horse.PM.uA.uPmClip.value.w, all: horse.PM.uA.uPmAll.value }));
  ok(!r.on && r.all === 0, 'Spread off ends as a horse ' + JSON.stringify(r));
  await p.evaluate(() => horse.setLongCount(3)); await p.waitForTimeout(3000);
  r = await p.evaluate(() => { document.getElementById('pmBtn').click(); return pmx.PMX.style; });
  ok(r === 'poof', 'with body sections the button falls back to Poof (' + r + ')');
  await wait(() => !pmx.PMX.style);
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(out.join('\n')); await b.close();
})();
