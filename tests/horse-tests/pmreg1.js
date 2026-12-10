// pmreg1.js - pushmi-pullyu.html (user, 2026-12-10): the transitions registry (PMX_T). Every transition with a Dev
// button runs on and off through it and ends in the right state; Rear and land; the Pushmi-pullyu button uses the
// marked one and falls back to Poof with body sections.
// Needs the plain copy in the /tmp/t server (:8765), saved as pmlive.html (see pmspread1.js). `node pmreg1.js` ~3 min.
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
  const wait = f => p.waitForFunction(f, null, { timeout: 120000 });
  const names = await p.evaluate(() => Object.entries(pmx.PMX_T).filter(([, T]) => T.btn).map(([k]) => k));
  ok(names.join() === 'wipe,rear,spread,pinch', 'buttons from the registry: ' + names.join());
  for (const k of names) {
    for (const want of [true, false]) {
      const r = await p.evaluate(k => { document.getElementById(pmx.PMX_T[k].btn).click(); return pmx.PMX.style; }, k);
      ok(r === k, `${k} ${want ? 'on' : 'off'} starts (${r})`);
      await wait(() => !pmx.PMX.style);
      await p.waitForTimeout(300);
      const s = await p.evaluate(() => ({ on: horse.PM.on, ring: horse.PM.uA.uPmAll.value, leg: horse.PM.uA.uPmLegMode.value }));
      ok(s.on === want && s.ring === 0 && s.leg === 0, `${k} ${want ? 'on' : 'off'} ends right ${JSON.stringify(s)}`);
    }
  }
  const mark = await p.evaluate(() => { const r = []; for (const k in pmx.PMX_T) if (pmx.PMX_T[k].btn) r.push(document.getElementById(pmx.PMX_T[k].btn).classList.contains('on')); return r.join(); });
  ok(mark === 'false,false,false,true', 'last pressed (Pinch) is marked ' + mark);
  let r = await p.evaluate(() => { document.getElementById('pmBtn').click(); return pmx.PMX.style; });
  ok(r === 'pinch', 'Pushmi-pullyu button uses it (' + r + ')'); await wait(() => !pmx.PMX.style);
  await p.evaluate(() => { document.getElementById('pmBtn').click(); }); await wait(() => !pmx.PMX.style);
  await p.evaluate(() => horse.setLongCount(3)); await p.waitForTimeout(3000);
  r = await p.evaluate(() => { document.getElementById('pmBtn').click(); return pmx.PMX.style; });
  ok(r === 'poof', 'with body sections: falls back to Poof (' + r + ')'); await wait(() => !pmx.PMX.style);
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(out.join('\n')); await b.close();
})();
