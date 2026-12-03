// P1 gallop wave on his own spine (normal horse, no segments).
// Needs index.html made from long-horse-test.html (README sed lines, plus `window.horse = { upd: updateHorse, WAVE`).
// Samples the height of his croup (top of the hips) and withers (top of the chest) for 2 s at Stand, Canter and
// Gallop, with Body wave on and off. Expect: Stand flat; with the wave on, a bigger croup/withers swing than off,
// croup peaking before the withers (positive lag), and a lift while all four hooves are off the ground.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const {chromium} = require(PW);
(async () => {
  const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: 600, height: 400}}); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/index.html'); await p.waitForFunction(() => window.horse, null, {timeout: 120000});
  const r = await p.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js');
    window.requestAnimationFrame = () => 0;
    const h = horse, out = [], v = new T.Vector3();
    const top = (bone, x, y) => { bone.updateWorldMatrix(true, false); return v.set(x, y, 0).applyMatrix4(bone.matrixWorld).y; };
    for (const [g, name] of [[0, 'Stand'], [3, 'Canter'], [4, 'Gallop']]) for (const on of [false, true]) {
      h.WAVE.on = on; document.querySelector(`[data-g="${g}"]`).click();
      for (let i = 0; i < 240; i++) h.upd(1 / 60);
      const cr = [], wi = [], lift = [];
      for (let i = 0; i < 120; i++) { h.upd(1 / 60); h.scene.updateMatrixWorld(true);
        cr.push(top(h.B.hips, -0.05, 0.25)); wi.push(top(h.B.chest, 0.05, 0.22)); lift.push(h.WAVE.lift); }
      const sw = a => Math.max(...a) - Math.min(...a);
      // lag (frames) at which withers best matches the croup
      const mean = a => a.reduce((x, y) => x + y) / a.length, mc = mean(cr), mw = mean(wi);
      let best = 0, bl = 0; for (let L = 0; L < 30; L++) { let s = 0; for (let i = 0; i + L < 120; i++) s += (cr[i] - mc) * (wi[i + L] - mw); if (s > best) { best = s; bl = L; } }
      out.push(`${name.padEnd(6)} wave ${on ? 'on ' : 'off'}: croup swing ${(sw(cr) * 100).toFixed(1)} cm, withers swing ${(sw(wi) * 100).toFixed(1)} cm, withers follow croup by ${bl} frames, max lift ${(Math.max(...lift) * 100).toFixed(1)} cm`);
    }
    return out.join('\n');
  });
  console.log(r); await b.close();
})();
