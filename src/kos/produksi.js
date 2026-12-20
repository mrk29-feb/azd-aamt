/* Studio Kos · mesin produksi: rencana waktu dari paket + potongan suara, latar berlapis (2.5D: latar, tokoh, lapisan depan
   bergerak dengan kecepatan berbeda), kamera otomatis (lebar/sedang/dekat dengan latar buram, sisipan benda), suasana
   (kabut, partikel, kedip, hujan), kitab warna, teks besar kata per kata, musik dan efek, lalu render MP4 per potongan
   adegan yang bisa dilanjutkan (potongan yang tidak berubah tidak dirender ulang). */
import { PALET } from './data.js';
import { idb, bmp } from './simpan.js';
import { siapkanTokoh, gambarTokoh, hitungPose, tinggiRig, Pegas, mudah } from './tokoh.js';
import { barisRata, waktuKata, SR } from './audio.js';
import { KPS } from './validasi.js';

const lerp = (a, b, t) => a + (b - a) * t, jepit = (v, a, b) => Math.max(a, Math.min(b, v));
const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
function acak(seed) { let x = 0; const s = String(seed); for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return () => { x = (x * 1103515245 + 12345) | 0; return ((x >>> 8) & 0xffff) / 65536; }; }
export const UKURAN = { '9:16': [1080, 1920], '16:9': [1920, 1080] };
export const VERSI_RENDER = 3;

/* ---------- rencana waktu ---------- */
export function rencanaWaktu(paket, kitab, audio) {
  const br = barisRata(paket), A = paket.adegan || [];
  let potong = audio?.potong && audio.potong.length === br.length ? audio.potong : null, dur;
  if (!potong) { // perkiraan tanpa suara
    potong = []; let t = 0.6, a0 = -1;
    br.forEach(b => { if (b.a !== a0 && a0 >= 0) t += 1.2; a0 = b.a; const d = Math.max(0.8, b.teks.split(/\s+/).length / KPS); potong.push([t, t + d]); t += d + 0.3; });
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
  const baris = br.map((b, i) => ({ ...b, t0: potong[i][0], t1: potong[i][1], kata: waktuKata(b.teks, potong[i][0], potong[i][1]) }));
  return { dur: adeganT.length ? adeganT[adeganT.length - 1].b : dur, adegan: adeganT, baris, adaSuara: !!(audio?.potong && audio.potong.length === br.length) };
}

/* ---------- daftar shot otomatis per adegan ---------- */
function shotAdegan(a, ai, waktu, baris, narator) {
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
  // sisipan benda: satu per benda, di tengah adegan, 1,2 detik
  (a.sisipan || []).forEach((bd, k) => {
    const pusat = s0 + (s1 - s0) * (0.4 + 0.2 * k), sa = pusat - 0.6, sb = pusat + 0.6;
    if (sb - sa < 0.8 || sa < s0 + 0.8) return;
    out.push({ a: sa, b: sb, jenis: 'sisipan', benda: bd, sisip: true });
  });
  return out;
}

/* ---------- persiapan aset untuk render ---------- */
async function siapkanLatar(im, H, W) {
  const s = H / im.height, w = Math.round(im.width * s), tajam = kanvas(w, H); tajam.getContext('2d').drawImage(im, 0, 0, w, H);
  const buram = f => { const k = kanvas(w / f, H / f); k.getContext('2d').drawImage(tajam, 0, 0, k.width, k.height); const o = kanvas(w, H), c = o.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(k, 0, 0, w, H); return o; };
  return { tajam, sedang: buram(5), kuat: buram(14), w, h: H, sempit: w < W * 1.02 };
}
export async function siapkanProduksi({ paket, kitab, ASET, audio, ukuran = '9:16', kabar = () => { } }) {
  const [W, H] = UKURAN[ukuran];
  const rencana = rencanaWaktu(paket, kitab, audio);
  const latar = {}, tokoh = {}, benda = {};
  for (const a of paket.adegan || []) {
    const w = a.waktu === 'malam' ? 'malam' : 'siang', kunci = `${a.lokasi}:${w}`;
    if (!(kunci in latar)) { const as = ASET[`l:${a.lokasi}:${w}`] || ASET[`l:${a.lokasi}:${w === 'siang' ? 'malam' : 'siang'}`]; const im = as ? await bmp(as.k) : null; latar[kunci] = im ? await siapkanLatar(im, H, W) : null; kabar('latar'); }
    for (const t of a.tokoh || []) if (!(t.id in tokoh)) { tokoh[t.id] = kitab.tokoh[t.id] ? await siapkanTokoh(t.id, kitab.tokoh[t.id], ASET) : null; kabar('tokoh'); }
    for (const b of a.sisipan || []) if (!(b in benda)) { const as = ASET[`b:${b}`]; benda[b] = as ? await bmp(as.k) : null; }
  }
  const shot = (paket.adegan || []).map((a, ai) => shotAdegan(a, ai, rencana.adegan[ai], rencana.baris, kitab.narator));
  return { W, H, paket, kitab, rencana, latar, tokoh, benda, shot, audio, env: audio?.env || null, pegas: {} };
}

/* ---------- posisi tokoh di dunia ---------- */
const POS = { kiri: -0.27, tengah: 0, kanan: 0.27 };
function tataTokoh(P, ai, t) {
  const a = P.paket.adegan[ai], { a: s0, b: s1 } = P.rencana.adegan[ai], W = P.W, H = P.H;
  const lantai = H * 0.885, tinggi = H * 0.5, n = (a.tokoh || []).length;
  const bersama = (a.tokoh || []).some(x => x.aksi === 'jalan_bersama');
  const out = [];
  (a.tokoh || []).forEach((x, i) => {
    const R = P.tokoh[x.id], kucing = R?.jenis === 'kucing' || P.kitab.tokoh[x.id]?.jenis === 'kucing';
    const posAwal = POS[x.posisi] ?? (n === 1 ? 0 : (i / (n - 1) - 0.5) * 0.54);
    let wx = posAwal * W, jalan = 0, arah = posAwal <= 0 ? 1 : -1, jarakTempuh = 0;
    const h = tinggi * (kucing ? 0.36 : 1), S = h * 0.11 * 2; // satu siklus = 2 langkah
    const dur = Math.min(2.4, (s1 - s0) * 0.45), u = t - s0;
    if (x.aksi === 'jalan_masuk') { const mulaiX = (posAwal <= 0 ? -1 : 1) * W * 0.75; const f = jepit(u / dur, 0, 1), e = mudah(f); wx = lerp(mulaiX, posAwal * W, e); arah = posAwal <= 0 ? 1 : -1; jalan = f < 1 ? 1 : 0; jarakTempuh = Math.abs(wx - mulaiX); }
    else if (x.aksi === 'jalan_keluar') { const tKel = s1 - dur, f = jepit((t - tKel) / dur, 0, 1), e = mudah(f), akhirX = (posAwal <= 0 ? -1 : 1) * W * 0.8; wx = lerp(posAwal * W, akhirX, e); arah = posAwal <= 0 ? -1 : 1; jalan = f > 0 && f < 1 ? 1 : 0; jarakTempuh = Math.abs(wx - posAwal * W); }
    else if (bersama && x.aksi === 'jalan_bersama') { const v = S / 1.15; wx = posAwal * W * 0.6 + v * u; arah = 1; jalan = 1; jarakTempuh = v * u; }
    out.push({ id: x.id, R, kucing, wx, lantai, tinggi: h, jalan, arah, fase: jarakTempuh / S, aksi: x.aksi || 'diam', ekspresi: x.ekspresi || (kucing ? 'santai' : 'biasa'), posAwal });
  });
  return { daftar: out, bersama, lantai, tinggi };
}

/* ---------- kamera ---------- */
function kamera(P, ai, t, tata) {
  const sh = P.shot[ai].find(s => t >= s.a && t < s.b && s.sisip) || P.shot[ai].find(s => t >= s.a && t < s.b && !s.sisip) || P.shot[ai][P.shot[ai].length - 1];
  const W = P.W, H = P.H, u = sh ? (t - sh.a) / Math.max(0.01, sh.b - sh.a) : 0;
  const pusatGrup = tata.daftar.length ? tata.daftar.reduce((s, x) => s + x.wx, 0) / tata.daftar.length : 0;
  let z = 1, cx = pusatGrup, cy = H / 2;
  const fokus = sh?.fokus ? tata.daftar.find(x => x.id === sh.fokus) : null;
  if (sh?.jenis === 'sedang') { z = 1.55; const f = fokus || null; cx = f ? lerp(pusatGrup, f.wx, 0.6) : pusatGrup; cy = tata.lantai - tata.tinggi * 0.52; }
  if (sh?.jenis === 'dekat') { z = 2.6; const f = fokus || tata.daftar[0]; if (f) { cx = f.wx; cy = tata.lantai - f.tinggi * (f.kucing ? 0.5 : 0.72); } }
  z *= 1 + 0.045 * mudah(u) * (sh?.dorong || 1) * (sh?.jenis === 'lebar' ? 0.6 : 1);
  cx += (sh?.dorong || 1) * W * 0.012 * (u - 0.5);
  return { z, cx, cy, sh, u };
}

/* ---------- warna & suasana ---------- */
const TINT_TOKOH = { pagi: 0.03, siang: 0.0, senja: 0.15, malam: 0.3, haru: 0.08 };
const BAYANG = { pagi: 0.06, siang: 0.03, senja: 0.16, malam: 0.32, haru: 0.1 };
function warnaiLayar(c, W, H, palet, t) {
  const p = (P2 => P2 && P2.w)(PALET[palet]) || PALET.siang.w;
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
  const ai = Math.max(0, P.rencana.adegan.findIndex(x => t >= x.a && t < x.b)) || (t >= P.rencana.dur ? A.length - 1 : 0);
  const a = A[ai] || A[A.length - 1], palet = a.palet || (a.waktu === 'malam' ? 'malam' : 'siang');
  const tata = tataTokoh(P, ai, t), kam = kamera(P, ai, t, tata), Lt = P.latar[`${a.lokasi}:${a.waktu === 'malam' ? 'malam' : 'siang'}`];
  c.save(); c.fillStyle = '#1B2A4A'; c.fillRect(0, 0, W, H);
  // sisipan benda
  if (kam.sh?.jenis === 'sisipan') {
    gambarLatar(c, P, Lt, { z: 1.4, cx: kam.cx, cy: H / 2 }, 'kuat', tata);
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, 0, W, H);
    const im = P.benda[kam.sh.benda];
    if (im) { const s = Math.min(W * 0.72 / im.width, H * 0.42 / im.height) * (1 + 0.06 * kam.u), w = im.width * s, h = im.height * s; c.save(); c.translate(W / 2, H * 0.47); c.rotate(Math.sin(t * 2) * 0.03); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 30; c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
    else { c.fillStyle = '#fff'; c.font = '70px "Lilita One"'; c.textAlign = 'center'; c.fillText(P.kitab.benda[kam.sh.benda]?.nama || kam.sh.benda, W / 2, H * 0.47); }
  } else {
    const kab = kam.sh?.jenis === 'dekat' ? 'kuat' : kam.sh?.jenis === 'sedang' ? 'sedang' : 'tajam';
    gambarLatar(c, P, Lt, kam, kab, tata);
    // tokoh (urut dari yang paling jauh tidak ada: semua sejajar, urut kiri-kanan)
    const bicara = P.rencana.baris.find(b => b.a === ai && t >= b.t0 && t <= b.t1);
    const amp = ampPada(P, t);
    if (!kanvasTokoh.c || kanvasTokoh.c.width !== W || kanvasTokoh.c.height !== H) kanvasTokoh.c = kanvas(W, H);
    const tc = kanvasTokoh.c, tx = tc.getContext('2d');
    for (const x of tata.daftar) {
      const sx = (x.wx - kam.cx) * kam.z + W / 2, sy = (x.lantai - kam.cy) * kam.z + H / 2, tinggi = x.tinggi * kam.z;
      if (sx < -W * 0.6 || sx > W * 1.6) continue;
      // bayangan di lantai
      c.save(); c.fillStyle = 'rgba(20,15,30,0.22)'; c.beginPath(); c.ellipse(sx, sy, tinggi * (x.kucing ? 0.32 : 0.16), tinggi * 0.025, 0, 0, Math.PI * 2); c.fill(); c.restore();
      tx.setTransform(1, 0, 0, 1, 0, 0); tx.clearRect(0, 0, W, H);
      const sedangBicara = bicara && bicara.oleh === x.id;
      let wajah = sedangBicara && bicara.ekspresi ? bicara.ekspresi : x.ekspresi;
      if (!x.kucing) {
        if (sedangBicara) { const v = amp; if (v > 0.55) wajah = 'lebar'; else if (v > 0.22) wajah = 'setengah'; else if (wajah === 'kaget' || wajah === 'senang') { } else wajah = wajah === 'curiga' ? 'curiga' : 'biasa'; }
        else if (kedip(x.id, t)) wajah = 'merem';
      }
      const R = x.R;
      if (R) {
        const skala = tinggi / tinggiRig(R);
        const pg = P.pegas[x.id] || (P.pegas[x.id] = { rambut: new Pegas(40, 6), tali: new Pegas(30, 4), kepala: new Pegas(80, 10), tLalu: t, vxLalu: 0, wxLalu: x.wx });
        const dt = jepit(t - pg.tLalu, 0, 0.1), vx = dt > 0 ? (x.wx - pg.wxLalu) / dt : pg.vxLalu, ax = dt > 0 ? (vx - pg.vxLalu) / dt : 0;
        const pose = hitungPose(R, { aksi: sedangBicara && x.aksi === 'diam' ? 'bicara' : x.aksi, t, arah: x.arah, jalan: x.jalan, fase: x.fase, bicara: sedangBicara ? amp : 0, arahTunjuk: x.posAwal <= 0 ? 1 : -1 });
        const rambut = pg.rambut.langkah(-jepit(ax * 0.0006, -1, 1) * R.h * 0.02 + (pose.bob || 0) * 0.4, dt), tali = pg.tali.langkah(-jepit(vx * 0.0012, -0.6, 0.6), dt), lag = pg.kepala.langkah(-(pose.bob || 0) * 0.5, dt);
        pg.tLalu = t; pg.vxLalu = vx; pg.wxLalu = x.wx;
        gambarTokoh(tx, R, pose, { x: sx, y: sy, skala, wajah, goyangRambut: rambut, tali, lagKepala: lag, arah: x.arah, jalan: x.jalan, t, cermin: x.kucing && x.jalan > 0 && x.arah < 0 });
      } else {
        tx.fillStyle = 'rgba(255,255,255,0.75)'; tx.strokeStyle = '#2E1C24'; tx.lineWidth = 6; const w = tinggi * 0.32;
        tx.beginPath(); tx.roundRect(sx - w / 2, sy - tinggi, w, tinggi, w / 2); tx.fill(); tx.stroke();
        tx.fillStyle = '#2E1C24'; tx.font = `${Math.round(tinggi * 0.07)}px "Lilita One"`; tx.textAlign = 'center'; tx.fillText(P.kitab.tokoh[x.id]?.nama || x.id, sx, sy - tinggi * 0.5);
      }
      const tint = TINT_TOKOH[palet] ?? 0;
      if (tint) { tx.globalCompositeOperation = 'source-atop'; tx.globalAlpha = tint; tx.fillStyle = PALET[palet].w[2]; tx.fillRect(0, 0, W, H);
        const g = tx.createLinearGradient(sx - tinggi * 0.3, 0, sx + tinggi * 0.3, 0); g.addColorStop(0, hexA(PALET[palet].w[3], 0.9)); g.addColorStop(0.35, hexA(PALET[palet].w[3], 0)); tx.globalAlpha = tint * 1.2; tx.fillStyle = g; tx.fillRect(0, 0, W, H);
        tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-over'; }
      c.drawImage(tc, 0, 0);
    }
    // lapisan depan: vinyet gelap bergerak lebih cepat dari latar (rasa kedalaman)
    const off = ((kam.cx * 1.35) % W + W) % W;
    c.save(); const g = c.createLinearGradient(0, H * 0.82, 0, H); g.addColorStop(0, 'rgba(10,8,20,0)'); g.addColorStop(1, 'rgba(10,8,20,0.32)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalAlpha = 0.18; c.fillStyle = '#0D1526'; for (let i = -1; i < 3; i++) { const x0 = i * W * 0.7 - off * 0.7; c.beginPath(); c.ellipse(x0, H * 1.02, W * 0.28, H * 0.07, 0, 0, Math.PI * 2); c.fill(); } c.restore();
  }
  warnaiLayar(c, W, H, palet, t);
  suasana(c, W, H, a.suasana, t, ai);
  const r = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,0.28)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
  // teks kata per kata (area aman: tengah, di atas antarmuka bawah)
  const b = P.rencana.baris.find(x => t >= x.t0 - 0.05 && t <= x.t1 + 0.25);
  if (b && opsi.teks !== false) {
    const grup = potongKata(b.kata), gi = grup.findIndex(g => t < g[g.length - 1].b + 0.02), gg = grup[gi < 0 ? grup.length - 1 : gi];
    const idx = gg.findIndex(k => t >= k.a && t < k.b);
    const pop = 1 + 0.08 * Math.max(0, 1 - (t - gg[0].a) / 0.12);
    teksBesar(c, W, H, gg, idx, H * (W > H ? 0.8 : 0.67), Math.round((W > H ? 70 : 96) * pop));
  }
  // teks frame pertama (2 detik pertama)
  if (t < 2.2 && P.paket.teks_frame_pertama) {
    const al = t < 1.8 ? 1 : 1 - (t - 1.8) / 0.4; c.save(); c.globalAlpha = al;
    teksBesar(c, W, H, String(P.paket.teks_frame_pertama).toUpperCase().split(/\s+/).map(w => ({ w })), -1, H * 0.17, W > H ? 90 : 118); c.restore();
  }
  // pertanyaan penutup (3,5 detik terakhir)
  if (t > P.rencana.dur - 3.8 && P.paket.pertanyaan_penutup) {
    const al = jepit((t - (P.rencana.dur - 3.8)) / 0.3, 0, 1); c.save(); c.globalAlpha = al;
    c.fillStyle = 'rgba(255,255,255,0.94)'; c.strokeStyle = '#2E1C24'; c.lineWidth = 8; const bw = W * 0.86, bh = H * 0.17, bx = (W - bw) / 2, by = H * 0.13;
    c.beginPath(); c.roundRect(bx, by, bw, bh, 40); c.fill(); c.stroke();
    c.fillStyle = '#E63946'; c.font = `${W > H ? 40 : 52}px "Lilita One"`; c.textAlign = 'center'; c.fillText('TULIS DI KOMENTAR 👇', W / 2, by + bh * 0.28);
    c.fillStyle = '#2E1C24'; c.font = `${W > H ? 36 : 48}px "Patrick Hand", sans-serif`; bungkus(c, P.paket.pertanyaan_penutup, W / 2, by + bh * 0.56, bw * 0.9, W > H ? 42 : 54);
    c.restore();
  }
  if (opsi.tanda) { c.save(); c.globalAlpha = 0.6; c.fillStyle = '#fff'; c.font = '34px "Lilita One"'; c.textAlign = 'right'; c.fillText(opsi.tanda, W - 40, 70); c.restore(); }
  c.restore();
  return ai;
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
function gambarLatar(c, P, Lt, kam, kab, tata) {
  const W = P.W, H = P.H;
  if (!Lt) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7CC8F2'); g.addColorStop(0.6, '#F4EBD0'); g.addColorStop(1, '#C9B79C'); c.fillStyle = g; c.fillRect(0, 0, W, H); return; }
  const im = Lt[kab] || Lt.tajam, zb = 1 + (kam.z - 1) * 0.78, par = 0.78; // latar bergerak lebih lambat dari tokoh
  // dunia: x=0 di tengah latar; latar diulang bercermin supaya kamera bebas bergeser
  let cx = kam.cx * par, cy = H / 2 + (kam.cy - H / 2) * par;
  const tampakSetengahH = H / 2 / zb; cy = jepit(cy, tampakSetengahH, H - tampakSetengahH);
  c.save(); c.translate(W / 2, H / 2); c.scale(zb, zb); c.translate(-cx, -cy);
  const w = Lt.w, x0 = -w / 2, kiri = cx - W / 2 / zb, kanan = cx + W / 2 / zb;
  for (let i = Math.floor((kiri - x0) / w) - 1; i <= Math.floor((kanan - x0) / w) + 1; i++) {
    const x = x0 + i * w; if (x + w < kiri - 2 || x > kanan + 2) continue;
    if (Math.abs(i) % 2 === 1) { c.save(); c.translate(x + w, 0); c.scale(-1, 1); c.drawImage(im, 0, 0, w, H); c.restore(); } else c.drawImage(im, x, 0, w, H);
  }
  c.restore();
}

/* ---------- audio campuran ---------- */
export async function campurAudio(P, setelan) {
  const dur = P.rencana.dur, oc = new OfflineAudioContext(2, Math.ceil(SR * dur), SR);
  if (P.audio?.data) { const b = oc.createBuffer(1, P.audio.data.length, SR); b.copyToChannel(P.audio.data, 0); const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start(0); }
  const volM = setelan?.volMusik ?? 0.16, volS = setelan?.volSfx ?? 0.7;
  // musik per rangkaian adegan dengan suasana musik sama, turun saat ada ucapan
  const A = P.paket.adegan; let i = 0;
  while (i < A.length) {
    let j = i; while (j + 1 < A.length && (A[j + 1].musik || 'santai') === (A[i].musik || 'santai')) j++;
    const blob = await idb('mus__' + (A[i].musik || 'santai')) || await idb('mus__santai');
    if (blob) {
      try {
        const buf = await oc.decodeAudioData(await blob.arrayBuffer()), t0 = P.rencana.adegan[i].a, t1 = P.rencana.adegan[j].b;
        const src = oc.createBufferSource(); src.buffer = buf; src.loop = true; const g = oc.createGain(); src.connect(g); g.connect(oc.destination);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(volM, t0 + 0.6);
        for (const b of P.rencana.baris) if (b.t0 >= t0 && b.t1 <= t1) { g.gain.setTargetAtTime(volM * 0.45, Math.max(t0, b.t0 - 0.15), 0.08); g.gain.setTargetAtTime(volM, b.t1 + 0.1, 0.25); }
        g.gain.setValueAtTime(volM, Math.max(t0, t1 - 0.6)); g.gain.linearRampToValueAtTime(0, t1); src.start(t0); src.stop(t1);
      } catch (e) { console.warn('musik', e); }
    }
    i = j + 1;
  }
  for (let ai = 0; ai < A.length; ai++) for (const [k, nama] of (A[ai].sfx || []).entries()) {
    const blob = await idb('sfx__' + nama); if (!blob) continue;
    try { const buf = await oc.decodeAudioData(await blob.arrayBuffer()), s = oc.createBufferSource(), g = oc.createGain(); s.buffer = buf; g.gain.value = volS; s.connect(g); g.connect(oc.destination); s.start(P.rencana.adegan[ai].a + 0.15 + k * 0.5); } catch (e) { }
  }
  return await oc.startRendering();
}

/* ---------- render MP4 per potongan adegan (bisa dilanjutkan) ---------- */
async function tandaPotongan(P, ai, ukuran, fps) {
  const a = P.paket.adegan[ai], br = P.rencana.baris.filter(b => b.a === ai).map(b => [b.oleh, b.teks, +b.t0.toFixed(3), +b.t1.toFixed(3)]);
  const isi = JSON.stringify([VERSI_RENDER, ukuran, fps, a, br, P.rencana.adegan[ai], ai === 0 ? P.paket.teks_frame_pertama : '', ai === P.paket.adegan.length - 1 ? [P.paket.pertanyaan_penutup, P.rencana.dur] : '', P.kunciAset || '']);
  const h = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(isi));
  return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export async function cariCodec(W, H, fps) {
  if (!window.VideoEncoder || !window.Mp4Muxer) return null;
  for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.640032', 'avc1.640033']) { try { const c = { codec, width: W, height: H, bitrate: W * H >= 2e6 ? 9e6 : 5e6, framerate: fps }; if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch { } }
  return null;
}
export async function renderMp4(P, { epId, ukuran = '9:16', fps = 30, setelan, kabar = () => { }, batal = () => false }) {
  const W = P.W, H = P.H, cfg = await cariCodec(W, H, fps);
  const cv = kanvas(W, H), c = cv.getContext('2d');
  if (!cfg) return { gagalCodec: true };
  const A = P.paket.adegan, total = Math.round(P.rencana.dur * fps); let dirender = 0, dilewati = 0;
  for (let ai = 0; ai < A.length; ai++) {
    if (batal()) throw new Error('dibatalkan');
    const f0 = Math.round(P.rencana.adegan[ai].a * fps), f1 = ai === A.length - 1 ? total : Math.round(P.rencana.adegan[ai].b * fps);
    const tanda = await tandaPotongan(P, ai, ukuran, fps), kunci = `seg__${epId}__${ai}`, lama = await idb(kunci);
    if (lama && lama.tanda === tanda && lama.f0 === f0 && lama.f1 === f1 && lama.codec === cfg.codec) { dilewati++; kabar({ ai, persen: f1 / total, lewat: true }); continue; }
    const chunks = []; let galat = null, desc = null;
    const ve = new VideoEncoder({ output: (ch, m) => { const b = new ArrayBuffer(ch.byteLength); ch.copyTo(b); chunks.push({ t: ch.timestamp, d: ch.duration, key: ch.type === 'key', b }); if (m?.decoderConfig?.description && !desc) { const ds = m.decoderConfig.description; desc = ds instanceof ArrayBuffer ? ds.slice(0) : ds.buffer.slice(ds.byteOffset, ds.byteOffset + ds.byteLength); } }, error: e => galat = e });
    ve.configure({ ...cfg, avc: { format: 'avc' } });
    for (let f = f0; f < f1; f++) {
      if (galat) throw galat; if (batal()) { ve.close(); throw new Error('dibatalkan'); }
      gambarBingkai(c, P, f / fps);
      const vf = new VideoFrame(cv, { timestamp: Math.round((f - f0) * 1e6 / fps), duration: Math.round(1e6 / fps) });
      ve.encode(vf, { keyFrame: (f - f0) % 60 === 0 }); vf.close();
      if ((f - f0) % 10 === 0) { kabar({ ai, persen: f / total }); await new Promise(r => setTimeout(r, ve.encodeQueueSize > 8 ? 25 : 0)); }
    }
    await ve.flush(); ve.close(); if (galat) throw galat;
    await idb(kunci, { tanda, f0, f1, codec: cfg.codec, w: W, h: H, desc, chunks }); dirender++;
  }
  // satukan + audio
  kabar({ satukan: true });
  const audio = await campurAudio(P, setelan);
  let acfg = null; if (window.AudioEncoder) { try { const x = { codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 160000 }; if ((await AudioEncoder.isConfigSupported(x)).supported) acfg = x; } catch { } }
  const mux = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H, frameRate: fps }, ...(acfg ? { audio: { codec: 'aac', numberOfChannels: 2, sampleRate: SR } } : {}), fastStart: 'in-memory' });
  let pertama = true;
  for (let ai = 0; ai < A.length; ai++) {
    const s = await idb(`seg__${epId}__${ai}`), off = Math.round(s.f0 * 1e6 / fps);
    for (const ch of s.chunks) { mux.addVideoChunkRaw(new Uint8Array(ch.b), ch.key ? 'key' : 'delta', off + ch.t, ch.d, pertama ? { decoderConfig: { codec: s.codec, codedWidth: s.w, codedHeight: s.h, description: s.desc } } : undefined); pertama = false; }
  }
  if (acfg) {
    let galat = null; const ae = new AudioEncoder({ output: (ch, m) => mux.addAudioChunk(ch, m), error: e => galat = e }); ae.configure(acfg);
    const L = audio.getChannelData(0), Rr = audio.getChannelData(1), N = 1024;
    for (let i = 0; i < audio.length; i += N) { const n = Math.min(N, audio.length - i), data = new Float32Array(n * 2); data.set(L.subarray(i, i + n), 0); data.set(Rr.subarray(i, i + n), n); const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / SR * 1e6), data }); ae.encode(ad); ad.close(); }
    await ae.flush(); if (galat) throw galat;
  }
  mux.finalize();
  return { blob: new Blob([mux.target.buffer], { type: 'video/mp4' }), dirender, dilewati, tanpaSuara: !acfg };
}
/* cadangan untuk browser tanpa WebCodecs: rekam waktu nyata ke WebM */
export async function rekamWebm(P, { setelan, kabar = () => { } }) {
  const W = P.W, H = P.H, cv = kanvas(W, H), c = cv.getContext('2d'), audio = await campurAudio(P, setelan);
  const ac = new AudioContext(), dest = ac.createMediaStreamDestination(), src = ac.createBufferSource(); src.buffer = audio; src.connect(dest);
  const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const tipe = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
  const rec = new MediaRecorder(stream, { mimeType: tipe, videoBitsPerSecond: 8e6 }), pot = []; rec.ondataavailable = e => e.data.size && pot.push(e.data); const henti = new Promise(r => rec.onstop = r);
  rec.start(); src.start(); const t0 = performance.now();
  await new Promise(res => { const step = () => { const t = (performance.now() - t0) / 1000; if (t >= P.rencana.dur) return res(); gambarBingkai(c, P, t); kabar({ persen: t / P.rencana.dur }); requestAnimationFrame(step); }; step(); });
  rec.stop(); await henti; ac.close();
  return { blob: new Blob(pot, { type: tipe || 'video/webm' }), ext: tipe.includes('mp4') ? 'mp4' : 'webm' };
}
