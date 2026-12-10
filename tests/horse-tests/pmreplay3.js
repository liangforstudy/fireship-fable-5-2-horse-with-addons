// pmreplay3.js - recorder.html 1.8.16-Recorder: Dev > Replay > Record puffs OFF. Stepped at 60 fps, rendering stubbed.
//  - Poof and Spread on / off run with Record puffs off: no puff data stored per frame (only a seed / time)
//  - every kept frame shown again: Poof's puffs exactly as live (redrawn from seed + time); Spread's made again by
//    running the puffs over the recorded frames - the same cloud closely: count, centre, size (not exact: 30 steps a second)
//  - stepping forward one frame at a time carries on (fast), stepping back runs again; back to live exact
//  - with Record puffs on again, frames store the puffs as before
// node pmreplay3.js [page]. Needs the /tmp/t server on :8765 (README). ~30 s headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../recorder.html', out = 'pmreplay3.html';
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace('const rdt = Math.min(0.05,', 'const rdt = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ');
for (const k of ['const rdt = window.__dt', 'window.__manual', 'window.__frame = frame']) if (!src.includes(k)) { console.log('FAIL test copy: ' + k + ' not patched in'); process.exit(1); }
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const p = await b.newPage({ viewport: { width: 390, height: 800 } }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });  p.on('console', m => { if (m.text().startsWith('badframe')) console.log(m.text()); });
  await p.goto('http://localhost:8765/' + out);
  await p.waitForFunction(() => window.horse && window.__frame && window.pmx && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; horse.renderer.render = () => {}; horse.REC.secs = 60; });
  const H = (f, a) => p.evaluate(f, a), step = n => H(n => { for (let i = 0; i < n; i++) window.__frame(performance.now()); }, n);
  console.log(T() + ' loaded');
  await H(() => document.getElementById('bPuffRec').click());
  check(await H(() => !horse.REC.puffs && !document.getElementById('bPuffRec').classList.contains('on')), 'Record puffs button turns it off');
  await H(() => {
    window.__cloud = F => { if (!F) return { n: 0 }; const G = F.P.geometry, P = G.attributes.position.array, C = G.attributes.color.array, Z = G.attributes.aSize && G.attributes.aSize.array;
      const o = { n: 0, cx: 0, cy: 0, cz: 0, r: 0, a: 0, raw: [] }; for (let i = 0; i < C.length / 4; i++) { const a = C[i * 4 + 3]; if (a <= 0.002) continue;
        o.n++; o.cx += P[i * 3]; o.cy += P[i * 3 + 1]; o.cz += P[i * 3 + 2]; o.a += a; o.raw.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], a, Z ? Z[i] : F.P.material.size); }
      if (o.n) { o.cx /= o.n; o.cy /= o.n; o.cz /= o.n; o.a /= o.n; for (let k = 0; k < o.raw.length; k += 5) o.r += Math.hypot(o.raw[k] - o.cx, o.raw[k + 1] - o.cy, o.raw[k + 2] - o.cz) / o.n; }
      return o; };
  });
  const BTN = { spread: 'pmxSpread' };
  for (const k of ['poof', 'spread']) for (const dir of ['on', 'off']) {
    if (BTN[k]) await H(b => document.getElementById(b).click(), BTN[k]); else await H(k => pmx.start(k), k);
    await p.waitForFunction(() => !pmx.PMX.preparing, null, { timeout: 120000 });
    const n = await H(async k => { const R = horse.REC, keep = window.__keep = []; let steps = 0;
      const F = () => k === 'poof' ? pmx.PMX.poof : pmx.PMX.sp;
      while ((pmx.PMX.style || steps < 2 || (pmx.PMX.sp && pmx.PMX.sp.live) || (pmx.PMX.poof && pmx.PMX.poof.t >= 0)) && steps < 900) { const n0 = R.frames.length; window.__frame(performance.now()); steps++;
        if (R.frames.length > n0) keep.push([R.frames[R.frames.length - 1], window.__cloud(F())]); }
      return keep.length; }, k);
    const r = await H(k => { const R = horse.REC, F = () => k === 'poof' ? pmx.PMX.poof : pmx.PMX.sp; horse.BENCH.paused = true;
      const stored = window.__keep.some(([f]) => f.x && f.x[k] && f.x[k].i), withSeed = window.__keep.filter(([f]) => f.x && f.x[k] && f.x[k].s !== undefined).length;
      let exact = 0, bad = 0, worst = { dn: 0, dc: 0, dr: 0 }, t = 0, sum = { n: 0, live: 0 }; const nf = window.__keep.length;
      window.__keep.forEach(([f, c]) => { const i = R.frames.indexOf(f); if (i < 0 || i >= R.frames.length - 1) return;
        const t1 = performance.now(); horse.recGo(i); window.__frame(performance.now()); t += performance.now() - t1;
        const d = window.__cloud(F());
        if (k === 'poof') { let m = d.raw.length === c.raw.length ? 0 : 9; if (!m) for (let q = 0; q < c.raw.length; q++) m = Math.max(m, Math.abs(c.raw[q] - d.raw[q])); exact = Math.max(exact, m); }
        else if (c.n > 20) { const dn = Math.abs(d.n - c.n) / c.n, dc = Math.hypot(d.cx - c.cx, d.cy - c.cy, d.cz - c.cz), dr = Math.abs(d.r - c.r) / Math.max(0.05, c.r);
          sum.n += d.n; sum.live += c.n; worst.dn = Math.max(worst.dn, dn); worst.dc = Math.max(worst.dc, dc); worst.dr = Math.max(worst.dr, dr); if (dn > 0.1 || dc > 0.08 || dr > 0.1) { bad++; console.log('badframe', k, window.__keep.findIndex(e => e[0] === f), nf, c.n, d.n, f.pmx.style, f.pmx.t, f.dt); } } });
      // step back one, then forward one (cache): time each
      const mid = R.frames.indexOf(window.__keep[Math.floor(nf * 0.7)][0]);
      let t2 = performance.now(); horse.recGo(mid - 1); window.__frame(performance.now()); const back = performance.now() - t2;
      t2 = performance.now(); horse.recGo(mid); window.__frame(performance.now()); const fwd = performance.now() - t2;
      return { stored, withSeed, nf, exact, bad, worst, ms: t / nf, back, fwd, sum }; }, k);
    // back to live exact
    const live = await H(k => { const R = horse.REC, F = k === 'poof' ? pmx.PMX.poof : pmx.PMX.sp; horse.recGo(R.frames.length - 1); window.__frame(performance.now()); horse.BENCH.paused = false; return true; }, k);
    const w = r.worst;
    if (k === 'poof') check(n > 15 && !r.stored && r.withSeed > 10 && r.exact < 2e-3, `poof ${dir}: ${r.nf} frames, nothing stored (${r.withSeed} with seed + time), redrawn as live (largest diff ${r.exact.toExponential(1)}), ${r.ms.toFixed(1)} ms a frame`);
    else check(n > 15 && !r.stored && r.withSeed > 10 && r.bad === 0, `spread ${dir}: ${r.nf} frames, nothing stored (${r.withSeed} with seed), made again close to live (puffs ${r.sum.n} vs ${r.sum.live} live in all; worst: count ${(w.dn * 100).toFixed(0)}%, centre ${(w.dc * 100).toFixed(1)} cm, size ${(w.dr * 100).toFixed(0)}%), ${r.ms.toFixed(1)} ms a frame, step back ${r.back.toFixed(0)} ms, step forward ${r.fwd.toFixed(1)} ms`);
    await step(30);
  }
  // back to live is exact with puffs off too: snapshot, look back, come back
  await H(() => document.getElementById('pmxSpread').click()); await step(40);
  const a = await H(() => { const c = window.__cloud(pmx.PMX.sp); horse.BENCH.paused = true; horse.recGo(horse.REC.frames.length - 20); window.__frame(performance.now()); horse.recGo(horse.REC.frames.length - 1); const d = window.__cloud(pmx.PMX.sp); horse.BENCH.paused = false;
    let m = c.raw.length === d.raw.length ? 0 : 9; if (!m) for (let q = 0; q < c.raw.length; q++) m = Math.max(m, Math.abs(c.raw[q] - d.raw[q])); return { m, n: c.n }; });
  check(a.n > 20 && a.m === 0, `mid-Spread, look back and come back: puffs exactly as live (${a.n} puffs, diff ${a.m})`);
  await step(120);
  await H(() => document.getElementById('bPuffRec').click()); await H(() => document.getElementById('pmxSpread').click()); await step(30);
  check(await H(() => { const f = horse.REC.frames[horse.REC.frames.length - 1]; return horse.REC.puffs && !!(f.x && f.x.spread && f.x.spread.i); }), 'Record puffs on again: frames store the puffs');
  console.log(T() + (fail ? ' ' + fail + ' FAILED' : ' all passed')); await b.close(); process.exit(fail ? 1 : 0);
})();
