// 1.8.1-Skin: close-up ghost strands (user's iPhone shot 2026-12-06, "keep out + fade", 10 sections, camera just
// above his croup). Fading his hindquarters opened a view into the open back end of the long body's tube, so the
// tube's inside rings and what's tucked into it showed as dithered strands. Now the tube fades as a whole ring and
// anything of it seen through either open end is dropped. Test: camera behind his croup looking forward; checks the
// open-end discs are set up (uCutOn, 32 outline radii) and draws the view with and without dropping what's seen
// through them: the strands are what differs (pictures /tmp/closefade.png fixed, /tmp/closefade_old.png without).
// Needs index.html made from horse-skin.html (README sed lines, with `window.horse = { upd: updateHorse,`).
// Run: node closefade1.js [page, default index]   Passes when the discs are set and they drop > 0.5 % of the picture.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const {chromium} = require(PW);
const pg = process.argv[2] || 'index', T0 = Date.now();
(async () => {
  const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: 400, height: 500}}); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  await p.goto(`http://localhost:8765/${pg}.html`); await p.waitForFunction(() => window.horse, null, {timeout: 180000});
  await p.evaluate(() => document.getElementById('lp1').click());
  await p.waitForFunction(() => horse.LONG.n === 1 && horse.SKIN.built, null, {timeout: 300000}); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; const h = horse, L = h.LONG; h.setLongCount(10);
    const dw = document.getElementById('drawer'); if (dw) dw.style.display = 'none';
    h.renderer.setSize(400, 500); h.camera.aspect = 0.8; h.camera.updateProjectionMatrix();
    for (let i = 0; i < 40; i++) { h.upd(1 / 60); h.updLong(1 / 60); }
    const E = L.end, fx = Math.cos(E.yaw), fz = -Math.sin(E.yaw), hx = E.x - fx * 0.8, hz = E.z - fz * 0.8;
    h.CAMF.mode = 'both'; h.CAMF.style = 1; h.CAMF.U.uFadeOn.value = 1; h.CAMF.U.uFadeStyle.value = 1;
    h.controls.target.set(hx + fx * 3, 1.1, hz + fz * 3); h.camera.position.set(hx + fx * 0.3, 1.55, hz + fz * 0.3);
    h.camera.lookAt(h.controls.target); h.scene.updateMatrixWorld(true);
    for (let i = 0; i < 30; i++) h.camClose(1 / 30);
    h.camera.lookAt(h.controls.target); h.scene.updateMatrixWorld(true); h.camClose(1 / 30);
    const U = h.CAMF.U, disc = !!(U.uCutOn && U.uCutOn.value === 1 && h.SKIN.cutR && h.SKIN.cutR.length === 32 && h.SKIN.cutR.every(x => x > 0.1));
    const gl = h.renderer.getContext(), W = 400, H = 500;
    const grab = () => { h.renderer.render(h.scene, h.camera); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return [a, h.renderer.domElement.toDataURL('image/png')]; };
    const [A, png] = grab(); if (U.uCutOn) U.uCutOn.value = 0; const [B, old] = grab();
    let d = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 60) d++;
    return { frac: d / (W * H), png, old, disc };
  });
  require('fs').writeFileSync('/tmp/closefade.png', Buffer.from(r.png.split(',')[1], 'base64'));
  require('fs').writeFileSync('/tmp/closefade_old.png', Buffer.from(r.old.split(',')[1], 'base64'));
  const ok = r.disc && r.frac > 0.005 && !errs.length;
  console.log(`behind his croup, 10 sections, keep out + fade: open-end discs ${r.disc ? 'set' : 'MISSING'}, they drop ${(r.frac * 100).toFixed(2)} % of the picture - ${ok ? 'ok' : 'FAIL'}`);
  console.log(`${ok ? 'all passed' : 'FAILED'} - total ${((Date.now() - T0) / 1000).toFixed(1)} s`);
  await b.close(); process.exit(ok ? 0 : 1);
})();
