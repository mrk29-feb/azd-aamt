/* ✨ Gerak hidup per adegan, otomatis tanpa kerja tambahan per adegan.
   1. Kedalaman: Depth Anything V2 (transformers.js) membaca mana latar dan mana tokoh di gambar adegan.
      Bila model tidak bisa dimuat, kedalaman diperkirakan dari titik fokus (adegan tetap hidup).
   2. Gerak: shader WebGL membengkokkan gambar sedikit demi sedikit (bukan potongan wayang):
      paralaks kamera (latar dan tokoh bergeser beda), tokoh latar depan bernapas dan bergoyang.
   3. Wajah: MediaPipe Face Landmarker mencari mata dan mulut. Bila ketemu: kedip acak, dan mulut
      membuka mengikuti keras-lemahnya suara. Bila tidak ketemu, adegan tetap hidup tanpa kedip/mulut.
   4. Pemeran: tiap wajah dicocokkan dengan gambar line up per tokoh (CLIP lewat transformers.js + warna rambut/baju),
      supaya mulut yang bergerak hanya milik tokoh yang sedang bicara.
   Hasil analisis disimpan per gambar (sidik SHA-1) di IndexedDB, jadi hanya dihitung sekali. */

const TF = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MP_MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const MODEL_DALAM = 'onnx-community/depth-anything-v2-small';
const MODEL_CLIP = 'Xenova/clip-vit-base-patch32';
export const PEMERAN_VERSI = 1;
export const GERAK_VERSI = 1;
export const KEKUATAN = { mati: 0, halus: .6, sedang: 1, kuat: 1.5 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- sidik gambar ---------- */
async function sidik(blob) {
  try { const h = await crypto.subtle.digest('SHA-1', await blob.arrayBuffer()); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  catch { return `${blob.size}_${blob.type}_${blob.lastModified || 0}`; }
}

/* ---------- kedalaman (Depth Anything) ---------- */
let tf = null, pipaDalam = null, dalamGagal = false;
async function siapDalam(info) {
  if (pipaDalam || dalamGagal) return pipaDalam;
  try {
    tf ||= await import(TF); tf.env.allowLocalModels = false;
    const total = {}, cb = p => { if (p.status === 'progress' && p.total) { total[p.file] = [p.loaded, p.total]; const v = Object.values(total), a = v.reduce((n, x) => n + x[0], 0), b = v.reduce((n, x) => n + x[1], 0); info(`✨ Mengunduh model kedalaman ${(a / 1e6).toFixed(0)}/${(b / 1e6).toFixed(0)} MB (sekali saja)`); } };
    const coba = [...(navigator.gpu ? [[MODEL_DALAM, { device: 'webgpu', dtype: 'fp16' }]] : []), [MODEL_DALAM, { dtype: 'q8' }], [MODEL_DALAM, {}], ['Xenova/depth-anything-small-hf', {}]];
    for (const [m, o] of coba) { try { pipaDalam = await tf.pipeline('depth-estimation', m, { ...o, progress_callback: cb }); return pipaDalam; } catch (e) { console.warn('Model kedalaman gagal dimuat', m, o, e); } }
  } catch (e) { console.warn('transformers.js gagal dimuat', e); }
  dalamGagal = true; return null;
}
const GRID = 192;
/* turunkan ke grid kecil, normalkan (persentil 2–98), haluskan supaya tepi tokoh melengkung lembut */
function olahDalam(src, sw, sh, ch = 1) {
  const dw = GRID, dh = Math.max(8, Math.round(GRID * sh / sw)), f = new Float32Array(dw * dh), n = new Float32Array(dw * dh);
  for (let y = 0; y < sh; y++) { const gy = Math.min(dh - 1, Math.floor(y * dh / sh)); for (let x = 0; x < sw; x++) { const gx = Math.min(dw - 1, Math.floor(x * dw / sw)), k = gy * dw + gx; f[k] += src[(y * sw + x) * ch]; n[k]++; } }
  for (let k = 0; k < f.length; k++) f[k] /= n[k] || 1;
  return normalBlur(f, dw, dh);
}
function normalBlur(f, dw, dh) {
  const urut = Float32Array.from(f).sort(), lo = urut[Math.floor(urut.length * .02)], hi = urut[Math.floor(urut.length * .98)] || lo + 1;
  for (let k = 0; k < f.length; k++) f[k] = clamp((f[k] - lo) / Math.max(1e-6, hi - lo), 0, 1);
  const tmp = new Float32Array(f.length), r = 2;
  for (let ulang = 0; ulang < 2; ulang++) {
    for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) { let s = 0, c = 0; for (let d = -r; d <= r; d++) { const xx = x + d; if (xx >= 0 && xx < dw) { s += f[y * dw + xx]; c++; } } tmp[y * dw + x] = s / c; }
    for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) { let s = 0, c = 0; for (let d = -r; d <= r; d++) { const yy = y + d; if (yy >= 0 && yy < dh) { s += tmp[yy * dw + x]; c++; } } f[y * dw + x] = s / c; }
  }
  const d = new Uint8Array(f.length); for (let k = 0; k < f.length; k++) d[k] = Math.round(f[k] * 255);
  return { dw, dh, d };
}
async function hitungDalam(blob, info) {
  const p = await siapDalam(info); if (!p) return null;
  const img = tf.RawImage?.fromBlob ? await tf.RawImage.fromBlob(blob) : URL.createObjectURL(blob);
  let out = await p(img); if (Array.isArray(out)) out = out[0];
  if (out?.depth?.data) { const r = out.depth; return olahDalam(r.data, r.width, r.height, r.channels || 1); }
  const t = out?.predicted_depth; if (t?.data) { const dims = t.dims.slice(-2); return olahDalam(t.data, dims[1], dims[0], 1); }
  return null;
}
/* perkiraan tanpa model: bawah gambar lebih dekat, tokoh di sekitar titik fokus (badan memanjang ke bawah) */
function dalamPerkiraan(asp, fokus) {
  const dw = 96, dh = Math.max(8, Math.round(96 / asp)), f = new Float32Array(dw * dh), F = fokus.length ? fokus : [[.5, .42]];
  for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) {
    const u = (x + .5) / dw, v = (y + .5) / dh; let d = .15 + .3 * v;
    for (const [fx, fy] of F) { const gx = Math.exp(-(((u - fx) * asp) ** 2) / (2 * .16 ** 2)), gy = v < fy ? Math.exp(-((v - fy) ** 2) / (2 * .09 ** 2)) : Math.exp(-((v - fy) * .9)); d = Math.max(d, .35 + .65 * gx * gy); }
    f[y * dw + x] = d;
  }
  return normalBlur(f, dw, dh);
}

/* ---------- wajah (MediaPipe) ---------- */
let mp = null, penanda = null, wajahGagal = false;
async function siapWajah(info) {
  if (penanda || wajahGagal) return penanda;
  try {
    info('✨ Menyiapkan pendeteksi wajah…');
    mp ||= await import(MP + '/vision_bundle.mjs');
    const fs = await mp.FilesetResolver.forVisionTasks(MP + '/wasm');
    for (const delegate of ['GPU', 'CPU']) {
      try { penanda = await mp.FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: MP_MODEL, delegate }, runningMode: 'IMAGE', numFaces: 4, minFaceDetectionConfidence: .4, minFacePresenceConfidence: .4, minTrackingConfidence: .4 }); return penanda; }
      catch (e) { console.warn('Face Landmarker gagal', delegate, e); }
    }
  } catch (e) { console.warn('MediaPipe gagal dimuat', e); }
  wajahGagal = true; return null;
}
/* titik penting Face Landmarker: mata (sudut, kelopak atas/bawah), mulut (sudut, bibir dalam), dagu */
const MATA = [[33, 133, 159, 145], [362, 263, 386, 374]];
function wajahDari(lm, map, asp) {
  const P = i => map(lm[i]);
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (const p of lm) { const q = map(p); x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
  const lebar = x1 - x0; if (lebar < .03 || lebar > .8) return null;
  const mata = MATA.map(([a, b, t, u]) => { const A = P(a), B = P(b), T = P(t), U = P(u), rx = Math.abs(A.x - B.x) / 2; return [(A.x + B.x) / 2, (T.y + U.y) / 2, rx * 1.35, Math.max(Math.abs(U.y - T.y) / 2, rx * asp * .4) * 1.5]; });
  const k1 = P(61), k2 = P(291), atas = P(13), bawah = P(14), dagu = P(152), hw = Math.abs(k2.x - k1.x) / 2, my = (atas.y + bawah.y) / 2;
  if (!(mata[0][1] < my && mata[1][1] < my && dagu.y > my)) return null;
  const jarakMata = Math.abs(mata[0][0] - mata[1][0]); if (jarakMata < lebar * .2 || jarakMata > lebar * .8) return null;
  return { kotak: [x0, y0, x1, y1], mata, mulut: [(k1.x + k2.x) / 2, my, hw * 1.15, Math.max(dagu.y - my, hw * asp * .8) * 1.1] };
}
async function cariWajah(bmp, fokus, info) {
  const pd = await siapWajah(info); if (!pd) return null;
  const W = bmp.width, H = bmp.height, asp = W / H, S = 512, cv = Object.assign(document.createElement('canvas'), { width: S, height: S }), g = cv.getContext('2d', { willReadFrequently: true });
  const potong = [], s = Math.min(W, H);
  /* gambar penuh + potongan persegi (detektor wajah paling peka bila wajah cukup besar dalam potongan) */
  potong.push([0, 0, W, H]);
  for (const [k, n] of [[1, 3], [.6, 4]]) { const c = s * k, ny = Math.max(1, Math.round((H - c) / (c * .5)) + 1), nx = Math.max(1, Math.round((W - c) / (c * .5)) + 1); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) potong.push([nx > 1 ? (W - c) * i / (nx - 1) : (W - c) / 2, ny > 1 ? (H - c) * j / (ny - 1) : (H - c) / 2, c, c]); }
  for (const [fx, fy] of fokus) { const c = s * .42; potong.push([clamp(fx * W - c / 2, 0, W - c), clamp(fy * H - c / 2, 0, H - c), c, c]); }
  const hasil = [];
  for (const [x, y, w, h] of potong) {
    const sk = Math.min(S / w, S / h), dw = Math.round(w * sk), dh = Math.round(h * sk); cv.width = dw; cv.height = dh; g.drawImage(bmp, x, y, w, h, 0, 0, dw, dh);
    let r; try { r = pd.detect(cv); } catch (e) { console.warn('deteksi wajah gagal', e); continue; }
    for (const lm of r?.faceLandmarks || []) { const f = wajahDari(lm, p => ({ x: (x + p.x * w) / W, y: (y + p.y * h) / H }), asp); if (f) hasil.push(f); }
  }
  /* buang duplikat: wajah yang pusatnya berdekatan, simpan yang terbesar */
  const pusat = f => [(f.kotak[0] + f.kotak[2]) / 2, (f.kotak[1] + f.kotak[3]) / 2], lb = f => f.kotak[2] - f.kotak[0];
  hasil.sort((a, b) => lb(b) - lb(a)); const unik = [];
  for (const f of hasil) { const [cx, cy] = pusat(f); if (!unik.some(u => { const [ux, uy] = pusat(u); return Math.hypot((cx - ux) * asp, cy - uy) < lb(u) * asp * .6; })) unik.push(f); }
  return unik.slice(0, 4);
}

/* ---------- pemeran: kenali tokoh dari line up (CLIP + warna) ---------- */
let klip = null, klipGagal = false;
async function siapKlip(info) {
  if (klip || klipGagal) return klip;
  try {
    tf ||= await import(TF); tf.env.allowLocalModels = false;
    const total = {}, cb = p => { if (p.status === 'progress' && p.total) { total[p.file] = [p.loaded, p.total]; const v = Object.values(total), a = v.reduce((n, x) => n + x[0], 0), b = v.reduce((n, x) => n + x[1], 0); info(`✨ Mengunduh pengenal pemeran ${(a / 1e6).toFixed(0)}/${(b / 1e6).toFixed(0)} MB (sekali saja)`); } };
    info('✨ Menyiapkan pengenal pemeran…');
    const proc = await tf.AutoProcessor.from_pretrained(MODEL_CLIP);
    const coba = [...(navigator.gpu ? [{ device: 'webgpu', dtype: 'fp16' }] : []), { dtype: 'q8' }, {}];
    for (const o of coba) {
      try { const model = await tf.CLIPVisionModelWithProjection.from_pretrained(MODEL_CLIP, { ...o, progress_callback: cb }); klip = { proc, model }; return klip; }
      catch (e) { console.warn('Model pengenal pemeran gagal dimuat', o, e); }
    }
  } catch (e) { console.warn('Pengenal pemeran gagal dimuat', e); }
  klipGagal = true; return null;
}
const kanvas = (w, h) => typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
const keBlob = c => c.convertToBlob ? c.convertToBlob({ type: 'image/png' }) : new Promise(ok => c.toBlob(ok, 'image/png'));
async function vektor(c, info) {
  const k = await siapKlip(info); if (!k) return null;
  try {
    const img = await tf.RawImage.fromBlob(await keBlob(c)), { image_embeds } = await k.model(await k.proc(img));
    const v = Float32Array.from(image_embeds.data); let n = 0; for (const x of v) n += x * x; n = Math.sqrt(n) || 1; for (let i = 0; i < v.length; i++) v[i] /= n; return v;
  } catch (e) { console.warn('vektor pemeran gagal', e); return null; }
}
/* histogram warna (rona × kejenuhan, plus abu-abu) untuk rambut, kulit, dan baju */
function histo(c) {
  const g = c.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, c.width, c.height).data, h = new Float32Array(12 * 2 + 3); let n = 0;
  for (let k = 0; k < d.length; k += 16) {
    const r = d[k] / 255, gg = d[k + 1] / 255, b = d[k + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), v = mx, s = mx ? (mx - mn) / mx : 0;
    if (s < .18 || v < .14) h[24 + Math.min(2, Math.floor(v * 3))]++;
    else { let hu = mx === mn ? 0 : mx === r ? ((gg - b) / (mx - mn)) % 6 : mx === gg ? (b - r) / (mx - mn) + 2 : (r - gg) / (mx - mn) + 4; hu = (hu + 6) % 6; h[Math.min(11, Math.floor(hu * 2)) * 2 + (s > .55 ? 1 : 0)]++; }
    n++;
  }
  for (let i = 0; i < h.length; i++) h[i] /= n || 1; return h;
}
/* potongan kepala sampai dada dari kotak wajah (koordinat 0–1) */
function potongTokoh(bmp, kotak, S = 224) {
  const W = bmp.width, H = bmp.height, [x0, y0, x1, y1] = kotak, fw = (x1 - x0) * W, fh = (y1 - y0) * H, cx = (x0 + x1) / 2 * W;
  let atas = y0 * H - .45 * fh, sisi = Math.max(2.4 * fw, 2.75 * fh); sisi = Math.min(sisi, W, H);
  atas = clamp(atas, 0, H - sisi); const kiri = clamp(cx - sisi / 2, 0, W - sisi), c = kanvas(S, S);
  c.getContext('2d').drawImage(bmp, kiri, atas, sisi, sisi, 0, 0, S, S); return c;
}
/* gambar utuh di kotak persegi (tidak terpotong), latar putih */
function utuhPersegi(bmp, S = 224) {
  const c = kanvas(S, S), g = c.getContext('2d'), k = Math.min(S / bmp.width, S / bmp.height), w = bmp.width * k, h = bmp.height * k;
  g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.drawImage(bmp, (S - w) / 2, (S - h) / 2, w, h); return c;
}
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
const iris = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.min(a[i], b[i]); return s; };
/* kemiripan satu wajah adegan dengan satu tokoh (beberapa varian acuan, ambil yang paling mirip) */
function skorPemeran(f, acuan) {
  let best = null;
  for (const r of acuan || []) {
    const k = f?.v && r.v ? dot(f.v, r.v) : null, w = f?.h && r.h ? iris(f.h, r.h) : null;
    const s = k != null && w != null ? .75 * k + .25 * w : k != null ? k : w;
    if (s != null && (best == null || s > best)) best = s;
  }
  return best;
}
export const AMBANG_YAKIN = .025;
/* pasangkan wajah ↔ tokoh kandidat (tiap tokoh paling banyak satu wajah), skor total terbesar.
   Hasil per wajah: { id, skor, selisih, yakin } atau null */
export function cocokPemeran(fitur, acuan, kandidat) {
  const ids = [...new Set(kandidat)].filter(id => acuan[id]?.length), n = fitur.length;
  if (!ids.length || !n) return fitur.map(() => null);
  const S = fitur.map(f => ids.map(id => skorPemeran(f, acuan[id])));
  let terbaik = null, nilai = -1e9;
  const coba = (i, pakai, isi, tot) => {
    if (i === n) { if (tot > nilai) { nilai = tot; terbaik = [...isi]; } return; }
    let ada = false;
    ids.forEach((_, j) => { const s = S[i][j]; if (s == null || pakai.has(j)) return; ada = true; pakai.add(j); isi.push(j); coba(i + 1, pakai, isi, tot + s); isi.pop(); pakai.delete(j); });
    isi.push(-1); coba(i + 1, pakai, isi, tot); isi.pop();
  };
  coba(0, new Set(), [], 0);
  return (terbaik || []).map((j, i) => {
    if (j < 0) return null;
    const s = S[i][j], lain = [...S[i].filter((x, k) => k !== j && x != null), ...S.filter((_, g) => g !== i).map(r => r[j]).filter(x => x != null)];
    const selisih = lain.length ? s - Math.max(...lain) : 1;
    return { id: ids[j], skor: s, selisih, yakin: selisih >= AMBANG_YAKIN };
  });
}

/* ---------- analisis per gambar (disimpan) ---------- */
/* ciri tersimpan masih berupa larik angka (cadangan format lama mengubahnya jadi objek biasa) */
const fiturUtuh = f => Array.isArray(f) && f.every(x => x && (x.v == null || ArrayBuffer.isView(x.v)) && (x.h == null || ArrayBuffer.isView(x.h)));
export function pasangGerak(idb) {
  const sesi = new Map(); // hasil di sesi ini (termasuk perkiraan) per sidik+fokus
  async function analisis(blob, bmp, fokus = [], info = () => { }) {
    const h = await sidik(blob), kunci = 'gerak_' + h, fk = JSON.stringify(fokus);
    if (sesi.has(kunci + fk)) return sesi.get(kunci + fk);
    let a = await idb(kunci); if (a?.v !== GERAK_VERSI) a = { v: GERAK_VERSI };
    let ubah = false;
    if (a.dalam && !ArrayBuffer.isView(a.dalam.d)) delete a.dalam; /* rusak oleh cadangan format lama: hitung ulang */
    if (!a.dalam) { try { const d = await hitungDalam(blob, info); if (d) { a.dalam = d; ubah = true; } } catch (e) { console.warn('analisis kedalaman gagal', e); } }
    if (!a.wajah || a.fokusWajah !== fk) { try { const w = await cariWajah(bmp, fokus, info); if (w) { a.wajah = w; a.fokusWajah = fk; ubah = true; } } catch (e) { console.warn('analisis wajah gagal', e); } }
    if (ubah) await idb(kunci, a);
    const hasil = { dalam: a.dalam || dalamPerkiraan(bmp.width / bmp.height, fokus), sumber: a.dalam ? 'ai' : 'perkiraan', wajah: a.wajah || [], wajahDicek: !!a.wajah };
    sesi.set(kunci + fk, hasil); return hasil;
  }
  /* ciri tiap wajah di gambar adegan (disimpan per gambar + daftar wajah) */
  async function fiturWajah(blob, bmp, wajah, info = () => { }) {
    if (!wajah?.length) return [];
    const kunci = `pemeran_${await sidik(blob)}`, kw = JSON.stringify(wajah.map(f => f.kotak.map(x => +x.toFixed(4))));
    if (sesi.has(kunci + kw)) return sesi.get(kunci + kw);
    let a = await idb(kunci);
    if (!(a?.v === PEMERAN_VERSI && a.kw === kw && (a.klip || klipGagal) && fiturUtuh(a.f))) {
      const f = [];
      for (const w of wajah) { const c = potongTokoh(bmp, w.kotak); f.push({ v: await vektor(c, info), h: histo(c) }); }
      a = { v: PEMERAN_VERSI, kw, klip: f.some(x => x.v), f }; await idb(kunci, a);
    }
    sesi.set(kunci + kw, a.f); return a.f;
  }
  /* ciri satu gambar line up tokoh: gambar utuh + potongan kepala-dada bila wajahnya terbaca */
  async function fiturAcuan(blob, info = () => { }) {
    const kunci = `pemeranAcuan_${await sidik(blob)}`;
    if (sesi.has(kunci)) return sesi.get(kunci);
    let a = await idb(kunci);
    if (!(a?.v === PEMERAN_VERSI && (a.klip || klipGagal) && fiturUtuh(a.f))) {
      const bmp = await createImageBitmap(blob), out = [], u = utuhPersegi(bmp);
      out.push({ v: await vektor(u, info), h: null });
      let w = null; try { w = await cariWajah(bmp, [], info); } catch (e) { console.warn('wajah line up', e); }
      if (w?.length) { const f = w[0], c = potongTokoh(bmp, f.kotak); out.push({ v: await vektor(c, info), h: histo(c) }); }
      a = { v: PEMERAN_VERSI, klip: out.some(x => x.v), f: out.filter(x => x.v || x.h), wajah: !!w?.length }; await idb(kunci, a);
    }
    sesi.set(kunci, a.f); return a.f;
  }
  return { analisis, penggerak, fiturWajah, fiturAcuan, modelGagal: () => ({ dalam: dalamGagal, wajah: wajahGagal, pemeran: klipGagal }) };
}

/* ---------- penggerak WebGL (satu konteks untuk semua adegan) ---------- */
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = vec2((p.x + 1.0) * .5, 1.0 - (p.y + 1.0) * .5); gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 warna;
uniform sampler2D uImg, uDep;
uniform vec2 uPar, uFg; uniform float uDolly, uNapas, uGoyang, uOver;
uniform int uNM; uniform vec4 uM[8]; uniform float uK[8];
uniform vec4 uMul; uniform float uBuka, uPxY; uniform vec3 uMulWarna;
vec2 D(vec2 s){
  float d = texture(uDep, clamp(s, 0., 1.)).r, m = smoothstep(uFg.x, uFg.y, d), h = clamp(1. - s.y, 0., 1.);
  vec2 o = (d - .5) * uPar + (d - .5) * (s - .5) * uDolly;
  o.y -= m * uNapas * h;              /* napas: tubuh memanjang ke atas dari dasar gambar */
  o.x += m * uGoyang * pow(h, 1.3);   /* goyang: condong pelan, kepala paling banyak */
  return o;
}
void main(){
  vec2 q = .5 + (v - .5) / uOver, s = q;
  for (int i = 0; i < 5; i++) s = q - D(s);
  for (int i = 0; i < 8; i++) {      /* kedip: mata dirapatkan ke garis tengah, kelopak menutup */
    if (i >= uNM) break; float b = uK[i]; if (b < .002) continue;
    vec4 e = uM[i]; vec2 r = (s - e.xy) / e.zw; float u = abs(r.y);
    float k = b * (1. - smoothstep(.85, 1.5, abs(r.x))) * smoothstep(0., .15, u) * (1. - smoothstep(.3, 2., u));
    s.y = e.y + sign(r.y) * (u + 1.05 * k) * e.w;
  }
  float dalam = 0.;
  if (uBuka > .0005) {                /* mulut: bibir bawah & dagu turun, celahnya diisi warna bibir tergelap */
    float hx = 1. - smoothstep(.5, 1.05, abs((s.x - uMul.x) / uMul.z)), u = s.y - uMul.y;
    if (u > 0. && hx > 0.) { float k = 1. - smoothstep(0., uMul.w, u), y2 = u - uBuka * hx * k; dalam = smoothstep(0., 2. * uPxY, -y2) * smoothstep(0., 1.5 * uPxY, u); s.y = uMul.y + max(y2, 0.); }
  }
  vec3 c = texture(uImg, clamp(s, 0., 1.)).rgb;
  warna = vec4(mix(c, uMulWarna, dalam), 1.);
}`;
let GL = null;
function glSiap() {
  if (GL) return GL.gagal ? null : GL;
  try {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false, alpha: false });
    if (!x) throw new Error('WebGL2 tidak tersedia');
    const sh = (t, s) => { const o = x.createShader(t); x.shaderSource(o, s); x.compileShader(o); if (!x.getShaderParameter(o, x.COMPILE_STATUS)) throw new Error(x.getShaderInfoLog(o)); return o; };
    const pr = x.createProgram(); x.attachShader(pr, sh(x.VERTEX_SHADER, VS)); x.attachShader(pr, sh(x.FRAGMENT_SHADER, FS)); x.linkProgram(pr);
    if (!x.getProgramParameter(pr, x.LINK_STATUS)) throw new Error(x.getProgramInfoLog(pr));
    x.useProgram(pr); const vb = x.createBuffer(); x.bindBuffer(x.ARRAY_BUFFER, vb); x.bufferData(x.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), x.STATIC_DRAW);
    const lp = x.getAttribLocation(pr, 'p'); x.enableVertexAttribArray(lp); x.vertexAttribPointer(lp, 2, x.FLOAT, false, 0, 0);
    const L = {}; for (const n of ['uImg', 'uDep', 'uPar', 'uFg', 'uDolly', 'uNapas', 'uGoyang', 'uOver', 'uNM', 'uM', 'uK', 'uMul', 'uBuka', 'uPxY', 'uMulWarna']) L[n] = x.getUniformLocation(pr, n);
    x.uniform1i(L.uImg, 0); x.uniform1i(L.uDep, 1);
    GL = { c, x, L, tex: new Map(), urut: [] };
    c.addEventListener('webglcontextlost', () => { GL = null; });
    return GL;
  } catch (e) { console.warn('Gerak hidup mati: WebGL2 gagal', e); GL = { gagal: true }; return null; }
}
const MAKS_TEX = 5; // simpan tekstur beberapa adegan terakhir saja (hemat memori GPU untuk video panjang)
function teksturUntuk(G, id, bmp, dl) {
  const x = G.x; let t = G.tex.get(id);
  if (!t) {
    const buat = (unit, isi) => { const o = x.createTexture(); x.activeTexture(x.TEXTURE0 + unit); x.bindTexture(x.TEXTURE_2D, o); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MIN_FILTER, x.LINEAR); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MAG_FILTER, x.LINEAR); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_WRAP_S, x.CLAMP_TO_EDGE); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_WRAP_T, x.CLAMP_TO_EDGE); isi(); return o; };
    x.pixelStorei(x.UNPACK_FLIP_Y_WEBGL, false); x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    const img = buat(0, () => x.texImage2D(x.TEXTURE_2D, 0, x.RGBA, x.RGBA, x.UNSIGNED_BYTE, bmp));
    x.pixelStorei(x.UNPACK_ALIGNMENT, 1);
    const dep = buat(1, () => x.texImage2D(x.TEXTURE_2D, 0, x.R8, dl.dw, dl.dh, 0, x.RED, x.UNSIGNED_BYTE, dl.d));
    x.pixelStorei(x.UNPACK_ALIGNMENT, 4);
    t = { img, dep }; G.tex.set(id, t); G.urut.push(id);
    while (G.urut.length > MAKS_TEX) { const lama = G.urut.shift(), o = G.tex.get(lama); if (o) { x.deleteTexture(o.img); x.deleteTexture(o.dep); G.tex.delete(lama); } }
  } else { G.urut.splice(G.urut.indexOf(id), 1); G.urut.push(id); }
  return t;
}
/* acak tetap per adegan supaya pratinjau dan ekspor sama persis */
const acak = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
function jadwalKedip(seed, n = 80) { const r = acak(seed), out = []; let t = .5 + r() * 1.5; for (let i = 0; i < n; i++) { out.push(t); if (r() < .15) out.push(t + .32); t += 2.3 + r() * 2.8; } return out; }
const nilaiKedip = (jd, t) => { for (const k of jd) { const u = t - k; if (u < 0) break; if (u < .07) return u / .07; if (u < .18) return 1 - (u - .07) / .11; } return 0; };

let idSeq = 0;
/* satu penggerak per adegan. frame(t lokal, progres 0–1, buka mulut 0–1, kekuatan, kedip?) → sumber gambar untuk drawImage */
function penggerak(bmp, an, o = {}) {
  const id = ++idSeq, seed = (o.seed ?? 1) * 7919 + 13, r = acak(seed), fase = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28];
  const asp = bmp.width / bmp.height, cap = 2048, sk = Math.min(1, cap / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * sk), h = Math.round(bmp.height * sk);
  /* ambang latar depan dari sebaran kedalaman */
  const urut = Uint8Array.from(an.dalam.d).sort(), fg = [urut[Math.floor(urut.length * .55)] / 255, Math.max(urut[Math.floor(urut.length * .8)] / 255, urut[Math.floor(urut.length * .55)] / 255 + .08)];
  const F = an.wajah || [], F0 = o.fokus?.[0];
  let utama = -1;
  if (F.length) { const dist = f => F0 ? Math.hypot(((f.kotak[0] + f.kotak[2]) / 2 - F0[0]) * asp, (f.kotak[1] + f.kotak[3]) / 2 - F0[1]) : 0; utama = 0; F.forEach((f, i) => { const a = F[utama]; if (F0 ? dist(f) < dist(a) : (f.kotak[2] - f.kotak[0]) > (a.kotak[2] - a.kotak[0])) utama = i; }); }
  const jadwal = F.map((_, i) => jadwalKedip(seed + i * 101));
  const mata = new Float32Array(32), kedip = new Float32Array(8);
  F.slice(0, 4).forEach((f, i) => f.mata.forEach((m, j) => mata.set(m, (i * 2 + j) * 4)));
  const nMata = Math.min(4, F.length) * 2;
  /* warna rongga mulut: piksel tergelap di sekitar garis bibir wajah itu, sedikit digelapkan (dihitung sekali per wajah) */
  const warnaMulut = [];
  const warnaUntuk = wi => {
    if (warnaMulut[wi]) return warnaMulut[wi];
    let w = [.35, .1, .12];
    try {
      const [mx, my, hw] = F[wi].mulut, rx = hw * bmp.width, ry = Math.max(3, rx * .35), c = new OffscreenCanvas(Math.max(1, Math.round(rx * 1.2)), Math.max(1, Math.round(ry * 2))), g = c.getContext('2d');
      g.drawImage(bmp, mx * bmp.width - rx * .6, my * bmp.height - ry, rx * 1.2, ry * 2, 0, 0, c.width, c.height);
      const px = g.getImageData(0, 0, c.width, c.height).data; let best = 1e9;
      for (let k = 0; k < px.length; k += 4) { const l = px[k] * .3 + px[k + 1] * .59 + px[k + 2] * .11; if (l < best) { best = l; w = [px[k] / 255 * .85, px[k + 1] / 255 * .85, px[k + 2] / 255 * .85]; } }
    } catch (e) { console.warn('warna mulut', e); }
    return warnaMulut[wi] = w;
  };
  if (utama >= 0) warnaUntuk(utama);
  /* wajahBicara: indeks wajah yang mulutnya bergerak (-1 = semua diam, kosong = wajah utama seperti versi 1) */
  function frame(t, prog = 0, buka = 0, kuat = 1, pakaiKedip = true, wajahBicara) {
    const G = glSiap(); if (!G || kuat <= 0) return null;
    const x = G.x, tx = teksturUntuk(G, id, bmp, an.dalam);
    if (G.c.width < w || G.c.height < h) { G.c.width = Math.max(G.c.width, w); G.c.height = Math.max(G.c.height, h); }
    x.viewport(0, G.c.height - h, w, h);
    x.activeTexture(x.TEXTURE0); x.bindTexture(x.TEXTURE_2D, tx.img); x.activeTexture(x.TEXTURE1); x.bindTexture(x.TEXTURE_2D, tx.dep);
    const L = G.L, k = kuat, napas = .5 + .5 * Math.sin(t * 6.2832 / 3.6 + fase[0]);
    x.uniform2f(L.uPar, .01 * k * Math.sin(t * 6.2832 / 6.5 + fase[1]), .007 * k * Math.sin(t * 6.2832 / 8.3 + fase[2]));
    x.uniform1f(L.uDolly, .03 * k * clamp(prog, 0, 1));
    x.uniform1f(L.uNapas, .006 * k * napas); x.uniform1f(L.uGoyang, .004 * k * Math.sin(t * 6.2832 / 5.3 + fase[3]));
    x.uniform1f(L.uOver, 1 + .022 * k); x.uniform2f(L.uFg, fg[0], fg[1]);
    for (let i = 0; i < nMata; i++) kedip[i] = pakaiKedip ? nilaiKedip(jadwal[i >> 1], t) : 0;
    x.uniform1i(L.uNM, nMata); x.uniform4fv(L.uM, mata); x.uniform1fv(L.uK, kedip);
    const wi = wajahBicara === undefined ? utama : wajahBicara;
    if (wi >= 0 && wi < F.length && buka > .001) { const m = F[wi].mulut; x.uniform4f(L.uMul, m[0], m[1], m[2], m[3]); x.uniform1f(L.uPxY, 1 / h); x.uniform3f(L.uMulWarna, ...warnaUntuk(wi)); x.uniform1f(L.uBuka, clamp(buka, 0, 1) * Math.min(1.25, .5 + .5 * k) * m[2] * 2 * asp * .3); }
    else x.uniform1f(L.uBuka, 0);
    x.drawArrays(x.TRIANGLES, 0, 3);
    return { c: G.c, w, h };
  }
  return { frame, info: { sumber: an.sumber, wajah: F.length, wajahDicek: an.wajahDicek, utama } };
}

/* kurva buka mulut dari amplop suara 100 Hz: naik cepat, turun lebih pelan */
export function kurvaMulut(env) {
  const urut = Float32Array.from(env).sort(), p95 = urut[Math.floor(urut.length * .95)] || .1, bawah = p95 * .12, atas = p95 * .75, out = new Float32Array(env.length);
  let v = 0; for (let i = 0; i < env.length; i++) { const tgt = clamp((env[i] - bawah) / Math.max(1e-6, atas - bawah), 0, 1); v += (tgt - v) * (tgt > v ? .6 : .3); out[i] = v; }
  return out;
}
