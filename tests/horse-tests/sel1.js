// text selection: UI text (version number, hints) selects; game view and controls don't. node sel1.js [url]
const { chromium } = require('playwright');
(async () => {
  const url = process.argv[2] || 'http://localhost:8765/live.html';
  const t0 = Date.now(), b = await chromium.launch(), fails = [];
  for (const mobile of [false, true]) {
    const ctx = await b.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url); await p.waitForFunction(() => document.getElementById('loader')?.classList.contains('done'), null, { timeout: 180000 }); await p.waitForTimeout(1500);   // loaded (the loading screen covers the drawer until then)
    const r = await p.evaluate(() => {
      const us = s => { const e = document.querySelector(s); return e ? getComputedStyle(e).webkitUserSelect || getComputedStyle(e).userSelect : 'missing'; };
      // fire a real selectstart on a text node and see if it's cancelled
      const blocked = s => { const e = document.querySelector(s); const n = [...e.childNodes].find(c => c.nodeType === 3) || e; const ev = new Event('selectstart', { bubbles: true, cancelable: true }); n.dispatchEvent(ev); return ev.defaultPrevented; };
      // select the version number's text through the Selection API (what a long-press / drag ends up doing)
      const ver = document.getElementById('ver'); const sel = getSelection(); sel.removeAllRanges(); const rg = document.createRange(); rg.selectNodeContents(ver); sel.addRange(rg);
      return { ver: us('#ver'), hint: us('#panel .hint'), button: us('#bar button'), canvas: us('#c'), speed: us('#speed'), range: us('input[type=range]'),
        verBlocked: blocked('#ver'), hintBlocked: blocked('#panel .hint'), btnBlocked: blocked('#bar button'), speedBlocked: blocked('#speed'), selText: sel.toString() };
    });
    // desktop: drag across a hint with the mouse
    let drag = '';
    if (!mobile) {
      await p.evaluate(() => getSelection().removeAllRanges());
      const h = await p.$('#panel .hint'); await h.scrollIntoViewIfNeeded(); const bb = await h.boundingBox();
      await p.mouse.move(bb.x + 4, bb.y + 6); await p.mouse.down(); await p.mouse.move(bb.x + bb.width - 10, bb.y + 6, { steps: 8 }); await p.mouse.up();
      drag = await p.evaluate(() => getSelection().toString());
      await p.evaluate(() => getSelection().removeAllRanges());
      const c = await (await p.$('#c')).boundingBox();
      await p.mouse.move(c.x + 50, c.y + 50); await p.mouse.down(); await p.mouse.move(c.x + 300, c.y + 200, { steps: 8 }); await p.mouse.up();
      r.canvasDrag = await p.evaluate(() => getSelection().toString());
    }
    const tag = mobile ? 'phone' : 'desktop';
    console.log(tag, JSON.stringify(r), 'hintDrag=' + JSON.stringify(drag.slice(0, 40)), errs.length ? 'ERRORS ' + errs.join('; ') : '');
    const ok = (c, m) => { if (!c) fails.push(tag + ': ' + m); };
    ok(r.ver === 'text' || r.ver === 'auto', 'version number not selectable'); ok(r.hint === 'text' || r.hint === 'auto', 'hint not selectable');
    ok(r.button === 'none' && r.canvas === 'none' && r.speed === 'none' && r.range === 'none', 'a control / the view is selectable');
    ok(!r.verBlocked && !r.hintBlocked, 'selectstart cancelled on UI text'); ok(r.btnBlocked && r.speedBlocked, 'selectstart allowed on controls / view');
    ok(r.selText.includes('Version'), 'version text did not select');
    if (!mobile) { ok(drag.length > 5, 'mouse drag over a hint selected nothing'); ok(r.canvasDrag === '', 'drag on the view selected text'); }
    ok(!errs.length, 'page errors');
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'PASS', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  process.exit(fails.length ? 1 : 0);
})();
