// Crossing fork 1.8.7.3: the phone divider stays below the viewer. node divider1.js [page] (env as crossing1.js)
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../crossing-test.html';
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/divider1.html', fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}'));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0; const check = (ok, m) => { console.log((ok ? 'ok   ' : 'FAIL ') + m); if (!ok) fail++; };
  const p = await b.newPage({ viewport: { width: 390, height: 800 } }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });
  await p.goto('http://localhost:8765/divider1.html'); await p.waitForFunction(() => window.horse && horse.BENCH && document.querySelector('#loader.done'), null, { timeout: 180000 });
  await p.evaluate(() => { window.__manual = true; horse.renderer.render = () => {}; }); await p.waitForTimeout(1500);
  const m = () => p.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect(); return { v: r('view').bottom, t: r('split').top, h: r('split').height, p: r('panel').top }; });
  const snug = x => Math.abs(x.v - x.t) < 1 && Math.abs(x.t + 12 - x.p) < 2.5;   // the drawer starts under the thin handle; the tall handle lies over it
  const items = () => p.evaluate(() => document.querySelector('#panel section:nth-of-type(3)').getBoundingClientRect().top);
  const trace = () => p.evaluate(async () => { const o = [], t0 = performance.now(); while (performance.now() - t0 < 900) { o.push(document.getElementById('view').getBoundingClientRect().bottom); await new Promise(r => setTimeout(r, 16)); } return Math.max(...o) - Math.min(...o); });
  const a = await m(); check(a.h < 15 && snug(a), `thin: ${JSON.stringify(a)}`);
  await p.mouse.move(195, a.t + 6); await p.mouse.down(); const d1 = await trace(), g = await m();
  check(g.h > 43 && snug(g) && Math.abs(g.t - a.t) < 1 && d1 < 1, `touched: grows downward only (viewer edge moved ${d1.toFixed(1)} px, height ${g.h})`);
  await p.mouse.move(195, a.t + 66, { steps: 5 }); const e = await m(); await p.evaluate(() => { document.getElementById('panel').scrollTop = 120; });
  const i1 = await items();  check(Math.abs(e.t - a.t - 60) < 1.5 && snug(e), `drag 60 px: moved ${(e.t - a.t).toFixed(1)} px`);
  await p.mouse.up(); await p.mouse.click(380, e.p + 60); const d2 = await trace(), z = await m(), i2 = await items();
  check(Math.abs(i2 - i1) < 1, `touching the drawer (part scrolled) doesn't move what's in it (${(i2 - i1).toFixed(1)} px)`);
  check(z.h < 15 && snug(z) && Math.abs(z.t - e.t) < 1 && d2 < 1, `let go: shrinks upward to the viewer (edge moved ${d2.toFixed(1)} px)`);
  // at the top of the drawer: pushed down by the tall handle, still while a finger is down, gap closed after
  await p.evaluate(() => { document.getElementById('panel').scrollTop = 0; });
  const top = () => p.evaluate(() => document.querySelector('#panel h2').getBoundingClientRect().top), h0 = await top();
  await p.mouse.move(195, z.t + 6); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up(); const h1 = await top(), k = await m();
  check(Math.abs(h1 - h0 - 32) < 1 && h1 >= k.t + k.h, `at the top: pushed down ${(h1 - h0).toFixed(1)} px, not covered`);
  await p.mouse.move(380, z.p + 200); await p.mouse.down(); await p.waitForTimeout(900); const h2 = await top(); check(Math.abs(h2 - h1) < 1, `finger down: stays put (${(h2 - h1).toFixed(1)} px)`);
  await p.mouse.up(); await p.waitForTimeout(1000); const h3 = await top(); check(Math.abs(h3 - h0) < 1, `let go: gap closes (${(h3 - h0).toFixed(1)} px left)`);
  // scrolled past the gap: it goes without anything moving
  await p.mouse.move(195, z.t + 6); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
  await p.mouse.move(380, z.p + 200); await p.mouse.down(); await p.evaluate(() => { document.getElementById('panel').scrollTop = 100; }); const h4 = await top();
  await p.mouse.up(); await p.waitForTimeout(1000); const h5 = await top(); check(Math.abs(h5 - h4) < 1 && await p.evaluate(() => document.documentElement.style.getPropertyValue('--push') === '0px'), `scrolled past the gap: nothing moves (${(h5 - h4).toFixed(1)} px)`);
  console.log(fail ? fail + ' FAILED' : 'all passed'); await b.close(); process.exit(fail ? 1 : 0);
})();
