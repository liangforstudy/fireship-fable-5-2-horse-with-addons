// anim4.js - animations.html 1.8.39-Anim (user, 2026-12-12): Dev > Replay records the idles and plays them back.
//  - Groom (one-head horse; only the neck moves, the hooves stay put) is recorded instead of being cut out as "still"
//  - scrubbing back into it shows the neck curled round, going back to live shows him as he is now
//  - Apple basket (pushmi-pullyu): the crunch is in the recording, and a recorded frame shows the apple in a mouth
// Plain copy in the /tmp/t server (:8765): sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g' ../../animations.html > /tmp/t/animations.html
// `node anim4.js` ~8 min headless.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
(async () => {
  const t0 = Date.now(), out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/animations.html');
  await p.waitForFunction(() => window.horse && document.getElementById('loader').classList.contains('done'), null, { timeout: 400000 });
  await p.evaluate(() => { horse.IDLE.auto = false; horse.REC.secs = 120; }); await p.waitForTimeout(3000);
  const neck = () => p.evaluate(() => { const B = horse.B, f = n => Math.abs(n.rotation.y) + Math.abs(n.rotation.z) + Math.abs(n.rotation.x); return f(B.neck1) + f(B.neck2) + f(B.head); });
  const scrub = async i => { await p.evaluate(i => { const s = document.getElementById('bScrub'); s.value = i; s.dispatchEvent(new Event('input')); }, i); await p.waitForTimeout(800); };
  const rest = await neck(), n0 = await p.evaluate(() => horse.REC.frames.length);
  await p.waitForFunction(() => horse.hIdleOk(), null, { timeout: 120000 });
  await p.evaluate(() => { horse.refreshAvail(); document.getElementById('pmIdle11').click(); horse.IDLE.side = 1; });
  await p.waitForFunction(() => horse.IDLE.t > 3.5, null, { timeout: 400000 });
  const r = await p.evaluate(() => ({ n: horse.REC.frames.length, idle: horse.REC.idle }));
  ok(r.n > n0 + 30 && !r.idle, `Groom is recorded (frames ${n0} -> ${r.n}, ${r.idle ? 'still' : 'live'})`);
  const live = await neck();
  await scrub(Math.max(0, r.n - 25)); const back = await neck(), pos = await p.evaluate(() => horse.REC.pos);
  ok(pos >= 0 && back > rest + 0.3, `scrubbed back into Groom: neck curled round (rest ${rest.toFixed(2)}, recorded ${back.toFixed(2)})`);
  await scrub(1e6); const now = await neck(), pos2 = await p.evaluate(() => horse.REC.pos);
  ok(pos2 < 0 && Math.abs(now - live) < 0.5, `back to live (${now.toFixed(2)} vs ${live.toFixed(2)})`);
  const play = () => p.evaluate(() => { const b = document.getElementById('bPlayV'); if (b.getAttribute('aria-label') === 'Play') b.click(); });   // scrubbing pauses him: press Play
  await play();
  await p.evaluate(() => { horse.IDLE.out = true; }); await p.waitForFunction(() => !horse.IDLE.id, null, { timeout: 400000 });
  // pushmi-pullyu Apple basket: the crunch and the apple in the mouth
  await p.evaluate(() => horse.pmSet(true)); await p.waitForFunction(() => horse.PM.on && horse.PM.built, null, { timeout: 120000 });
  await p.waitForFunction(() => horse.pmIdleOk(), null, { timeout: 120000 });
  await p.evaluate(() => { horse.refreshAvail(); document.getElementById('pmIdle4').click(); });   // Apple basket comes from lying
  await p.waitForFunction(() => horse.IDLE.id === 4 && horse.IDLE.w >= 1, null, { timeout: 400000 });
  await p.evaluate(() => { horse.refreshAvail(); document.getElementById('pmIdle6').click(); });
  await p.waitForFunction(() => horse.REC.frames.some(f => f.snd && f.snd.some(s => s[0] === 'crunch')), null, { timeout: 500000 }).then(() => ok(true, 'Apple basket: the crunch is in the recording'), () => ok(false, 'Apple basket: the crunch is in the recording'));
  const hit = await p.evaluate(async () => {   // step back through the last frames until one shows the apple in a mouth
    const s = document.getElementById('bScrub'), n = horse.REC.frames.length, wait = () => new Promise(r => setTimeout(r, 250));
    for (let i = n - 2; i > Math.max(0, n - 120); i -= 3) { s.value = i; s.dispatchEvent(new Event('input')); await wait(); if (horse.IDLE.apple && horse.IDLE.apple.visible) return i; }
    return -1; });
  ok(hit >= 0, `Apple basket: a recorded frame shows the apple in a mouth (frame ${hit})`);
  await scrub(1e6); await play();
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  console.log(out.join('\n')); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
  await b.close();
})();
