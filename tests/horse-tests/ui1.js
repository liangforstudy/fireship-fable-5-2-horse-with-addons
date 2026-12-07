// 1.8.7 UI redesign + build pulse (user, 2026-12-07). Needs live.html (README). `node ui1.js` ~60-120 s headless.
// Checks: Dev starts closed and opens; Info button opens the overlay with camera info; floating ◀ ▶ steer while held;
// slider ↺ reset (lit when changed, resets value + output); iPhone UA gets haptic switches on buttons;
// Test scene / + pulse amber (.busy) while their build runs, and the pulse is gone after; Add rider / Hitch cart (toggles) don't pulse.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
let fails = 0; const check = (ok, m) => { console.log((ok ? 'ok   ' : 'FAIL ') + m); if (!ok) fails++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/live.html'); await p.waitForFunction(() => window.horse, null, { timeout: 180000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { const R = horse.renderer; R.render = () => {}; });
  const ev = (f, a) => p.evaluate(f, a);
  check(await ev(() => !document.getElementById('dev').classList.contains('open') && getComputedStyle(document.getElementById('devBody')).display === 'none'), 'Dev starts closed');
  await ev(() => document.getElementById('devBtn').click());
  check(await ev(() => getComputedStyle(document.getElementById('showAll')).display !== 'none'), 'Dev opens');
  check(await ev(() => [...document.querySelectorAll('#devBody h3')].map(h => h.textContent).join('|')) === 'Test scenes|Camera|Long horse|Horse extras|Hair|Show hidden buttons', 'Dev order');
  check(await ev(() => [...document.querySelectorAll('#panel > section > h2')].map(h => h.textContent).join('|')) === 'Controls|Horse|Rider|Accessories|Long horse|Info|About', 'drawer order');
  await ev(() => document.getElementById('infoBtn').click()); await p.waitForTimeout(400);
  check(await ev(() => document.getElementById('infoPanel').classList.contains('open') && /distance [\d.]+ m/.test(document.getElementById('infoCam').textContent)), 'Info overlay shows camera info');
  check(await ev(() => /azimuth/.test(document.getElementById('camTxt').textContent)), 'Info section shows camera info');
  await ev(() => document.getElementById('steerL').dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, bubbles: true })));
  check(await ev(() => horse.state.steer === 1), 'floating ◀ steers while held');
  await ev(() => document.getElementById('steerL').dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, bubbles: true })));
  check(await ev(() => horse.state.steer === 0), '... and stops on release');
  const rs = await ev(() => { const i = document.getElementById('brS'), row = i.closest('.slide'); i.value = 2; i.dispatchEvent(new Event('input', { bubbles: true }));
    const lit = row.classList.contains('changed'); row.querySelector('.rs').click(); return [lit, row.classList.contains('changed'), i.value, document.getElementById('brV').textContent]; });
  check(rs[0] && !rs[1] && rs[2] === '1' && rs[3] === '1.00', 'slider reset ' + JSON.stringify(rs));
  check(await ev(() => document.querySelectorAll('button > .hapOv').length >= document.querySelectorAll('button').length - 2), 'iPhone: haptic switch on buttons');
  // build pulse: press, see .busy while it runs, gone after
  async function pulse(id, done, name) {
    let seen = await ev(id => { const b = document.getElementById(id); b.click(); return b.classList.contains('busy'); }, id);   // (a fast build can end within 50 ms)
    for (let i = 0; i < 40 && !seen; i++) { await p.waitForTimeout(50); seen = await ev(id => document.getElementById(id).classList.contains('busy'), id); }
    check(seen, name + ': pulses while building');
    await p.waitForFunction(done, null, { timeout: 240000 }); await p.waitForTimeout(400);
    check(!(await ev(id => document.getElementById(id).classList.contains('busy'), id)), name + ': pulse gone when done');
  }
  await pulse('lp1', () => horse.LONG && horse.LONG.n >= 1 && !document.getElementById('lp1').classList.contains('busy'), '+ body section');
  await pulse('scStuck', () => !document.getElementById('scStuck').classList.contains('busy'), 'Test scene Stuck');
  for (const id of ['tack', 'cartBtn']) { await ev(id => document.getElementById(id).click(), id); let any = false;
    for (let i = 0; i < 60; i++) { await p.waitForTimeout(50); any ||= await ev(id => document.getElementById(id).classList.contains('busy'), id); }
    check(!any, id + ': toggle does not pulse'); }
  check(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
