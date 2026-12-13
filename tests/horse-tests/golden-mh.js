// Multi-horse rewrite golden test (M0), for Rewrite.html. Records how the main page moves, so every rewrite step
// (M1-M3) can show it still moves exactly the same.
//
//   node golden-mh.js record ../../horse-main.html [scenarios]   -> writes golden-rewrite/<scenario>.json.gz + .png
//   node golden-mh.js check  ../../Rewrite.html    [scenarios]   -> compares against them
//   node golden-mh.js list                                        -> scenario names
// scenarios: comma list (default: all). Each one runs in its own fresh page (one scenario per page: switching between
// live and stepped frames in one page made runs crawl, and a fresh page makes each scenario stand on its own).
//
// How it works: a test copy of the page is served with three small patches (fixed frame time window.__dt, a switch
// that stops the page's own frame loop, window.__frame). Math.random is seeded (mulberry32, 12345) so idles, swishes,
// kicks and transition picks repeat exactly. While the page loads and grows things (rider, cart, body sections,
// pushmi-pullyu, test scenes) its loop runs with __dt = 0: it keeps drawing and building but no time passes, so
// nothing moves. Then the loop is stopped and the test steps it itself, 60 fps, rendering stubbed.
//   Every frame:   every hoof's world position (all hoof meshes in the scene: his own, sections, pushmi back half).
//   Every 5th:     every bone of his body (A.B, sorted by name), horse state, tail springs, rider root + bones, cart +
//                  wheels, every long section's group + bones, pushmi-pullyu (its bones + PM numbers), transition state.
//   A few times:   a render from a fixed camera beside him (PNG next to the json; check = pixel diff).
// Renders happen at the same points in record and check, and the camera is put back after each one.
//
// Works with today's single-horse page (window.horse.B / .state) and with the rewrite (window.horse.ANIMALS[0]).
// Needs: three@0.170.0 + playwright-core in /tmp/node_modules, a static server on :8765 serving /tmp/t with
// /tmp/t/node_modules -> /tmp/node_modules (README "Setup"). Env PW, CHROME, SERVE_DIR, PORT, GOLD_DIR, TOL, PIX, JOBS.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const [mode, file, only] = process.argv.slice(2);
const SERVE = process.env.SERVE_DIR || '/tmp/t', PORT = process.env.PORT || 8765;
const GOLD_DIR = process.env.GOLD_DIR || path.join(__dirname, 'golden-rewrite');
const TOL = Number(process.env.TOL || 2e-4);            // m (and rad / plain numbers for state)
const PIX = (process.env.PIX || '0.35,0.2').split(',').map(Number);   // mean diff /255, % of pixels off by > 40
const JOBS = Number(process.env.JOBS || 2);
const sec = t => ((Date.now() - t) / 1000).toFixed(1) + ' s';
const T0 = Date.now();

// ---------- scenarios ----------
// Each gets ctx: run(n, label), ev(js), until(cond, label, cap), shot(name), live(fn) (async setup with time frozen).
const SC = {
  gaits: async c => {   // every gait, turns, the skidding 180, stop, standing turn, rear
    await c.run(60, 'stand');
    for (const [g, n] of [[1, 120], [2, 120], [3, 90], [4, 120]]) { await c.ev(`horse.setGait(${g}, true)`); await c.run(n, 'gait' + g); }
    await c.shot('gallop');
    await c.ev(`document.getElementById('tL').click()`); await c.run(120, 'gallop turn');
    await c.ev(`document.getElementById('tU').click()`); await c.run(150, 'skid 180');
    await c.ev(`horse.setGait(0, true)`); await c.run(120, 'stop');
    await c.ev(`document.getElementById('tR').click()`); await c.run(60, 'standing turn');
    await c.until(`horse.state.turnTo === null || horse.state.turnTo === undefined`, 'standing turn');
    await c.ev(`horse.rearUp()`); await c.until(`horse.state.rear >= 0`, 'rear', 300); await c.run(40, 'rear'); await c.shot('rear'); await c.run(110, 'rear');
    await c.until(`horse.state.rear < 0 && !horse.state.pendingRear`, 'rear', 600);
    await c.ev(`horse.spook()`); await c.run(120, 'spook');
  },
  slide: async c => {   // the sliding stops (canter / gallop -> Stand / Walk) and gallop -> trot
    await c.ev(`horse.setGait(4, true)`); await c.run(240, 'gallop');
    await c.ev(`horse.setGait(0, true)`); await c.run(150, 'slide to stand');
    await c.ev(`horse.setGait(3, true)`); await c.run(180, 'canter');
    await c.ev(`horse.setGait(1, true)`); await c.run(150, 'slide to walk');
    await c.ev(`horse.setGait(4, true)`); await c.run(200, 'gallop');
    await c.ev(`horse.setGait(2, true)`); await c.run(180, 'gallop to trot');
  },
  rider: async c => {   // rider on, rising trot, gallop, stop, gets off, walks back, gets on
    // ridden turns true before the rider's body is built (async, through the loading toast): wait for it to show
    await c.live(`document.getElementById('tack').click()`, `(() => { const r = horse.riderRoot(); let n = 0; if (r) r.traverseVisible(o => { if (o.isSkinnedMesh) n++; }); return horse.state.ridden && n >= 3; })()`);
    await c.run(30, 'rider stand'); await c.shot('rider');
    await c.ev(`horse.setGait(2, true)`); await c.run(150, 'rising trot');
    await c.ev(`horse.setGait(4, true)`); await c.run(120, 'jockey gallop');
    await c.ev(`horse.setGait(0, true)`); await c.run(150, 'rider stop');
    await c.ev(`horse.rfToggle()`); await c.until(`horse.RF.mode === 'foot'`, 'dismount');
    await c.run(30, 'on foot'); await c.shot('on foot');
    await c.ev(`horse.rfToggle()`); await c.until(`horse.RF.mode === 'seated'`, 'walk back + mount', 2400);
    await c.run(30, 'remounted');
  },
  cart: async c => {
    await c.live(`horse.toggleCart()`, `(horse.CART || horse.ANIMALS[0].cart).on`);
    await c.ev(`horse.setGait(1, true)`); await c.run(120, 'cart walk');
    await c.ev(`horse.setGait(2, true)`); await c.run(120, 'cart trot'); await c.shot('cart');
    await c.ev(`document.getElementById('tL').click()`); await c.run(240, 'cart turn');
    await c.ev(`horse.setGait(0, true)`); await c.run(150, 'cart stop');
    await c.ev(`horse.toggleCart()`); await c.run(30, 'unhitched');
  },
  long: async c => {   // long horse, 3 sections, Brain gait, Giddy up!
    await c.live(`for (let i = 0; i < 3; i++) document.getElementById('lp1').click()`, `(horse.LONG || horse.ANIMALS[0].long).n >= 3`);
    await c.run(30, 'long stand');
    for (const [g, n] of [[1, 120], [2, 120], [4, 150]]) { await c.ev(`horse.setGait(${g}, true)`); await c.run(n, 'long gait' + g); }
    await c.shot('long gallop');
    await c.ev(`document.getElementById('tR').click()`); await c.run(150, 'long turn');
    await c.ev(`horse.setGait(0, true)`); await c.run(150, 'long stop');
    await c.ev(`horse.rearUp()`); await c.run(90, 'long giddy up'); await c.shot('long giddy up'); await c.run(90, 'long giddy up');
  },
  pushmi: async c => {   // pushmi-pullyu: walk with backing steps, short steps, trot, 180 hands the lead over, stop
    await c.live(`horse.pmSet(true)`, `horse.PM.on && horse.PM.built`);
    await c.run(30, 'pm stand'); await c.shot('pushmi');
    await c.ev(`horse.setGait(1, true)`); await c.run(150, 'pm walk backing');
    await c.ev(`document.getElementById('pmShort').click()`); await c.run(120, 'pm short steps');
    await c.ev(`document.getElementById('pmShort').click(); horse.setGait(2, true)`); await c.run(120, 'pm trot');
    await c.ev(`horse.setGait(0, true)`); await c.run(120, 'pm stop');
    await c.ev(`horse.turnBy(2)`); await c.run(150, 'pm 180 flip');
    await c.ev(`horse.setGait(1, true)`); await c.run(120, 'pm walk new lead');
    await c.ev(`horse.setGait(0, true)`); await c.run(90, 'pm stop 2');
  },
  seal: async c => {   // legless seal galumph, then backing up
    await c.live(`horse.pmSet(true)`, `horse.PM.on && horse.PM.built`);
    await c.ev(`horse.PM.K = 0.95; horse.PM.W = horse.PM.Wmax`); await c.run(60, 'seal legs up');
    await c.ev(`horse.setGait(1, true)`); await c.run(120, 'seal crawl'); await c.shot('seal'); await c.run(120, 'seal crawl');
    await c.ev(`horse.setGait(0, true)`); await c.run(150, 'seal stop');
  },
  pmx: async c => {   // every Dev > Pushmi transition: on, then off (registry order, so a new one is picked up)
    await c.run(20, 'pmx stand');
    const keys = await c.ev(`[...document.querySelectorAll('#pmxWipe,#pmxRear,#pmxSpread,#pmxPinch')].map(b => b.id)`);
    for (const id of keys) for (const dir of ['on', 'off']) {
      const ok = await c.ev(`(() => { horse.refreshAvail(); const b = document.getElementById('${id}'); return !!b && horse.canUse(b); })()`);
      if (!ok) { c.note(`${id} ${dir}: not available, skipped`); continue; }
      // the first one builds the pushmi-pullyu's parts (async, PMX.preparing): click with the page's loop running
      await c.live(`document.getElementById('${id}').click()`, `!PMX.preparing`);
      c.note(`${id} ${dir}: ${await c.ev('PMX.style || "(ended at once)"')}`);
      await c.run(30, `${id} ${dir}`); await c.shot(`${id} ${dir}`);
      await c.until(`!window.PMX || (!PMX.style && !PMX.preparing)`, `${id} ${dir}`, 900);
      await c.run(30, `${id} ${dir} after`);
    }
  },
  bench: async c => {   // Dev > Test scenes > Walk over himself (12 sections here, not 60, to keep it quick), coming down
    await c.live(`horse.BENCH.n = 12; horse.BENCH.repeat = false; horse.benchStart().then(() => window.__ready = 1)`, `window.__ready && horse.BENCH.on && !horse.BENCH.busy`, 600000);
    await c.run(300, 'walk over himself'); await c.shot('walk over himself'); await c.run(600, 'walk over himself');
  },
  scene: async c => {   // Dev > Test scene > Stuck between halves (the shortest scene: grows to ~40 m of body)
    await c.live(`horse.sceneGo('stuck').then(() => window.__ready = 1)`, `window.__ready === 1`, 600000);
    await c.run(300, 'stuck'); await c.shot('stuck'); await c.run(300, 'stuck');
  },
  idle: async c => {   // one-head idles from Dev > Idles (Random idles off): Groom, Rest a hoof, Sit, Lie down, Roll, get up
    await c.ev(`horse.IDLE.auto = false`); await c.run(30, 'idle stand');
    for (const [id, nm] of [[11, 'groom'], [12, 'rest a hoof'], [13, 'stretch and look back'], [14, 'sit']]) {
      await c.until(`(() => { horse.refreshAvail(); const b = document.getElementById('pmIdle${id}'); return !horse.IDLE.id && horse.canUse(b); })()`, nm + ' ready', 1200);
      await c.ev(`document.getElementById('pmIdle${id}').click()`); await c.run(150, nm); if (id === 14) await c.shot('sit');
      await c.ev(`horse.IDLE.out = true`); await c.until(`!horse.IDLE.id`, nm + ' end', 1500);
    }
    await c.until(`(() => { horse.refreshAvail(); return horse.canUse(document.getElementById('pmIdle15')); })()`, 'lie ready', 1200);
    await c.ev(`document.getElementById('pmIdle15').click()`); await c.run(240, 'lie down'); await c.shot('lie down');
    await c.until(`(() => { horse.refreshAvail(); return horse.canUse(document.getElementById('pmIdle16')); })()`, 'roll ready', 1200);
    await c.ev(`document.getElementById('pmIdle16').click()`); await c.run(240, 'roll');
    await c.ev(`horse.setGait(1, true)`); await c.run(300, 'get up and walk');
  },
  pmidle: async c => {   // pushmi-pullyu idles: Nuzzle, Sit, Lie down, Apple basket, get up
    await c.ev(`horse.IDLE.auto = false`);
    await c.live(`horse.pmSet(true)`, `horse.PM.on && horse.PM.built`); await c.run(30, 'pm idle stand');
    for (const [id, nm] of [[1, 'nuzzle'], [5, 'pm sit']]) {
      await c.until(`(() => { horse.refreshAvail(); return !horse.IDLE.id && horse.canUse(document.getElementById('pmIdle${id}')); })()`, nm + ' ready', 1200);
      await c.ev(`document.getElementById('pmIdle${id}').click()`); await c.run(180, nm); await c.shot(nm);
      await c.ev(`horse.IDLE.out = true`); await c.until(`!horse.IDLE.id`, nm + ' end', 1500);
    }
    await c.until(`(() => { horse.refreshAvail(); return horse.canUse(document.getElementById('pmIdle4')); })()`, 'pm lie ready', 1200);
    await c.ev(`document.getElementById('pmIdle4').click()`); await c.until(`horse.IDLE.w >= 1`, 'pm lie', 1500); await c.run(30, 'pm lie');
    await c.until(`(() => { horse.refreshAvail(); return horse.canUse(document.getElementById('pmIdle6')); })()`, 'basket ready', 1500);
    await c.ev(`document.getElementById('pmIdle6').click()`); await c.run(240, 'apple basket'); await c.shot('apple basket'); await c.run(120, 'apple basket');
    await c.ev(`horse.setGait(1, true)`); await c.run(360, 'pm get up and walk');
  },
  duffle: async c => {   // Snack (duffle bag), Apple scene: gets off, saddle off, unzips, feeds, zips, back on
    await c.ev(`horse.IDLE.auto = false`);
    await c.live(`document.getElementById('tack').click()`, `(() => { const r = horse.riderRoot(); let n = 0; if (r) r.traverseVisible(o => { if (o.isSkinnedMesh) n++; }); return horse.RF.mode === 'seated' && horse.state.ridden && n >= 3; })()`);
    await c.run(60, 'duf seated');
    await c.live(`horse.dufBuild()`, `true`);
    let ok = false; for (let i = 0; i < 60 && !ok; i++) { ok = await c.ev(`horse.dufStart('apple')`); if (!ok) await c.run(5, 'duf wait'); }
    if (!ok) throw new Error('dufStart refused');
    for (const [ph, nm] of [['unzip', 'unzip'], ['apple', 'apple']]) {
      await c.until(`horse.DUF.seq[horse.DUF.i] === '${ph}' && horse.DUF.t > 1.2`, nm, 4000); await c.shot(nm);
    }
    await c.until(`!horse.DUF.on`, 'snack end', 6000); await c.run(60, 'snack after');
  },
  replay: async c => {   // Dev > Replay: walk, step back through kept frames, play forward, back to live, carry on
    await c.ev(`horse.setGait(2, true)`); await c.run(240, 'rec trot');
    const n = await c.ev(`horse.REC.frames.length`); c.note(`replay: ${n} frames kept`);
    await c.ev(`horse.recGo(${Math.max(0, n - 40)})`); await c.run(1, 'replay -40'); await c.shot('replay');
    for (let i = 0; i < 10; i++) { await c.ev(`horse.recGo(horse.REC.pos + 1)`); await c.run(1, 'replay step'); }
    await c.ev(`horse.recGo(horse.REC.frames.length - 1)`); await c.run(1, 'back to live');
    await c.run(120, 'rec trot after');
  },
};
const ALL = Object.keys(SC);
if (mode === 'list') { console.log(ALL.join('\n')); process.exit(0); }
if (!/^(record|check)$/.test(mode || '') || !file) { console.log('usage: node golden-mh.js record|check <page.html> [scenario,...] | list'); process.exit(2); }
const names = only ? only.split(',') : ALL;
for (const n of names) if (!SC[n]) { console.log('unknown scenario ' + n + ' (' + ALL.join(', ') + ')'); process.exit(2); }

// ---------- the stepped test copy ----------
let src = fs.readFileSync(path.resolve(file), 'utf8');
const patch = (a, b) => { const n = src.split(a).length - 1; if (n !== 1) throw new Error(`patch found ${n}x: ${a.slice(0, 60)}`); src = src.replace(a, b); };
src = src.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/');
src = src.replace('<script type="module">', '<script>window.__quickTack = window.__quickTack ?? true;</script><script type="module">');   // saddle-up.html: Add rider pops in as before (no saddle up scene) on the test copy; a test sets __quickTack = false to see the scene
{ const v = src.includes('const rdt = Math.min(0.05,') ? 'rdt' : 'dt'; patch(`const ${v} = Math.min(0.05,`, `const ${v} = window.__dt ?? Math.min(0.05,`); }
patch('  requestAnimationFrame(frame);\n}', '  if (!window.__manual) requestAnimationFrame(frame);\n}');
patch('window.horse = { ', 'window.__frame = frame; window.horse = { ');
patch('function frame(now) {', 'function frame(now) {\n  if (window.__manual && now !== -1) return;   // golden: a frame the browser still had queued when stepping began\n');
if (/\bconst ANIMALS = \[/.test(src)) patch('window.THREE_ = THREE;', 'window.THREE_ = THREE; window.horse.hoofMeshes = ANIMALS[0].hoofMeshes;');   // rewrite (M1+)
else if (/\bhoofMeshes\b/.test(src)) patch('window.THREE_ = THREE;', 'window.THREE_ = THREE; window.horse.hoofMeshes = hoofMeshes;');   // (optional: else hooves are found by name)
if (/\bvar PMX\b|\bconst PMX\b|\blet PMX\b/.test(src)) src = src.replace('window.THREE_ = THREE;', 'window.THREE_ = THREE; window.PMX = PMX;');   // transition state (Dev > Pushmi transitions)
const version = (src.match(/id="ver">Version ([^<]+)</) || [])[1] || '?';
const testPage = 'golden-' + path.basename(file);
fs.writeFileSync(path.join(SERVE, testPage), src);
fs.mkdirSync(GOLD_DIR, { recursive: true });

async function scenario(b, name) {
  const t = Date.now(), errs = [], notes = [];
  const ctxB = await b.newContext({ viewport: { width: 900, height: 700 } }); const p = await ctxB.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    let a = 12345; window.__seed = s => { a = s; };   // re-seeded every time stepping starts (loading uses up a varying number)
    Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.__dt = 0;   // from the first frame: the page draws and builds, but no time passes
  });
  await p.goto(`http://localhost:${PORT}/${testPage}`);
  await p.waitForFunction(() => window.horse && window.__frame && window.introDone, null, { timeout: 240000 });
  await p.evaluate(() => {
    const h = window.horse, A = () => (h.ANIMALS ? h.ANIMALS[0] : h);
    window.__rr = h.renderer.render.bind(h.renderer); h.renderer.render = () => {};   // stubbed; shot() draws for real
    const V = new h.camera.position.constructor(), r4 = x => Math.round(x * 1e4) / 1e4;
    const wp = (o, out) => { o.getWorldPosition(V); out.push(r4(V.x), r4(V.y), r4(V.z)); };
    const bonesOf = (root, out) => root.traverse(o => { if (o.isBone) wp(o, out); });
    const hooves = () => {   // every hoof mesh (same geometry as his own), in scene order
      const H = window.__hoofH, key = h.scene.children.length + '|' + ((h.LONG || A().long || {}).n || 0) + '|' + (h.PM && h.PM.on);
      if (H && window.__hoofK === key) return H;
      const g = h.hoofMeshes && h.hoofMeshes[0] && h.hoofMeshes[0].geometry, out = [];
      h.scene.traverse(o => { if (o.isMesh && (g ? o.geometry === g : /hoof/i.test(o.name))) out.push(o); });
      window.__hoofK = key; return window.__hoofH = out;
    };
    const num = o => { const r = []; for (const k of Object.keys(o).sort()) if (typeof o[k] === 'number' && Number.isFinite(o[k])) r.push(r4(o[k])); return r; };
    window.__rec = { frames: [], hoof: [], n: 0 };
    window.__snap = label => {
      const a = A(), s = a.state, f = { label, bones: [], clump: [], st: [r4(s.x), r4(s.z), r4(s.yaw), r4(s.v), r4(s.phase), s.gait] };
      for (const k of Object.keys(a.B).sort()) wp(a.B[k], f.bones);
      const cl = a.clump || h.CLUMP; for (const o of cl.off) f.clump.push(r4(o.x), r4(o.y), r4(o.z));
      const rr = h.riderRoot && h.riderRoot(); if (rr) { f.rider = []; wp(rr, f.rider); bonesOf(rr, f.rider); }
      const cart = a.cart || h.CART; if (cart && cart.on && cart.group) { f.cart = []; wp(cart.group, f.cart); for (const w of cart.wheels) wp(w.isObject3D ? w : w.spin || w.holder, f.cart); }
      const L = a.long || h.LONG; if (L && L.n) { f.long = []; for (const S of L.sections.slice(0, L.n)) { wp(S.group, f.long); bonesOf(S.group, f.long); } }
      const PM = a.pm || h.PM; if (PM && PM.on && PM.root) { f.pm = num(PM); bonesOf(PM.root, f.pm); }
      if (window.PMX && PMX.style) f.pmx = [PMX.style, PMX.dir, r4(PMX.t)];
      if (h.IDLE && h.IDLE.id) f.idle = [h.IDLE.id, r4(h.IDLE.t || 0), r4(h.IDLE.w || 0)];
      if (h.DUF && h.DUF.on) { f.duf = [h.DUF.seq[h.DUF.i], r4(h.DUF.t || 0), r4(h.DUF.openE || 0)]; const tk = h.tack && h.tack(); if (tk) wp(tk, f.duf); }
      window.__rec.frames.push(f);
    };
    // Math.random is re-seeded before every stepped frame: whatever else draws numbers between frames at wall-clock
    // times (timers, async builds, events) can't shift the sequence the simulation sees
    window.__run = (n, label) => { for (let i = 0; i < n; i++) {
      window.__seed((window.__rec.n + 1) * 2654435761 | 0); window.__frame(-1);
      const hp = []; for (const m of hooves()) wp(m, hp); window.__rec.hoof.push(hp);
      if (window.__rec.n++ % 5 === 0) window.__snap(label);
    } };
    window.__shot = () => {   // fixed camera 6 m to his left, 1.2 m up; the page's camera and size are put back after
      const a = A(), s = a.state, c = h.camera, cv = h.renderer.domElement;
      const keep = { p: c.position.clone(), q: c.quaternion.clone(), asp: c.aspect, w: cv.width, hgt: cv.height, pr: h.renderer.getPixelRatio() };
      const sx = Math.sin(s.yaw), cz = Math.cos(s.yaw), at = a.B.body.getWorldPosition(new V.constructor());   // (his body as drawn: also right on a replayed frame)
      c.position.set(at.x + sx * 6, 1.2, at.z + cz * 6); c.lookAt(at.x, 0.9, at.z);
      h.renderer.setPixelRatio(1); h.renderer.setSize(640, 400, false); c.aspect = 640 / 400; c.updateProjectionMatrix();
      window.__rr(h.scene, c); const url = cv.toDataURL('image/png');
      c.position.copy(keep.p); c.quaternion.copy(keep.q); c.aspect = keep.asp; c.updateProjectionMatrix();
      h.renderer.setPixelRatio(keep.pr); h.renderer.setSize(keep.w / keep.pr, keep.hgt / keep.pr, false);
      return url;
    };
  });
  const shots = {};
  const c = {
    note: m => notes.push(m),
    ev: js => p.evaluate(`window.__seed(424242 + window.__rec.n); ` + js),   // clicks can draw random numbers too (e.g. a transition's puff seed)
    run: (n, label) => p.evaluate(([n, l]) => window.__run(n, l), [n, label]),
    until: async (cond, label, cap = 1200) => { for (let i = 0; i < cap; i += 10) { if (await p.evaluate(cond)) return i; await c.run(10, label); } throw new Error('timeout: ' + label); },
    shot: async nm => { shots[nm] = await p.evaluate(() => window.__shot()); },
    // async setup with the page's own loop running and no time passing; then the loop is stopped and stepped by us
    live: async (js, cond, ms = 240000) => {
      await p.evaluate(() => { window.__dt = 0; if (window.__manual) { window.__manual = false; requestAnimationFrame(window.__frame); } });
      await p.evaluate(`window.__seed(434343 + window.__rec.n); ` + js); await p.waitForFunction(cond, null, { timeout: ms, polling: 100 });
      await p.evaluate(() => { window.__manual = true; }); await p.waitForTimeout(100);
      await p.evaluate(() => { window.__dt = 1 / 60; window.__seed(777); });
    },
  };
  await p.evaluate(() => { window.__manual = true; }); await p.waitForTimeout(100); await p.evaluate(() => { window.__dt = 1 / 60; window.__seed(777); });
  let crash = null;
  try { await SC[name](c); } catch (e) { crash = e.message.split('\n')[0]; }
  const rec = await p.evaluate(() => window.__rec);
  await ctxB.close();
  return { name, rec, shots, errs, notes, crash, time: sec(t) };
}

// ---------- compare ----------
async function pixDiff(b, a64, g64) {
  const p = await b.newPage();
  const r = await p.evaluate(async ([a, g]) => {
    const load = u => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
    const [A, G] = await Promise.all([load(a), load(g)]); if (A.width !== G.width || A.height !== G.height) return { mean: 255, off: 100 };
    const d = (i) => { const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const x = cv.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; };
    const da = d(A), dg = d(G); let sum = 0, off = 0, px = da.length / 4;
    for (let k = 0; k < da.length; k += 4) { const e = Math.max(Math.abs(da[k] - dg[k]), Math.abs(da[k + 1] - dg[k + 1]), Math.abs(da[k + 2] - dg[k + 2])); sum += e; if (e > 40) off++; }
    return { mean: sum / px, off: 100 * off / px };
  }, [a64, g64]);
  await p.close(); return r;
}
function compare(r, gold) {
  const ch = {}; let fails = 0; const out = [];
  const cmp = (nm, a, g, label, i) => {
    if (!a && !g) return; const c = ch[nm] ||= { max: 0, at: '' };
    if (!a || !g || a.length !== g.length) { if (c.max !== Infinity) { c.max = Infinity; c.at = `${label} #${i} (missing / length ${a && a.length} vs ${g && g.length})`; } return; }
    for (let k = 0; k < a.length; k++) { const d = typeof g[k] === 'number' ? Math.abs(a[k] - g[k]) : (a[k] === g[k] ? 0 : Infinity); if (d > c.max) { c.max = d; c.at = `${label} #${i} [${k}]`; } }
  };
  const fr = r.rec.frames, gf = gold.frames;
  if (fr.length !== gf.length) { out.push(`FAIL snapshot count ${fr.length} vs golden ${gf.length}`); fails++; }
  for (let i = 0; i < Math.min(fr.length, gf.length); i++) for (const k of ['st', 'bones', 'clump', 'rider', 'cart', 'long', 'pm', 'pmx']) cmp(k, fr[i][k], gf[i][k], gf[i].label, i);
  for (let i = 0; i < Math.min(r.rec.hoof.length, gold.hoof.length); i++) cmp('hoof', r.rec.hoof[i], gold.hoof[i], 'frame', i);
  for (const [k, c] of Object.entries(ch)) { const ok = c.max <= TOL; if (!ok) fails++; out.push(`${ok ? 'PASS' : 'FAIL'} ${k.padEnd(6)} max error ${c.max === Infinity ? 'shape mismatch' : c.max.toExponential(2)}${ok ? '' : ' at ' + c.at}`); }
  return { fails, out };
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'] });
  console.log(`${mode} ${path.basename(file)} (Version ${version}) -> ${path.relative(process.cwd(), GOLD_DIR) || '.'}: ${names.join(', ')}`);
  let fails = 0; const queue = [...names], results = [];
  const worker = async () => { while (queue.length) { const n = queue.shift(); const r = await scenario(b, n); results.push(r);
    const head = `\n== ${n} (${r.time}): ${r.rec.frames.length} snapshots, ${r.rec.hoof.length} frames, ${Object.keys(r.shots).length} renders, page errors: ${r.errs.length ? JSON.stringify(r.errs) : 'none'}`;
    const lines = [head, ...r.notes.map(x => '   ' + x)];
    if (r.crash) { lines.push(`FAIL scenario stopped: ${r.crash}`); fails++; }
    if (r.errs.length) fails++;
    const jf = path.join(GOLD_DIR, n + '.json.gz');
    if (mode === 'record') {
      if (!r.crash && !r.errs.length) {
        fs.writeFileSync(jf, zlib.gzipSync(JSON.stringify({ page: path.basename(file), version, recorded: new Date().toISOString(), frames: r.rec.frames, hoof: r.rec.hoof, shots: Object.keys(r.shots) })));
        for (const old of fs.readdirSync(GOLD_DIR)) if (old.startsWith(n + '--') && old.endsWith('.png')) fs.unlinkSync(path.join(GOLD_DIR, old));
        for (const [s, u] of Object.entries(r.shots)) fs.writeFileSync(path.join(GOLD_DIR, `${n}--${s.replace(/[^\w-]+/g, '_')}.png`), Buffer.from(u.split(',')[1], 'base64'));
        lines.push(`recorded ${n}.json.gz ${(fs.statSync(jf).size / 1024).toFixed(0)} KB + ${Object.keys(r.shots).length} png`);
      } else lines.push('NOT recorded (fix the errors above first)');
    } else {
      if (!fs.existsSync(jf)) { lines.push(`FAIL no golden for ${n} (record it first)`); fails++; }
      else {
        const gold = JSON.parse(zlib.gunzipSync(fs.readFileSync(jf)).toString('utf8')); const c = compare(r, gold); fails += c.fails; lines.push(`(golden: ${gold.page} ${gold.version}, ${gold.recorded})`, ...c.out);
        for (const s of gold.shots || []) {
          const pf = path.join(GOLD_DIR, `${n}--${s.replace(/[^\w-]+/g, '_')}.png`);
          if (!r.shots[s]) { lines.push(`FAIL render ${s}: not taken`); fails++; continue; }
          const d = await pixDiff(b, r.shots[s], 'data:image/png;base64,' + fs.readFileSync(pf).toString('base64'));
          const ok = d.mean <= PIX[0] && d.off <= PIX[1]; if (!ok) { fails++; fs.writeFileSync(`/tmp/golden-${n}--${s.replace(/[^\w-]+/g, '_')}.png`, Buffer.from(r.shots[s].split(',')[1], 'base64')); }
          lines.push(`${ok ? 'PASS' : 'FAIL'} render ${s}: mean ${d.mean.toFixed(3)}/255, ${d.off.toFixed(3)}% off${ok ? '' : ' (this run\'s picture: /tmp/golden-' + n + '--...png)'}`);
        }
      }
    }
    console.log(lines.join('\n'));
  } };
  await Promise.all(Array.from({ length: Math.min(JOBS, names.length) }, worker));
  await b.close();
  console.log(`\n${fails ? fails + ' FAILED' : mode === 'record' ? 'recorded' : 'matches golden'} - ${names.length} scenarios in ${sec(T0)}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
