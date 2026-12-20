/* Studio Kos · Pustaka aset: daftar slot dari Kitab, prompt Gemini per gelombang (maks 10 gambar), pemrosesan
   (latar hijau dihapus, ukuran disamakan, posisi kepala dicek), rangka sendi otomatis, dan ZIP aset bernama rapi. */
import { WAJAH, KIT_KUCING, WAKTU, GAYA_GAMBAR, GAYA_LATAR, LARANGAN_LATAR } from './data.js?v=10';
import { idb, bmp, lupakan } from './simpan.js';
import { rangkaDariGambar } from './tokoh.js?v=10';

export const MAKS_GELOMBANG = 10;
export const kunciGambar = slot => 'img__' + slot;

/* ---------- daftar slot ---------- */
export function slotTokoh(id, t) {
  if (t.jenis === 'kucing') return KIT_KUCING.map(([k, isi]) => ({ slot: `t:${id}:${k}`, jenis: 'tokoh', tokoh: id, bagian: k, isi, wajib: k === 'duduk' }));
  return [{ slot: `t:${id}:pose`, jenis: 'tokoh', tokoh: id, bagian: 'pose', isi: 'pose A: berdiri tegak menghadap depan, seluruh badan dari ujung rambut sampai sepatu, kedua lengan lurus di samping badan sedikit menjauh dari badan, kaki sedikit terbuka', wajib: true }]
    .concat(WAJAH.map(([k, isi]) => ({ slot: `t:${id}:${k}`, jenis: 'tokoh', tokoh: id, bagian: k, isi, wajib: k !== 'biasa' })));
}
export function semuaSlot(kitab) {
  const out = [];
  for (const [id, t] of Object.entries(kitab.tokoh)) if (t.aktif !== false) out.push(...slotTokoh(id, t));
  for (const [id, l] of Object.entries(kitab.lokasi)) for (const w of Object.keys(WAKTU)) out.push({ slot: `l:${id}:${w}`, jenis: 'lokasi', lokasi: id, waktu: w, isi: l.isi, wajib: true });
  for (const [id, b] of Object.entries(kitab.benda)) out.push({ slot: `b:${id}`, jenis: 'benda', benda: id, isi: b.isi, wajib: true });
  return out;
}
export const ada = (aset, slot) => !!(aset[slot] && aset[slot].k);
/* wajah "biasa" boleh kosong: diganti pose A */
export function kitLengkap(aset, id, t) {
  const sl = slotTokoh(id, t), kurang = sl.filter(s => s.wajib && !ada(aset, s.slot)).map(s => s.bagian);
  return { kurang, punya: sl.filter(s => ada(aset, s.slot)).length + (t.jenis !== 'kucing' && !ada(aset, `t:${id}:biasa`) && ada(aset, `t:${id}:pose`) ? 1 : 0), total: sl.length };
}

/* ---------- prompt gelombang ---------- */
function promptTokoh(id, t, item, kitab, adaPose) {
  const kucing = t.jenis === 'kucing';
  const kepala = `Kamu ilustrator seri kartun "Kos Tanggal Tua". Buat ${item.length} gambar tokoh ${t.nama} (${t.tampilan}).
Gaya: ${GAYA_GAMBAR}. Latar polos hijau murni #00FF00 rata tanpa bayangan dan tanpa gradasi, supaya mudah dihapus. Rasio 9:16 tegak, tokoh utuh di tengah dengan jarak kosong di atas kepala dan di bawah kaki. Tanpa teks, tanpa tanda air, tanpa bingkai, tanpa benda lain.
${adaPose ? `Lampirkan gambar pose ${kucing ? 'duduk' : 'A'} ${t.nama} yang sudah ada sebagai acuan. ` : `Lampirkan juga gambar pose A Dodo sebagai acuan gaya garis dan warna (bila tokoh ini bukan Dodo). `}Semua gambar sesudah gambar 1 WAJIB sama persis dengan gambar 1: ukuran tokoh, posisi kepala, pose badan, pakaian, warna, dan latar hijau. Yang berubah hanya yang disebut.
Buat berurutan, satu gambar per nomor. Bila berhenti di tengah, saya akan mengetik "lanjut nomor X".`;
  const daftar = item.map((s, i) => `${i + 1}. ${s.bagian === 'pose' || s.bagian === 'duduk' ? s.isi + '.' : (kucing ? s.isi : `Sama persis dengan gambar pose A, hanya ekspresi wajah diganti: ${s.isi}`) + '.'}`).join('\n');
  return kepala + '\n\n' + daftar;
}
function promptLokasi(item, kitab) {
  const daftar = item.map((s, i) => {
    const l = kitab.lokasi[s.lokasi];
    const pasangan = i > 0 && item[i - 1].lokasi === s.lokasi;
    return `${i + 1}. ${pasangan ? `Versi ${s.waktu} dari gambar nomor ${i}: komposisi, sudut kamera, dan benda sama persis, hanya waktu dan cahaya berubah menjadi ${WAKTU[s.waktu]}.` : `Setting: ${l.isi} (${l.nama}), di kampung kota Indonesia, ${WAKTU[s.waktu]}.`}`;
  }).join('\n');
  return `You are the background artist of the 2D cartoon series "Kos Tanggal Tua". Make ${item.length} WIDE HORIZONTAL 16:9 background illustrations (landscape, at least 2048 px wide), one image per number, in order. If you stop, I will type "lanjut nomor X".
Rules for every image: empty scene (no people, no animals, no readable text), eye-level camera at about 1.6 m, horizon about 40% from the top, open floor in the lower third where characters will stand, clear separation of foreground, middle ground and far background, the main subject spread across the full width so a vertical camera can pan left and right. Style: ${GAYA_LATAR}. Bright, varied colors that fit the time of day (fresh blue and green in the morning, clear and bright at midday, purple and orange at dusk, deep blue with warm yellow lamps at night). Do NOT make the image brown or sepia overall.
Avoid: ${LARANGAN_LATAR}.

${daftar}`;
}
function promptBenda(item, kitab) {
  return `Kamu ilustrator seri kartun "Kos Tanggal Tua". Buat ${item.length} gambar benda untuk sisipan close-up, satu gambar per nomor, berurutan. Bila berhenti, saya akan mengetik "lanjut nomor X".
Aturan semua gambar: satu benda saja di tengah, tampak 3/4 dari depan, mengisi sekitar 70% bingkai, latar polos hijau murni #00FF00 tanpa bayangan. Rasio 1:1. Gaya: ${GAYA_GAMBAR}. Tanpa teks terbaca, tanpa merek, tanpa logo, tanpa tangan atau orang.

${item.map((s, i) => `${i + 1}. ${kitab.benda[s.benda].isi}`).join('\n')}`;
}
/* susun gelombang: tiap paket tokoh satu gelombang; lokasi berpasangan siang+malam; benda per 10. Slot yang sudah ada tidak diminta lagi. */
export function gelombang(kitab, aset) {
  const out = [];
  for (const [id, t] of Object.entries(kitab.tokoh)) {
    if (t.aktif === false) continue;
    const sl = slotTokoh(id, t).filter(s => s.bagian !== 'biasa'); // wajah biasa = pose A, tidak perlu diminta
    const kurang = sl.filter(s => !ada(aset, s.slot));
    const adaPose = ada(aset, `t:${id}:${t.jenis === 'kucing' ? 'duduk' : 'pose'}`);
    out.push({ id: 'g-t-' + id, judul: `Tokoh · ${t.nama}`, jenis: 'tokoh', tokoh: id, semua: sl, slot: kurang, selesai: !kurang.length, prompt: kurang.length ? promptTokoh(id, t, kurang, kitab, adaPose) : '' });
  }
  const lok = Object.keys(kitab.lokasi).flatMap(id => Object.keys(WAKTU).map(w => ({ slot: `l:${id}:${w}`, jenis: 'lokasi', lokasi: id, waktu: w })));
  const lokKurang = lok.filter(s => !ada(aset, s.slot));
  for (let i = 0, n = 1; i < lokKurang.length; n++) {
    const item = []; while (i < lokKurang.length && item.length + 1 <= MAKS_GELOMBANG) { const s = lokKurang[i]; const pas = lokKurang[i + 1] && lokKurang[i + 1].lokasi === s.lokasi; if (pas && item.length + 2 > MAKS_GELOMBANG) break; item.push(s); i++; if (pas) { item.push(lokKurang[i]); i++; } }
    out.push({ id: 'g-l-' + n, judul: `Lokasi · gelombang ${n}`, jenis: 'lokasi', slot: item, semua: item, selesai: false, prompt: promptLokasi(item, kitab) });
  }
  if (!lokKurang.length) out.push({ id: 'g-l-0', judul: 'Lokasi', jenis: 'lokasi', slot: [], semua: lok, selesai: true, prompt: '' });
  const bnd = Object.keys(kitab.benda).map(id => ({ slot: `b:${id}`, jenis: 'benda', benda: id }));
  const bndKurang = bnd.filter(s => !ada(aset, s.slot));
  for (let i = 0, n = 1; i < bndKurang.length; i += MAKS_GELOMBANG, n++) {
    const item = bndKurang.slice(i, i + MAKS_GELOMBANG);
    out.push({ id: 'g-b-' + n, judul: `Benda sisipan · gelombang ${n}`, jenis: 'benda', slot: item, semua: item, selesai: false, prompt: promptBenda(item, kitab) });
  }
  if (!bndKurang.length) out.push({ id: 'g-b-0', judul: 'Benda sisipan', jenis: 'benda', slot: [], semua: bnd, selesai: true, prompt: '' });
  return out;
}

/* ---------- pemrosesan gambar ---------- */
const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* hapus latar hijau: alfa dari dominasi hijau, lalu buang sisa hijau di tepi (despill) */
export function kunciHijau(id) {
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], m = Math.max(r, b), gd = g - m;
    let a = 1 - Math.min(1, Math.max(0, (gd - 38) / 70));
    if (a < 0.12) a = 0;
    if (gd > 0) d[i + 1] = Math.min(g, m + 6);
    d[i + 3] = Math.round(d[i + 3] * a);
  }
  return id;
}
async function keBlob(c, alfa) {
  const tipe = alfa ? 'image/webp' : 'image/jpeg';
  let b = await new Promise(r => c.toBlob(r, tipe, 0.92));
  if (!b || (alfa && b.type !== 'image/webp')) b = await new Promise(r => c.toBlob(r, 'image/png'));
  return b;
}
export async function bacaBerkas(file) { return await createImageBitmap(file); }

/* tokoh: kunci hijau, samakan ukuran dengan pose acuan (tinggi 2048 bila belum ada acuan) */
export async function prosesTokoh(im, acuan) {
  const H = acuan ? acuan.h : Math.min(2048, im.height), W = acuan ? acuan.w : Math.round(im.width * H / im.height);
  const c = kanvas(W, H), x = c.getContext('2d', { willReadFrequently: true });
  const s = H / im.height, w2 = im.width * s; x.drawImage(im, (W - w2) / 2, 0, w2, H);
  const id = x.getImageData(0, 0, W, H); x.putImageData(kunciHijau(id), 0, 0);
  return { c, w: W, h: H };
}
export async function prosesBenda(im) {
  const S = Math.min(1024, Math.max(im.width, im.height));
  const c = kanvas(Math.round(im.width * S / Math.max(im.width, im.height)), Math.round(im.height * S / Math.max(im.width, im.height)));
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height);
  x.putImageData(kunciHijau(x.getImageData(0, 0, c.width, c.height)), 0, 0);
  const b = kotakAlfa(c); if (!b) return { c, w: c.width, h: c.height };
  const m = Math.round(Math.max(b.w, b.h) * 0.04), t = kanvas(b.w + 2 * m, b.h + 2 * m);
  t.getContext('2d').drawImage(c, b.x - m, b.y - m, t.width, t.height, 0, 0, t.width, t.height);
  return { c: t, w: t.width, h: t.height };
}
export async function prosesLatar(im) {
  const S = Math.min(1, 2400 / im.width), c = kanvas(Math.round(im.width * S), Math.round(im.height * S));
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  return { c, w: c.width, h: c.height };
}
export function kotakAlfa(c, ambang = 40) {
  const x = c.getContext('2d', { willReadFrequently: true }), { width: W, height: H } = c, d = x.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y += 2) for (let xx = 0; xx < W; xx += 2) if (d[(y * W + xx) * 4 + 3] > ambang) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 2, h: y1 - y0 + 2 };
}
/* topeng alfa kecil untuk mencocokkan posisi kepala */
function topeng(c, skala) {
  const w = Math.max(8, Math.round(c.width * skala)), h = Math.max(8, Math.round(c.height * skala)), t = kanvas(w, h), x = t.getContext('2d', { willReadFrequently: true });
  x.drawImage(c, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, m = new Float32Array(w * h);
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] / 255;
  return { m, w, h };
}
/* cari geseran wajah terhadap pose acuan di zona kepala (35% atas siluet) */
export function cekPosisiKepala(cAcuan, cWajah) {
  const sk = 160 / cAcuan.height, A = topeng(cAcuan, sk), B = topeng(cWajah, sk);
  let top = 0; outer: for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) if (A.m[y * A.w + x] > 0.5) { top = y; break outer; }
  let bot = A.h - 1; outer2: for (let y = A.h - 1; y >= 0; y--) for (let x = 0; x < A.w; x++) if (A.m[y * A.w + x] > 0.5) { bot = y; break outer2; }
  const y0 = top, y1 = Math.min(A.h - 1, Math.round(top + (bot - top) * 0.36)), R = Math.round(A.h * 0.06);
  let terbaik = { dx: 0, dy: 0, e: Infinity }, e0 = 0;
  const galat = (dx, dy) => { let e = 0, n = 0; for (let y = y0; y <= y1; y++) { const yb = y + dy; if (yb < 0 || yb >= B.h) { e += A.w; n += A.w; continue; } for (let x = 0; x < A.w; x++) { const xb = x + dx; const vb = xb < 0 || xb >= B.w ? 0 : B.m[yb * B.w + xb]; e += Math.abs(A.m[y * A.w + x] - vb); n++; } } return e / n; };
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const e = galat(dx, dy); if (dx === 0 && dy === 0) e0 = e; if (e < terbaik.e) terbaik = { dx, dy, e }; }
  const px = 1 / sk, geser = Math.hypot(terbaik.dx, terbaik.dy) / A.h;
  return { dx: -terbaik.dx * px, dy: -terbaik.dy * px, geser, cocok: 1 - terbaik.e, status: terbaik.e > 0.12 ? 'merah' : geser > 0.012 ? 'kuning' : 'hijau', e0 };
}

/* ---------- rangka sendi otomatis dari pose A ---------- */
export function rangkaOtomatis(c, jenis = 'manusia') {
  const x = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height, d = x.getImageData(0, 0, W, H).data;
  if (jenis !== 'kucing') { const r = rangkaDariGambar(d, W, H); if (r) return r; } // v1.1.8: dibaca dari bentuk tokoh
  const a = (xx, yy) => d[(yy * W + xx) * 4 + 3] > 100;
  const b = kotakAlfa(c) || { x: 0, y: 0, w: W, h: H }, t = b.y, h = b.h, bawah = t + h;
  // pusat badan dari massa kolom di bagian kaki-pinggang
  let sx = 0, n = 0; for (let yy = Math.round(t + h * 0.55); yy < t + h * 0.75; yy += 4) for (let xx = b.x; xx < b.x + b.w; xx += 2) if (a(xx, yy)) { sx += xx; n++; }
  const cx = n ? sx / n : b.x + b.w / 2;
  if (jenis === 'kucing') return { cx, atas: t, bawah, kepala: { x: cx - h * 0.3, y: t, w: h * 0.6, h: h * 0.5 } };
  // leher: baris tersempit antara 25% dan 42% tinggi (bila jelas), selain itu 34%
  const lebar = yy => { let l = -1, r = -1; for (let xx = b.x; xx < b.x + b.w; xx++) if (a(xx, yy)) { if (l < 0) l = xx; r = xx; } return l < 0 ? 0 : r - l; };
  let leherY = t + h * 0.3375, min = Infinity, maksKepala = 0;
  for (let yy = Math.round(t + h * 0.1); yy < t + h * 0.25; yy += 3) maksKepala = Math.max(maksKepala, lebar(yy));
  for (let yy = Math.round(t + h * 0.25); yy < t + h * 0.42; yy += 3) { const l = lebar(yy); if (l < min) { min = l; if (l < maksKepala * 0.7) leherY = yy; } }
  const P = (fx, fy) => [cx + fx * h, t + fy * h];
  return {
    cx, atas: t, bawah, leher: [cx, leherY],
    bahuL: P(-0.124, 0.412), bahuR: P(0.124, 0.412), sikuL: P(-0.145, 0.537), sikuR: P(0.145, 0.537), pglL: P(-0.157, 0.646), pglR: P(0.157, 0.646),
    pinggulL: P(-0.054, 0.687), pinggulR: P(0.054, 0.687), lututL: P(-0.069, 0.8), lututR: P(0.069, 0.8), mataL: P(-0.077, 0.917), mataR: P(0.077, 0.917)
  };
}
export const NAMA_SENDI = { leher: 'leher', bahuL: 'bahu kiri', bahuR: 'bahu kanan', sikuL: 'siku kiri', sikuR: 'siku kanan', pglL: 'pergelangan kiri', pglR: 'pergelangan kanan', pinggulL: 'pinggul kiri', pinggulR: 'pinggul kanan', lututL: 'lutut kiri', lututR: 'lutut kanan', mataL: 'mata kaki kiri', mataR: 'mata kaki kanan' };

/* ---------- simpan satu gambar ke slot ---------- */
export async function simpanSlot(ASET, kitab, s, im) {
  let r, alfa = true, cek = null;
  if (s.jenis === 'tokoh') {
    const t = kitab.tokoh[s.tokoh], utama = t.jenis === 'kucing' ? 'duduk' : 'pose', kAcu = `t:${s.tokoh}:${utama}`;
    const acu = s.bagian !== utama && ASET[kAcu] ? ASET[kAcu] : null;
    r = await prosesTokoh(im, acu ? { w: acu.w, h: acu.h } : null);
    if (acu && t.jenis !== 'kucing') { const ca = await kanvasDari(acu.k); if (ca) cek = cekPosisiKepala(ca, r.c); }
    if (s.bagian === utama) { kitab.tokoh[s.tokoh].rig = rangkaOtomatis(r.c, t.jenis); }
  } else if (s.jenis === 'benda') r = await prosesBenda(im);
  else { r = await prosesLatar(im); alfa = false; }
  const k = kunciGambar(s.slot), blob = await keBlob(r.c, alfa);
  await idb(k, blob); lupakan(k);
  ASET[s.slot] = { k, w: r.w, h: r.h, cek, waktu: new Date().toISOString().slice(0, 10) };
  return ASET[s.slot];
}
export async function kanvasDari(k) {
  const im = await bmp(k); if (!im) return null;
  const c = kanvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); return c;
}
/* urutkan berkas yang diseret: nama alami, lalu waktu */
export function urutkanBerkas(files) {
  const nomor = f => { const m = f.name.match(/(\d+)(?!.*\d)/); return m ? +m[1] : NaN; };
  return [...files].filter(f => /^image\//.test(f.type) || /\.(png|jpe?g|webp)$/i.test(f.name)).sort((a, b) => {
    const na = nomor(a), nb = nomor(b);
    if (!isNaN(na) && !isNaN(nb) && na !== nb && /gemini|image|gambar|\d/i.test(a.name)) return na - nb;
    return (a.lastModified - b.lastModified) || a.name.localeCompare(b.name, 'id', { numeric: true });
  });
}
export const namaBerkasSlot = (s, kitab) => {
  const p = s.slot.split(':');
  if (p[0] === 't') { const daftar = kitab.tokoh[p[1]]?.jenis === 'kucing' ? KIT_KUCING.map(x => x[0]) : ['pose', ...WAJAH.map(x => x[0])]; return `tokoh/${p[1]}/${String(daftar.indexOf(p[2]) + 1).padStart(2, '0')}-${p[2]}`; }
  if (p[0] === 'l') return `lokasi/${p[1]}-${p[2]}`;
  return `benda/${p[1]}`;
};
export async function zipAset(ASET, kitab) {
  const zip = new JSZip(); let n = 0;
  for (const s of semuaSlot(kitab)) {
    const a = ASET[s.slot]; if (!a) continue; const b = await idb(a.k); if (!b) continue;
    const ext = b.type === 'image/webp' ? 'webp' : b.type === 'image/png' ? 'png' : 'jpg';
    zip.file(`aset-kos-tanggal-tua/${namaBerkasSlot(s, kitab)}.${ext}`, b, { compression: 'STORE' }); n++;
  }
  zip.file('aset-kos-tanggal-tua/rangka.json', JSON.stringify(Object.fromEntries(Object.entries(kitab.tokoh).filter(([, t]) => t.rig).map(([id, t]) => [id, t.rig])), null, 1));
  return { blob: await zip.generateAsync({ type: 'blob' }), n };
}
/* impor ZIP aset bernama (hasil zipAset) */
export async function imporZipAset(file, ASET, kitab, kabar = () => {}) {
  const zip = await JSZip.loadAsync(file), peta = new Map(semuaSlot(kitab).map(s => [namaBerkasSlot(s, kitab), s])); let n = 0;
  const rj = zip.file(/rangka\.json$/)[0]; const rig = rj ? JSON.parse(await rj.async('string')) : {};
  for (const f of zip.file(/\.(webp|png|jpe?g)$/i)) {
    const nama = f.name.replace(/^.*?aset-kos-tanggal-tua\//, '').replace(/\.(webp|png|jpe?g)$/i, ''), s = peta.get(nama); if (!s) continue;
    const blob = await f.async('blob'), k = kunciGambar(s.slot), im = await createImageBitmap(blob);
    await idb(k, blob); lupakan(k); ASET[s.slot] = { k, w: im.width, h: im.height, cek: null, waktu: new Date().toISOString().slice(0, 10) }; n++; kabar(n);
  }
  for (const [id, r] of Object.entries(rig)) if (kitab.tokoh[id]) kitab.tokoh[id].rig = r;
  return n;
}
/* latar lama yang masih tegak: minta Gemini memperluas gambar yang sama ke kiri dan kanan jadi 16:9 (gambar lama dilampirkan) */
export function latarTegak(aset, kitab) {
  return Object.keys(kitab.lokasi).flatMap(id => Object.keys(WAKTU).map(w => `l:${id}:${w}`)).filter(k => aset[k] && aset[k].w && aset[k].h && aset[k].w < aset[k].h);
}
export function promptPerlebar(slot, kitab) {
  const [, id, w] = slot.split(':'), l = kitab.lokasi[id] || { nama: id, isi: '' };
  return `I attached a tall background illustration from the 2D cartoon series "Kos Tanggal Tua" (${l.nama}, ${WAKTU[w] || w}). Extend this SAME image to the left and to the right into a WIDE HORIZONTAL 16:9 landscape image (outpainting), at least 2048 px wide.
Keep everything that is already in the picture exactly as it is: same objects, same positions, same camera angle, same eye level, same lines, same colors, same light. Only add new matching scenery on the left and right sides (continue the walls, floor, ground, sky, plants and small everyday objects that belong to this place: ${l.isi || l.nama}). The floor must continue across the full width so characters can stand anywhere. You may crop a little from the top and bottom so the result is exactly 16:9.
Style: ${GAYA_LATAR}. Empty scene: no people, no animals, no readable text.
Avoid: ${LARANGAN_LATAR}.`;
}
