// + / +10 / - pressed while the first body sections are still being built (loading toast) queue up instead of being
// dropped (1.7.11-Long, user 2026-12-05). Live page: + then +10, +10, - during the build -> 20 sections.
// `node queue1.js` (needs live.html made from the page under test, see README; env PW, CHROME). ~30 s.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 480, height: 800 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/live.html'); await p.waitForFunction(() => window.horse, null, { timeout: 120000 });
  const shown = [];
  await p.evaluate(() => { const c = id => document.getElementById(id).click(); c('lp1'); c('lp10'); c('lp10'); c('lm1'); });
  shown.push(await p.evaluate(() => [horse.LONG.n, document.getElementById('longN').textContent]));
  await p.waitForFunction(() => horse.LONG.n > 0, null, { timeout: 180000 });
  await p.waitForTimeout(500);
  const end = await p.evaluate(() => [horse.LONG.n, document.getElementById('longN').textContent]);
  const ok = end[0] === 20 && end[1] === '20' && shown[0][1] === '20';
  console.log(`${ok ? 'PASS' : 'FAIL'} during the build: n ${shown[0][0]}, label ${shown[0][1]}; after: n ${end[0]}, label ${end[1]} (want 20)  [${((Date.now() - t0) / 1000).toFixed(0)} s]`);
  await b.close(); process.exit(ok ? 0 : 1);
})();
