// Crossing fork 1.8.7.6: Dev > Apple handover is always shown, greyed while the basket is hidden, with Show hidden
// buttons off or on. node handgrey1.js [page] (env as crossing1.js)
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../crossing-test.html';
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/handgrey1.html', fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/'));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0; const p = await b.newPage({ viewport: { width: 390, height: 800 } }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });
  await p.goto('http://localhost:8765/handgrey1.html'); await p.waitForFunction(() => window.horse && horse.BENCH && document.querySelector('#loader.done'), null, { timeout: 180000 });
  await p.evaluate(() => { horse.renderer.render = () => {}; document.getElementById('devBtn').click(); });
  const t = async (want, msg) => { for (const all of [false, true]) { const r = await p.evaluate(all => { document.body.classList.toggle('showAll', all); const e = document.getElementById('handoverSub'); return { grey: e.inert && e.classList.contains('greyed') && getComputedStyle(e.children[1]).opacity === '0.35', shown: e.offsetHeight > 60 }; }, all);
    const ok = r.shown && r.grey === want; if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + msg + `, Show hidden ${all ? 'on' : 'off'}: shown ${r.shown}, greyed ${r.grey}`); } };
  const click = async id => { await p.evaluate(id => document.getElementById(id).click(), id); await p.waitForTimeout(800); };
  await t(true, 'no rider');
  await click('tack'); await p.waitForFunction(() => horse.riderRoot() && !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 }); await p.waitForTimeout(1500);
  await t(true, 'rider, Basket off');
  await click('basketBtn'); await t(false, 'Basket on');
  await p.evaluate(() => document.body.classList.remove('showAll')); await p.click('[data-hand="wait"]'); const m = await p.evaluate(() => [horse.FEED && horse.FEED.mode, document.querySelectorAll('[data-hand]').length]);
  if (m[0] !== 'wait' || m[1] !== 3) fail++; console.log(`picks work: ${m}`);
  if (process.env.SHOT) { await p.evaluate(() => document.getElementById('handoverSub').scrollIntoView()); await p.screenshot({ path: '/tmp/hg-on.png' }); }
  await click('basketBtn'); await t(true, 'Basket off again');
  if (process.env.SHOT) { await p.evaluate(() => { document.body.classList.remove('showAll'); document.getElementById('handoverSub').scrollIntoView(); }); await p.screenshot({ path: '/tmp/hg-off.png' }); }
  console.log(fail ? fail + ' FAILED' : 'all passed'); await b.close(); process.exit(fail ? 1 : 0);
})();
