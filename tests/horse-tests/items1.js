// items1.js - characters and items step 2a (user, 2026-12-13): the tack set is an item. Steps a whole Snack (Apple) on the
// stepped test copy golden-mh.js writes (/tmp/t/golden-<page>) and checks where the tack item is: worn on the horse's
// back -> held by the rider -> on the ground -> held -> worn again; all its parts (saddle, bit rings, reins) show and
// hide together. Run golden-mh.js (any scenario) on the page first so the stepped copy exists.
//   node items1.js [Rewrite.html]
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const page = process.argv[2] || 'Rewrite.html';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__dt = 0; });
  await p.goto(`http://localhost:8765/golden-${page}`);
  await p.waitForFunction(() => window.horse && window.__frame && window.introDone, null, { timeout: 240000 });
  ok(await p.evaluate(() => Array.isArray(horse.ITEMS)), 'ITEMS list exposed');
  await p.evaluate(() => { horse.IDLE.auto = false; document.getElementById('tack').click(); });
  await p.waitForFunction(() => horse.riderRoot() && horse.RF.mode === 'seated' && horse.ANIMALS[0].tackSet, null, { timeout: 120000 });
  await p.evaluate(() => { horse.dufBuild(); horse.renderer.render = () => {}; });
  await p.waitForTimeout(500); await p.evaluate(() => { window.__manual = true; window.__dt = 1 / 60; });
  const s0 = await p.evaluate(() => { const t = horse.ANIMALS[0].tackSet; return { at: t.at, by: t.by && t.by.name, slot: t.slot, kind: t.kind, n: t.parts.length, vis: t.parts.map(o => o.visible) }; });
  ok(s0.kind === 'tack' && s0.at === 'worn' && s0.slot === 'back' && s0.n === 5, 'rider added: tack set worn on his back, 5 parts (saddle, 2 reins, 2 bit rings) ' + JSON.stringify(s0));
  ok(s0.vis.every(v => v), 'all its parts show together');
  let started = false; for (let i = 0; i < 60 && !started; i++) { started = await p.evaluate(() => horse.dufStart('apple')); if (!started) await p.evaluate(() => { for (let k = 0; k < 5; k++) window.__frame(-1); }); }
  ok(started, 'Snack (Apple) starts');
  const seq = [], seqA = [], seqS = []; let n = 0;   // (seqS: the stool, unused in Apple)
  while (n < 8000) { const s = await p.evaluate(() => { for (let k = 0; k < 10; k++) window.__frame(-1); const t = horse.ANIMALS[0].tackSet, D = horse.DUF;
      const pa = D.apples && D.apples[D.pick], st = horse.ITEMS.find(i => i.kind === 'stool');
      return { at: t.at + (t.by ? ':' + t.by.name : '') + (t.slot ? ':' + t.slot : ''), on: D.on, onBody: t.parts[0].parent === horse.B.body,
        pa: pa && D.pick >= 0 ? pa.at + (pa.by ? ':' + pa.by.name : '') + (pa.slot ? ':' + pa.slot : '') : null, st: st ? st.at : null }; });
    n += 10; if (s.pa && seqA[seqA.length - 1] !== s.pa) seqA.push(s.pa); if (s.st && seqS[seqS.length - 1] !== s.st) seqS.push(s.st); const last = seq[seq.length - 1]; if (!last || last.at !== s.at) seq.push({ at: s.at, f: n, onBody: s.onBody }); if (!s.on) break; }
  console.log('  sequence: ' + seq.map(x => `${x.at} @${x.f}`).join(' -> '));
  const want = ['worn:horse:back', 'held:rider:hands', 'ground', 'held:rider:hands', 'worn:horse:back'];
  const got = seq.map(x => x.at);
  ok(JSON.stringify(got) === JSON.stringify(want), 'worn -> held -> ground -> held -> worn ' + JSON.stringify(got));
  ok(seq[0].onBody && seq[seq.length - 1].onBody, 'the saddle hangs on his body when worn, at the start and the end');
  // step 2c: the stash apples, the stool (Apple scene) and the flashlight (Golden light)
  const ap = await p.evaluate(() => { const I = horse.ITEMS, ap = I.filter(i => i.kind === 'apple' && i.duf);
    return { n: ap.length, eaten: ap.filter(i => i.at === 'eaten').length, inside: ap.filter(i => i.at === 'inside' && i.slot === 'stash').length,
      basket: !!I.find(i => i.kind === 'basket'), feed: !!I.find(i => i.kind === 'apple' && !i.duf), stool: (I.find(i => i.kind === 'stool') || {}).at }; });
  ok(ap.n > 10 && ap.eaten === 1 && ap.inside === ap.n - 1, `stash apples are items: ${ap.n}, one eaten, ${ap.inside} still inside the stash`);
  ok(ap.basket && ap.feed, 'the basket and the feed apple are items');
  ok(ap.stool === 'none', 'the stool is not out in the Apple scene (' + ap.stool + ')');
  ok(JSON.stringify(seqA) === JSON.stringify(['inside:horse:stash', 'held:rider:hand', 'eaten']), 'the apple he picks: inside -> held -> eaten ' + JSON.stringify(seqA));
  // Golden light: the flashlight
  let st2 = false; for (let i = 0; i < 200 && !st2; i++) { st2 = await p.evaluate(() => horse.dufStart('golden')); if (!st2) await p.evaluate(() => { for (let k = 0; k < 10; k++) window.__frame(-1); }); }
  ok(st2, 'Snack (Golden light) starts');
  const seqF = [], seqS2 = []; for (let m = 0; m < 8000; m += 10) { const s = await p.evaluate(() => { for (let k = 0; k < 10; k++) window.__frame(-1); const f = horse.ITEMS.find(i => i.kind === 'flashlight');
      const st = horse.ITEMS.find(i => i.kind === 'stool'); return { at: f.at + (f.by ? ':' + f.by.name : '') + (f.slot ? ':' + f.slot : ''), on: horse.DUF.on, st: st.at + (st.by ? ':' + st.by.name : '') + (st.slot ? ':' + st.slot : '') }; });
    if (seqF[seqF.length - 1] !== s.at) seqF.push(s.at); if (seqS2[seqS2.length - 1] !== s.st) seqS2.push(s.st); if (!s.on) break; }
  ok(JSON.stringify(seqS2) === JSON.stringify(['none', 'held:rider:hand', 'ground', 'held:rider:hand', 'none']), 'the stool (Golden light only needs it): none -> held -> ground while he stands on it -> held -> none ' + JSON.stringify(seqS2));
  ok(JSON.stringify(seqF) === JSON.stringify(['inside:horse:stash', 'held:rider:hand', 'inside:horse:stash']), 'the flashlight: inside -> held -> back inside ' + JSON.stringify(seqF));
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  console.log(`\n${fails ? fails + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`); await b.close(); process.exit(fails ? 1 : 0);
})();
