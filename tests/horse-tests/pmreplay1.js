// pmreplay1.js - recorder.html 1.8.16-Recorder (P7 replay support, Phase 0 groundwork). Stepped at 60 fps,
// rendering stubbed (like crossing1.js). Checks:
//  - recording walking, then the first Ring press: "summoning the horse…" builds the second horse AND the ring / puff
//    objects before the transition starts; the recording is not wiped (objects are appended, frames kept)
//  - frames are kept all through each transition even while his hooves stand still (Ring, Spread, Pinch, on and off)
//  - a frame from before the second horse existed: the second horse, ring and puffs hidden, its shader values at their
//    built-with values (no cut, no shading)
//  - a frame in the middle of each transition: every listed pushmi uniform (cuts, leg cut, waist / neck shading,
//    squeeze band) equals what was live when it was kept - also after a drawn frame (nothing recomputed while looking back)
//  - the live PMX is not touched while looking back; the bar names the transition; rec() / show() registry hooks run
//  - back to live: every object and every listed uniform exactly as before
// node pmreplay1.js [page]. Needs the /tmp/t server on :8765 (README). ~2-4 min headless.
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core'); const fs = require('fs');
const file = process.argv[2] || __dirname + '/../../recorder.html', out = 'pmreplay1.html';
const src = fs.readFileSync(file, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/')
  .replace('const rdt = Math.min(0.05,', 'const rdt = window.__dt || Math.min(0.05,').replace('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}')
  .replace('window.horse = { ', 'window.__frame = frame; window.horse = { ')
  .replace('window.horse.REC = REC;', 'window.horse.REC = REC; window.horse.recPmU = recPmU; window.horse.recPuSave = recPuSave;');
for (const k of ['const rdt = window.__dt', 'window.__manual', 'window.__frame = frame', 'window.horse.recPmU']) if (!src.includes(k)) { console.log('FAIL test copy: ' + k + ' not patched in'); process.exit(1); }
fs.writeFileSync((process.env.SERVE_DIR || '/tmp/t') + '/' + out, src);
(async () => {
  const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  const p = await b.newPage({ viewport: { width: 390, height: 800 } }); p.on('pageerror', e => { console.log('ERR', e.message); fail++; });
  await p.goto('http://localhost:8765/' + out);
  await p.waitForFunction(() => window.horse && window.__frame && window.pmx && document.getElementById('loader').classList.contains('done'), null, { timeout: 180000 });
  await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; horse.renderer.render = () => {}; });
  const step = n => p.evaluate(n => { for (let i = 0; i < n; i++) window.__frame(performance.now()); }, n);
  const H = (f, a) => p.evaluate(f, a);
  console.log(T() + ' loaded');
  // helpers in the page: everything recorded about the scene (objects + pushmi uniforms) as one array
  await H(() => {
    window.__snap = () => { const R = horse.REC, s = []; horse.scene.updateMatrixWorld();
      for (const o of R.list) { const e = o.matrixWorld.elements; s.push(+o.visible, e[12], e[13], e[14], e[0], e[5]); }
      const L = horse.recPmU(); if (L.length) s.push(...horse.recPuSave(L, new Array(R.pmU.k).fill(0)));
      return s; };
    window.__diff = (a, b) => { if (a.length !== b.length) return 'length ' + a.length + ' vs ' + b.length; let m = 0, at = -1;
      for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > m) { m = d; at = i; } } return m < 1e-9 ? '' : 'max diff ' + m + ' at ' + at; };
    // registry hooks: Ring keeps PMX.t while it runs; show() notes what it got
    window.__shown = []; pmx.PMX_T.wipe.rec = () => pmx.PMX.style === 'wipe' ? pmx.PMX.t : undefined;
    pmx.PMX_T.wipe.show = (d, px) => window.__shown.push([d, px.style || '']);
  });

  // walk a little so the recording has frames from before the second horse
  await H(() => horse.setGait(1, true)); await step(150); await H(() => horse.setGait(0, true)); await step(200);
  const nWalk = await H(() => horse.REC.frames.length), first = await H(() => { window.__f0 = horse.REC.frames[0]; return horse.REC.list.length; });
  check(nWalk > 30 && !(await H(() => horse.PM.built)), `walked: ${nWalk} frames kept, ${first} objects, no second horse yet`);

  // first Ring press: built behind the toast (async, real frames), then it plays
  await H(() => document.getElementById('pmxWipe').click());
  await p.waitForFunction(() => !pmx.PMX.preparing, null, { timeout: 120000 });
  const built = await H(() => ({ pm: horse.PM.built, ring: !!pmx.PMX.ring && !!pmx.PMX.ring.parent, poof: !!pmx.PMX.poof, sp: !!pmx.PMX.sp, style: pmx.PMX.style, n: horse.REC.list.length }));
  check(built.pm && built.ring && built.poof && built.sp, `"summoning the horse…" built the second horse, ring, Poof and Spread puffs ${JSON.stringify(built)}`);
  // run each transition on and off, noting the live pushmi uniforms at every kept frame
  const runs = [];
  const runOne = async (btn, name) => {
    if (await H(() => !pmx.PMX.style)) await H(b => document.getElementById(b).click(), btn);
    const style = await H(() => pmx.PMX.style), n0 = await H(() => horse.REC.frames.length);
    let still = 0, steps = 0;
    for (; steps < 600 && await H(() => !!pmx.PMX.style); steps++) {
      const r = await H(() => { const R = horse.REC, n = R.frames.length; window.__frame(performance.now());
        const f = R.frames[R.frames.length - 1], L = horse.recPmU(), live = horse.recPuSave(L, new Array(R.pmU.k).fill(0));
        return { n: R.frames.length, ok: R.frames.length === n || !f.pu || window.__diff(Array.from(f.pu), live) === '', idle: R.idle }; });
      if (r.idle && steps > 1) still++;   // (the flag only updates on capture steps: the first may still be from before the press)
      if (!r.ok) { check(false, `${name}: kept frame's uniforms = live ones`); break; }
    }
    await step(40);   // puffs drift on, he settles
    const n1 = await H(() => horse.REC.frames.length);
    runs.push({ name, style, from: n0, to: n1 });
    check(style && steps < 600 && still === 0, `${name}: ran (${style}, ${steps} steps), frames kept the whole way (${n1 - n0} new, ${still} skipped as still)`);
  };
  await H(() => { horse.REC.secs = 60; });   // long enough to keep all of it
  await runOne('pmxWipe', 'Ring on'); await runOne('pmxWipe', 'Ring off');
  await runOne('pmxSpread', 'Spread on'); await runOne('pmxSpread', 'Spread off');
  await runOne('pmxPinch', 'Pinch on'); await runOne('pmxPinch', 'Pinch off');
  const kept = await H(() => ({ f0: horse.REC.frames[0] === window.__f0, n: horse.REC.frames.length, list: horse.REC.list.length }));
  check(kept.f0, `recording not wiped by the new objects: oldest frame still the walking one (${kept.n} frames, ${first} -> ${kept.list} objects)`);

  // back in time
  const live0 = await H(() => window.__snap());
  const pmx0 = await H(() => JSON.stringify(Object.fromEntries(Object.entries(pmx.PMX).filter(([, v]) => typeof v !== 'object'))));
  await H(() => { horse.BENCH.paused = true; horse.recGo(0); }); await step(2);   // paused: replay doesn't play on
  const old = await H(() => { const U = horse.PM.uA, Ub = horse.PM.uB;
    return { root: horse.PM.root.visible, ring: pmx.PMX.ring.visible, sp: pmx.PMX.sp.P.visible, clip: U.uPmClip.value.w, all: U.uPmAll.value + Ub.uPmAll.value, leg: U.uPmLegMode.value, fx: U.uPmLegFx.value, sq: U.uSqP.value.y + Ub.uSqP.value.y }; });
  check(!old.root && !old.ring && !old.sp && old.clip > 1e5 && old.all === 0 && old.leg === 0 && old.sq === 0, `oldest frame (before the second horse): it, the ring and puffs hidden, no cut / shading ${JSON.stringify(old)}`);
  for (const r of runs) {
    const i = Math.floor((r.from + r.to) / 2);
    await H(i => horse.recGo(i), i); await step(3);   // drawn frames while looking back: nothing may recompute the cuts
    const res = await H(i => { const f = horse.REC.frames[i], L = horse.recPmU(); return { d: f.pu ? window.__diff(Array.from(f.pu), horse.recPuSave(L, new Array(horse.REC.pmU.k).fill(0))) : 'no pu', bar: document.getElementById('bTime').textContent, st: f.pmx.style }; }, i);
    check(res.d === '' && (!res.st || res.bar.includes(pmxName(res.st))), `${r.name}: mid frame ${i} shows its recorded uniforms (${res.d || 'same'}), bar "${res.bar}"`);
  }
  function pmxName(s) { return { wipe: 'Ring', spread: 'Magic', pinch: 'P', rear: 'Camera', poof: 'Poof' }[s]; }   // (Pinch shows as Pop or Squeeze since 1.8.17)
  const hook = await H(() => { const w = window.__shown.filter(([d, s]) => s === 'wipe'); return { n: window.__shown.length, ring: w.length, num: w.every(([d]) => typeof d === 'number'), none: window.__shown.filter(([d, s]) => !s).every(([d]) => d === undefined) }; });
  check(hook.ring > 0 && hook.num && hook.none, `rec() / show() hooks: show got the Ring's kept t on its frames, undefined elsewhere ${JSON.stringify(hook)}`);
  const pmx1 = await H(() => JSON.stringify(Object.fromEntries(Object.entries(pmx.PMX).filter(([, v]) => typeof v !== 'object'))));
  check(pmx0 === pmx1, 'live PMX untouched while looking back');
  // back to live
  await H(() => horse.recGo(horse.REC.frames.length - 1));
  const live1 = await H(() => window.__snap()), d = await H(([a, b]) => window.__diff(a, b), [live0, live1]);
  check(d === '', `back to live: every object and pushmi uniform exactly as before (${d || 'same'})`);
  await H(() => { horse.BENCH.paused = false; }); await step(30);
  check(true, T() + ' done');
  console.log(fail ? fail + ' FAILED' : 'all passed'); await b.close(); process.exit(fail ? 1 : 0);
})();
