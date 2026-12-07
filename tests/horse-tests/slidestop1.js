// Sliding stop (1.7.3-Gait): Stand or Walk picked at a canter / gallop skids like the 180 at speed (scrape sound,
// braced legs, hooves sliding), then stands or walks on. node slidestop1.js [page.html]  (needs the /tmp/t server on
// :8765, see README; env PW, CHROME). Stepped at 60 fps with rendering stubbed. ~15 s headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || '../../gait-fix.html', out = 'slidestop1-' + file.split('/').pop();
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace(/const (r?dt) = Math\.min\(0\.05,/, 'const $1 = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('function skidSound(sec) {', 'function skidSound(sec) { window.__skids = (window.__skids || 0) + 1;')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { turnBy, ');
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 320, height: 240 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/' + out); await p.waitForFunction(() => window.horse && window.__frame, null, { timeout: 180000 });
  console.log(`load ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  const r = await p.evaluate(() => {
    window.__manual = true; window.__dt = 1 / 60; const h = horse, st = h.state, res = [];
    h.renderer.render = () => {};
    const F = n => { for (let i = 0; i < n; i++) window.__frame(0); };
    const prep = g => { h.setGait(0, true, true); F(240); if (g) { h.setGait(g, true); F(300); } window.__skids = 0; };
    // run after a command; returns stats
    const watch = (frames) => {
      let lifts = 0, skid12 = 0, stopT = -1, maxSk = 0, prev = h.legs.map(L => L.stance), maxStW = 0, sink = 0; const on = h.legs.map(() => 0);
      for (let i = 0; i < frames; i++) { window.__frame(0);
        if (i === 11) skid12 = st.skid; maxSk = Math.max(maxSk, st.skid);
        h.legs.forEach((L, k) => { if (prev[k] && !L.stance && st.skid > 0.3 && st.v > 0.5) lifts++;   // (once he's nearly stopped he may step a stretched hind leg under) prev[k] = L.stance;
          on[k] = L.stance ? on[k] + 1 / 60 : 0; if (st.skid < 0.05 && st.v > 1 && st.sliding === null) maxStW = Math.max(maxStW, on[k]); });
        if (st.skid < 0.05) sink = Math.max(sink, st.dropF, st.dropH);
        if (stopT < 0 && st.v < 0.05) stopT = i / 60; }
      return { lifts, skid12, stopT, maxSk, skids: window.__skids, v: st.v, idle: st.idle, down: h.legs.every(L => L.stance), drop: Math.max(st.dropF, st.dropH), maxStW, sink, gait: st.gait };
    };
    const check = (name, ok, s) => res.push(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${s}`);
    const fmt = x => `skid@0.2s ${x.skid12.toFixed(2)}, max skid ${x.maxSk.toFixed(2)}, sounds ${x.skids}, lift-offs in skid ${x.lifts}, stopped at ${x.stopT.toFixed(2)} s, end v ${x.v.toFixed(2)}, sink ${(x.sink * 100).toFixed(1)} cm`;
    let x;
    prep(4); h.setGait(0, true); x = watch(240);
    check('gallop -> Stand slides', x.skid12 > 0.8 && x.skids === 1 && x.lifts === 0 && x.stopT > 0 && x.stopT < 1.2 && x.down && x.drop < 0.01 && x.sink < 0.05, fmt(x) + `, all down ${x.down}, settled ${x.idle}`);
    prep(3); h.setGait(0, true); x = watch(240);
    check('canter -> Stand slides', x.skid12 > 0.8 && x.skids === 1 && x.lifts === 0 && x.stopT > 0 && x.down && x.sink < 0.05, fmt(x));
    prep(4); h.setGait(1, true); x = watch(300);
    const walkSt = 0.63 * 1.10;
    check('gallop -> Walk slides then walks', x.skid12 > 0.8 && x.skids === 1 && x.lifts === 0 && Math.abs(x.v - 1.5) < 0.01 && x.maxStW < 1.6 * walkSt && x.sink < 0.05,
      fmt(x) + `, longest walk stance ${(x.maxStW / walkSt).toFixed(2)}x`);
    prep(2); h.setGait(0, true); x = watch(180);
    check('trot -> Stand: no slide', x.maxSk < 0.05 && x.skids === 0, fmt(x));
    prep(4); h.setGait(3, true); x = watch(120);
    check('gallop -> canter (one step down): no slide', x.maxSk < 0.05 && x.skids === 0, fmt(x));
    prep(4); h.setGait(0, true, true); x = watch(240);
    check('rider-off stop (noSlide) at a gallop: no slide', x.maxSk < 0.05 && x.skids === 0 && x.sink < 0.06, fmt(x));   // plain run-down from a gallop: ~4-5 cm for a moment (main 1.7.3: 20 cm)
    prep(4); h.setGait(0, true); F(12); h.setGait(4, true); x = watch(120);
    check('Gallop during the slide calls it off', st.sliding === null && x.v > 10 && x.skids === 1 && x.sink < 0.05, fmt(x));
    prep(4); h.setGait(0, true); F(12); h.turnBy(2); x = watch(400);
    const yaw0 = st.yaw;
    check('180 during the slide: one sound, turns, stays standing', window.__skids === 1 && st.turnTo === null && st.gait === 0 && x.v < 0.05, fmt(x) + `, gait ${st.gait}`);
    prep(4); h.turnBy(2); x = watch(400);
    check('180 at a gallop (unchanged): skid, one sound, gallops on', x.skid12 > 0.8 && x.skids === 1 && st.gait === 4 && st.turnTo === null, fmt(x) + `, gait ${st.gait}`);
    return res.join('\n');
  });
  console.log(r);
  const fails = (r.match(/FAIL/g) || []).length;
  console.log(`${fails ? fails + ' FAILED' : 'all ok'} - total ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await b.close(); process.exit(fails ? 1 : 0);
})();
