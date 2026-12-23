/* Studio Kos · mesin produksi: rencana waktu dari paket + potongan suara, latar berlapis (2.5D: latar, tokoh, lapisan depan
   bergerak dengan kecepatan berbeda), kamera otomatis (lebar/sedang/dekat dengan latar buram, sisipan benda), suasana
   (kabut, partikel, kedip, hujan), kitab warna, teks besar kata per kata, musik dan efek, lalu render MP4 per potongan
   adegan yang bisa dilanjutkan (potongan yang tidak berubah tidak dirender ulang). */
import { PALET } from './data.js?v=14';
import { idb, bmp } from './simpan.js';
import { siapkanTokoh, gambarTokoh, hitungPose, tinggiRig, Pegas, mudah } from './tokoh.js?v=14';
import { barisRata, waktuKata, waktuKataSuara, SR } from './audio.js?v=14';
import { ambilLaju } from './validasi.js?v=14';

const lerp = (a, b, t) => a + (b - a) * t, jepit = (v, a, b) => Math.max(a, Math.min(b, v));
const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
function acak(seed) { let x = 0; const s = String(seed); for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return () => { x = (x * 1103515245 + 12345) | 0; return ((x >>> 8) & 0xffff) / 65536; }; }
export const UKURAN = { '9:16': [1080, 1920], '16:9': [1920, 1080] };
export const VERSI_RENDER = 7;
export const DUR_PENUTUP = 3; // kartu penutup (ajakan ikuti + kode game), detik
/* sisipan benda: paling banyak 2 per episode, di momen petunjuk atau kejutan (twist dulu, lalu eskalasi) */
const PRIORITAS_SISIPAN = { petunjuk: 0, jawaban: 1, twist1: 0, twist2: 1, eskalasi: 2, kejanggalan: 2, dugaan: 3, pertanyaan: 3, twist3: 4, penutup: 5 };
export function pilihSisipanOtomatis(adegan, adaGambar = () => true, maks = 2) {
  const calon = (adegan || []).map((a, i) => ({ a, i })).filter(x => (x.a.sisipan || []).length);
  calon.sort((x, y) => (adaGambar(y.a.sisipan[0]) - adaGambar(x.a.sisipan[0])) || ((PRIORITAS_SISIPAN[x.a.beat] ?? 6) - (PRIORITAS_SISIPAN[y.a.beat] ?? 6)) || x.i - y.i);
  return calon.slice(0, maks).map(x => x.i).sort((x, y) => x - y);
}
const muram = a => a && a.suasana === 'gelap'; // efek gelap hanya bila naskah memintanya

/* ---------- rencana waktu ---------- */
export function rencanaWaktu(paket, kitab, audio, opsi = {}) {
  const br = barisRata(paket), A = paket.adegan || [];
  let potong = audio?.potong && audio.potong.length === br.length ? audio.potong : null, dur;
  if (!potong) { // perkiraan tanpa suara
    potong = []; let t = 0.6, a0 = -1;
    const L = ambilLaju(); br.forEach(b => { if (b.a !== a0 && a0 >= 0) t += L.jedaAdegan; a0 = b.a; const d = Math.max(0.8, b.teks.split(/\s+/).length / (L.per[b.oleh] || L.umum)); potong.push([t, t + d]); t += d; });
    dur = t + 1.2;
  } else dur = (audio.dur || potong[potong.length - 1][1]) + 1.2;
  const mulai = A.map((_, ai) => { const i = br.findIndex(b => b.a === ai); return i < 0 ? null : potong[i][0]; });
  const adeganT = [];
  for (let ai = 0; ai < A.length; ai++) {
    let s0 = ai === 0 ? 0 : mulai[ai] != null ? mulai[ai] - 0.35 : null;
    if (s0 == null) { const lalu = adeganT[ai - 1]; s0 = lalu ? lalu.a + 3 : 0; }
    adeganT.push({ a: Math.max(ai ? adeganT[ai - 1].a + 0.5 : 0, s0) });
  }
  adeganT.forEach((x, i) => x.b = i < adeganT.length - 1 ? adeganT[i + 1].a : Math.max(dur, x.a + 2));
  const adaSuara = !!(audio?.potong && audio.potong.length === br.length), env = adaSuara ? audio.env : null;
  // kata per baris mengikuti suara asli (jeda diam tidak diberi kata), bukan sekadar dibagi rata menurut huruf
  const baris = br.map((b, i) => ({ ...b, t0: potong[i][0], t1: potong[i][1], kata: env ? waktuKataSuara(b.teks, potong[i][0], potong[i][1], env) : waktuKata(b.teks, potong[i][0], potong[i][1]) }));
  // baris tampil sampai baris berikutnya mulai (tidak bertumpuk dengan baris sesudahnya)
  baris.forEach((b, i) => { const nx = baris[i + 1]; b.tampilSampai = nx ? Math.max(b.t1 - 0.02, Math.min(b.t1 + 0.25, nx.t0 - 0.03)) : b.t1 + 0.25; });
  const durCerita = adeganT.length ? adeganT[adeganT.length - 1].b : dur, penutup = opsi.penutup ? (+opsi.penutup > 1 ? +opsi.penutup : DUR_PENUTUP) : 0;
  return { dur: durCerita + penutup, durCerita, penutup, adegan: adeganT, baris, adaSuara };
}

/* ---------- daftar shot otomatis per adegan ---------- */
function shotAdegan(a, ai, waktu, baris, narator, bolehSisip = true) {
  const { a: s0, b: s1 } = waktu, out = [], rnd = acak('shot' + ai + (a.lokasi || ''));
  const bicara = baris.filter(b => b.a === ai);
  let t = s0, ke = 0;
  const pertama = ai === 0;
  while (t < s1 - 0.05) {
    const sisa = s1 - t; let d = Math.min(sisa, 2.2 + rnd() * 1.1); if (sisa - d < 1.2) d = sisa;
    const tengah = t + d / 2, b = bicara.find(x => tengah >= x.t0 - 0.2 && tengah <= x.t1 + 0.2);
    let jenis;
    if (ke === 0) jenis = pertama ? 'sedang' : (a.shot || 'lebar');
    else if (b && b.oleh !== narator && (a.tokoh || []).some(x => x.id === b.oleh)) jenis = ke % 2 ? 'dekat' : 'sedang';
    else jenis = ['lebar', 'sedang', 'sedang', 'dekat'][Math.floor(rnd() * 4)];
    if ((a.tokoh || []).some(x => /^jalan/.test(x.aksi)) && ke === 0) jenis = 'lebar';
    if (a.palet === 'haru' && ke > 0 && b && b.oleh !== narator) jenis = 'dekat';
    out.push({ a: t, b: t + d, jenis, fokus: b && b.oleh !== narator ? b.oleh : null, dorong: rnd() < 0.5 ? 1 : -1 });
    t += d; ke++;
  }
  // sisipan benda: satu saja per adegan terpilih, di tengah adegan, 1,3 detik
  const bd = bolehSisip && (a.sisipan || [])[0];
  if (bd) { const pusat = s0 + (s1 - s0) * 0.5, sa = pusat - 0.65, sb = pusat + 0.65; if (sa >= s0 + 0.8) out.push({ a: sa, b: sb, jenis: 'sisipan', benda: bd, sisip: true }); }
  return out;
}

/* ---------- persiapan aset untuk render ---------- */
/* latar diskalakan supaya menutup layar dan masih ada ruang geser kamera ±4%. Latar tegak di video 16:9 otomatis
   dipotong tengah lalu diperbesar (atas dan bawah terpotong); pusat potongan sedikit di bawah tengah, karena lantai
   tempat tokoh berdiri ada di bagian bawah gambar. Latar lebar langsung dipakai utuh. */
let filterBisa = null;
function bisaFilter() { // apakah kanvas browser ini mendukung filter blur (Chrome/Edge ya, sebagian Safari tidak)
  if (filterBisa !== null) return filterBisa;
  try { const a = kanvas(9, 1), b = kanvas(9, 1), ca = a.getContext('2d'), cb = b.getContext('2d'); ca.fillStyle = '#fff'; ca.fillRect(4, 0, 1, 1); if (!('filter' in cb)) return filterBisa = false; cb.filter = 'blur(2px)'; cb.drawImage(a, 0, 0); filterBisa = cb.getImageData(1, 0, 1, 1).data[3] > 0; } catch { filterBisa = false; }
  return filterBisa;
}
/* buram halus: filter blur bila ada; kalau tidak, diperkecil bertahap lalu diperbesar bertahap (tidak pecah kotak-kotak) */
function buramHalus(src, px) {
  const w = src.width, h = src.height, o = kanvas(w, h), c = o.getContext('2d');
  if (bisaFilter()) { c.filter = `blur(${px}px)`; c.drawImage(src, -px, -px, w + 2 * px, h + 2 * px); c.drawImage(src, 0, 0); c.filter = 'none'; return o; }
  let cur = src, f = 1; const tingkat = [];
  while (f * 2 <= px) { const k = kanvas(cur.width / 2, cur.height / 2), x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, k.width, k.height); tingkat.push(k); cur = k; f *= 2; }
  for (let i = tingkat.length - 2; i >= -1; i--) { const tgt = i >= 0 ? tingkat[i] : null, k = kanvas(tgt ? tgt.width : w, tgt ? tgt.height : h), x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, k.width, k.height); cur = k; }
  c.drawImage(cur, 0, 0, w, h); return o;
}
/* latar diskalakan supaya menutup layar dan masih ada ruang geser kamera ±4%. Latar tegak di video 16:9 otomatis
   dipotong tengah lalu diperbesar (atas dan bawah terpotong); pusat potongan sedikit di bawah tengah, karena lantai
   tempat tokoh berdiri ada di bagian bawah gambar. Latar lebar langsung dipakai utuh. */
/* garis lantai: tempat telapak tokoh berpijak, sebagai bagian tinggi gambar latar. Bisa digeser per gambar di Pustaka
   aset; bawaan 0,78 untuk latar tegak dan 0,84 untuk latar lebar (lantai terbuka di sepertiga bawah). */
export const lantaiBawaan = (w, h) => h > w ? 0.78 : 0.84;
export const TARGET_LANTAI = { tegak: 0.76, lebar: 0.8 };
async function siapkanLatar(im, H, W, lantaiFrac) {
  const frac = jepit(+lantaiFrac || lantaiBawaan(im.width, im.height), 0.4, 0.98), target = H * (W > H ? TARGET_LANTAI.lebar : TARGET_LANTAI.tegak);
  let s = Math.max(H / im.height, W * 1.08 / im.width);
  // perbesar sedikit bila perlu, supaya garis lantai latar bisa jatuh di garis pijak layar tanpa tepi latar terlihat
  const perlu = (H - target) / ((1 - frac) * im.height); if (perlu > s) s = Math.min(perlu, s * 1.35);
  const w = Math.round(im.width * s), h = Math.round(im.height * s), tajam = kanvas(w, h);
  const cx = tajam.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(im, 0, 0, w, h);
  const u = Math.max(W, H) / 1920;
  const y0 = jepit(target - frac * h, H - h, 0), lantaiLayar = y0 + frac * h;
  return { tajam, sedang: buramHalus(tajam, Math.round(5 * u)), kuat: buramHalus(tajam, Math.round(12 * u)), w, h, y0, lantaiLayar, potongTegak: im.height > im.width && W > H, sempit: w < W * 1.02 };
}
export async function siapkanProduksi({ paket, kitab, ASET, audio, ukuran = '9:16', sisipan = null, terang = 1, merek = null, tutup = null, kabar = () => { } }) {
  const [W, H] = UKURAN[ukuran];
  const rencana = rencanaWaktu(paket, kitab, audio, { penutup: !!tutup });
  const latar = {}, tokoh = {}, benda = {};
  for (const a of paket.adegan || []) {
    const w = a.waktu === 'malam' ? 'malam' : 'siang', kunci = `${a.lokasi}:${w}`;
    if (!(kunci in latar)) { const as = ASET[`l:${a.lokasi}:${w}`] || ASET[`l:${a.lokasi}:${w === 'siang' ? 'malam' : 'siang'}`]; const im = as ? await bmp(as.k) : null; latar[kunci] = im ? await siapkanLatar(im, H, W, as.lantai) : null; if (latar[kunci]) latar[kunci].waktuLain = !ASET[`l:${a.lokasi}:${w}`]; kabar('latar'); }
    for (const t of a.tokoh || []) if (!(t.id in tokoh)) { tokoh[t.id] = kitab.tokoh[t.id] ? await siapkanTokoh(t.id, kitab.tokoh[t.id], ASET) : null; kabar('tokoh'); }
    for (const b of a.sisipan || []) if (!(b in benda)) { const as = ASET[`b:${b}`]; benda[b] = as ? await bmp(as.k) : null; }
  }
  const pilih = Array.isArray(sisipan) ? sisipan : (paket.adegan || []).map((_, i) => pilihSisipanOtomatis(paket.adegan, b => !!ASET[`b:${b}`]).includes(i));
  const shot = (paket.adegan || []).map((a, ai) => shotAdegan(a, ai, rencana.adegan[ai], rencana.baris, kitab.narator, !!pilih[ai]));
  return { W, H, paket, kitab, rencana, latar, tokoh, benda, shot, audio, env: audio?.env || null, pegas: {}, terang: +terang || 1, merek, tutup };
}

/* ---------- posisi tokoh di dunia ---------- */
const POS = { kiri: -0.27, tengah: 0, kanan: 0.27 };
/* tinggi relatif tokoh: anak-anak lebih pendek (dari kolom "tinggi" di Kitab, atau tebakan dari deskripsinya) */
export const tinggiRelatif = t => +t?.tinggi > 0 ? +t.tinggi : /\banak\b|bocah|balita|\b\d\s*tahun\b/i.test(`${t?.tampilan || ''} ${t?.peran || ''}`) ? 0.76 : 1;
/* posisi dasar tiap tokoh dalam satu adegan: urutan kiri-kanan dari naskah, jarak minimum sesuai lebar badan,
   dan bila tidak muat di layar semua tokoh diperkecil sedikit (dihitung sekali per adegan) */
function susunAdegan(P, ai) {
  const cache = P.susun || (P.susun = {}); if (cache[ai]) return cache[ai];
  const a = P.paket.adegan[ai], W = P.W, H = P.H, lebar = W > H, tk = a.tokoh || [], n = tk.length;
  const Lt = P.latar[`${a.lokasi}:${a.waktu === 'malam' ? 'malam' : 'siang'}`], tg = H * (lebar ? TARGET_LANTAI.lebar : TARGET_LANTAI.tegak);
  const lantai = Lt?.lantaiLayar ? jepit(Lt.lantaiLayar, tg - H * 0.1, tg + H * 0.06) : tg, dasar = H * (lebar ? 0.56 : 0.44) * jepit(lantai / tg, 0.85, 1.05);
  const info = tk.map((x, i) => {
    const kucing = P.tokoh[x.id]?.jenis === 'kucing' || P.kitab.tokoh[x.id]?.jenis === 'kucing', rel = kucing ? 0.36 : tinggiRelatif(P.kitab.tokoh[x.id]);
    return { x, i, kucing, rel, mau: (POS[x.posisi] ?? (n === 1 ? 0 : (i / (n - 1) - 0.5) * 0.54)) * W, lebarF: kucing ? 0.95 : 0.46 }; // lebar badan+lengan dalam satuan tinggi tokoh itu
  });
  const urut = info.slice().sort((p, q) => p.mau - q.mau || p.i - q.i);
  let tinggi = dasar;
  const susunX = tg => { const xs = []; urut.forEach((u, k) => { let x = u.mau; if (k) { const v = urut[k - 1], gap = (u.lebarF * u.rel + v.lebarF * v.rel) / 2 * tg; x = Math.max(x, xs[k - 1] + gap); } xs.push(x); }); const geser = (urut.reduce((s2, u) => s2 + u.mau, 0) - xs.reduce((s2, v) => s2 + v, 0)) / Math.max(1, n); return xs.map(v => v + geser); };
  let xs = susunX(tinggi);
  if (n > 1) { const bentang = () => xs[n - 1] - xs[0] + (urut[0].lebarF * urut[0].rel + urut[n - 1].lebarF * urut[n - 1].rel) / 2 * tinggi; for (let k = 0; k < 12 && bentang() > W * 0.96; k++) { tinggi *= 0.94; xs = susunX(tinggi); } }
  const pos = {}; urut.forEach((u, k) => pos[u.i] = xs[k]);
  return cache[ai] = { lantai, tinggi, pos, info };
}
function tataTokoh(P, ai, t) {
  const a = P.paket.adegan[ai], { a: s0, b: s1 } = P.rencana.adegan[ai], W = P.W;
  const sz = susunAdegan(P, ai), lantai = sz.lantai, tinggi = sz.tinggi;
  const bersama = (a.tokoh || []).some(x => x.aksi === 'jalan_bersama');
  const out = [];
  (a.tokoh || []).forEach((x, i) => {
    const R = P.tokoh[x.id], inf = sz.info[i], kucing = inf.kucing, dasarX = sz.pos[i], posAwal = dasarX / W;
    let wx = dasarX, jalan = 0, arah = posAwal <= 0 ? 1 : -1, jarakTempuh = 0;
    const h = tinggi * inf.rel, S = h * 0.11 * 2; // satu siklus = 2 langkah
    const dur = Math.min(2.4, (s1 - s0) * 0.45), u = t - s0;
    if (x.aksi === 'jalan_masuk') { const mulaiX = (posAwal <= 0 ? -1 : 1) * W * 0.75; const f = jepit(u / dur, 0, 1), e = mudah(f); wx = lerp(mulaiX, dasarX, e); arah = posAwal <= 0 ? 1 : -1; jalan = f < 1 ? Math.min(1, (1 - f) / 0.12) : 0; jarakTempuh = Math.abs(wx - mulaiX); }
    else if (x.aksi === 'jalan_keluar') { const tKel = s1 - dur, f = jepit((t - tKel) / dur, 0, 1), e = mudah(f), akhirX = (posAwal <= 0 ? -1 : 1) * W * 0.8; wx = lerp(dasarX, akhirX, e); arah = posAwal <= 0 ? -1 : 1; jalan = f > 0 && f < 1 ? Math.min(1, f / 0.12) : 0; jarakTempuh = Math.abs(wx - dasarX); }
    else if (bersama && x.aksi === 'jalan_bersama') { const v = S / 1.15; wx = dasarX + v * u; arah = 1; jalan = 1; jarakTempuh = v * u; }
    out.push({ id: x.id, R, kucing, wx, dasarX: bersama && x.aksi === 'jalan_bersama' ? wx : dasarX, lantai, tinggi: h, jalan, arah, fase: jarakTempuh / S, aksi: x.aksi || 'diam', ekspresi: x.ekspresi || (kucing ? 'santai' : 'biasa'), posAwal });
  });
  // ruang ke tokoh terdekat di arah tunjuk (dalam satuan tinggi tokoh), supaya tunjukan tidak menembus tokoh lain
  out.forEach(o => { const d = o.posAwal <= 0 ? 1 : -1; let m = Infinity; out.forEach(q => { if (q !== o && Math.sign(q.wx - o.wx) === d) m = Math.min(m, Math.abs(q.wx - o.wx) - (q.kucing ? q.tinggi * 0.4 : 0)); }); o.ruang = m / o.tinggi; });
  return { daftar: out, bersama, lantai, tinggi };
}

/* ---------- kamera ---------- */
function kamera(P, ai, t, tata) {
  const sh = P.shot[ai].find(s => t >= s.a && t < s.b && s.sisip) || P.shot[ai].find(s => t >= s.a && t < s.b && !s.sisip) || P.shot[ai][P.shot[ai].length - 1];
  const W = P.W, H = P.H, u = sh ? (t - sh.a) / Math.max(0.01, sh.b - sh.a) : 0;
  const pusatGrup = tata.daftar.length ? tata.daftar.reduce((s, x) => s + x.dasarX, 0) / tata.daftar.length : 0; // tokoh yang sedang masuk/keluar tidak menyeret kamera
  let z = 1, cx = pusatGrup, cy = H / 2;
  const fokus = sh?.fokus ? tata.daftar.find(x => x.id === sh.fokus) : null;
  if (sh?.jenis === 'sedang') { z = !fokus && tata.daftar.filter(x => !x.kucing).length >= 3 ? 1.06 : 1.55; const f = fokus || null; cx = f ? lerp(pusatGrup, f.wx, 0.6) : pusatGrup; cy = tata.lantai - tata.tinggi * 0.52; }
  if (sh?.jenis === 'dekat') { z = 2.6; const f = fokus || tata.daftar.find(x => !x.kucing && !x.jalan) || tata.daftar[0]; if (f) { cx = f.wx; cy = tata.lantai - f.tinggi * (f.kucing ? 0.5 : 0.72); } }
  z *= 1 + 0.045 * mudah(u) * (sh?.dorong || 1) * (sh?.jenis === 'lebar' ? 0.6 : 1);
  cx += (sh?.dorong || 1) * W * 0.012 * (u - 0.5);
  return { z, cx, cy, sh, u };
}

/* ---------- warna & suasana ---------- */
const TINT_TOKOH = { pagi: 0.03, siang: 0.0, senja: 0.15, malam: 0.3, haru: 0.08 };
const BAYANG = { pagi: 0.06, siang: 0.03, senja: 0.16, malam: 0.32, haru: 0.1 };
function warnaiLayar(c, W, H, palet, t, gelap) {
  const p = (P2 => P2 && P2.w)(PALET[palet]) || PALET.siang.w;
  if (!gelap) return; // tanpa remang bawaan: latar tampil apa adanya
  c.save();
  c.globalCompositeOperation = 'multiply'; c.globalAlpha = BAYANG[palet] ?? 0.05; c.fillStyle = p[2]; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  const g = c.createLinearGradient(0, 0, 0, H * 0.5); g.addColorStop(0, hexA(p[0], 0.16)); g.addColorStop(1, hexA(p[0], 0)); c.fillStyle = g; c.fillRect(0, 0, W, H * 0.5);
  c.globalCompositeOperation = 'screen'; const r = c.createRadialGradient(W * 0.2, H * 0.12, 0, W * 0.2, H * 0.12, W * 0.9); r.addColorStop(0, hexA(p[3], palet === 'malam' ? 0.22 : 0.14)); r.addColorStop(1, hexA(p[3], 0)); c.fillStyle = r; c.fillRect(0, 0, W, H);
  c.restore();
}
function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function suasana(c, W, H, jenis, t, ai) {
  if (!jenis) return;
  const rnd = acak('sua' + ai + jenis);
  c.save();
  if (jenis === 'gelap') { c.fillStyle = 'rgba(5,8,25,0.3)'; c.fillRect(0, 0, W, H); }
  if (jenis === 'kabut') { for (let i = 0; i < 4; i++) { const x = ((rnd() * W * 1.6 + t * (18 + i * 9)) % (W * 1.6)) - W * 0.3, y = H * (0.45 + rnd() * 0.45), r = W * (0.5 + rnd() * 0.4); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(235,240,255,0.22)'); g.addColorStop(1, 'rgba(235,240,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
  if (jenis === 'partikel') { for (let i = 0; i < 46; i++) { const sx = rnd() * W, sy = rnd() * H, sp = 8 + rnd() * 22, ph = rnd() * 6; const x = (sx + Math.sin(t * 0.6 + ph) * 30) % W, y = ((sy - t * sp) % H + H) % H, a = 0.35 + 0.35 * Math.sin(t * 2 + ph); c.fillStyle = `rgba(255,236,170,${a})`; c.beginPath(); c.arc(x, y, 3 + rnd() * 4, 0, Math.PI * 2); c.fill(); } }
  if (jenis === 'kedip') { const k = Math.sin(t * 17) * Math.sin(t * 5.3 + 1) > 0.55 ? 0.38 : (Math.sin(t * 3.1) > 0.97 ? 0.25 : 0); if (k) { c.fillStyle = `rgba(5,8,20,${k})`; c.fillRect(0, 0, W, H); } }
  if (jenis === 'hujan') { c.fillStyle = 'rgba(40,60,110,0.16)'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(210,225,255,0.55)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 140; i++) { const x = (rnd() * W * 1.3 + t * 260) % (W * 1.3) - W * 0.15, y = (rnd() * H + t * 1700) % H; c.moveTo(x, y); c.lineTo(x - 18, y + 60); } c.stroke(); }
  c.restore();
}

/* ---------- teks ---------- */
function teksBesar(c, W, H, kata, idx, y, ukuran = 92) {
  if (!kata.length) return;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${ukuran}px "Lilita One", sans-serif`; c.lineJoin = 'round';
  const baris = [[]]; let lebar = 0; const maks = W * 0.84;
  kata.forEach((k, i) => { const w = c.measureText(k.w + ' ').width; if (lebar + w > maks && baris[baris.length - 1].length) { baris.push([]); lebar = 0; } baris[baris.length - 1].push({ ...k, i }); lebar += w; });
  baris.forEach((b, bi) => {
    const teks = b.map(k => k.w).join(' '), tot = c.measureText(teks).width; let x = W / 2 - tot / 2; const yy = y + (bi - (baris.length - 1) / 2) * ukuran * 1.08;
    b.forEach(k => { const w = c.measureText(k.w).width, sp = c.measureText(' ').width; c.textAlign = 'left'; c.lineWidth = ukuran * 0.17; c.strokeStyle = '#2E1C24'; c.strokeText(k.w, x, yy); c.fillStyle = k.i === idx ? '#FFE066' : '#FFFFFF'; c.fillText(k.w, x, yy); x += w + sp; });
  });
  c.restore();
}
function potongKata(kata, maksKata = 3, maksHuruf = 18) {
  const g = []; let cur = [];
  kata.forEach(k => { const pjg = cur.reduce((s, x) => s + x.w.length + 1, 0) + k.w.length; if (cur.length && (cur.length >= maksKata || pjg > maksHuruf || /[.,!?]$/.test(cur[cur.length - 1].w))) { g.push(cur); cur = []; } cur.push(k); });
  if (cur.length) g.push(cur); return g;
}

/* ---------- satu bingkai ---------- */
const kanvasTokoh = { c: null };
export function gambarBingkai(c, P, t, opsi = {}) {
  const W = P.W, H = P.H, A = P.paket.adegan;
  if (P.tutup && t >= P.rencana.durCerita && !opsi.beku) { gambarPenutup(c, P, t - P.rencana.durCerita, opsi); return A.length - 1; }
  const ai0 = P.rencana.adegan.findIndex(x => t >= x.a && t < x.b), ai = ai0 >= 0 ? ai0 : t >= P.rencana.durCerita ? A.length - 1 : 0;
  const a = A[ai] || A[A.length - 1], palet = a.palet || (a.waktu === 'malam' ? 'malam' : 'siang');
  const gelap = muram(a), tata = tataTokoh(P, ai, t), kam = kamera(P, ai, t, tata), Lt = P.latar[`${a.lokasi}:${a.waktu === 'malam' ? 'malam' : 'siang'}`];
  c.save(); c.fillStyle = '#1B2A4A'; c.fillRect(0, 0, W, H);
  // sisipan benda
  if (kam.sh?.jenis === 'sisipan') {
    gambarLatar(c, P, Lt, { z: 1.12, cx: kam.cx * 0.6, cy: H / 2 }, 'sedang', tata);
    const im = P.benda[kam.sh.benda], muncul = mudah(jepit((t - kam.sh.a) / 0.22, 0, 1)), u0 = Math.max(W, H) / 1920;
    const sorot = c.createRadialGradient(W / 2, H * 0.47, 0, W / 2, H * 0.47, Math.min(W, H) * 0.55); sorot.addColorStop(0, `rgba(255,248,225,${0.45 * muncul})`); sorot.addColorStop(1, 'rgba(255,248,225,0)'); c.fillStyle = sorot; c.fillRect(0, 0, W, H);
    if (im) { const s = Math.min(W * (W > H ? 0.42 : 0.62) / im.width, H * (W > H ? 0.56 : 0.36) / im.height) * (0.86 + 0.14 * muncul + 0.04 * kam.u), w = im.width * s, h = im.height * s; c.save(); c.globalAlpha = muncul; c.translate(W / 2, H * 0.47); c.rotate(Math.sin(t * 2) * 0.02); c.shadowColor = 'rgba(20,12,30,.4)'; c.shadowBlur = 40 * u0; c.shadowOffsetY = 18 * u0; c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
    else { c.fillStyle = '#fff'; c.font = '70px "Lilita One"'; c.textAlign = 'center'; c.fillText(P.kitab.benda[kam.sh.benda]?.nama || kam.sh.benda, W / 2, H * 0.47); }
  } else {
    const kab = kam.sh?.jenis === 'dekat' ? 'kuat' : kam.sh?.jenis === 'sedang' ? 'sedang' : 'tajam';
    gambarLatar(c, P, Lt, kam, kab, tata);
    // tokoh (urut dari yang paling jauh tidak ada: semua sejajar, urut kiri-kanan)
    const bicara = P.rencana.baris.find(b => b.a === ai && t >= b.t0 && t <= b.t1);
    const amp = ampPada(P, t);
    // kanvas bantu tokoh seukuran keluaran sebenarnya (pratinjau kecil = kanvas kecil, jauh lebih ringan)
    const sk = opsi.skala || 1, tw = Math.round(W * sk), th = Math.round(H * sk);
    if (!kanvasTokoh.c || kanvasTokoh.c.width !== tw || kanvasTokoh.c.height !== th) kanvasTokoh.c = kanvas(tw, th);
    const tc = kanvasTokoh.c, tx = tc.getContext('2d');
    for (const x of tata.daftar) {
      const sx = (x.wx - kam.cx) * kam.z + W / 2, sy = (x.lantai - kam.cy) * kam.z + H / 2, tinggi = x.tinggi * kam.z;
      if (sx < -W * 0.6 || sx > W * 1.6) continue;
      // bayangan kontak lembut di bawah kaki (tokoh terasa berpijak)
      { const rx = tinggi * (x.kucing ? 0.36 : 0.21), ry = Math.max(4, tinggi * (x.kucing ? 0.05 : 0.032)), lompat = x.aksi === 'lompat' ? 0.6 : 1; c.save(); c.translate(sx, sy); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(18,12,28,${0.58 * lompat})`); g.addColorStop(0.5, `rgba(18,12,28,${0.34 * lompat})`); g.addColorStop(1, 'rgba(18,12,28,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill(); c.restore(); }
      tx.setTransform(1, 0, 0, 1, 0, 0); tx.clearRect(0, 0, tw, th); tx.setTransform(sk, 0, 0, sk, 0, 0);
      const sedangBicara = bicara && bicara.oleh === x.id;
      let wajah = sedangBicara && bicara.ekspresi ? bicara.ekspresi : x.ekspresi;
      if (!x.kucing) {
        if (sedangBicara) wajah = bentukMulut(P, t, wajah);
        else if (kedip(x.id, t)) wajah = 'merem';
      }
      const R = x.R;
      if (R) {
        const skala = tinggi / tinggiRig(R);
        const pg = P.pegas[x.id] || (P.pegas[x.id] = { rambut: new Pegas(40, 6), tali: new Pegas(30, 4), kepala: new Pegas(80, 10), tLalu: t, vxLalu: 0, wxLalu: x.wx });
        const dt = jepit(t - pg.tLalu, 0, 0.1), vx = dt > 0 ? (x.wx - pg.wxLalu) / dt : pg.vxLalu, ax = dt > 0 ? (vx - pg.vxLalu) / dt : 0;
        const pose = hitungPose(R, { aksi: sedangBicara && x.aksi === 'diam' ? 'bicara' : x.aksi, t, arah: x.arah, jalan: x.jalan, fase: x.fase, bicara: sedangBicara ? ampHalus(P, t) : 0, arahTunjuk: x.posAwal <= 0 ? 1 : -1, ruang: x.ruang });
        const rambut = pg.rambut.langkah(-jepit(ax * 0.0006, -1, 1) * R.h * 0.02 + (pose.bob || 0) * 0.4, dt), tali = pg.tali.langkah(-jepit(vx * 0.0012, -0.6, 0.6), dt), lag = pg.kepala.langkah(-(pose.bob || 0) * 0.5, dt);
        pg.tLalu = t; pg.vxLalu = vx; pg.wxLalu = x.wx;
        gambarTokoh(tx, R, pose, { x: sx, y: sy, skala, wajah, goyangRambut: rambut, tali, lagKepala: lag, arah: x.arah, jalan: x.jalan, t, cermin: x.kucing && x.jalan > 0 && x.arah < 0 });
      } else {
        tx.fillStyle = 'rgba(255,255,255,0.75)'; tx.strokeStyle = '#2E1C24'; tx.lineWidth = 6; const w = tinggi * 0.32;
        tx.beginPath(); tx.roundRect(sx - w / 2, sy - tinggi, w, tinggi, w / 2); tx.fill(); tx.stroke();
        tx.fillStyle = '#2E1C24'; tx.font = `${Math.round(tinggi * 0.07)}px "Lilita One"`; tx.textAlign = 'center'; tx.fillText(P.kitab.tokoh[x.id]?.nama || x.id, sx, sy - tinggi * 0.5);
      }
      const tint = TINT_TOKOH[palet] ?? 0;
      if (tint && gelap) { tx.globalCompositeOperation = 'source-atop'; tx.globalAlpha = tint; tx.fillStyle = PALET[palet].w[2]; tx.fillRect(0, 0, W, H);
        const g = tx.createLinearGradient(sx - tinggi * 0.3, 0, sx + tinggi * 0.3, 0); g.addColorStop(0, hexA(PALET[palet].w[3], 0.9)); g.addColorStop(0.35, hexA(PALET[palet].w[3], 0)); tx.globalAlpha = tint * 1.2; tx.fillStyle = g; tx.fillRect(0, 0, W, H);
        tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-over'; }
      else if (palet === 'malam' || palet === 'senja') { // cahaya lampu hangat dari samping: wajah tetap terang, tokoh menyatu dengan latar malam
        const g = tx.createLinearGradient(sx - tinggi * 0.3, 0, sx + tinggi * 0.3, 0); g.addColorStop(0, hexA(PALET[palet].w[3], 0.55)); g.addColorStop(0.4, hexA(PALET[palet].w[3], 0));
        tx.globalCompositeOperation = 'source-atop'; tx.globalAlpha = 0.22; tx.fillStyle = g; tx.fillRect(0, 0, W, H); tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-over'; }
      tx.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tc, 0, 0, tw, th, 0, 0, W, H);
    }
    // lapisan depan: vinyet gelap bergerak lebih cepat dari latar (rasa kedalaman), hanya di adegan gelap
    const off = ((kam.cx * 1.35) % W + W) % W;
    if (gelap) { c.save(); const g = c.createLinearGradient(0, H * 0.82, 0, H); g.addColorStop(0, 'rgba(10,8,20,0)'); g.addColorStop(1, 'rgba(10,8,20,0.32)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalAlpha = 0.18; c.fillStyle = '#0D1526'; for (let i = -1; i < 3; i++) { const x0 = i * W * 0.7 - off * 0.7; c.beginPath(); c.ellipse(x0, H * 1.02, W * 0.28, H * 0.07, 0, 0, Math.PI * 2); c.fill(); } c.restore(); }
  }
  warnaiLayar(c, W, H, palet, t, gelap);
  suasana(c, W, H, a.suasana, t, ai);
  if (gelap) { const r = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,0.28)'); c.fillStyle = r; c.fillRect(0, 0, W, H); }
  // latar siang dipakai untuk adegan malam (versi malam belum ada): beri nuansa malam supaya tetap masuk akal
  else if (a.waktu === 'malam' && Lt?.waktuLain) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(70,90,150,0.45)'; c.fillRect(0, 0, W, H); c.restore(); }
  // kecerahan per episode (sebelum teks, jadi teks tidak ikut berubah)
  const tr = P.terang || 1;
  if (tr > 1.001) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,255,255,${Math.min(0.5, (tr - 1) * 0.9)})`; c.fillRect(0, 0, W, H); c.restore(); }
  else if (tr < 0.999) { c.save(); c.fillStyle = `rgba(0,0,0,${Math.min(0.6, 1 - tr)})`; c.fillRect(0, 0, W, H); c.restore(); }
  // teks kata per kata (area aman: tengah, di atas antarmuka bawah)
  const b = P.rencana.baris.find(x => t >= x.t0 - 0.05 && t <= (x.tampilSampai ?? x.t1 + 0.25));
  if (b && opsi.teks !== false) {
    const grup = W > H ? potongKata(b.kata, 5, 32) : potongKata(b.kata), gi = grup.findIndex(g => t < g[g.length - 1].b + 0.02), gg = grup[gi < 0 ? grup.length - 1 : gi];
    const idx = gg.findIndex(k => t >= k.a && t < k.b);
    const pop = 1 + 0.08 * Math.max(0, 1 - (t - gg[0].a) / 0.12);
    teksBesar(c, W, H, gg, idx, H * (W > H ? 0.885 : 0.805), Math.round((W > H ? 72 : 88) * pop));
  }
  // teks frame pertama (2 detik pertama)
  if (t < 2.2 && P.paket.teks_frame_pertama) {
    const al = t < 1.8 ? 1 : 1 - (t - 1.8) / 0.4; c.save(); c.globalAlpha = al;
    const kataJ = String(P.paket.teks_frame_pertama).toUpperCase().split(/\s+/).map(w => ({ w })), ukJ = W > H ? 90 : 118;
    teksBesar(c, W, H, kataJ, -1, yJudul(c, P, kataJ, ukJ), ukJ); c.restore();
  }
  // pertanyaan penutup (3,5 detik terakhir)
  if (t > P.rencana.durCerita - 3.8 && P.paket.pertanyaan_penutup && !opsi.tanpaKotak) {
    const al = jepit((t - (P.rencana.durCerita - 3.8)) / 0.3, 0, 1); c.save(); c.globalAlpha = al;
    c.fillStyle = 'rgba(255,255,255,0.94)'; c.strokeStyle = '#2E1C24'; c.lineWidth = 8; const lebar = W > H, bw = W * (lebar ? 0.66 : 0.86), bh = H * (lebar ? 0.34 : 0.17), bx = (W - bw) / 2, by = H * (lebar ? 0.08 : 0.13);
    c.beginPath(); c.roundRect(bx, by, bw, bh, 40); c.fill(); c.stroke();
    c.fillStyle = '#E63946'; c.font = `${lebar ? 50 : 52}px "Lilita One"`; c.textAlign = 'center'; c.fillText('TULIS DI KOMENTAR 👇', W / 2, by + bh * (lebar ? 0.25 : 0.28));
    c.fillStyle = '#2E1C24'; c.font = `${lebar ? 46 : 48}px "Patrick Hand", sans-serif`; bungkus(c, P.paket.pertanyaan_penutup, W / 2, by + bh * (lebar ? 0.5 : 0.56), bw * 0.9, lebar ? 54 : 54);
    c.restore();
  }
  if (!opsi.tanpaMerek) gambarMerek(c, P, t, ai, kam.sh?.jenis);
  if (opsi.tanda) { c.save(); c.globalAlpha = 0.6; c.fillStyle = '#fff'; c.font = '34px "Lilita One"'; c.textAlign = 'right'; c.fillText(opsi.tanda, W - 40, 70); c.restore(); }
  c.restore();
  return ai;
}
/* watermark (v1.2.2), seperti Studio Animasi: logo bulat + nama akun di kiri atas sepanjang video, memudar saat kotak
   "TULIS DI KOMENTAR" muncul; tanda samar kecil yang pindah tempat tiap adegan (menyulitkan unggah ulang), dijauhkan dari
   wajah tokoh dan teks bawah. Bingkai sampul di awal video tidak memakai watermark. */
const SAMAR_TEGAK = [[0.58, 0.27], [0.06, 0.31], [0.56, 0.64], [0.07, 0.68], [0.6, 0.35], [0.25, 0.73], [0.48, 0.21]], SAMAR_LEBAR = [[0.66, 0.2], [0.04, 0.27], [0.64, 0.66], [0.05, 0.7], [0.36, 0.76], [0.4, 0.16]];
function satuMerek(c, P, x, y, h, alpha) {
  const m = P.merek, akun = String(m.akun || '').trim(); if (!akun && !m.logo) return;
  c.save(); c.globalAlpha = alpha; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
  let tx = x;
  if (m.logo) { c.save(); c.beginPath(); c.arc(x + h / 2, y + h / 2, h / 2, 0, Math.PI * 2); c.clip(); c.fillStyle = '#FFE8C2'; c.fillRect(x, y, h, h); c.drawImage(m.logo, x, y, h, h); c.restore(); c.lineWidth = Math.max(2, h * 0.06); c.strokeStyle = '#fff'; c.beginPath(); c.arc(x + h / 2, y + h / 2, h / 2, 0, Math.PI * 2); c.stroke(); tx = x + h * 1.18; }
  if (akun) { c.font = `${Math.round(h * 0.62)}px "Lilita One", sans-serif`; c.lineWidth = h * 0.14; c.strokeStyle = 'rgba(46,31,40,0.85)'; c.strokeText(akun, tx, y + h / 2); c.fillStyle = '#fff'; c.fillText(akun, tx, y + h / 2); }
  c.restore();
}
/* v1.3: watermark atas lebih tembus pandang dan lebih tinggi (bawaan y 3,5%, alfa 0,55, bisa diatur di 🏷️ Watermark),
   supaya tidak menutup teks judul di detik pertama. Teks judul juga selalu diletakkan di bawah watermark (yJudul). */
export const MEREK_BAWAAN = { y: 3.5, alfa: 0.55 };
function kotakMerek(P) {
  const W = P.W, H = P.H, lebar = W > H, h = lebar ? H * 0.056 : H * 0.036;
  const y = H * jepit((P.merek?.y ?? MEREK_BAWAAN.y) / 100, 0.01, 0.2);
  return { x: lebar ? W * 0.03 : W * 0.05, y, h };
}
/* titik tengah teks judul: di 17% tinggi layar, atau lebih rendah bila barisnya banyak dan akan menabrak watermark */
function yJudul(c, P, kata, uk) {
  const W = P.W, H = P.H; let y = H * 0.17;
  c.save(); c.font = `${uk}px "Lilita One", sans-serif`; let n = 1, lebar = 0; kata.forEach(k => { const w = c.measureText(k.w + ' ').width; if (lebar + w > W * 0.84 && lebar) { n++; lebar = 0; } lebar += w; }); c.restore();
  const tinggi = (n - 1) * uk * 1.08 + uk * 1.1;
  if (P.merek) { const m = kotakMerek(P), atas = m.y + m.h + H * 0.012; if (y - tinggi / 2 < atas) y = atas + tinggi / 2; }
  return y;
}
function gambarMerek(c, P, t, ai, jenisShot) {
  if (!P.merek) return; const W = P.W, H = P.H, lebar = W > H;
  const tutup = P.paket.pertanyaan_penutup ? jepit((t - (P.rencana.durCerita - 3.8)) / 0.3, 0, 1) : 0, a = 1 - tutup; if (a <= 0) return;
  const m = kotakMerek(P), h = m.h, alfa = jepit(+(P.merek.alfa ?? MEREK_BAWAAN.alfa) || MEREK_BAWAAN.alfa, 0.15, 1);
  satuMerek(c, P, m.x, m.y, h, alfa * a);
  if (P.merek.samar !== false && jenisShot !== 'dekat' && jenisShot !== 'sisipan') { const q = posisiSamar(P, ai, h * 0.72); if (q) satuMerek(c, P, q[0], q[1], h * 0.72, 0.26 * a); }
}
/* tempat tanda samar per adegan: calon tempat digilir per adegan, dipilih yang tidak mengenai kepala tokoh mana pun
   di semua shot adegan itu (dihitung sekali per adegan supaya tidak melompat-lompat) */
function posisiSamar(P, ai, h) {
  const cache = P.samar || (P.samar = {}); if (ai in cache) return cache[ai];
  const W = P.W, H = P.H, pos = W > H ? SAMAR_LEBAR : SAMAR_TEGAK, { a: s0, b: s1 } = P.rencana.adegan[ai] || { a: 0, b: 1 };
  const waktu = [s0 + 0.3, ...((P.shot[ai] || []).filter(x => x.jenis !== 'dekat' && x.jenis !== 'sisipan').map(x => x.a + 0.3)), s1 - 0.3].filter(t => t >= s0 && t <= s1 && !['dekat', 'sisipan'].includes(kamera(P, ai, t, tataTokoh(P, ai, t)).sh?.jenis));
  const kepala = [];
  for (const t of waktu) { const tata = tataTokoh(P, ai, t), kam = kamera(P, ai, t, tata);
    for (const x of tata.daftar) { if (Math.abs(x.wx - x.dasarX) > 1) continue; const sx = (x.dasarX - kam.cx) * kam.z + W / 2, sy = (x.lantai - kam.cy) * kam.z + H / 2, tg = x.tinggi * kam.z; kepala.push([sx - tg * 0.3, sy - tg * 1.05, sx + tg * 0.3, sy - tg * (x.kucing ? 0.2 : 0.55)]); } }
  const lebarM = h * 9.5, kena = ([px, py]) => { const x0 = W * px, y0 = H * py, x1 = x0 + lebarM, y1 = y0 + h; return kepala.some(([a, b, c2, d]) => x0 < c2 && x1 > a && y0 < d && y1 > b); };
  let pilih = null; for (let k = 0; k < pos.length && !pilih; k++) { const p = pos[(ai + k) % pos.length]; if (!kena(p)) pilih = p; }
  return cache[ai] = pilih ? [W * pilih[0], H * pilih[1]] : null;
}
/* kartu penutup (v1.3), 3 detik setelah cerita: ajakan IKUTI/SUBSCRIBE + kode game Short ini. Tanpa suara baru:
   hanya teks dan efek (ding saat muncul, pop saat kode muncul). Latarnya bingkai terakhir cerita yang dibekukan. */
function bekuAkhir(P) {
  if (P.beku) return P.beku;
  const W = P.W, H = P.H, k = kanvas(W / 2, H / 2), x = k.getContext('2d');
  try { x.setTransform(0.5, 0, 0, 0.5, 0, 0); gambarBingkai(x, P, Math.max(0, P.rencana.durCerita - 0.05), { beku: true, teks: false, tanpaKotak: true, tanpaMerek: true, skala: 0.5 }); } catch (e) { x.fillStyle = '#1B2A4A'; x.fillRect(0, 0, W, H); }
  return P.beku = buramHalus(k, 10);
}
function gambarPenutup(c, P, u, opsi = {}) {
  const W = P.W, H = P.H, lebar = W > H, T = P.tutup || {}, s1 = Math.min(W, H) / 1080;
  c.save(); c.setTransform(c.getTransform());
  c.drawImage(bekuAkhir(P), 0, 0, W, H);
  c.fillStyle = 'rgba(22,14,30,0.62)'; c.fillRect(0, 0, W, H);
  const muncul = mudah(jepit(u / 0.35, 0, 1)), sk = 0.85 + 0.15 * muncul, cx = W / 2;
  c.globalAlpha = jepit(u / 0.2, 0, 1); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const blokY = lebar ? H * 0.2 : H * 0.24;
  // logo + akun
  const r = (lebar ? 70 : 96) * s1;
  if (P.merek?.logo) { c.save(); c.translate(cx, blokY); c.scale(sk, sk); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.clip(); c.fillStyle = '#FFE8C2'; c.fillRect(-r, -r, 2 * r, 2 * r); c.drawImage(P.merek.logo, -r, -r, 2 * r, 2 * r); c.restore(); c.lineWidth = 8 * s1; c.strokeStyle = '#fff'; c.beginPath(); c.arc(cx, blokY, r * sk, 0, Math.PI * 2); c.stroke(); }
  const garis = (teks, y, uk, isi = '#fff', tepi = '#2E1C24') => { c.font = `${Math.round(uk * s1)}px "Lilita One", sans-serif`; c.lineWidth = uk * s1 * 0.16; c.strokeStyle = tepi; c.strokeText(teks, cx, y); c.fillStyle = isi; c.fillText(teks, cx, y); };
  const yA = blokY + r + (lebar ? 60 : 90) * s1;
  c.save(); c.translate(cx, yA); c.scale(sk, sk); c.translate(-cx, -yA); garis(T.ajakan || 'IKUTI / SUBSCRIBE', yA, lebar ? 92 : 112, '#FFE066'); c.restore();
  if (T.akun) garis(T.akun, yA + (lebar ? 90 : 120) * s1, lebar ? 60 : 72);
  if (T.sub) { c.font = `${Math.round((lebar ? 40 : 50) * s1)}px "Patrick Hand", sans-serif`; c.fillStyle = '#F4EBD0'; c.fillText(T.sub, cx, yA + (lebar ? 150 : 200) * s1, W * 0.86); }
  // tiket kode game
  if (T.kode) {
    const tMuncul = jepit((u - 0.45) / 0.3, 0, 1); if (tMuncul > 0) {
      const bw = lebar ? W * 0.5 : W * 0.84, bh = (lebar ? 230 : 330) * s1, by = lebar ? H * 0.6 : H * 0.6, bx = cx - bw / 2, denyut = 1 + 0.03 * Math.sin(Math.max(0, u - 0.75) * 7);
      c.save(); c.globalAlpha = tMuncul; c.translate(cx, by + bh / 2); c.scale((0.8 + 0.2 * mudah(tMuncul)) * denyut, (0.8 + 0.2 * mudah(tMuncul)) * denyut); c.translate(-cx, -(by + bh / 2));
      c.fillStyle = '#FFF6E0'; c.strokeStyle = '#2E1C24'; c.lineWidth = 8 * s1; c.beginPath(); c.roundRect(bx, by, bw, bh, 36 * s1); c.fill(); c.stroke();
      c.setLineDash([18 * s1, 14 * s1]); c.lineWidth = 4 * s1; c.strokeStyle = '#E8A33D'; c.beginPath(); c.roundRect(bx + 18 * s1, by + 18 * s1, bw - 36 * s1, bh - 36 * s1, 24 * s1); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#E63946'; c.font = `${Math.round((lebar ? 44 : 52) * s1)}px "Lilita One", sans-serif`; c.fillText('🎮 KODE GAME SHORT INI', cx, by + bh * 0.22);
      c.font = `${Math.round((lebar ? 104 : 128) * s1)}px "Lilita One", sans-serif`; c.lineWidth = 12 * s1; c.strokeStyle = '#2E1C24'; c.strokeText(T.kode, cx, by + bh * 0.52, bw * 0.9); c.fillStyle = '#FFC53D'; c.fillText(T.kode, cx, by + bh * 0.52, bw * 0.9);
      c.fillStyle = '#2E1C24'; c.font = `${Math.round((lebar ? 36 : 42) * s1)}px "Patrick Hand", sans-serif`; c.fillText(T.game || 'Ketik di game "Bertahan Sampai Gajian"', cx, by + bh * 0.8, bw * 0.92);
      c.restore();
      if (T.tautan) { c.font = `${Math.round((lebar ? 38 : 46) * s1)}px "Patrick Hand", sans-serif`; c.fillStyle = '#fff'; c.fillText(T.tautan, cx, by + bh + (lebar ? 50 : 70) * s1, W * 0.9); }
    }
  }
  c.restore();
}
function bungkus(c, teks, x, y, maks, lh) {
  const w = String(teks).split(/\s+/), baris = []; let cur = '';
  w.forEach(k => { const t = cur ? cur + ' ' + k : k; if (c.measureText(t).width > maks && cur) { baris.push(cur); cur = k; } else cur = t; }); if (cur) baris.push(cur);
  baris.slice(0, 3).forEach((b, i) => c.fillText(b, x, y + i * lh));
}
function kedip(id, t) { const r = acak('kedip' + id); let tt = r() * 2; while (tt < t + 1) { if (t >= tt && t < tt + 0.13) return true; tt += 2.2 + r() * 3.2; } return false; }
function ampPada(P, t) {
  if (!P.env) return 0; const k = Math.floor(t * 100); if (k < 0 || k >= P.env.length) return 0;
  return jepit((P.env[k] * 0.6 + (P.env[k - 1] || 0) * 0.25 + (P.env[k + 1] || 0) * 0.15) / (P.envP95 || 0.3), 0, 1);
}
/* amplop halus untuk mulut dan gerak: rata-rata 1/6 detik, jadi bentuk mulut berganti paling banyak 6 kali per detik
   (fungsi murni dari waktu: pratinjau dan render selalu sama) */
const SLOT = 6;
function ampSlot(P, t) {
  if (!P.env) return 0; const k = Math.floor(t * SLOT), a = Math.floor(k / SLOT * 100), b = Math.floor((k + 1) / SLOT * 100);
  let j = 0, n = 0; for (let i = Math.max(0, a); i < Math.min(P.env.length, b); i++) { j += P.env[i]; n++; }
  return n ? jepit(j / n / (P.envP95 || 0.3) * 1.25, 0, 1) : 0;
}
function ampHalus(P, t) { // untuk gerak badan: rata-rata 0,6 detik, berubah pelan
  if (!P.env) return 0; const a = Math.floor((t - 0.3) * 100), b = Math.floor((t + 0.3) * 100); let j = 0, n = 0;
  for (let i = Math.max(0, a); i < Math.min(P.env.length, b); i += 2) { j += P.env[i]; n++; }
  return n ? jepit(j / n / (P.envP95 || 0.3) * 1.3, 0, 1) : 0;
}
function bentukMulut(P, t, wajah) {
  const v = ampSlot(P, t);
  if (v > 0.62) return 'lebar';
  if (v > 0.24) return 'setengah';
  return wajah === 'kaget' || wajah === 'senang' || wajah === 'curiga' ? wajah : 'biasa';
}
function gambarLatar(c, P, Lt, kam, kab, tata) {
  const W = P.W, H = P.H;
  if (!Lt) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7CC8F2'); g.addColorStop(0.6, '#F4EBD0'); g.addColorStop(1, '#C9B79C'); c.fillStyle = g; c.fillRect(0, 0, W, H); return; }
  const y0 = Lt.y0 ?? 0, lh = Lt.h ?? H, par = 0.78, im = Lt[kab] || Lt.tajam;
  const zb = Math.max(1 + (kam.z - 1) * 0.78, H / lh * 1.002, W / Lt.w * 1.002); // latar bergerak lebih lambat dari tokoh, tapi selalu menutup layar
  // dunia: x=0 di tengah latar, y latar dari Lt.y0 sampai Lt.y0+Lt.h; latar diulang bercermin supaya kamera bebas bergeser
  let cx = kam.cx * par, cy = H / 2 + (kam.cy - H / 2) * par;
  const tampakSetengahH = H / 2 / zb; cy = jepit(cy, y0 + tampakSetengahH, y0 + lh - tampakSetengahH);
  c.save(); c.translate(W / 2, H / 2); c.scale(zb, zb); c.translate(-cx, -cy);
  const w = Lt.w, setengah = W / 2 / zb; if (w / 2 > setengah) cx = jepit(cx, -w / 2 + setengah, w / 2 - setengah); // tetap di dalam gambar, tidak memperlihatkan sambungan cermin
  const x0 = -w / 2, kiri = cx - setengah, kanan = cx + setengah;
  for (let i = Math.floor((kiri - x0) / w) - 1; i <= Math.floor((kanan - x0) / w) + 1; i++) {
    const x = x0 + i * w; if (x + w < kiri - 2 || x > kanan + 2) continue;
    if (Math.abs(i) % 2 === 1) { c.save(); c.translate(x + w, 0); c.scale(-1, 1); c.drawImage(im, 0, y0, w, lh); c.restore(); } else c.drawImage(im, x, y0, w, lh);
  }
  c.restore();
}

/* ---------- audio campuran ---------- */
/* efek bawaan (v1.3) bila Bapak belum mengunggah file efeknya: dibuat dari derau dan nada, sangat pendek */
export function efekBawaan(oc, nama) {
  const sr = oc.sampleRate, d = { whoosh: 0.55, ding: 0.9, pop: 0.18, dum: 0.7, jangkrik: 1.2, langkah: 0.6, pintu: 0.5, notif: 0.45 }[nama] || 0.4;
  const n = Math.ceil(sr * d), b = oc.createBuffer(1, n, sr), x = b.getChannelData(0); let acak = 12345, lalu = 0;
  const noise = () => { acak = (acak * 1103515245 + 12345) & 0x7fffffff; return acak / 0x3fffffff - 1; };
  for (let i = 0; i < n; i++) {
    const t = i / sr, u = t / d; let v = 0;
    if (nama === 'whoosh') { const nz = noise(); lalu += (nz - lalu) * (0.04 + 0.25 * Math.sin(Math.PI * u)); v = lalu * Math.sin(Math.PI * u) ** 1.5 * 2.2; }
    else if (nama === 'ding') v = (Math.sin(2 * Math.PI * 1320 * t) * 0.6 + Math.sin(2 * Math.PI * 2640 * t) * 0.25) * Math.exp(-t * 5);
    else if (nama === 'pop') v = Math.sin(2 * Math.PI * (300 + 900 * Math.exp(-t * 40)) * t) * Math.exp(-t * 30);
    else if (nama === 'dum') v = Math.sin(2 * Math.PI * (55 + 40 * Math.exp(-t * 8)) * t) * Math.exp(-t * 4) * 1.2;
    else if (nama === 'jangkrik') v = Math.sin(2 * Math.PI * 4400 * t) * (Math.sin(2 * Math.PI * 30 * t) > 0.3 ? 1 : 0) * (Math.floor(t * 3) % 2 ? 0 : 0.35);
    else if (nama === 'langkah') { const f = (t * 3.3) % 1; v = noise() * Math.exp(-f * 30) * 0.8; }
    else if (nama === 'pintu') v = noise() * Math.exp(-t * 9) * 0.6 + Math.sin(2 * Math.PI * 90 * t) * Math.exp(-t * 12) * 0.8;
    else if (nama === 'notif') v = Math.sin(2 * Math.PI * (t < 0.16 ? 988 : 1319) * t) * Math.exp(-((t < 0.16 ? t : t - 0.16)) * 9) * 0.55;
    else v = noise() * Math.exp(-t * 10) * 0.5;
    x[i] = Math.max(-1, Math.min(1, v * 0.7));
  }
  return b;
}
async function bufferEfek(oc, nama) {
  const blob = await idb('sfx__' + nama);
  if (blob) { try { return await oc.decodeAudioData(await blob.arrayBuffer()); } catch (e) { } }
  return efekBawaan(oc, nama);
}
/* efek pembuka di detik 0 video (v1.3): efek pertama adegan 1, atau whoosh bila adegan 1 tidak punya efek */
export const efekPembuka = P => (P.paket.adegan?.[0]?.sfx || [])[0] || 'whoosh';
/* geser = detik kosong di awal video (sampul 0,5 detik): suara cerita mulai setelah geser, efek pembuka tetap di detik 0 */
export async function campurAudio(P, setelan, geser = 0) {
  const dur = P.rencana.dur + geser, oc = new OfflineAudioContext(2, Math.ceil(SR * dur), SR);
  if (P.audio?.data) { const b = oc.createBuffer(1, P.audio.data.length, SR); b.copyToChannel(P.audio.data, 0); const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start(geser); }
  const volM = setelan?.volMusik ?? 0.16, volS = setelan?.volSfx ?? 0.7;
  // musik per rangkaian adegan dengan suasana musik sama, turun saat ada ucapan
  const A = P.paket.adegan; let i = 0;
  while (i < A.length) {
    let j = i; while (j + 1 < A.length && (A[j + 1].musik || 'santai') === (A[i].musik || 'santai')) j++;
    const blob = await idb('mus__' + (A[i].musik || 'santai')) || await idb('mus__santai');
    if (blob || P.musikBawaan) {
      try {
        const buf = blob ? await oc.decodeAudioData(await blob.arrayBuffer()) : P.musikBawaan(oc, A[i].musik || 'santai'), t0 = P.rencana.adegan[i].a + geser, t1 = P.rencana.adegan[j].b + geser;
        const src = oc.createBufferSource(); src.buffer = buf; src.loop = true; const g = oc.createGain(); src.connect(g); let keluar = oc.destination; if (P.henti?.length) { keluar = oc.createGain(); keluar.connect(oc.destination); keluar.gain.setValueAtTime(1, 0); for (const h of P.henti) { const a = Math.max(0, h.a + geser), b = h.b + geser; keluar.gain.setValueAtTime(1, a); keluar.gain.linearRampToValueAtTime(0, a + 0.05); keluar.gain.setValueAtTime(0, Math.max(a + 0.06, b)); keluar.gain.linearRampToValueAtTime(1, Math.max(a + 0.06, b) + 0.25); } } g.connect(keluar); // P.henti: jeda komedi studio 3D
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(volM, t0 + 0.6);
        for (const b0 of P.rencana.baris) { const b = { t0: b0.t0 + geser, t1: b0.t1 + geser }; if (b.t0 >= t0 && b.t1 <= t1) { g.gain.setTargetAtTime(volM * 0.45, Math.max(t0, b.t0 - 0.15), 0.08); g.gain.setTargetAtTime(volM, b.t1 + 0.1, 0.25); } }
        g.gain.setValueAtTime(volM, Math.max(t0, t1 - 0.6)); g.gain.linearRampToValueAtTime(0, t1); src.start(t0); src.stop(t1);
      } catch (e) { console.warn('musik', e); }
    }
    i = j + 1;
  }
  const efek = async (nama, t, vol = volS) => { try { const buf = await bufferEfek(oc, nama), s = oc.createBufferSource(), g = oc.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(oc.destination); s.start(Math.max(0, t)); } catch (e) { } };
  // efek pembuka tepat di detik 0 (penonton langsung mendengar sesuatu, termasuk saat bingkai sampul)
  await efek(efekPembuka(P), 0);
  for (let ai = 0; ai < A.length; ai++) for (const [k, nama] of (A[ai].sfx || []).entries()) {
    if (ai === 0 && k === 0) continue; // sudah dipakai sebagai efek pembuka
    await efek(nama, P.rencana.adegan[ai].a + geser + (ai === 0 ? 0.5 * k : 0.15 + k * 0.5));
  }
  for (const e of P.efekTambahan || []) await efek(e.nama, e.t + geser, volS * (e.vol ?? 1)); // efek gerak tokoh (studio 3D)
  // kartu penutup: ding saat muncul, pop saat kode game muncul (tanpa suara ucapan)
  if (P.tutup) { const tp = P.rencana.durCerita + geser; await efek('ding', tp + 0.05, Math.max(0.5, volS)); if (P.tutup.kode) await efek('pop', tp + 0.5, Math.max(0.5, volS)); }
  return await oc.startRendering();
}

/* ---------- render MP4 ----------
   Satu VideoEncoder untuk seluruh video. (v1.1.1 memakai encoder baru per adegan lalu menyambung potongannya; di sebagian
   laptop pengaturan H.264 tiap encoder berbeda sehingga video rusak di sambungan adegan. Sekarang tidak lagi.) */
/* pilihan ukuran file (v1.2.1). Animasi berwarna rata tetap tajam di bitrate rendah; YouTube mengompres ulang semua unggahan. */
export const KUALITAS = {
  hemat: { nama: '1080p hemat (disarankan)', skala: 1, bitrate: 3.4e6, ket: '± 25–30 MB per menit' },
  '720': { nama: '720p (file paling kecil)', skala: 2 / 3, bitrate: 2.2e6, ket: '± 16–20 MB per menit' },
  tinggi: { nama: '1080p kualitas tinggi', skala: 1, bitrate: 9e6, ket: '± 55–70 MB per menit' }
};
export async function cariCodec(W, H, fps, bitrate) {
  if (!window.VideoEncoder || !window.Mp4Muxer) return null;
  for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.640032', 'avc1.640033']) { try { const c = { codec, width: W, height: H, bitrate: bitrate || (W * H >= 2e6 ? 9e6 : 5e6), framerate: fps, latencyMode: 'quality' }; if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch { } }
  return null;
}
export async function renderMp4(P, { epId, ukuran = '9:16', fps = 30, setelan, kualitas = 'hemat', sampul = null, kabar = () => { }, batal = () => false }) {
  const K = KUALITAS[kualitas] || KUALITAS.hemat, sk = K.skala, W = Math.round(P.W * sk / 2) * 2, H = Math.round(P.H * sk / 2) * 2, cfg = await cariCodec(W, H, fps, K.bitrate);
  if (!cfg) return { gagalCodec: true };
  if (epId) { try { const { hapusAwalan } = await import('./simpan.js'); await hapusAwalan(`seg__${epId}__`); } catch { } } // sisa potongan versi lama
  const cv = kanvas(W, H), c = cv.getContext('2d');
  // sampul di awal video (opsional): bingkai pertama selama 0,5 detik, suara bergeser 0,5 detik
  const nSampul = sampul ? Math.round(fps * 0.5) : 0, geserSuara = nSampul / fps;
  kabar({ siapkanSuara: true });
  const audio = await campurAudio(P, setelan, geserSuara);
  let acfg = null; if (window.AudioEncoder) { try { const x = { codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 160000 }; if ((await AudioEncoder.isConfigSupported(x)).supported) acfg = x; } catch { } }
  const mux = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H, frameRate: fps }, ...(acfg ? { audio: { codec: 'aac', numberOfChannels: 2, sampleRate: SR } } : {}), fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
  let galat = null;
  const ve = new VideoEncoder({ output: (ch, m) => mux.addVideoChunk(ch, m), error: e => galat = e });
  ve.configure({ ...cfg, avc: { format: 'avc' } });
  if (acfg) {
    const ae = new AudioEncoder({ output: (ch, m) => mux.addAudioChunk(ch, m), error: e => galat = e }); ae.configure(acfg);
    const L = audio.getChannelData(0), Rr = audio.getChannelData(1), N = 1024, pad = 0, tot = audio.length;
    for (let i = 0; i < tot; i += N) { const n = Math.min(N, tot - i), data = new Float32Array(n * 2); for (let k = 0; k < n; k++) { const q = i + k - pad; if (q >= 0) { data[k] = L[q]; data[n + k] = Rr[q]; } } const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / SR * 1e6), data }); ae.encode(ad); ad.close(); }
    await ae.flush(); ae.close();
  }
  const total = Math.round(P.rencana.dur * fps) + nSampul, A = P.paket.adegan;
  try {
    for (let f = 0; f < total; f++) {
      if (galat) throw galat; if (batal()) throw new Error('dibatalkan');
      const t = Math.max(0, f - nSampul) / fps;
      if (f < nSampul) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(sampul, 0, 0, W, H); }
      else { c.setTransform(sk, 0, 0, sk, 0, 0); (P.gambar || gambarBingkai)(c, P, t, sk !== 1 ? { skala: sk } : {}); c.setTransform(1, 0, 0, 1, 0, 0); }
      const vf = new VideoFrame(cv, { timestamp: Math.round(f * 1e6 / fps), duration: Math.round(1e6 / fps) });
      ve.encode(vf, { keyFrame: f % (fps * 2) === 0 }); vf.close();
      if (f % 10 === 0) {
        const ai = Math.max(0, P.rencana.adegan.findIndex(x => t >= x.a && t < x.b));
        kabar({ ai, persen: f / total });
        while (ve.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 10));
        await new Promise(r => setTimeout(r, 0));
      }
    }
    await ve.flush(); if (galat) throw galat;
  } finally { try { ve.close(); } catch { } }
  mux.finalize();
  return { blob: new Blob([mux.target.buffer], { type: 'video/mp4' }), dirender: A.length, dilewati: 0, tanpaSuara: !acfg, W, H };
}
/* cadangan untuk browser tanpa WebCodecs: rekam waktu nyata ke WebM */
export async function rekamWebm(P, { setelan, kabar = () => { } }) {
  const W = P.W, H = P.H, cv = kanvas(W, H), c = cv.getContext('2d'), audio = await campurAudio(P, setelan);
  const ac = new AudioContext(), dest = ac.createMediaStreamDestination(), src = ac.createBufferSource(); src.buffer = audio; src.connect(dest);
  const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const tipe = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
  const rec = new MediaRecorder(stream, { mimeType: tipe, videoBitsPerSecond: 8e6 }), pot = []; rec.ondataavailable = e => e.data.size && pot.push(e.data); const henti = new Promise(r => rec.onstop = r);
  rec.start(); src.start(); const t0 = performance.now();
  await new Promise(res => { const step = () => { const t = (performance.now() - t0) / 1000; if (t >= P.rencana.dur) return res(); (P.gambar || gambarBingkai)(c, P, t); kabar({ persen: t / P.rencana.dur }); requestAnimationFrame(step); }; step(); });
  rec.stop(); await henti; ac.close();
  return { blob: new Blob(pot, { type: tipe || 'video/webm' }), ext: tipe.includes('mp4') ? 'mp4' : 'webm' };
}
