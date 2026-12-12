// bugs-fixes-on-main.html 1.8.23-Fix (user, 2026-12-12). Plain copy in the /tmp/t server (:8765) saved as fix.html:
// `node fixmain1.js [fix]` ~1.5 min. Phone: a finger scrolling the drawer up over the 3D view never makes it go back;
// sliding the drawer handle keeps the menu where it is on screen (part scrolled), and moves it with the drawer at the top.
// Desktop: the mouse over the menu still counts as the pointer he looks at.
const { chromium } = require('playwright-core');
const page = process.argv[2] || 'fix', out = [], ok = (c, m) => { out.push((c ? 'PASS ' : 'FAIL ') + m); console.log(out[out.length - 1]); };
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [], load = async ctx => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://localhost:8765/${page}.html`); await p.waitForFunction(() => window.horse && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 }); return p; };
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await load(ctx), cdp = await ctx.newCDPSession(p);
    const r = await p.evaluate(() => { const q = document.getElementById('panel').getBoundingClientRect(); return { top: q.top, h: q.height }; });
    await p.evaluate(() => { const P = document.getElementById('panel'); window._log = []; P.addEventListener('scroll', () => _log.push(P.scrollTop), { passive: true }); });
    const x = 200, y0 = r.top + r.h - 60, y1 = 120, N = 40;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
    for (let i = 1; i <= N; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (y1 - y0) * i / N }] }); await p.waitForTimeout(25); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500);
    const log = await p.evaluate(() => _log); let back = 0; for (let i = 1; i < log.length; i++) if (log[i] < log[i - 1] - 0.5) back++;
    ok(log.length > 10 && back === 0, `scrolling up over the 3D view never jumps back (${log.length} steps, ${back} back)`);
    // slide the handle: menu stays put when part scrolled
    const slide = async (dy) => {
      const s = await p.evaluate(() => { const sp = document.getElementById('split').getBoundingClientRect(), P = document.getElementById('panel');
        return { x: sp.left + 60, y: sp.top + sp.height / 2, hy: P.getBoundingClientRect().top + parseFloat(getComputedStyle(P).paddingTop) - P.scrollTop, st: P.scrollTop }; });
      await p.mouse.move(s.x, s.y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(s.x, s.y + dy * i / 10); await p.mouse.up(); await p.waitForTimeout(700);
      const e = await p.evaluate(() => { const P = document.getElementById('panel'); return { hy: P.getBoundingClientRect().top + parseFloat(getComputedStyle(P).paddingTop) - P.scrollTop, st: P.scrollTop }; });
      return { moved: e.hy - s.hy, st0: s.st, st1: e.st };
    };
    await p.evaluate(() => { document.getElementById('panel').scrollTop = 300; }); await p.waitForTimeout(400);
    let m = await slide(120); ok(Math.abs(m.moved) < 3, `part scrolled: sliding the drawer down 120 px leaves the menu in place (moved ${m.moved.toFixed(1)} px)`);
    m = await slide(-120); ok(Math.abs(m.moved) < 3, `part scrolled: sliding it back up leaves the menu in place (moved ${m.moved.toFixed(1)} px)`);
    await p.evaluate(() => { document.getElementById('panel').scrollTop = 0; }); await p.waitForTimeout(400);
    m = await slide(100); ok(m.moved > 60, `at the top: the menu moves down with the drawer (moved ${m.moved.toFixed(1)} px)`);
    await ctx.close(); }
  { const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await load(ctx);
    const pr = await p.evaluate(() => { const q = document.getElementById('panel').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + 200 }; });
    await p.mouse.move(300, 300); await p.waitForTimeout(300);
    const a = await p.evaluate(() => horse.lookPtr ? horse.lookPtr() : null);
    await p.mouse.move(pr.x, pr.y, { steps: 5 }); await p.waitForTimeout(300);
    const c = await p.evaluate(() => horse.lookPtr ? horse.lookPtr() : null);
    ok(a && c && c.x > 1 && c.x !== a.x, `mouse over the menu moves the look pointer (x ${a && a.x.toFixed(2)} -> ${c && c.x.toFixed(2)})`);
    await ctx.close(); }
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  await b.close(); const f = out.filter(l => l.startsWith('FAIL')).length;
  console.log(`${f ? f + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(f ? 1 : 0);
})();
