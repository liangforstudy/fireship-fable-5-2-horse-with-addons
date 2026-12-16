// export.html (2.0.04-Export): Dev > Export GLB.
//   1. Standing horse: every body vertex comes out (nothing hidden), 11 parts, the file is a valid GLB with POSITION /
//      NORMAL / COLOR_0 / _REST, positions in his own frame (hooves on y = 0, x forward), colours are the coat's
//      (not black), and the exported body matches the live skinned body (CPU skinning of 200 vertices, < 2 mm).
//   2. Two-legged pushmi-pullyu (squeeze knob held so one pair of legs is up, shrink 0.30): two Body parts, skin the
//      shader cuts away (waist, folded legs) left out, the lowest point still on the ground, and the folded legs are
//      really up: no body vertex below the belly except near the one standing pair.
// Pictures: /tmp/export1-*.png (the page) - render the .glb files written to /tmp with any viewer to compare.
//   node export1.js [page]     (default ../../export.html). ~2 min.
const PW = process.env.PW || '/tmp/node_modules/playwright-core';
const { chromium } = require(PW);
const fs = require('fs'), path = require('path');
const page = path.resolve(__dirname, process.argv[2] || '../../export.html');
const SERVE = process.env.SERVE_DIR || '/tmp/t', PORT = process.env.PORT || 8765;
fs.writeFileSync(path.join(SERVE, 'export1.html'), fs.readFileSync(page, 'utf8')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g, '/node_modules/three/'));

function readGLB(buf) {
  if (buf.readUInt32LE(0) !== 0x46546C67) throw Error('not a GLB');
  const jl = buf.readUInt32LE(12), json = JSON.parse(buf.slice(20, 20 + jl).toString());
  const bin = buf.slice(20 + jl + 8);
  const get = a => { const A = json.accessors[a], V = json.bufferViews[A.bufferView], n = A.count * (A.type === 'VEC3' ? 3 : 1);
    return A.componentType === 5126 ? new Float32Array(bin.buffer.slice(bin.byteOffset + V.byteOffset, bin.byteOffset + V.byteOffset + n * 4))
      : new Uint32Array(bin.buffer.slice(bin.byteOffset + V.byteOffset, bin.byteOffset + V.byteOffset + n * 4)); };
  return { json, meshes: json.meshes.map(m => { const p = m.primitives[0];
    return { name: m.name, P: get(p.attributes.POSITION), N: get(p.attributes.NORMAL), C: get(p.attributes.COLOR_0), R: get(p.attributes._REST), I: get(p.indices) }; }) };
}
let fails = 0; const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

(async () => {
  const T0 = Date.now();
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
  p.on('pageerror', e => { console.log('PAGEERR', e.message); fails++; });
  await p.goto(`http://localhost:${PORT}/export1.html`);
  await p.waitForFunction(() => window.horse && window.horse.bodyMesh, null, { timeout: 300000 });
  await p.waitForTimeout(2000);
  console.log('loaded', ((Date.now() - T0) / 1000).toFixed(1), 's');
  const run = async tag => {
    const t = Date.now();
    const r = await p.evaluate(async () => { await window.horse.expRun();
      // same frame (no await between): his live body by CPU skinning, every 601st vertex, in his own frame
      const H = window.horse, o = H.bodyMesh, A = H.PLAYER.animal, cpu = [], inv = A.group.matrixWorld.clone().invert(), v = H.camera.position.clone();
      o.skeleton.update(); for (let i = 0; i < o.geometry.attributes.position.count; i += 601) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); cpu.push([i, v.x, v.y, v.z]); }
      return { info: window.horseExport, out: document.getElementById('expOut').textContent, cpu,
      bytes: Array.from(new Uint8Array(await window.horse.EXP.blob.arrayBuffer())) }; });
    console.log(tag + ':', r.out, `(${Date.now() - t} ms)`);
    const buf = Buffer.from(r.bytes); fs.writeFileSync(`/tmp/export1-${tag}.glb`, buf);
    await p.screenshot({ path: `/tmp/export1-${tag}.png` });
    const g = readGLB(buf); g.cpu = r.cpu; return g;
  };

  // 1. standing horse
  const g1 = await run('standing'), body = g1.meshes.find(m => m.name === 'Body');
  const nBody = await p.evaluate(() => window.horse.bodyMesh.geometry.attributes.position.count);
  ok(g1.meshes.length === 11, `standing: 11 parts (${g1.meshes.length}: ${g1.meshes.map(m => m.name).join(', ')})`);
  ok(body && body.P.length / 3 === nBody, `standing: every body vertex exported (${body && body.P.length / 3} of ${nBody})`);
  let minY = Infinity, minX = Infinity, maxX = -Infinity, dark = 0;
  for (const m of g1.meshes) for (let i = 0; i < m.P.length; i += 3) { minY = Math.min(minY, m.P[i + 1]); minX = Math.min(minX, m.P[i]); maxX = Math.max(maxX, m.P[i]); }
  for (let i = 0; i < body.C.length; i += 3) if (body.C[i] + body.C[i + 1] + body.C[i + 2] < 0.005) dark++;
  ok(Math.abs(minY) < 0.02, `standing: hooves on the ground (lowest y ${minY.toFixed(4)} m)`);
  ok(maxX > 1.4 && minX < -0.8, `standing: his own frame, x forward (x ${minX.toFixed(2)} .. ${maxX.toFixed(2)})`);
  ok(dark < body.C.length / 3 * 0.02, `standing: coat colours, not black (${dark} near-black vertices)`);
  const cpu = g1.cpu;   // compare with CPU skinning of the live mesh, taken in the same frame as the export
  let worst = 0; for (const [i, x, y, z] of cpu) worst = Math.max(worst, Math.hypot(body.P[i * 3] - x, body.P[i * 3 + 1] - y, body.P[i * 3 + 2] - z));
  ok(worst < 0.002, `standing: matches CPU skinning (${cpu.length} vertices, worst ${(worst * 1000).toFixed(2)} mm)`);
  ok(body.R.length === body.P.length && body.N.length === body.P.length, 'standing: _REST and NORMAL for every vertex');

  // 2. two-legged pushmi-pullyu
  await p.evaluate(() => window.horse.pmSet(true)); await p.waitForTimeout(6000);
  await p.evaluate(() => { const A = window.horse.PLAYER.animal; window.__hold = setInterval(() => { A.pm.W = A.pm.Wmax; A.pm.K = A.pm.Wmax + 0.52 * 0.7; }, 5); });
  await p.waitForFunction(() => Math.abs(window.horse.PLAYER.animal.pm.shrink - 0.304) < 0.003, null, { timeout: 60000 });
  await p.waitForTimeout(12000);   // legs finish going up, standing pair walks in under his middle
  const sh = await p.evaluate(() => window.horse.PLAYER.animal.pm.shrink);
  const g2 = await run('pushmi2'), bodies = g2.meshes.filter(m => m.name.startsWith('Body'));
  ok(bodies.length === 2, `pushmi: two Body parts (${bodies.map(m => m.name).join(', ')})`);
  ok(bodies.every(m => m.P.length / 3 < nBody * 0.8), `pushmi: cut-away skin left out (${bodies.map(m => m.P.length / 3).join(' + ')} of ${nBody} each)`);
  ok(Math.abs(g2.json.asset.extras.shrink - sh) < 1e-6 && g2.json.asset.extras.pushmi === true, `pushmi: extras record the pose (shrink ${sh.toFixed(3)})`);
  let lo = Infinity; const legX = [];
  for (const m of g2.meshes) for (let i = 0; i < m.P.length; i += 3) { lo = Math.min(lo, m.P[i + 1]); if (m.name.startsWith('Body') && m.P[i + 1] < 0.45) legX.push(m.P[i]); }
  ok(Math.abs(lo) < 0.03, `pushmi: still standing on the ground (lowest y ${lo.toFixed(3)} m)`);
  legX.sort((a, b) => a - b); const spread = legX.length ? legX[legX.length - 1] - legX[0] : 0;
  ok(legX.length > 0 && spread < 0.6, `pushmi: one pair of legs down (body below 45 cm spans ${spread.toFixed(2)} m along him)`);

  console.log(fails ? `${fails} FAILED` : 'all passed', `- ${((Date.now() - T0) / 1000).toFixed(1)} s`);
  await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
