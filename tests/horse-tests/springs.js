// Tail springs + Hair panel + Show hidden + Far shadows default.
// Stepped at a fixed 60 fps (numbers don't depend on render speed). Prints timings for each part.
//   node springs.js [page]     (from this folder; default ../../horse-main.html, three.js from the CDN)
// Env: PW = path to playwright-core (default: the fla-viewer-fix copy on this PC), GPU=1 to use the graphics card.
const t0 = Date.now(), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const sec = t => ((Date.now() - t) / 1000).toFixed(1) + ' s';
const times = [], fails = [];
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails.push(msg); };
(async () => {
  // test copy: expose the step function
  const src = fs.readFileSync(path.resolve(__dirname, process.argv[2] || '../../horse-main.html'), 'utf8').replace('window.horse = { ', 'window.horse = { upd: updateHorse, ');
  if (!src.includes('upd: updateHorse')) throw new Error('could not expose updateHorse');
  const page = path.join(os.tmpdir(), 'horse-springs-test.html'); fs.writeFileSync(page, src);
  const gpu = process.env.GPU === '1';
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: gpu ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1000, height: 700 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  let t = Date.now();
  await p.goto('file:///' + page.replace(/\\/g, '/'));
  await p.waitForFunction(() => window.horse && window.horse.upd, null, { timeout: 180000 });
  times.push(['load page', sec(t)]);

  // panel
  t = Date.now();
  const ui = await p.evaluate(() => {
    const st = id => { const s = getComputedStyle(document.getElementById(id)); return [s.display, +s.opacity]; };
    const r = { before: st('feedBtn') };
    document.getElementById('showAll').click(); r.shown = st('feedBtn');
    document.getElementById('tailSpr').click(); r.slOff = +getComputedStyle(document.querySelector('.tailOpt')).opacity;
    document.getElementById('tailSpr').click(); r.slOn = +getComputedStyle(document.querySelector('.tailOpt')).opacity;
    document.getElementById('showAll').click();
    r.titles = [...document.querySelectorAll('#panel *, #bar *')].filter(e => e.title).length;
    r.farOn = document.getElementById('shB').classList.contains('on');
    return r;
  });
  check(ui.before[0] === 'none', 'rider buttons hidden with no rider');
  check(ui.shown[0] !== 'none' && ui.shown[1] < 0.5, 'Show hidden: rider buttons shown greyed out');
  check(ui.slOff < 0.5 && ui.slOn === 1, 'sliders grey out when Tail springs is off');
  check(ui.titles === 0, 'no mouse tooltips anywhere in the panel or gait bar');
  check(ui.farOn, 'Far shadows on by default');
  times.push(['panel checks', sec(t)]);

  // tail, stepped
  const run = (k, g) => p.evaluate(([k, g]) => {
    const H = window.horse, S = H.state; window.requestAnimationFrame = () => 0; H.HAIR.k = k; H.HAIR.g = g;
    const sum = a => +(H.B.tail2.rotation[a] + H.B.tail3.rotation[a] + H.B.tail4.rotation[a]).toFixed(3);
    const st = n => { for (let i = 0; i < n; i++) { S.time += 1 / 60; H.upd(1 / 60); } };
    const spread = () => { const C = H.CLUMP, m = [0, 0, 0]; for (let c = 0; c < C.n; c++) { const o = C.off[c * 3 + 2]; m[0] += o.x / C.n; m[1] += o.y / C.n; m[2] += o.z / C.n; }
      let d = 0; for (let c = 0; c < C.n; c++) { const o = C.off[c * 3 + 2]; d += Math.hypot(o.x - m[0], o.y - m[1], o.z - m[2]) / C.n; } return d; };
    let bad = false; const chk = () => { for (let k = 0; k < 5; k++) { const r = H.B['tail' + k].rotation; if (!isFinite(r.x) || !isFinite(r.z)) bad = true; } };
    H.setGait(0); st(240);
    H.setGait(4); st(360); chk(); const gallop = sum('z'), gallopSpread = +spread().toFixed(3);
    H.setGait(0); let peak = -9; for (let i = 0; i < 120; i++) { st(1); peak = Math.max(peak, sum('z')); } chk();
    st(300); const rest = sum('z'), restSpread = +spread().toFixed(3);
    H.setGait(3); st(240); S.steer = 1; let side = 0; for (let i = 0; i < 120; i++) { st(1); side = Math.max(side, Math.abs(sum('x'))); } S.steer = 0; chk();
    H.setGait(0); st(400);
    return { gallopSpread, restSpread, gallop, stopPeak: +peak.toFixed(3), rest, turnSide: +side.toFixed(3), bad };
  }, [k, g]);
  const R = {};
  for (const [name, k, g] of [['default', 3, 3], ['1x', 1, 1], ['push 0', 1, 0], ['floppy', 0.4, 2]]) {   // default Stiffness / Push = 3 / 3 since 1.7.6
    t = Date.now(); R[name] = await run(k, g); times.push([`tail ${name} (TK x${k}, TG x${g})`, sec(t)]);
    console.log(name.padEnd(8), JSON.stringify(R[name]));
  }
  check(!R.default.bad && !R['1x'].bad && !R['push 0'].bad && !R.floppy.bad, 'tail stays finite (no spring blow-up)');
  check(R.default.stopPeak > R['push 0'].stopPeak + 0.2, 'stopping from a gallop swings the tail forward (default vs push 0)');
  check(R.default.turnSide > R['push 0'].turnSide + 0.1, 'turning flings the tail outward');
  check(R.floppy.stopPeak > R['1x'].stopPeak, 'softer, more push = bigger swing');
  check(Math.abs(R.default.rest) < 0.1, 'tail settles back when standing');
  // clumps: locks spread apart at speed, none when springs are off; shader compiles and renders
  t = Date.now();
  const cl = await p.evaluate(() => { const H = window.horse, S = H.state, C = H.CLUMP; H.HAIR.k = H.HAIR.g = 1;
    const st = n => { for (let i = 0; i < n; i++) { S.time += 1 / 60; H.upd(1 / 60); } };
    let fin = true; H.setGait(4); st(300); for (const o of C.off) if (!isFinite(o.x + o.y + o.z)) fin = false;
    const tips = Array.from({ length: C.n }, (_, c) => C.off[c * 3 + 2].length()), maxTip = Math.max(...tips);
    H.camera.position.set(S.x - 3.2, 1.5, S.z + 1.6); H.controls.target.set(S.x - 1, 1, S.z); H.controls.update(); H.renderer.render(H.scene, H.camera); const png = H.renderer.domElement.toDataURL('image/png');
    H.HAIR.on = false; st(2); const offOff = Math.max(...C.off.map(o => o.length())); H.HAIR.on = true;
    return { png, fin, maxTip: +maxTip.toFixed(3), minTip: +Math.min(...tips).toFixed(3), offOff };
  });
  fs.writeFileSync(path.join(os.tmpdir(), 'horse-springs-gallop.png'), Buffer.from(cl.png.split(',')[1], 'base64')); delete cl.png;   // canvas grab: page.screenshot waits for a frame that never comes once the loop is stopped
  console.log('clumps  ', JSON.stringify(cl), '\n  screenshot:', path.join(os.tmpdir(), 'horse-springs-gallop.png'));
  times.push(['clumps + render', sec(t)]);
  check(cl.fin && cl.maxTip < 0.25, 'clump offsets stay finite and within 22 cm');
  check(R.default.gallopSpread > 0.02 && R.default.gallopSpread > R.default.restSpread * 1.5, 'locks spread apart at a gallop (more than standing)');
  check(cl.maxTip - cl.minTip > 0.01, 'clumps move differently from each other');
  check(cl.offOff === 0, 'Tail springs off: clumps fall back together');
  check(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); fs.unlinkSync(page);
  console.log('\nTimings' + (gpu ? ' (GPU)' : ' (software rendering)'));
  for (const [n, s] of times) console.log('  ' + n.padEnd(30) + s);
  console.log('  ' + 'total'.padEnd(30) + sec(t0));
  console.log(fails.length ? `\n${fails.length} FAILED` : '\nall passed');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
