// Tail root fix (1.7.2-Wind): hair meshes have no NaN points or normals, no tail root pokes up above the tail head,
// the hair roots on the top and sides of the dock (underside bare, like a real horse), and the mane roots reach the crest.
//   node tailroot1.js [page]     (from this folder; default ../../wind.html, three.js from the CDN)
// Env: PW = path to playwright-core, CHROME = Chrome path (default /usr/bin/google-chrome), GPU=1 for the graphics card.
const t0 = Date.now(), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require(process.env.PW || '/tmp/node_modules/playwright-core');
const sec = t => ((Date.now() - t) / 1000).toFixed(1) + ' s';
const fails = [], check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails.push(msg); };
(async () => {
  const src = fs.readFileSync(path.resolve(__dirname, process.argv[2] || '../../wind.html'), 'utf8');
  const page = path.join(os.tmpdir(), 'horse-tailroot-test.html'); fs.writeFileSync(page, src);
  const gpu = process.env.GPU === '1';
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: gpu ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 800, height: 700 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  let t = Date.now();
  await p.goto('file:///' + page.replace(/\\/g, '/'));
  await p.waitForFunction(() => window.horse && window.horse.state, null, { timeout: 180000 });
  console.log('load page', sec(t)); t = Date.now();
  const r = await p.evaluate(() => {
    const out = { hair: [] };
    horse.scene.traverse(o => {
      if (!o.isSkinnedMesh) return;
      const g = o.geometry, P = g.attributes.position.array, N = g.attributes.normal.array;
      if (g.attributes.strand) {
        let bad = 0; for (let i = 0; i < P.length; i++) if (!Number.isFinite(P[i]) || !Number.isFinite(N[i])) bad++;
        const n = g.attributes.position.count, info = { n, bad };
        if (n === 28000) {                                  // the horse's tail: 1000 strands x 14 points x 2
          // dock line (DOCK in the page): tail head, bend, end
          const D = [[-0.885, 1.465], [-0.948, 1.392], [-0.99, 1.27]];
          const dx = y => y >= D[1][1] ? D[0][0] + (D[1][0] - D[0][0]) * (D[0][1] - y) / (D[0][1] - D[1][1]) : D[1][0] + (D[2][0] - D[1][0]) * (D[1][1] - y) / (D[1][1] - D[2][1]);
          let top = -9, upper = 0, under = 0, onTop = 0;
          for (let st = 0; st < 1000; st++) { const v = st * 28, x = (P[v * 3] + P[(v + 1) * 3]) / 2, y = (P[v * 3 + 1] + P[(v + 1) * 3 + 1]) / 2;
            top = Math.max(top, P[v * 3 + 1], P[(v + 1) * 3 + 1]);
            if (y > 1.37) { upper++; if (x > dx(Math.min(y, 1.465)) + 0.012) under++; if (x < dx(Math.min(y, 1.465)) - 0.012) onTop++; } }
          Object.assign(info, { rootTop: top, upper, under, onTop });
        }
        if (n === 10160) {                                  // mane (460 x 10 x 2) + forelock (60 x 8 x 2)
          let gap = 0; for (let st = 0; st < 460; st++) { const v = st * 20; gap = Math.max(gap, Math.abs(P[v * 3 + 1] - P[(v + 2) * 3 + 1])); }
          info.maneRootStep = gap;                          // first segment of each mane lock: a few cm, not a jump from NaN
        }
        out.hair.push(info);
      } else if (g.attributes.position.count > 50000) {     // the body: colour of the dock's top near the tail head
        const C = g.attributes.color.array; let topSum = 0, topN = 0;   // (kept for the log)
        for (let v = 0; v < g.attributes.position.count; v++) {
          const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
          if (Math.abs(z) < 0.02 && y > 1.44 && y < 1.52 && x < -0.88 && x > -0.95) { topSum += C[v * 3] + C[v * 3 + 1] + C[v * 3 + 2]; topN++; }
        }
        out.dockTop = topN ? topSum / topN : -1; out.dockTopN = topN;
      }
    });
    return out;
  });
  console.log(JSON.stringify(r));
  const tail = r.hair.find(h => h.n === 28000), mane = r.hair.find(h => h.n === 10160);
  check(r.hair.every(h => h.bad === 0), 'no NaN points or normals in the hair meshes (mane + forelock, tail)');
  check(tail && tail.rootTop < 1.50, 'no tail root poking up over the tail head (highest ' + (tail && tail.rootTop.toFixed(3)) + ', main 1.508)');
  check(tail && tail.upper > 100 && tail.onTop > tail.upper * 0.3, 'upper dock: hair roots on its top (' + (tail && tail.onTop) + ' of ' + (tail && tail.upper) + ')');
  check(tail && tail.under < tail.upper * 0.05, 'upper dock: underside bare (' + (tail && tail.under) + ' roots under it)');
    check(mane && mane.maneRootStep < 0.12, 'mane roots are real points on the crest (first segment < 12 cm)');
  check(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
  console.log('checks', sec(t), '| total', sec(t0));
  await b.close();
  console.log(fails.length ? fails.length + ' failed' : 'all passed'); process.exit(fails.length ? 1 : 0);
})();
