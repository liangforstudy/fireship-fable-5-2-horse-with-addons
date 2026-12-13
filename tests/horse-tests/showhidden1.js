// v1.5 one "Show hidden buttons" system: walks every state and checks each tagged control is
//   available -> shown normally; unavailable -> hidden (Show hidden off) / greyed + unclickable (Show hidden on).
// Also: "why" hints, keys follow their buttons, Show hidden starts off on every load, and a source check that
// nothing hides or greys itself the old way. Needs live.html (see README). `node showhidden1.js`
// Fast by default (2026-12-04): once the page has loaded, the 3D picture is not drawn (renderer.render is a no-op) -
// the buttons don't need it, and software rendering made each frame ~1 s. The frame loop itself keeps running
// (requestAnimationFrame is NOT stubbed), so builds through the loading toast (rider, cart, sections) still finish;
// stopping the loop is what made other scripts hang. Env DRAW=1 draws as before. A watchdog stops the run with the
// name of the stuck part if one part takes longer than STALL seconds (default 240).
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const fs = require('fs'), path = require('path');
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; };
const STALL = +(process.env.STALL || 240) * 1000; let dog = null, part = 'load';
const arm = () => { clearTimeout(dog); dog = setTimeout(() => { console.log(`STUCK: the part after "${part}" took over ${STALL / 1000} s - stopping`); process.exit(2); }, STALL); };
const T0 = Date.now(), lap = (() => { let t = Date.now(); arm(); return n => { const d = Date.now() - t; t = Date.now(); part = n; arm(); console.log(`  [${n}: ${(d / 1000).toFixed(1)} s]`); }; })();
// no drawing (see the top); the loop and the loading toast keep running
const noDraw = pg => process.env.DRAW === '1' ? null : pg.evaluate(() => { const R = horse.renderer; if (!R.__draw) { R.__draw = R.render.bind(R); R.render = () => {}; } });

// source check: the old ways are gone
const src = fs.readFileSync(path.join(__dirname, process.env.PAGE || '../../horse-main.html'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
check(!/\.disabled\s*=/.test(src), 'source: no bare .disabled = toggles');
check(!/\bdisabled>/.test(src) && !/ disabled[ >]/.test(src.replace(/button:disabled/g, '')), 'source: no disabled attributes in the markup');
check(!/style\.display\s*=/.test(src), 'source: no style.display hiding');
check(!/rideOnly|off-now|'riding'/.test(src), 'source: old classes (rideOnly, off-now, riding) gone');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__quickTack = true; });   // saddle-up.html: Add rider pops in (no saddle up scene)
  await p.goto('http://localhost:8765/live.html'); await p.waitForFunction(() => window.horse, null, { timeout: 120000 }); await p.waitForTimeout(500);
  await p.evaluate(() => { try { localStorage.removeItem('horseTurns.showAll'); } catch (e) {} });
  await noDraw(p);
  // 1.8.7: most switches live in the Dev section, which starts closed on every load; open it so they can be seen
  check(await p.evaluate(() => !document.getElementById('dev').classList.contains('open')), 'Dev starts closed');
  await p.click('#devBtn'); check(await p.evaluate(() => getComputedStyle(document.getElementById('showAll')).display !== 'none'), 'Dev opens');
  lap('load');
  const st = sel => p.evaluate(sel => { horse.refreshAvail(); const el = document.querySelector(sel), c = getComputedStyle(el);
    return { shown: c.display !== 'none', grey: +c.opacity < 0.5 && c.pointerEvents === 'none', na: el.classList.contains('na') }; }, sel);
  const showAll = on => p.evaluate(on => { if (document.body.classList.contains('showAll') !== on) document.getElementById('showAll').click(); }, on);
  // expect 'ok' (shown, not grey), 'off' (hidden normally, grey with Show hidden on), 'gone' (hidden either way)
  async function expect(label, map) {
    for (const sa of [false, true]) { await showAll(sa);
      for (const [sel, want] of Object.entries(map)) { const s = await st(sel);
        const good = want === 'ok' ? s.shown && !s.grey : want === 'gone' ? !s.shown : sa ? s.shown && s.grey : !s.shown;
        check(good, `${label} | Show hidden ${sa ? 'on ' : 'off'} | ${sel} ${want} -> ${JSON.stringify(s)}`); } }
    await showAll(false);
  }
  const riderCtl = ['#clothes', '#trotBtn', '#bodyType', '#basketBtn', '#offBtn'];
  const all = (ids, w) => Object.fromEntries(ids.map(i => [i, w]));

  await expect('no rider', { ...all(riderCtl, 'off'), '#feedBtn': 'off', '#jumpBtn': 'off', '#ctrlBtn': 'off', '#joy': 'off', '#mountF': 'off',
    '#feedWhy': 'off', '#cartWhy': 'off', '[data-g="4"]': 'ok', '#leadB': 'ok', '#rowFF': 'off', '#rowBB': 'off', '#flankB': 'off', '.tailOpt': 'ok' });
  // a greyed control can't be clicked: Show hidden on, click the greyed Clothes -> nothing changes
  await showAll(true);
  const clk = await p.evaluate(() => { const el = document.elementFromPoint(...(r => [r.x + r.width / 2, r.y + r.height / 2])(document.getElementById('clothes').getBoundingClientRect()));
    return el && el.id; });
  check(clk !== 'clothes', 'greyed Clothes does not take a click (hit: ' + clk + ')');
  await showAll(false);
  await p.keyboard.press('KeyF'); await p.keyboard.press('KeyJ'); await p.waitForTimeout(200);
  check(await p.evaluate(() => horse.RF.mode === 'seated'), 'no rider: F / J do nothing');
  lap('no rider');

  await p.click('#tack'); await p.waitForFunction(() => horse.riderRoot() && horse.state.ridden, null, { timeout: 120000 }); await p.waitForTimeout(800);
  await expect('riding', { ...all(riderCtl, 'ok'), '#jumpBtn': 'ok', '#ctrlBtn': 'off', '#joy': 'off', '#mountF': 'off', '#feedBtn': 'off', '#feedWhy': 'ok' });
  await p.click('#basketBtn');
  await expect('riding + basket', { '#feedBtn': 'ok', '#feedWhy': 'off' });
  await p.keyboard.press('KeyV'); await p.waitForTimeout(100);
  check(await p.evaluate(() => horse.RF.ctrl === 'horse'), 'riding: V (Steer greyed) does nothing');
  lap('riding');

  await p.keyboard.press('KeyF'); await p.waitForFunction(() => horse.RF.mode === 'foot', null, { timeout: 120000 }); await p.waitForTimeout(300);
  await expect('rider on foot', { '#offBtn': 'ok', '#jumpBtn': 'off', '#ctrlBtn': 'ok', '#joy': 'ok', '#mountF': 'ok' });
  await p.keyboard.press('KeyJ'); await p.waitForTimeout(100);
  check(await p.evaluate(() => horse.RF.mode === 'foot'), 'on foot: J (Jump off hidden) does nothing');
  await p.keyboard.press('KeyV'); await p.waitForTimeout(150);
  await expect('on foot, steering horse', { '#joy': 'off', '#mountF': 'off', '#ctrlBtn': 'ok' });
  lap('on foot');

  await p.evaluate(() => horse.toggleCart()); await p.waitForFunction(() => horse.CART.on, null, { timeout: 120000 }); await p.waitForTimeout(200);
  await expect('cart hitched', { '[data-g="3"]': 'off', '[data-g="4"]': 'off', '[data-g="2"]': 'ok', '#cartWhy': 'ok' });
  await p.keyboard.press('Digit5'); await p.waitForTimeout(100);
  check(await p.evaluate(() => horse.state.gait) === 0, 'cart: key 5 (Gallop hidden) does nothing');
  await p.evaluate(() => horse.toggleCart()); await p.waitForFunction(() => !horse.CART.on, null, { timeout: 60000 });
  await expect('cart unhitched', { '[data-g="4"]': 'ok', '#cartWhy': 'off' });
  lap('cart');

  await p.click('#tailSpr'); await expect('springs off', { '.tailOpt': 'off' }); await p.click('#tailSpr');
  await p.click('#gaitMode'); await expect('Brain off (Old)', { '#leadB': 'off' }); await p.click('#gaitMode');
  check(await p.evaluate(() => horse.BRAIN.on && document.getElementById('gaitMode').textContent === 'Brain'), 'Brain gait is the default (1.7)');
  lap('hair + brain');

  await p.evaluate(() => horse.setLongCount(3)); await p.waitForTimeout(200);
  const odd = await p.evaluate(() => horse.LONG.odd);
  await expect('long n=3 ' + odd, { '#rowFF': odd === 'FFB' ? 'ok' : 'off', '#rowBB': odd === 'FBB' ? 'ok' : 'off' });
  await p.click('#oddB'); await p.waitForTimeout(100);
  await expect('long n=3 swapped', { '#rowFF': odd === 'FFB' ? 'off' : 'ok', '#rowBB': odd === 'FBB' ? 'off' : 'ok' });
  await p.evaluate(() => horse.setLongCount(2)); await p.waitForTimeout(100);
  await expect('long n=2', { '#rowFF': 'off', '#rowBB': 'off', '#flankB': 'ok' });
  // 1.6 flank tuck: on by default -> tuck join + tucked back-section geometry; off -> the old belly / plain joins
  // 1.7-Skin pages: the joins belong to the Pieces body, so check them there; then One skin: no joins, tucked leg parts
  const hasSkin = await p.evaluate(() => !!horse.setSkin);
  if (hasSkin) await p.evaluate(() => horse.setSkin(false));
  const fl = () => p.evaluate(() => { const L = horse.LONG, S = L.sections[1];
    return { flank: L.flank, tuck: L.joinBtuck.visible, belly: L.joinBbelly.visible, plain: L.joinBplain.visible,
      tuckGeo: S.B.meshes[0].geometry === L.lods.Bt[0].geo }; });
  const f1 = await fl(); check(f1.flank && f1.tuck && !f1.belly && !f1.plain && f1.tuckGeo, 'flank tuck on (default): ' + JSON.stringify(f1));
  await p.click('#flankB'); await p.waitForTimeout(100);
  const f2 = await fl(); check(!f2.flank && !f2.tuck && (f2.belly || f2.plain) && !f2.tuckGeo, 'flank tuck off: ' + JSON.stringify(f2));
  await p.click('#flankB');
  if (hasSkin) {
    const sk = await p.evaluate(() => { const h = horse, L = h.LONG; h.setSkin(true); const S = L.sections[1];
      const r = { joins: [L.joinF, L.joinBtuck, L.joinBbelly, L.joinBplain].some(j => j.visible), tuckGeo: S.B.meshes[0].geometry.userData.legKind === 'Bt' };
      document.getElementById('flankB').click(); h.updLong(1 / 60); r.offGeo = S.B.meshes[0].geometry.userData.legKind === 'B'; document.getElementById('flankB').click(); return r; });
    check(!sk.joins && sk.tuckGeo && sk.offGeo, 'one skin: no joins, flank tuck swaps the leg parts: ' + JSON.stringify(sk));
  }
  await p.evaluate(() => horse.setLongCount(0));
  lap('long horse');

  // 1.7 keep place: toggling Show hidden buttons (and pressing a control that shows / hides others) doesn't move it
  const topOf = id => p.evaluate(id => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
  await p.evaluate(() => { const pn = document.getElementById('panel'); pn.scrollTop = pn.scrollHeight; });
  for (const step of ['on', 'off', 'on', 'off']) { const t0 = await topOf('showAll'); await p.click('#showAll'); await p.waitForTimeout(150);
    const t1 = await topOf('showAll'); check(Math.abs(t1 - t0) <= 1, `Show hidden ${step}: button stays put (${t0} -> ${t1})`); }
  // with Show hidden on nothing appears or disappears: hitching the cart only changes greys, the layout never moves
  await showAll(true); await p.evaluate(() => { document.getElementById('cartBtn').scrollIntoView({ block: 'center' }); });
  { const lay = () => p.evaluate(() => [document.getElementById('panel').scrollHeight, ...['cartBtn', 'cartWhy', 'lp1', 'showAll'].map(id => Math.round(document.getElementById(id).getBoundingClientRect().top))].join(' '));
    const l0 = await lay(); await p.click('#cartBtn'); await p.waitForFunction(() => horse.CART.on, null, { timeout: 120000 }); await p.waitForTimeout(300);
    const l1 = await lay(); check(l0 === l1, `Show hidden on + hitch cart: layout unchanged (${l0} -> ${l1})`);
    await p.click('#cartBtn'); await p.waitForTimeout(300); const l2 = await lay(); check(l0 === l2, `... and unhitch (${l0} -> ${l2})`); }
  await showAll(false);
  // with Show hidden off, the pressed control stays put when others appear / disappear
  await p.evaluate(() => { document.getElementById('cartBtn').scrollIntoView({ block: 'center' }); });
  { const t0 = await topOf('cartBtn'); await p.click('#cartBtn'); await p.waitForFunction(() => horse.CART.on, null, { timeout: 120000 }); await p.waitForTimeout(300);
    const t1 = await topOf('cartBtn'); check(Math.abs(t1 - t0) <= 1, `Show hidden off + hitch cart: Hitch stays put (${t0} -> ${t1})`);
    await p.click('#cartBtn'); await p.waitForTimeout(300); }
  lap('keep place');
  await showAll(true); await p.reload(); await p.waitForFunction(() => window.horse, null, { timeout: 120000 }); await noDraw(p);
  check(await p.evaluate(() => !document.body.classList.contains('showAll') && !document.getElementById('showAll').classList.contains('on')), 'Show hidden buttons is off again after reload (not remembered)');
  lap('reload');
  check(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  await b.close();
  console.log(`\n${fails ? fails + ' FAILED' : 'all passed'} in ${((Date.now() - T0) / 1000).toFixed(1)} s`);
  process.exit(fails ? 1 : 0);
})();
