// 1.7.2-Skin: how long the page freezes while the first body section (and the one skin) is built through the real
// "+" button (longest gap between drawn frames, and the toast must move), then how long rebuilding the skin takes as
// the horse grows (1..12, 50, 100, 200 sections) and when a gap slider moves. Uses live.html (plain copy, see README).
// Headless software rendering is slow, so compare the numbers with each other, not with a phone.
// Run: node skinload1.js
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const {chromium} = require(PW);
(async () => {
  const T0 = Date.now();
  const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: 600, height: 400}}); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  p.on('console', m => { if (/built in/.test(m.text())) console.log(m.text().slice(0, 200)); });
  await p.goto('http://localhost:8765/live.html'); await p.waitForFunction(() => window.horse, null, {timeout: 180000});
  await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => {
    const gaps = [], toast = []; let last = performance.now(), on = true;
    const tick = () => { const t = performance.now(); gaps.push(t - last); last = t;
      const el = document.getElementById('toastBar'); if (el) toast.push(el.style.width || el.style.transform || ''); if (on) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const t0 = performance.now(); document.getElementById('lp1').click();
    while (horse.LONG.n < 1) await new Promise(r => setTimeout(r, 50));
    const total = performance.now() - t0; await new Promise(r => setTimeout(r, 300)); on = false;
    const sorted = gaps.slice().sort((a, b) => b - a);
    return { total: Math.round(total), frames: gaps.length, worst: sorted.slice(0, 5).map(Math.round), toastSteps: new Set(toast).size, skinMs: horse.SKIN.ms, steps: (horse.SKIN.steps || []).join(', '), pieceMs: horse.LONG.pieceMs, pieceSteps: (horse.LONG.steps || []).join(', ') };
  });
  console.log(`first section: ${r.total} ms in all, ${r.frames} frames drawn, longest frames ${r.worst.join(' / ')} ms, toast positions ${r.toastSteps}, skin build work ${r.skinMs} ms\n  old section pieces ${r.pieceMs} ms (${r.pieceSteps}); skin steps: ${r.steps}`);
  const g = await p.evaluate(() => {
    const h = horse, out = [], time = f => { const t = performance.now(); f(); return Math.round(performance.now() - t); };
    for (const n of [2, 3, 4, 5, 6, 8, 10, 12, 50, 100, 200]) {
      const ms = time(() => { h.setLongCount(n); h.updLong(1 / 60); });
      out.push(`${n}:${ms}ms/${h.SKIN.cache.size}`);
    }
    const sl = document.getElementById('gFB'); sl.value = 1.5; const ms1 = time(() => { sl.dispatchEvent(new Event('input')); h.updLong(1 / 60); });
    const ms2 = time(() => { h.updLong(1 / 60); });
    sl.value = 1.18; sl.dispatchEvent(new Event('input')); h.setLongCount(3); h.updLong(1 / 60);
    return `grow (ms / cached pieces): ${out.join('  ')}\ngap slider move at 200 sections: ${ms1} ms, next frame ${ms2} ms`;
  });
  console.log(g);
  console.log(errs.length ? `FAIL ${errs.length} errors` : 'no script errors', `- total ${((Date.now() - T0) / 1000).toFixed(1)} s`);
  await b.close();
})();
