// Tail jitter during "Giddy up!" (rearing), 1.7.9-Wind. For 0, 1 and 30 body sections, tail springs on and off:
// rears from a stand (fixed 60 fps, Math.random seeded so swishes are the same every run) and follows the visible
// tail tip (end of the last tail bone + its lock's spring offset) frame by frame. Prints, per case:
//  - jump: biggest move of the tip in one frame (cm) - fast is fine if it's smooth (a swish is fast)
//  - jerk: biggest change of that move from one frame to the next (2nd difference, cm) - this is the jitter
//  - rms:  typical jerk over the whole rear (cm)
// Passes when jerk < 2.5 cm and, with springs on, rms < 0.5 cm (before the fix: jerk 3.4-7.7, rms up to 1.2).
//   node tailjit1.js [page]     (from this folder; default ../../wind.html, three.js from the CDN)
// Env: PW = path to playwright-core, CHROME = Chrome path (default /usr/bin/google-chrome), GPU=1 for the graphics card.
const t0 = Date.now(), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const sec = t => ((Date.now() - t) / 1000).toFixed(1) + ' s';
const fails = [], check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails.push(msg); };
(async () => {
  const src = fs.readFileSync(path.resolve(__dirname, process.argv[2] || '../../wind.html'), 'utf8').replace('window.horse = { ', 'window.horse = { upd: updateHorse, ');
  if (!src.includes('upd: updateHorse')) throw new Error('could not expose updateHorse');
  const page = path.join(os.tmpdir(), 'horse-tailjit-test.html'); fs.writeFileSync(page, src);
  const gpu = process.env.GPU === '1';
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: gpu ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  let t = Date.now();
  await p.goto('file:///' + page.replace(/\\/g, '/'));
  await p.waitForFunction(() => window.horse && window.horse.upd, null, { timeout: 180000 });
  await p.evaluate(() => document.getElementById('lp1').click());                     // builds the section pieces
  await p.waitForFunction(() => horse.LONG.n === 1, null, { timeout: 180000 });
  console.log('load page + first section', sec(t));
  for (const n of [0, 1, 30]) for (const spr of [true, false]) {
    t = Date.now();
    const r = await p.evaluate(({ n, spr }) => {
      window.requestAnimationFrame = () => 0;
      let sd = 12345; Math.random = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      const h = horse, st = h.state, V = h.B.hips.position.constructor, Q = h.B.hips.quaternion.constructor;
      const step = () => { h.upd(1 / 60); h.updLong(1 / 60); };
      h.HAIR.on = spr; h.setLongCount(n); document.querySelector('[data-g="0"]').click();
      for (let i = 0; i < 400 && (st.rear >= 0 || st.pendingRear); i++) step();         // finish any earlier rear
      for (let i = 0; i < 120; i++) step();
      h.rearUp();
      const pts = [];
      for (let i = 0; i < 400; i++) {
        step(); if (i > 30 && st.rear < 0 && !st.pendingRear) break;
        h.scene.updateMatrixWorld(true);
        const tip = h.B.tail4.localToWorld(new V(0, -0.25, 0));                         // end of the hair below the last bone
        tip.add(h.CLUMP.off[2].clone().applyQuaternion(new Q().setFromAxisAngle(new V(0, 1, 0), st.yaw)));   // its lock's offset (horse frame)
        if (![tip.x, tip.y, tip.z].every(Number.isFinite)) return { bad: true };
        pts.push([tip.x, tip.y, tip.z]);
      }
      let jump = 0, jerk = 0, ss = 0;
      for (let i = 1; i < pts.length; i++) jump = Math.max(jump, Math.hypot(...[0, 1, 2].map(k => pts[i][k] - pts[i - 1][k])));
      for (let i = 2; i < pts.length; i++) { const a = Math.hypot(...[0, 1, 2].map(k => pts[i][k] - 2 * pts[i - 1][k] + pts[i - 2][k])); jerk = Math.max(jerk, a); ss += a * a; }
      return { frames: pts.length, jump: jump * 100, jerk: jerk * 100, rms: Math.sqrt(ss / (pts.length - 2)) * 100 };
    }, { n, spr });
    const tag = `${n} sections, springs ${spr ? 'on ' : 'off'}`;
    if (r.bad) { check(false, tag + ': tail tip not finite'); continue; }
    console.log(`${tag}: jump ${r.jump.toFixed(2)} cm  jerk ${r.jerk.toFixed(2)} cm  rms ${r.rms.toFixed(2)} cm  (${r.frames} frames, ${sec(t)})`);
    check(r.jerk < 2.5, `${tag}: no jolt (jerk < 2.5 cm)`);
    if (spr) check(r.rms < 0.5, `${tag}: smooth overall (rms < 0.5 cm)`);
  }
  check(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
  console.log('total ' + sec(t0));
  console.log(fails.length ? fails.length + ' failed' : 'all passed');
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
