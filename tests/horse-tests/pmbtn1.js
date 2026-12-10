// pmbtn1.js - horse-main.html 1.8.10 (user, 2026-12-10):
//  - the Pushmi-pullyu button turns him on / off with a transition: Wipe (the ring) by default; pressing a Dev > Pushmi
//    transitions button makes that one the button's transition (marked on)
//  - the drawer stays put when a transition swaps him after the press (Poof swaps 0.42 s later, the end of Wipe ~2 s later)
//  - double tap on the drawer (not on a control) scrolls it to the top
//  - the loading screen's text can't be selected once loading is done (it sat invisible over the view)
// Needs the plain copy in the /tmp/t server (:8765), saved as horse-main.html (live page, its own frame loop):
//   sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../horse-main.html > /tmp/t/horse-main.html
// `node pmbtn1.js [page]` ~40 s.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const page = process.argv[2] || 'horse-main';
(async () => {
  const t0 = Date.now(), out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:8765/${page}.html`);
  await p.waitForFunction(() => window.pmx && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.waitForTimeout(4000);   // the fade (slow frames headless)
  // loader
  const ld = await p.evaluate(() => { const L = document.getElementById('loader'), cs = getComputedStyle(L);
    const ev = new Event('selectstart', { bubbles: true, cancelable: true }); L.firstElementChild.firstChild.dispatchEvent(ev);
    return { vis: cs.visibility, us: cs.webkitUserSelect || cs.userSelect, blocked: ev.defaultPrevented }; });
  ok(ld.vis === 'hidden' && ld.us === 'none' && ld.blocked, `loader text not selectable after loading (${JSON.stringify(ld)})`);
  // default: Wipe
  const wait = f => p.waitForFunction(f, null, { timeout: 60000 });
  let r = await p.evaluate(() => { document.getElementById('pmBtn').click(); return { style: pmx.PMX.style, on: horse.PM.on, mark: document.getElementById('pmxWipe').classList.contains('on') }; });
  ok(r.style === 'wipe' && r.on && r.mark, `Pushmi-pullyu button: Wipe by default (${JSON.stringify(r)})`);
  await wait(() => !pmx.PMX.style);
  r = await p.evaluate(() => { document.getElementById('pmBtn').click(); return pmx.PMX.style; });
  ok(r === 'wipe', 'Pushmi-pullyu button off: Wipe too');
  await wait(() => !pmx.PMX.style && !horse.PM.on);
  // pick Poof: it becomes the button's transition
  r = await p.evaluate(() => { document.getElementById('pmxPoof').click(); return pmx.PMX.style; });
  await wait(() => !pmx.PMX.style && horse.PM.on);
  r = await p.evaluate(() => { document.getElementById('pmBtn').click(); return { style: pmx.PMX.style, def: pmx.PMX.def,
    marks: ['pmxWipe', 'pmxPoof', 'pmxRear'].map(id => document.getElementById(id).classList.contains('on')) }; });
  ok(r.style === 'poof' && r.def === 'poof' && r.marks.join() === 'false,true,false', `after pressing Poof the button uses Poof (${JSON.stringify(r)})`);
  await wait(() => !pmx.PMX.style && !horse.PM.on);
  // drawer keeps its place: open Dev, scroll so the Pushmi-pullyu button sits mid-drawer, press it (Wipe), watch it
  await p.evaluate(() => { pmx.setDef('wipe'); document.getElementById('dev').classList.add('open'); });
  const y = await p.evaluate(() => { const pn = document.getElementById('panel'), bt = document.getElementById('pmBtn');
    pn.scrollTop += bt.getBoundingClientRect().top - pn.getBoundingClientRect().top - 120; return bt.getBoundingClientRect().top; });
  const btn = await p.$('#pmBtn'); await btn.tap();
  let maxDy = 0;
  for (let i = 0; i < 150 && (i < 40 || await p.evaluate(() => !!pmx.PMX.style)); i++) { await p.waitForTimeout(100);   // the Ring takes ~3 s (slow frames headless)
    maxDy = Math.max(maxDy, Math.abs(await p.evaluate(y => document.getElementById('pmBtn').getBoundingClientRect().top - y, y))); }
  const done = await p.evaluate(() => !pmx.PMX.style && horse.PM.on);
  ok(done && maxDy < 2, `drawer stays put through a Wipe on (Pushmi-pullyu button moved ${maxDy.toFixed(1)} px at most)`);
  // and through a Poof, whose swap comes after the press, anchored on what's at the top once the press is old
  await p.evaluate(() => pmx.setDef('poof'));
  const y2 = await p.evaluate(() => document.getElementById('pmBtn').getBoundingClientRect().top);
  await btn.tap(); maxDy = 0;
  for (let i = 0; i < 25; i++) { await p.waitForTimeout(100);
    maxDy = Math.max(maxDy, Math.abs(await p.evaluate(y => document.getElementById('pmBtn').getBoundingClientRect().top - y, y2))); }
  ok(maxDy < 2, `drawer stays put through a Poof off (moved ${maxDy.toFixed(1)} px at most)`);
  // double tap on a hint: scroll to the top; double tap on a button: doesn't
  const hint = await p.evaluateHandle(() => { const pn = document.getElementById('panel'), R = pn.getBoundingClientRect();
    return [...pn.querySelectorAll('h2, h3')].find(h => { const r = h.getBoundingClientRect(); return r.top > R.top + 10 && r.bottom < R.bottom - 10; }); });
  const st0 = await p.evaluate(() => document.getElementById('panel').scrollTop);
  // two touchends 0 ms apart (headless taps arrive ~2 s apart, too slow to count as a double tap)
  const dbl = el => p.evaluate(el => { const r = el.getBoundingClientRect();
    for (let i = 0; i < 2; i++) { const t = new Touch({ identifier: i, target: el, clientX: r.x + 5, clientY: r.y + 4 });
      el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [t] })); } }, el);
  await dbl(btn); await p.waitForTimeout(1500);
  const stB = await p.evaluate(() => document.getElementById('panel').scrollTop);
  ok(stB > 50, `double tap on a button doesn't scroll the drawer (scrollTop ${st0.toFixed(0)} -> ${stB.toFixed(0)})`);
  await dbl(hint.asElement());
  await p.waitForFunction(() => document.getElementById('panel').scrollTop < 1, null, { timeout: 8000 }).catch(() => {});
  const st1 = await p.evaluate(() => document.getElementById('panel').scrollTop);
  ok(st1 < 1, `double tap on a heading scrolls the drawer to the top (scrollTop ${stB.toFixed(0)} -> ${st1.toFixed(0)})`);
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  console.log(out.join('\n')); console.log(`${page}: ${Math.round((Date.now() - t0) / 1000)} s`);
  await b.close(); process.exit(out.some(l => l.startsWith('FAIL')) ? 1 : 0);
})();
