// sel2.js - horse-main.html (user, 2026-12-10): a text selection in the drawer stops at the drawer's visible edge.
// Dragging it up / left over the 3D view must not scroll the drawer or select the text hidden behind the view.
//  - desktop: mouse drag from a hint in the middle of the drawer out over the view (up-left), held there a while
//  - phone: the selection's end moved to text scrolled out of sight above the drawer (what an iOS handle drag does)
//  (the tap-through guard for the view - a real tap inside the view's box that iOS sends to the drawer - can't be
//  made headless: Chrome never hit-tests out of step, and synthetic events are not trusted)
// Needs the plain copy in the /tmp/t server (:8765), saved as live.html (see README). `node sel2.js [url]` ~1 min headless.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const url = process.argv[2] || 'http://localhost:8765/live.html';
(async () => {
  const t0 = Date.now(), out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const mobile of [false, true]) {
    const tag = mobile ? 'phone' : 'desktop';
    const ctx = await b.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(url); await p.waitForFunction(() => document.getElementById('loader')?.classList.contains('done'), null, { timeout: 180000 });
    await p.waitForTimeout(1500);
    // scroll the drawer so plenty of text is hidden above it; pick a hint in the middle of what shows
    const h = await p.evaluateHandle(() => { const pn = document.getElementById('panel'); document.getElementById('dev').classList.add('open');
      pn.scrollTop = 900; const R = pn.getBoundingClientRect();
      return [...pn.querySelectorAll('.hint')].find(e => { const r = e.getBoundingClientRect(); return !e.closest('.na') && r.top > R.top + 60 && r.bottom < R.bottom - 20; }); });
    const check = () => p.evaluate(() => { const pn = document.getElementById('panel'), R = pn.getBoundingClientRect(), S = getSelection();
      if (!S.rangeCount || S.isCollapsed) return { st: pn.scrollTop, len: 0 };
      const r = S.getRangeAt(0), a = document.createRange(); a.setStart(r.startContainer, r.startOffset);
      const q = a.getClientRects()[0] || r.startContainer.parentElement.getBoundingClientRect();
      return { st: pn.scrollTop, len: S.toString().length, startTop: Math.round(q.top), panelTop: Math.round(R.top) }; });
    if (!mobile) {
      const bb = await h.asElement().boundingBox();
      await p.mouse.move(bb.x + bb.width - 20, bb.y + bb.height - 6); await p.mouse.down();
      await p.mouse.move(bb.x + 40, bb.y + 4, { steps: 5 });
      const st0 = await p.evaluate(() => document.getElementById('panel').scrollTop);   // (once the pointer leaves the drawer)
      await p.mouse.move(200, 40, { steps: 10 });   // out over the 3D view, up and left
      await p.waitForTimeout(2500);                   // held there (Chrome would keep auto-scrolling the drawer)
      const r = await check(); await p.mouse.up();
      ok(r.st === st0, `${tag}: drawer didn't scroll while the selection was dragged over the view (${st0} -> ${r.st})`);
      ok(r.len > 0 && r.startTop >= r.panelTop - 2, `${tag}: selection starts inside the visible drawer (text top ${r.startTop}, drawer top ${r.panelTop}, ${r.len} chars)`);
    } else {
      // an iOS handle drag ends with the selection's focus on text hidden above the drawer
      const r0 = await p.evaluate(el => { const pn = document.getElementById('panel'), R = pn.getBoundingClientRect(), S = getSelection();
        const t = [...el.childNodes].find(n => n.nodeType === 3); S.setBaseAndExtent(t, t.textContent.length, t, t.textContent.length);
        const w = document.createTreeWalker(pn, NodeFilter.SHOW_TEXT); let hidden = null;
        for (let n; n = w.nextNode();) { if (!n.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); if (r.getBoundingClientRect().bottom < R.top - 100) { hidden = n; break; } }
        S.extend(hidden, 0); return !!hidden; }, h);
      await p.waitForTimeout(400);
      const r = await check();
      ok(r0 && r.len > 0 && r.startTop >= r.panelTop - 2, `${tag}: selection pulled back to the visible drawer (text top ${r.startTop}, drawer top ${r.panelTop}, ${r.len} chars)`);
      // and plain selecting still works inside it
      await p.evaluate(el => { const S = getSelection(), rg = document.createRange(); rg.selectNodeContents(el); S.removeAllRanges(); S.addRange(rg); }, h);
      await p.waitForTimeout(200);
      const r2 = await p.evaluate(el => getSelection().toString() === el.textContent, h);
      ok(r2, `${tag}: a whole visible hint still selects`);
    }
    ok(!errs.length, `${tag}: no page errors ${errs.join('; ')}`);
    await ctx.close();
  }
  console.log(out.join('\n')); console.log(`sel2: ${Math.round((Date.now() - t0) / 1000)} s`);
  await b.close(); process.exit(out.some(l => l.startsWith('FAIL')) ? 1 : 0);
})();
