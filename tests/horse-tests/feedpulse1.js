// 1.8.1: Give apple pulses amber (same .busy / turnPulse as 90 / 180 / Spook / Giddy up!) instead of the old toast.
// node feedpulse1.js [page] - stepped at 60 fps, rendering stubbed. Rider on, basket on. Checks:
//  standing press: pulses and goes amber, feeds, pulse gone when done; walking press: pulses while he walks (no feeding
//  yet), feeds once he stands, then the pulse goes; walking press + press again: wait cancelled, no pulse, no feeding;
//  his own idle feeding (no press) pulses too; no toast anywhere.
// Needs the /tmp/t server on :8765 (README). ~1-2 min headless (most of it loading the rider).
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../horse-main.html', out = 'feedpulse1.html';
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now(); const log = m => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's ' + m);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 800 } }); const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/' + out); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  await p.evaluate(() => document.getElementById('tack').click());
  await p.waitForFunction(() => horse.riderRoot() && !document.getElementById('toast').classList.contains('show'), null, { timeout: 180000 });
  log('rider on');
  await p.evaluate(() => { document.getElementById('basketBtn').click(); window.__manual = true; window.__dt = 1 / 60; horse.renderer.render = () => {}; });
  await p.waitForTimeout(300);
  const step = n => p.evaluate(n => { for (let i = 0; i < n; i++) window.__frame(0); }, n);
  const st = () => p.evaluate(() => ({ busy: document.getElementById('feedBtn').classList.contains('busy'), t: horse.FEED.t, want: horse.FEED.want,
    anim: getComputedStyle(document.getElementById('feedBtn')).animationName, toast: document.getElementById('toast').classList.contains('show') }));
  const press = () => p.evaluate(() => document.getElementById('feedBtn').click());
  const gait = g => p.evaluate(g => horse.setGait(g, true), g);
  const noIdle = () => p.evaluate(() => { horse.FEED.next = 1e9; });
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const amberSeen = async () => { for (let i = 0; i < 24; i++) { await p.waitForTimeout(50);
      const m = (await p.evaluate(() => getComputedStyle(document.getElementById('feedBtn')).backgroundColor)).match(/[\d.]+/g).map(Number);
      if (m[0] > 200 && m[1] > 120 && m[1] < 200 && m[2] < 120) return true; } return false; };
  const runOut = async () => { for (let i = 0; i < 60; i++) { await step(10); const s = await st(); if (!s.busy && s.t < 0) return i * 10; } return -1; };
  // 1. standing press
  await noIdle(); await gait(0); await step(120);
  await press(); await step(2); let s = await st();
  check(s.busy && s.t >= 0 && s.anim === 'turnPulse', 'standing press: pulsing and feeding ' + JSON.stringify(s));
  check(await amberSeen(), 'standing press: goes amber');
  let f = await runOut(); s = await st(); check(f > 0 && !s.busy, `standing press: pulse gone when done (${f} frames)`); check(!s.toast, 'no toast');
  // 2. walking press: waits
  await noIdle(); await gait(1); await step(180); await press(); await step(60); s = await st();
  check(s.busy && s.want && s.t < 0 && !s.toast, 'walking press: pulsing while it waits, not feeding yet, no toast ' + JSON.stringify(s));
  await gait(0); let started = false; for (let i = 0; i < 40 && !started; i++) { await step(10); started = (await st()).t >= 0; }
  check(started, 'walking press: feeds once he stands');
  f = await runOut(); check(f > 0, `walking press: pulse gone when done (${f} frames)`);
  // 3. press again cancels the wait
  await noIdle(); await gait(1); await step(180); await press(); await step(10); await press(); await step(2); s = await st();
  check(!s.busy && !s.want, 'pressed again while waiting: cancelled ' + JSON.stringify(s));
  await gait(0); await step(300); s = await st(); check(s.t < 0 && !s.busy, 'cancelled: no feeding once he stands');
  // 4. his own idle feeding pulses too
  await p.evaluate(() => { horse.FEED.next = 0.5; }); started = false;
  for (let i = 0; i < 30 && !started; i++) { await step(10); s = await st(); started = s.t >= 0; }
  check(started && s.busy, 'idle feeding by himself: pulses ' + JSON.stringify(s));
  f = await runOut(); check(f > 0, `idle feeding: pulse gone when done (${f} frames)`);
  log((errs.length ? errs.length + ' page errors | ' : 'no page errors | ') + (fail ? fail + ' FAILED' : 'all passed'));
  await b.close(); process.exit(fail || errs.length ? 1 : 0);
})();
