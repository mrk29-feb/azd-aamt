/* Studio Kos 3D · perkakas bentuk: bahan, balok membulat, tabung, bola elips, garis tepi komik, wajah di kanvas, lengan
   dengan siku (tangan diarahkan ke titik mana pun), dan penggabung benda diam supaya gambar tetap ringan di laptop.
   Asal: kit2.js dari contoh "Dodo Tumbang di Hari ke-9" (gaya membulat). */
import * as T from '../../vendor/three-kos.min.js?v=1';
export { T };
export const { PI, sin, cos, abs, max, min, exp } = Math;
export const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const halus = (a, b, x) => { x = jepit((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const mental = x => { x = jepit(x); const c = 2.2; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
export const campur = (a, b, t) => a + (b - a) * t;
export function acak(seed) { let x = 7; const s = String(seed); for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; x = Math.abs(x) % 2147483646 + 1; return () => (x = (x * 16807) % 2147483647) / 2147483647; }

/* ---------- bahan dan bentuk latar (tanpa garis tepi) ---------- */
const mc = {};
export const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mc[k]) { mc[k] = new T.MeshStandardMaterial({ color: c, roughness: .42, metalness: 0, ...o }); mc[k].userData.polos = !Object.keys(o).some(x => x !== 'roughness'); mc[k].userData.simpan = 1; } return mc[k]; };
export const G = (...ch) => { const g = new T.Group(); ch.forEach(c => c && g.add(c)); return g; };
export const at = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const jadi = (g, c, x, y, z, rough) => { const m = new T.Mesh(g, c.isMaterial ? c : M(c, rough ? { roughness: rough } : {})); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
export const B = (w, h, d, c, x = 0, y = 0, z = 0, r = .06) => jadi(new T.RoundedBoxGeometry(w, h, d, 2, min(r, w / 2.01, h / 2.01, d / 2.01)), c, x, y, z);
export const P = (w, h, d, c, x = 0, y = 0, z = 0) => jadi(new T.BoxGeometry(w, h, d), c, x, y, z, .8);
export const C = (r1, r2, h, c, x = 0, y = 0, z = 0, s = 20) => jadi(new T.CylinderGeometry(r1, r2, h, s), c, x, y, z);
export const S = (r, c, x = 0, y = 0, z = 0) => jadi(new T.SphereGeometry(r, 20, 14), c, x, y, z);
export const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const tex = (w, h, f, rx, ry) => { const c = kanvas(w, h); f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
export const TM = (t, o = {}) => new T.MeshStandardMaterial({ map: t, roughness: .6, ...o });
export const HURUF = '"Lilita One", sans-serif';
export const ubin = (a, b, g, rx, ry) => TM(tex(256, 256, x => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * 128, j * 128, 128, 128); } x.strokeStyle = g; x.lineWidth = 5; for (const [i, j] of [[0, 0], [1, 1], [1, 0], [0, 1]]) x.strokeRect(i * 128, j * 128, 128, 128); }, rx, ry));
export const kayu = (a = '#c98c4f', b = '#bb7d42', rx = 2, ry = 2) => TM(tex(256, 256, x => { for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(0, i * 64, 256, 64); x.fillStyle = 'rgba(60,25,5,.35)'; x.fillRect(0, i * 64, 256, 4); x.fillRect((i * 97) % 256, i * 64, 4, 64); } }, rx, ry));
/* papan bergambar (poster, papan nama) */
export const papan = (w, h, pw, ph, f, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), TM(tex(pw, ph, f), o)); m.receiveShadow = true; return m; };
export const nyala = (c, e = c, k = 1) => M(c, { emissive: e, emissiveIntensity: k });

/* gabungkan semua benda diam berwarna polos menjadi satu jaring (dari ratusan panggilan gambar jadi beberapa saja) */
export function rapatkan(akar) {
  akar.updateMatrixWorld(true); const per = new Map(), buang = []; const inv = new T.Matrix4().copy(akar.matrixWorld).invert();
  akar.traverse(m => {
    if (!m.isMesh || !m.material?.userData?.polos || !m.visible) return; let p = m; while (p && p !== akar) { if (p.userData.gerak) return; p = p.parent; }
    if (m.children.length) return; let tb = false; p = m; while (p && p !== akar) { if (p.userData.teduh) tb = true; p = p.parent; }
    let g = m.geometry.clone(); if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld)); const n = g.attributes.position.count, w = new Float32Array(n * 3), c = m.material.color; for (let i = 0; i < n; i++) { w[i * 3] = c.r; w[i * 3 + 1] = c.g; w[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(w, 3)); const k = (m.material.roughness > .6 ? 'k' : 'h') + (tb ? '-' : '+'); if (!per.has(k)) per.set(k, []); per.get(k).push(g); buang.push(m);
  });
  buang.forEach(m => { m.parent.remove(m); m.geometry.dispose(); });
  for (const [k, gs] of per) { const m = new T.Mesh(T.mergeGeometries(gs), new T.MeshStandardMaterial({ vertexColors: true, roughness: k[0] === 'k' ? .8 : .42 })); m.castShadow = k[1] === '+'; m.receiveShadow = true; akar.add(m); gs.forEach(g => g.dispose()); }
  return akar;
}

/* ---------- gaya komik: warna rata bertingkat + garis tepi ---------- */
const gm = (() => { const d = new Uint8Array([120, 120, 175, 215, 240, 255, 255, 255].flatMap(v => [v, v, v, 255])); const t = new T.DataTexture(d, 8, 1); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
const tm = {};
export const K = (c, o = {}) => { const k = c + (o.map ? o.map.uuid : ''); if (!tm[k]) { tm[k] = new T.MeshToonMaterial({ color: c, gradientMap: gm, ...o }); if (!o.map) tm[k].userData.simpan = 1; } return tm[k]; };
export const TINTA = '#2a1622';
const OL = {}, ol = w => OL[w] || (OL[w] = (() => { const m = new T.MeshBasicMaterial({ color: TINTA, side: T.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec3 oN=normalize(normalMatrix*normal);mvPosition.xyz+=oN*' + w.toFixed(4) + ';gl_Position=projectionMatrix*mvPosition;'); }; m.customProgramCacheKey = () => 'ol' + w; m.userData.simpan = 1; return m; })());
export const mesh = (g, c, w = .022) => { const m = new T.Mesh(g, c.isMaterial ? c : K(c)); m.castShadow = m.receiveShadow = true; if (w) m.add(new T.Mesh(g, ol(w))); return m; };
const pw = (v, n) => Math.sign(v) * Math.abs(v) ** n;
export const seG = (rx, ry, rz, n = 2.4, taper = 0) => { const k0 = max(rx, ry, rz), sg = k0 > .4 ? [40, 28] : k0 > .16 ? [24, 16] : [16, 11]; const g = new T.SphereGeometry(1, ...sg), p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r = (abs(x) ** n + abs(y) ** n + abs(z) ** n) ** (-1 / n); x *= r; y *= r; z *= r; const k = 1 - taper * y; p.setXYZ(i, x * rx * k, y * ry, z * rz * k); const v = new T.Vector3(pw(x, n - 1) / rx, pw(y, n - 1) / ry + taper * .8 / ry * (x * x + z * z), pw(z, n - 1) / rz).normalize(); q.setXYZ(i, v.x, v.y, v.z); } return g; };
/* E = elips membulat (n besar = makin kotak lembut), dengan garis tepi */
export const E = (rx, ry, rz, c, x = 0, y = 0, z = 0, n = 2.2, w, tp) => { const m = mesh(seG(rx, ry, rz, n, tp), c, w); m.position.set(x, y, z); return m; };
/* tempelan yang melengkung mengikuti badan/kepala */
export const wrapG = (w, h, rx, ry, rz, n, off, taper = 0) => { const g = new T.PlaneGeometry(w, h, 24, 24), p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - taper * y / ry, X = p.getX(i), x = X / (rx * k), Y = y / ry; const s = max(0, 1 - abs(x) ** n - abs(Y) ** n), z = s ** (1 / n); p.setZ(i, z * rz * k + off); const v = new T.Vector3(pw(x, n - 1) / rx, pw(Y, n - 1) / ry, pw(max(z, .05), n - 1) / rz).normalize(); q.setXYZ(i, v.x, v.y, v.z); } return g; };
/* bentuk putar (badan, rok, sanggul) */
export const latG = (pts, sx = 1, sz = 1, sm = 32) => { if (pts[0][1] > pts[pts.length - 1][1]) pts = [...pts].reverse(); const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), false, 'catmullrom', .4).getPoints(28).map(v => new T.Vector2(max(0, v.x), v.y)); const g = new T.LatheGeometry(c, sm), uv = g.attributes.uv, n = c.length, pj = [0]; for (let i = 1; i < n; i++) pj.push(pj[i - 1] + c[i].distanceTo(c[i - 1])); for (let i = 0; i < uv.count; i++) uv.setY(i, pj[i % n] / (pj[n - 1] || 1)); g.scale(sx, 1, sz); return g; };
export const L = (pts, c, sx, sz, w) => mesh(latG(pts, sx, sz), c, w);
/* helai rambut: pangkal di titik asal, tumbuh ke +y, bisa membengkok */
export const lock = (len, r, bend = 0, flat = .6) => { const g = latG([[0, -r * .5], [r * .8, -r * .25], [r, len * .12], [r * .86, len * .45], [r * .46, len * .8], [0, len]], 1, flat, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = max(0, p.getY(i)) / len; p.setX(i, p.getX(i) + bend * y * y * len); } g.computeVertexNormals(); return g; };
/* arr: [x, y, z, putarZ, panjang, tebal, bengkok, putarX, pipih] */
export const helai = (H, c, arr, w = .016) => arr.forEach(a => { const m = mesh(lock(a[4], a[5], a[6] || 0, a[8] || .6), c, w); m.position.set(a[0], a[1], a[2]); m.rotation.set(a[7] || 0, 0, a[3]); H.add(m); });
export const kapsul = (r, l, c, w = .014) => mesh(new T.CapsuleGeometry(r, l, 5, 14), c, w);
export const cincin = (R, r, c, w = .016, sg = 32) => mesh(new T.TorusGeometry(R, r, 12, sg), c, w);

/* ---------- wajah ---------- */
export const E0 = { L: 1, R: 1, es: 1, ps: 1, px: 0, py: 0, la: 0, brow: 0, by: 0, br: 0, m: 'smile', mo: 1, sweat: -1, sp: 0, t: 0 };
function gambarWajah(x, e, o) {
  x.clearRect(0, 0, 512, 512); x.lineCap = x.lineJoin = 'round'; if (o.pre) o.pre(x);
  const ink = '#23150f', cy = o.eyeY || 215, gap = o.gap || 105, merah = e.merah || 0;
  if (o.blush) { x.fillStyle = `rgba(255,105,95,${.28 + .3 * merah})`; [-1, 1].forEach(s => { x.beginPath(); x.ellipse(256 + s * 168, cy + 88, 42, 24, 0, 0, 7); x.fill(); }); }
  if (merah > .3) { x.fillStyle = `rgba(230,60,40,${.16 * merah})`; x.fillRect(60, cy - 130, 392, 120); }
  if (e.pucat) { const g = x.createLinearGradient(0, cy - 150, 0, cy + 20); g.addColorStop(0, `rgba(95,130,190,${.55 * e.pucat})`); g.addColorStop(1, 'rgba(95,130,190,0)'); x.fillStyle = g; x.fillRect(40, cy - 150, 432, 170); x.strokeStyle = `rgba(60,80,140,${.5 * e.pucat})`; x.lineWidth = 5; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(300 + i * 17, cy - 128); x.lineTo(300 + i * 17, cy - 92 + (i % 2) * 12); x.stroke(); } }
  if (o.kerut) { x.strokeStyle = 'rgba(160,80,45,.55)'; x.lineWidth = 6; const ln = (a, b, c, d, q, r) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(q, r, c, d); x.stroke(); }; ln(196, cy - 142, 316, cy - 142, 256, cy - 150); if (o.kerut > 1) ln(208, cy - 164, 304, cy - 164, 256, cy - 171); [-1, 1].forEach(s => { const X = v => 256 + s * v; ln(X(92), cy + 98, X(112), cy + 140, X(116), cy + 112); ln(X(gap + 62), cy + 8, X(gap + 86), cy + 2, X(gap + 74), cy + 2); ln(X(gap + 60), cy + 24, X(gap + 82), cy + 28, X(gap + 70), cy + 23); }); }
  [-1, 1].forEach(s => {
    const X = 256 + s * gap, op = s < 0 ? e.L : e.R, rx = 52 * e.es, ry = 66 * e.es;
    if (e.dizzy) { x.strokeStyle = ink; x.lineWidth = 11; x.beginPath(); for (let a = 0; a < 15; a += .25) { const r = a * 4, q = X + cos(a * s + e.sp) * r, w = cy + sin(a * s + e.sp) * r; a ? x.lineTo(q, w) : x.moveTo(q, w); } x.stroke(); }
    else if (op < .12) { x.strokeStyle = ink; x.lineWidth = 13; x.beginPath(); e.happy ? x.arc(X, cy + 22, 42, PI * 1.12, PI * 1.88) : x.arc(X, cy - 22, 44, .35, PI - .35); x.stroke(); }
    else {
      x.save(); x.beginPath(); x.ellipse(X, cy, rx, ry, 0, 0, 7); x.clip(); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512);
      const pr = 30 * e.ps, qx = X + e.px * 22, qy = cy + e.py * 26; x.fillStyle = o.iris || '#5a3420'; x.beginPath(); x.ellipse(qx, qy, pr, pr * 1.12, 0, 0, 7); x.fill(); x.fillStyle = '#1c0f0a'; x.beginPath(); x.ellipse(qx, qy, pr * .66, pr * .74, 0, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(qx + pr * .35, qy - pr * .4, pr * .33, 0, 7); x.fill(); if (e.binar) { x.beginPath(); x.arc(qx - pr * .35, qy + pr * .35, pr * .2, 0, 7); x.fill(); }
      if (op < 1) { x.fillStyle = o.lid; x.save(); x.translate(X, cy); x.rotate(s * e.la); x.fillRect(-90, -160, 180, 160 - ry + (1 - op) * ry * 2); x.fillStyle = ink; x.fillRect(-90, -ry + (1 - op) * ry * 2 - 7, 180, 14); x.restore(); }
      x.restore(); x.strokeStyle = ink; x.lineWidth = 5; x.beginPath(); x.ellipse(X, cy, rx, ry, 0, 0, 7); x.stroke(); if (op >= 1) { x.lineWidth = 13; x.beginPath(); x.ellipse(X, cy, rx, ry, 0, PI * 1.08, PI * 1.92); x.stroke(); }
      if (o.lentik) { x.lineWidth = 8; for (const [a, l] of [[-.5, 20], [-.15, 22]]) { const ax = X + s * rx * cos(a), ay = cy + ry * sin(a - .25); x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + s * l, ay - l * .7); x.stroke(); } }
    }
    if (e.brow !== null) { x.save(); x.translate(X, cy - 92 * e.es - e.by * 26 - (s > 0 ? e.br * 26 : 0)); x.rotate(-s * e.brow); if (s > 0) x.scale(-1, 1); x.fillStyle = o.browC || ink; const b = o.bw || 11; x.beginPath(); x.moveTo(-54, b * .7); x.quadraticCurveTo(-10, -b * 2.2, 52, -b * .2); x.quadraticCurveTo(58, b * .6, 50, b); x.quadraticCurveTo(-6, -b * .3, -48, b * 1.5); x.closePath(); x.fill(); x.lineWidth = b * .9; x.strokeStyle = o.browC || ink; x.stroke(); x.restore(); }
    if (o.glasses) { x.strokeStyle = o.kaca || '#3a2a26'; x.lineWidth = o.kacaT || 11; const R = o.kacaR || 84; x.beginPath(); x.arc(X, cy + (o.kacaY || 0), R, 0, 7); x.stroke(); if (s > 0) { x.beginPath(); x.moveTo(256 - gap + R, cy - 6); x.quadraticCurveTo(256, cy - 22, 256 + gap - R, cy - 6); x.stroke(); } }
    if (e.tear) { x.fillStyle = '#7fd0ff'; x.beginPath(); x.ellipse(X, cy + 62, 34, 13, 0, 0, 7); x.fill(); const q = (e.t * 1.1 + (s > 0 ? .4 : 0)) % 1; x.beginPath(); x.ellipse(X + s * 14, cy + 80 + q * 150, 13, 19, 0, 0, 7); x.fill(); }
  });
  if (o.noseD) { x.strokeStyle = 'rgba(120,55,25,.75)'; x.lineWidth = 8; x.beginPath(); x.moveTo(258, cy + 48); x.quadraticCurveTo(276, cy + 74, 252, cy + 80); x.stroke(); }
  if (o.kumis) { x.fillStyle = o.browC || ink; [-1, 1].forEach(s => { x.beginPath(); x.moveTo(256, cy + 106); x.quadraticCurveTo(256 + s * 50, cy + 88, 256 + s * 78, cy + 118); x.quadraticCurveTo(256 + s * 40, cy + 122, 256, cy + 120); x.fill(); }); }
  const my = o.mouthY || 385, m = e.m, k = e.mo; x.strokeStyle = ink; x.lineWidth = 13; x.fillStyle = '#5a1518';
  const lidah = (X, Y, a, b) => { x.save(); x.clip(); x.fillStyle = '#ef6b6b'; x.beginPath(); x.ellipse(X, Y, a, b, 0, 0, 7); x.fill(); x.restore(); };
  x.beginPath();
  if (m == 'O') { x.ellipse(256, my, 34 + 18 * k, 18 + 48 * k, 0, 0, 7); x.fill(); x.stroke(); lidah(256, my + 18 + 48 * k, 40, 26); }
  else if (m == 'omong') { // mulut bicara: lebar tetap, tinggi mengikuti kerasnya suara
    const b = o.kucing ? .62 : 1, w = (52 + 10 * k) * b, h = (7 + 46 * k) * b; x.moveTo(256 - w, my - 6); x.quadraticCurveTo(256, my - 14 - 6 * k, 256 + w, my - 6); x.quadraticCurveTo(256 + w * .8, my + h, 256, my + h); x.quadraticCurveTo(256 - w * .8, my + h, 256 - w, my - 6); x.closePath(); x.fill(); x.stroke();
    if (k > .25) { x.save(); x.clip(); x.fillStyle = '#fff'; if (!o.kucing) x.fillRect(256 - w, my - 22, 2 * w, 18); x.fillStyle = '#ef6b6b'; x.beginPath(); x.ellipse(256, my + h, 42 * b, 24 * b, 0, 0, 7); x.fill(); x.restore(); } }
  else if (m == 'grin') { x.moveTo(176, my - 22); x.quadraticCurveTo(256, my - 6, 336, my - 22); x.quadraticCurveTo(326, my + 62, 256, my + 62); x.quadraticCurveTo(186, my + 62, 176, my - 22); x.closePath(); x.fill(); x.stroke(); x.save(); x.clip(); x.fillStyle = '#fff'; x.fillRect(150, my - 30, 212, 34); x.fillStyle = '#ef6b6b'; x.beginPath(); x.ellipse(256, my + 66, 56, 30, 0, 0, 7); x.fill(); x.restore(); }
  else if (m == 'teriak') { x.moveTo(180, my - 40); x.quadraticCurveTo(256, my - 58, 332, my - 40); x.quadraticCurveTo(350, my + 50, 256, my + 58); x.quadraticCurveTo(162, my + 50, 180, my - 40); x.closePath(); x.fill(); x.stroke(); x.save(); x.clip(); x.fillStyle = '#fff'; x.fillRect(150, my - 66, 212, 34); x.fillStyle = '#ef6b6b'; x.beginPath(); x.ellipse(256, my + 60, 62, 40, 0, 0, 7); x.fill(); x.restore(); }
  else if (m == 'teeth') { x.roundRect(172, my - 28, 168, 56, 22); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.lineWidth = 6; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(172 + i * 33.6, my - 26); x.lineTo(172 + i * 33.6, my + 26); x.stroke(); } x.beginPath(); x.moveTo(174, my); x.lineTo(338, my); x.stroke(); }
  else if (m == 'smile') { x.arc(256, my - 44, 72, .5, PI - .5); x.stroke(); }
  else if (m == 'smirk') { x.moveTo(200, my + 6); x.quadraticCurveTo(275, my + 34, 322, my - 20); x.stroke(); }
  else if (m == 'frown') { x.arc(256, my + 58, 68, PI + .55, -.55); x.stroke(); }
  else if (m == 'wob') { for (let i = 0; i <= 40; i++) { const X = 186 + i * 3.5, Y = my + sin(i * .75 + e.t * 26) * 9 + ((i - 20) / 20) ** 2 * 12; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }
  else if (m == 'flat') { x.moveTo(214, my); x.lineTo(298, my); x.stroke(); }
  else if (m == 'kunyah') { x.ellipse(256, my, 30, 10 + 8 * abs(sin(e.t * 11)), 0, 0, 7); x.stroke(); [-1, 1].forEach(s => { x.fillStyle = 'rgba(255,120,90,.35)'; x.beginPath(); x.arc(256 + s * 122, my - 10, 34 + 6 * sin(e.t * 11), 0, 7); x.fill(); }); }
  else if (m == 'cat') { x.lineWidth = 10; x.arc(222, my - 14, 34, .1, PI - .3); x.stroke(); x.beginPath(); x.arc(290, my - 14, 34, .3, PI - .1); x.stroke(); }
  if (e.tongue) { x.fillStyle = '#ef6b6b'; x.lineWidth = 9; x.beginPath(); x.roundRect(262, my, 46, 58, 22); x.fill(); x.stroke(); }
  if (o.masker) { x.fillStyle = '#8fcfe0'; x.strokeStyle = ink; x.lineWidth = 8; x.beginPath(); x.moveTo(60, my - 10); x.lineTo(150, my + 66); x.moveTo(452, my - 10); x.lineTo(362, my + 66); x.stroke(); x.beginPath(); x.moveTo(140, my + 62); x.quadraticCurveTo(256, my + 46, 372, my + 62); x.lineTo(352, my + 120); x.lineTo(160, my + 120); x.closePath(); x.fill(); x.stroke(); }
  if (e.sweat >= 0) { const Y = 95 + e.sweat * 250, X = 462; x.fillStyle = '#8fdcff'; x.strokeStyle = '#2f7fae'; x.lineWidth = 6; x.beginPath(); x.moveTo(X, Y - 42); x.quadraticCurveTo(X + 34, Y + 4, X, Y + 24); x.quadraticCurveTo(X - 34, Y + 4, X, Y - 42); x.fill(); x.stroke(); }
}
export function wajah(o, w, h, rx, ry, rz, n, tp) {
  const c = kanvas(512, 512), x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(wrapG(w, h, rx, ry, rz, n, .004, tp), new T.MeshToonMaterial({ map: t, gradientMap: gm, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true;
  let kunci = '';
  m.set = e => {
    const q = { ...E0, ...e }; q.es *= o.es || .84; const b = q.blink === false ? 1 : (((q.t + (o.bo || 0)) % 2.7) < .12 && !q.dizzy ? .05 : 1); if (b < 1) { q.L = min(q.L, b); q.R = min(q.R, b); }
    // gambar ulang hanya bila wajah benar-benar berubah
    const bergerak = q.dizzy || q.tear || q.m === 'wob' || q.m === 'kunyah'; const k = [q.L, q.R, q.es, q.ps, q.px, q.py, q.la, q.brow, q.by, q.br, q.mo, q.sweat, q.sp, q.merah || 0, q.pucat || 0].map(v => v === null ? 'n' : Math.round(v * 40)).join() + q.m + !!q.happy + !!q.dizzy + !!q.tear + !!q.tongue + !!q.binar + (bergerak ? q.t : '');
    if (k === kunci) return; kunci = k; gambarWajah(x, q, o); t.needsUpdate = true;
  };
  return m;
}
const PETA = ['map', 'emissiveMap', 'alphaMap', 'normalMap'];
/* lepaskan memori grafis satu benda: bentuk, gambar tempel, dan bahan miliknya sendiri. Bahan bersama (userData.simpan) dibiarkan.
   Aman dipanggil kapan saja: bila benda itu dipakai lagi, three.js mengunggahnya ulang. */
export function buangObjek(o) {
  o.traverse(m => { m.geometry?.dispose?.(); for (const x of [].concat(m.material || [])) { for (const n of PETA) x[n]?.dispose?.(); if (x.userData.simpan) continue; x.dispose(); for (const k in tm) if (tm[k] === x) delete tm[k]; } });
  if (o.background?.isTexture) o.background.dispose();
}
/* lepaskan semua bahan bersama (setelah gambar 3D terputus, supaya tidak ada sisa dari sambungan lama) */
export function buangBahan() { for (const d of [mc, tm, OL]) for (const k in d) { d[k].map?.dispose?.(); d[k].dispose(); } gm.dispose(); }
