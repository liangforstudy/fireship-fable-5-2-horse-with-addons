// pmprep1.js - horse-main.html 1.8.14 / pushmi-pullyu.html (user, 2026-12-10): the first press of a transition button
// shows an "summoning the horse…" toast while the second horse is built and compiled (hidden), then the transition plays; the
// second horse is never drawn before its transition starts; presses meanwhile are ignored.
// Needs the plain copy in the /tmp/t server (:8765) (see pmbtn1.js). `node pmprep1.js [page] [button]` ~1 min.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const page = process.argv[2] || 'horse-main', btn = process.argv[3] || 'pmxWipe';
(async () => {
  const out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:8765/${page}.html`);
  await p.waitForFunction(() => window.pmx && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.waitForTimeout(3000);
  // watch every drawn frame: was the second horse visible while no transition was running?
  await p.evaluate(() => { window.__early = 0; window.__toast = []; const R = horse.renderer, r0 = R.render.bind(R);
    R.render = (sc, cam) => { const PM = horse.PM; if (PM.root && PM.root.visible && !PM.on) window.__early++; return r0(sc, cam); };
    new MutationObserver(() => __toast.push(document.getElementById('toastTxt').textContent)).observe(document.getElementById('toastTxt'), { childList: true, characterData: true, subtree: true }); });
  let r = await p.evaluate(b => { document.getElementById(b).click(); return { prep: !!pmx.PMX.preparing, style: pmx.PMX.style, on: horse.PM.on }; }, btn);
  ok(r.prep && !r.style && !r.on, 'first press: preparing, nothing swapped yet ' + JSON.stringify(r));
  r = await p.evaluate(() => { document.getElementById('pmBtn').click(); return horse.PM.on; });
  ok(!r, 'Pushmi-pullyu button pressed meanwhile: ignored');
  await p.waitForFunction(() => !pmx.PMX.preparing, null, { timeout: 90000 });
  r = await p.evaluate(() => ({ style: pmx.PMX.style, toast: __toast.slice(), ready: horse.PM.ready }));
  ok(!!r.style && r.ready && r.toast.includes('summoning the horse…'), 'then the transition plays after the toast ' + JSON.stringify(r));
  await p.waitForFunction(() => !pmx.PMX.style, null, { timeout: 90000 });
  ok(await p.evaluate(() => horse.PM.on), 'ends as a pushmi-pullyu');
  r = await p.evaluate(b => { __toast = []; document.getElementById(b).click(); return { prep: !!pmx.PMX.preparing, style: pmx.PMX.style }; }, btn);
  ok(!r.prep && !!r.style, 'second press: straight away ' + JSON.stringify(r));
  await p.waitForFunction(() => !pmx.PMX.style, null, { timeout: 90000 });
  ok(await p.evaluate(() => window.__early === 0), 'second horse never drawn while he is not a pushmi-pullyu (' + await p.evaluate(() => __early) + ' frames)');
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(out.join('\n')); await b.close();
})();
