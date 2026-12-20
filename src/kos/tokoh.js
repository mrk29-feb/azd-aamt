/* Studio Kos · tokoh gabungan: kepala komik (raster, wajah ditukar untuk mulut/kedip/ekspresi) + badan komik (raster)
   + lengan dan kaki vektor berwarna sama dengan komik. Kaki dikunci ke lantai saat melangkah (IK), gerak diberi
   percepatan-perlambatan, rambut/kerudung dan tali hoodie ikut bergoyang. Kucing (Pak RT) memakai paket sprite sendiri. */
import { bmp } from './simpan.js';
const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const GARIS = '#2E1C24';
export const mudah = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // easeInOutCubic
const lerp = (a, b, t) => a + (b - a) * t;
const jarak = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

function sampelWarna(d, W, H, x, y, r = 4) {
  const v = [];
  for (let yy = Math.round(y - r); yy <= y + r; yy++) for (let xx = Math.round(x - r); xx <= x + r; xx++) {
    if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const i = (yy * W + xx) * 4; if (d[i + 3] < 200) continue;
    const l = d[i] + d[i + 1] + d[i + 2]; if (l < 150) continue; v.push([l, d[i], d[i + 1], d[i + 2]]);
  }
  if (!v.length) return null; v.sort((a, b) => a[0] - b[0]); const m = v[Math.floor(v.length / 2)];
  return `rgb(${m[1]},${m[2]},${m[3]})`;
}
function lebarDi(d, W, x, y, maks) {
  const a = xx => d[(Math.round(y) * W + Math.round(xx)) * 4 + 3] > 120;
  if (!a(x)) return null; let l = x, r = x; while (l > x - maks && a(l - 1)) l--; while (r < x + maks && a(r + 1)) r++;
  return r - l;
}

/* ---------- persiapan potongan dari pose A ---------- */
export async function siapkanTokoh(id, t, ASET) {
  if (t.jenis === 'kucing') {
    const sp = {}; let ukuran = null;
    for (const k of ['duduk', 'jalan', 'santai', 'sinis', 'kaget']) { const a = ASET[`t:${id}:${k}`]; if (a) { sp[k] = await bmp(a.k); if (!ukuran && sp[k]) ukuran = sp[k]; } }
    if (!ukuran) return null;
    const pakai = sp.duduk || ukuran, c = kanvas(pakai.width, pakai.height); c.getContext('2d').drawImage(pakai, 0, 0);
    const kd = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let atas = c.height, bawah = 0, x0 = c.width, x1 = 0;
    for (let y = 0; y < c.height; y += 3) for (let x = 0; x < c.width; x += 3) if (kd[(y * c.width + x) * 4 + 3] > 100) { atas = Math.min(atas, y); bawah = Math.max(bawah, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    return { id, jenis: 'kucing', sp, w: pakai.width, h: pakai.height, atas, bawah, cx: (x0 + x1) / 2, tinggi: bawah - atas };
  }
  const aPose = ASET[`t:${id}:pose`]; if (!aPose) return null;
  const pose = await bmp(aPose.k); if (!pose) return null;
  const W = pose.width, H = pose.height, c = kanvas(W, H), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(pose, 0, 0);
  const d = x.getImageData(0, 0, W, H).data; let rg = t.rig; if (!rg || !rg.leher) return null;
  if (rigOtomatisLama(rg)) rg = rangkaDariGambar(d, W, H) || rg; // sendi otomatis lama → baca ulang dari gambar (geseran manual tidak disentuh)
  const telapak = cariTelapak(d, W, H, rg);
  const h = rg.bawah - rg.atas, cx = rg.cx, rok = ['rok', 'daster', 'sarung'].includes(t.pakaian); // rok/daster/sarung: kaki diambil dari gambar asli
  const alfa = (xx, yy) => xx >= 0 && yy >= 0 && xx < W && yy < H && d[(yy * W + xx) * 4 + 3] > 90;
  // lebar lengan & kaki
  const tengah = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  // lebar diukur di tengah ruas; bila tidak masuk akal (lengan menempel badan), pakai perbandingan baku
  const G0 = Math.max(2, h * 0.0075);
  // lebar gambar sudah termasuk garis tepinya; tabung vektor menambah garis sendiri, jadi isi tabung dikurangi tebal garis
  const lbr = (p, q, def) => { const m = tengah(p, q), w = lebarDi(d, W, m[0], m[1], h * 0.09); return (w && w > h * 0.03 && w < h * 0.08 ? w : def) - G0 * 1.6; };
  const lenganA = (lbr(rg.bahuL, rg.sikuL, h * 0.052) + lbr(rg.bahuR, rg.sikuR, h * 0.052)) / 2;
  const lenganB = Math.min(lenganA, (lbr(rg.sikuL, rg.pglL, h * 0.046) + lbr(rg.sikuR, rg.pglR, h * 0.046)) / 2);
  const paha = (lbr(rg.pinggulL, rg.lututL, h * 0.072) + lbr(rg.pinggulR, rg.lututR, h * 0.072)) / 2;
  const betis = Math.min(paha, (lbr(rg.lututL, rg.mataL, h * 0.064) + lbr(rg.lututR, rg.mataR, h * 0.064)) / 2);
  const warna = {
    lenganA: sampelWarna(d, W, H, ...tengah(rg.bahuL, rg.sikuL)) || sampelWarna(d, W, H, ...tengah(rg.bahuR, rg.sikuR)) || '#E8A47C',
    lenganB: sampelWarna(d, W, H, ...tengah(rg.sikuL, rg.pglL)) || '#E8A47C',
    paha: sampelWarna(d, W, H, ...tengah(rg.pinggulL, rg.lututL)) || '#394C6A',
    betis: sampelWarna(d, W, H, ...tengah(rg.lututL, rg.mataL)) || '#394C6A'
  };
  // lengan baju: warna dekat bahu berbeda dari kulit lengan bawah → bagian atas lengan digambar sebagai lengan baju sampai ujungnya
  const beda = (a, b2) => { if (!a || !b2) return 0; const p = a.match(/\d+/g).map(Number), q = b2.match(/\d+/g).map(Number); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  let ujungBaju = 0, warnaBaju = null;
  { const kulit = warna.lenganB, contoh = f => { const v = []; for (const [bh, sk] of [[rg.bahuL, rg.sikuL], [rg.bahuR, rg.sikuR]]) { const c2 = sampelWarna(d, W, H, lerp(bh[0], sk[0], f), lerp(bh[1], sk[1], f), 3); if (c2) v.push(c2); } return v[0]; };
    const awal = contoh(0.12);
    if (awal && beda(awal, kulit) > 70) { warnaBaju = awal; ujungBaju = 1; for (let f = 0.15; f <= 1.0; f += 0.05) { const c2 = contoh(f); if (c2 && beda(c2, kulit) < 45) { ujungBaju = f; break; } } }
    if (ujungBaju >= 0.98 && beda(warna.lenganA, kulit) > 70) ujungBaju = 1; // lengan panjang: seluruh lengan atas berwarna baju
  }
  // garis batas badan per baris: celah dengan lengan, atau garis bantu dari bahu ke pergelangan
  const bahuY = (rg.bahuL[1] + rg.bahuR[1]) / 2, pglY = (rg.pglL[1] + rg.pglR[1]) / 2, pinggulY = (rg.pinggulL[1] + rg.pinggulR[1]) / 2, mataY = (rg.mataL[1] + rg.mataR[1]) / 2;
  const leherY = rg.leher[1], bawahBadan = rok ? mataY - h * 0.012 : pinggulY + h * 0.045;
  const garisBantu = (sisi, y) => { const b = sisi < 0 ? rg.bahuL : rg.bahuR, p = sisi < 0 ? rg.pglL : rg.pglR, f = Math.max(0, Math.min(1, (y - b[1]) / (p[1] - b[1]))); return lerp(b[0], p[0], f) - sisi * lenganA * 0.55 * lerp(1, 0.7, f); };
  const tR = h * 0.06, topeng = new Uint8Array(W * H); // topeng: piksel tangan & barang bawaan, dibuang dari badan supaya tidak dobel
  /* tangan + barang yang dipegang: kotak di bawah pergelangan, sisi badan dibuang, lalu hanya piksel yang menyambung
     ke telapak tangan yang dipakai (barang bawaan ikut, potongan celana/rok tidak) */
  const tangan = s => {
    const p = s < 0 ? rg.pglL : rg.pglR, pusat = [p[0] + s * tR * 0.1, p[1] + tR * 0.75], R2 = tR * 2.6;
    const ox = Math.round(pusat[0] - R2), oy = Math.round(p[1] - tR * 0.15), kw = Math.round(R2 * 2), kh = Math.round(R2 * 2.2);
    const k = kanvas(kw, kh), kx = k.getContext('2d', { willReadFrequently: true }); kx.drawImage(pose, ox, oy, kw, kh, 0, 0, kw, kh);
    kx.globalCompositeOperation = 'destination-out'; kx.fillStyle = '#000';
    const batas = pusat[0] - ox - s * tR * 0.62; if (s < 0) kx.fillRect(batas, 0, kw, kh); else kx.fillRect(0, 0, batas, kh);
    kx.globalCompositeOperation = 'source-over';
    const id = kx.getImageData(0, 0, kw, kh), dd = id.data, tanda = new Uint8Array(kw * kh), sx = Math.round(pusat[0] - ox), sy = Math.round(pusat[1] - oy), tumpuk = [];
    // mulai dari piksel buram terdekat ke tengah telapak
    let mulai = -1; for (let r = 0; r < tR && mulai < 0; r += 2) for (let a = 0; a < 16 && mulai < 0; a++) { const xx = Math.round(sx + Math.cos(a * Math.PI / 8) * r), yy = Math.round(sy + Math.sin(a * Math.PI / 8) * r); if (xx >= 0 && yy >= 0 && xx < kw && yy < kh && dd[(yy * kw + xx) * 4 + 3] > 60) mulai = yy * kw + xx; }
    if (mulai >= 0) { tumpuk.push(mulai); tanda[mulai] = 1; while (tumpuk.length) { const q = tumpuk.pop(), xx = q % kw, yy = (q - xx) / kw; for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = xx + ex, ny = yy + ey; if (nx < 0 || ny < 0 || nx >= kw || ny >= kh) continue; const n = ny * kw + nx; if (tanda[n] || dd[n * 4 + 3] <= 25) continue; tanda[n] = 1; tumpuk.push(n); } } }
    for (let i = 0; i < kw * kh; i++) { const ex = ((i % kw) - sx) / R2, ey = (Math.floor(i / kw) - sy - tR * 0.4) / (R2 * 1.05); if (ex * ex + ey * ey > 1) tanda[i] = 0; if (!tanda[i]) dd[i * 4 + 3] = 0; else { const xx = ox + (i % kw), yy = oy + Math.floor(i / kw); if (xx >= 0 && yy >= 0 && xx < W && yy < H) topeng[yy * W + xx] = 1; } }
    // dibatasi elips besar di sekitar telapak (barang bawaan muat, bagian badan yang jauh tidak)
    kx.putImageData(id, 0, 0);
    return { c: k, ox, oy, poros: p };
  };
  const tL = tangan(-1), tRk = tangan(1);
  const kakiX0 = Math.min(rg.lututL[0], rg.mataL[0]) - h * 0.07, kakiX1 = Math.max(rg.lututR[0], rg.mataR[0]) + h * 0.07;
  const tc = kanvas(W, H), tx = tc.getContext('2d'), td = tx.createImageData(W, H);
  const y0 = Math.round(leherY - h * 0.02), y1 = Math.round(bawahBadan);
  for (let yy = Math.max(0, y0); yy < Math.min(H, y1); yy++) {
    let kiri, kanan;
    if (yy < bahuY) { kiri = rg.bahuL[0] - lenganA * 0.15; kanan = rg.bahuR[0] + lenganA * 0.15; }
    else {
      let gl = Math.round(cx); while (gl > 0 && alfa(gl - 1, yy)) gl--;
      let gr = Math.round(cx); while (gr < W - 1 && alfa(gr + 1, yy)) gr++;
      if (yy < pglY + h * 0.05 && !rok) { kiri = Math.max(gl, garisBantu(-1, yy)); kanan = Math.min(gr, garisBantu(1, yy)); }
      else if (rok && yy < pglY + h * 0.13) { kiri = Math.max(gl, garisBantu(-1, yy)); kanan = Math.min(gr, garisBantu(1, yy)); }
      else if (rok) { // di bawah rok kaki terpisah (celah di tengah): ambil semua piksel di jendela kaki, bukan hanya yang menyambung ke tengah
        kiri = gl; kanan = gr;
        for (let xx = Math.max(0, Math.floor(kakiX0)); xx < Math.min(W, Math.ceil(kakiX1)); xx++) if (alfa(xx, yy)) { kiri = Math.min(kiri, xx); break; }
        for (let xx = Math.min(W - 1, Math.ceil(kakiX1)); xx > Math.max(0, Math.floor(kakiX0)); xx--) if (alfa(xx, yy)) { kanan = Math.max(kanan, xx); break; }
      }
      else { kiri = gl; kanan = gr; }
    }
    for (let xx = Math.max(0, Math.floor(kiri)); xx <= Math.min(W - 1, Math.ceil(kanan)); xx++) {
      if (topeng[yy * W + xx]) continue;
      const i = (yy * W + xx) * 4; td.data[i] = d[i]; td.data[i + 1] = d[i + 1]; td.data[i + 2] = d[i + 2];
      let a = d[i + 3]; const mulaiPudar = pinggulY + h * 0.022; if (!rok && yy > mulaiPudar) a *= Math.max(0, 1 - (yy - mulaiPudar) / (h * 0.02)); td.data[i + 3] = a;
    }
  }
  tx.putImageData(td, 0, 0);
  const potong = (src, x0, y0, w, hh) => { const k = kanvas(w, hh); k.getContext('2d').drawImage(src, x0, y0, w, hh, 0, 0, w, hh); return k; };
  const badan = { c: potong(tc, 0, y0, W, y1 - y0), x: 0, y: y0 };
  // sepatu raster
  const ambilBulat = (pusat, r, src) => { const k = kanvas(r * 2, r * 2), kx = k.getContext('2d'); kx.beginPath(); kx.arc(r, r, r, 0, Math.PI * 2); kx.clip(); kx.drawImage(src, pusat[0] - r, pusat[1] - r, r * 2, r * 2, 0, 0, r * 2, r * 2); return k; };
  const sepatu = s => { const p = s < 0 ? rg.mataL : rg.mataR, x0 = s < 0 ? Math.max(0, p[0] - h * 0.11) : Math.round(cx), x1 = s < 0 ? Math.round(cx) : Math.min(W, p[0] + h * 0.11), yA = Math.round(p[1] - h * 0.015), yB = Math.min(H, Math.round(rg.bawah + 4)); return { c: potong(pose, x0, yA, x1 - x0, yB - yA), x: x0, y: yA, poros: p }; };
  // kepala per wajah (geser sesuai cek posisi kepala)
  let lebarKepala = 0; for (let yy = Math.round(rg.atas); yy < leherY; yy += 3) { let l = -1, r = -1; for (let xx = 0; xx < W; xx += 2) if (alfa(xx, yy)) { if (l < 0) l = xx; r = xx; } if (l >= 0) lebarKepala = Math.max(lebarKepala, r - l); }
  const kx0 = Math.max(0, Math.round(cx - lebarKepala * 0.62)), kw = Math.min(W - kx0, Math.round(lebarKepala * 1.24)), ky0 = Math.max(0, Math.round(rg.atas - h * 0.02)), kh = Math.round(leherY + h * 0.035 - ky0);
  const kepala = {};
  for (const f of ['pose', 'biasa', 'setengah', 'lebar', 'merem', 'kaget', 'curiga', 'senang']) {
    const a = ASET[`t:${id}:${f}`]; if (!a) continue; const im = await bmp(a.k); if (!im) continue;
    const dx = a.cek?.dx || 0, dy = a.cek?.dy || 0, k = kanvas(kw, kh), kk = k.getContext('2d');
    kk.drawImage(im, -kx0 + dx, -ky0 + dy, W, H);
    const g = kk.createLinearGradient(0, kh - h * 0.035, 0, kh); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    kk.globalCompositeOperation = 'destination-in'; kk.fillStyle = g; kk.fillRect(0, 0, kw, kh);
    kepala[f === 'pose' ? 'biasa_pose' : f] = k;
  }
  if (!kepala.biasa) kepala.biasa = kepala.biasa_pose;
  return {
    id, jenis: 'manusia', rok, tali: !!t.tali, W, H, h, cx, rg, warna, telapak, ujungBaju, warnaBaju, lebar: { lenganA, lenganB, paha, betis }, garis: Math.max(2, h * 0.0075),
    badan, kepala, kx: kx0, ky: ky0, tanganL: tL, tanganR: tRk, sepatuL: sepatu(-1), sepatuR: sepatu(1),
    panjang: lenganWajar(h, (jarak(rg.bahuL, rg.sikuL) + jarak(rg.bahuR, rg.sikuR)) / 2, (jarak(rg.sikuL, rg.pglL) + jarak(rg.sikuR, rg.pglR)) / 2, { paha: (jarak(rg.pinggulL, rg.lututL) + jarak(rg.pinggulR, rg.lututR)) / 2, betis: (jarak(rg.lututL, rg.mataL) + jarak(rg.lututR, rg.mataR)) / 2 }),
    istirahat: { L: Math.atan2(rg.sikuL[0] - rg.bahuL[0], rg.sikuL[1] - rg.bahuL[1]), R: Math.atan2(rg.sikuR[0] - rg.bahuR[0], rg.sikuR[1] - rg.bahuR[1]), bL: Math.atan2(rg.pglL[0] - rg.sikuL[0], rg.pglL[1] - rg.sikuL[1]), bR: Math.atan2(rg.pglR[0] - rg.sikuR[0], rg.pglR[1] - rg.sikuR[1]) }
  };
}

/* panjang lengan dikunci ke proporsi tokoh (bahu sampai pergelangan paling panjang 32% tinggi), supaya titik sendi
   yang kurang tepat tidak membuat lengan memanjang seperti karet saat menunjuk */
function lenganWajar(h, atas, bawah, lain) {
  const maks = h * 0.32, tot = atas + bawah, f = tot > maks ? maks / tot : 1;
  return Object.assign({ atas: atas * f, bawah: bawah * f }, lain);
}
/* ---------- pose ---------- */
/* sudut diukur dari arah bawah (0 = lurus ke bawah), positif = ke arah +x layar */
const ujung = (p, sudut, L) => [p[0] + Math.sin(sudut) * L, p[1] + Math.cos(sudut) * L];
function ik(akar, target, L1, L2, tekuk) {
  const dx = target[0] - akar[0], dy = target[1] - akar[1]; let D = Math.hypot(dx, dy); D = Math.min(D, L1 + L2 - 0.01);
  const dasar = Math.atan2(dx, dy), a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))));
  const s1 = dasar + tekuk * a, siku = ujung(akar, s1, L1);
  return { s1, s2: Math.atan2(target[0] - siku[0], target[1] - siku[1]), siku };
}
/* pegas sederhana untuk gerak susulan */
export class Pegas { constructor(k = 60, r = 9) { this.k = k; this.r = r; this.x = 0; this.v = 0; } langkah(target, dt) { const a = -this.k * (this.x - target) - this.r * this.v; this.v += a * dt; this.x += this.v * dt; return this.x; } }

/* pose dasar dari aksi + waktu. Kembalikan objek pose dalam satuan piksel rig. */
export function hitungPose(R, o) {
  const { aksi = 'diam', t = 0, arah = 1, jalan = 0, bicara = 0 } = o;
  const h = R.h, P = { bob: 0, miring: 0, kepalaMiring: 0, bukaL: 0, bukaR: 0, sikuL: 0, sikuR: 0, kakiL: null, kakiR: null, angkat: 0 };
  P.bob = Math.sin(t * 2 * Math.PI / 3.2) * h * 0.004; // napas
  if (jalan > 0) {
    // siklus langkah dengan kaki terkunci: posisi kaki relatif pinggul bergerak lurus saat menapak
    const S = h * 0.11, fase = o.fase || 0, kaki = (f) => {
      f = ((f % 1) + 1) % 1;
      if (f < 0.5) { const u = f / 0.5; return { x: arah * lerp(S / 2, -S / 2, u), y: 0 }; }
      const u = (f - 0.5) / 0.5, e = mudah(u); return { x: arah * lerp(-S / 2, S / 2, e), y: -Math.sin(u * Math.PI) * h * 0.035 };
    };
    P.kakiL = kaki(fase); P.kakiR = kaki(fase + 0.5);
    P.bob = -Math.abs(Math.cos(fase * 2 * Math.PI)) * h * 0.012 * jalan + h * 0.006 * jalan;
    P.miring = arah * 2.5 * jalan * Math.PI / 180;
    const ayun = Math.sin(fase * 2 * Math.PI) * 0.32 * jalan;
    P.ayunL = ayun * arah; P.ayunR = -ayun * arah; P.sikuL = 0.18; P.sikuR = -0.18;
  }
  if (jalan <= 0 && aksi !== 'angkat_tangan' && aksi !== 'lompat') { // diam santai: siku sedikit menekuk, lengan sedikit menjauh, berayun pelan (beda tiap tokoh)
    let x = 0; for (const ch of String(R.id || '')) x = (x * 31 + ch.charCodeAt(0)) | 0; const ph = (x & 255) / 40, var1 = ((x >> 8) & 255) / 255;
    const ay = Math.sin(t * 0.55 + ph) * 0.035;
    P.bukaL += 0.07 + var1 * 0.05 + ay; P.bukaR += 0.07 + (1 - var1) * 0.05 - ay;
    P.sikuL += 0.2 + var1 * 0.12; P.sikuR -= 0.2 + (1 - var1) * 0.12;
  }
  if (aksi === 'tunjuk') { // tinggi tunjukan dibatasi ruang ke tokoh sebelah, supaya lengan tidak menembus tokoh lain
    const s = o.arahTunjuk || arah, ruang = o.ruang ?? 9, L = (R.panjang?.atas || h * 0.15) + (R.panjang?.bawah || h * 0.15);
    const boleh = Math.max(0, ruang * h - h * 0.17 - h * 0.1), buka = Math.max(0.45, Math.min(1.2, Math.asin(Math.min(1, boleh / L))));
    if (s > 0) { P.bukaR = buka; P.sikuR = -0.25; } else { P.bukaL = buka; P.sikuL = 0.25; } }
  if (aksi === 'angkat_tangan' || aksi === 'lompat') { P.bukaL = 2.4; P.bukaR = 2.4; P.sikuL = -0.4; P.sikuR = 0.4; }
  if (aksi === 'lompat') { const u = (t % 1.2) / 1.2; P.angkat = Math.max(0, Math.sin(u * Math.PI * 1.0)) * h * 0.12; P.kakiL = { x: -h * 0.02, y: -h * 0.06 }; P.kakiR = { x: h * 0.02, y: -h * 0.06 }; }
  if (aksi === 'mengintip') { P.miring = (o.arahTunjuk || arah) * 10 * Math.PI / 180; P.kepalaMiring = (o.arahTunjuk || arah) * 6 * Math.PI / 180; }
  if (aksi === 'bicara' || bicara > 0) { const g = Math.min(0.6, bicara) * 0.3; P.bukaR += g * (0.7 + 0.3 * Math.sin(t * 1.4)); P.sikuR -= g * 0.6; P.kepalaMiring += Math.sin(t * 1.1) * 0.015 * (bicara > 0 ? 1 : 0); P.bob += Math.sin(t * 1.7) * R.h * 0.002 * (bicara > 0 ? 1 : 0); } // gerak bicara pelan dan halus
  return P;
}
export function campurPose(a, b, u) {
  const out = {}; for (const k in b) { const va = a[k], vb = b[k]; if (vb && typeof vb === 'object') out[k] = va && typeof va === 'object' ? { x: lerp(va.x, vb.x, u), y: lerp(va.y, vb.y, u) } : vb; else out[k] = lerp(va ?? 0, vb ?? 0, u); } return out;
}

/* ---------- gambar ---------- */
function anggota(c, ruas, garis) { // ruas: [[p,q,w1,w2,warna],...] digaris dulu semua, lalu diisi, supaya sambungan siku/lutut mulus
  for (const r of ruas) tabung(c, ...r, garis, 'garis');
  for (const r of ruas) tabung(c, ...r, garis, 'isi');
}
function tabung(c, p, q, w1, w2, warna, garis, mode = 'keduanya') {
  const sudut = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(sudut), ny = Math.cos(sudut);
  const jalur = () => { c.beginPath(); c.moveTo(p[0] + nx * w1 / 2, p[1] + ny * w1 / 2); c.lineTo(q[0] + nx * w2 / 2, q[1] + ny * w2 / 2); c.arc(q[0], q[1], w2 / 2, sudut + Math.PI / 2, sudut - Math.PI / 2, true); c.lineTo(p[0] - nx * w1 / 2, p[1] - ny * w1 / 2); c.arc(p[0], p[1], w1 / 2, sudut - Math.PI / 2, sudut + Math.PI / 2, true); c.closePath(); };
  jalur(); if (mode !== 'isi') { c.lineWidth = garis * 2; c.strokeStyle = GARIS; c.lineJoin = 'round'; c.stroke(); } if (mode !== 'garis') { c.fillStyle = warna; c.fill(); }
}
function gambarRaster(c, img, poros, posisi, sudut, ox, oy) {
  c.save(); c.translate(posisi[0], posisi[1]); c.rotate(sudut); c.drawImage(img, ox - poros[0], oy - poros[1]); c.restore();
}
/* kepala dengan rambut bergoyang: digambar per lajur, geseran mengecil ke bawah */
function gambarKepala(c, k, x, y, goyang) {
  if (Math.abs(goyang) < 0.6) { c.drawImage(k, x, y); return; }
  const n = 12, hh = k.height, lj = Math.ceil(hh / n);
  // lajur digambar dari bawah ke atas dan saling menumpuk 3 px supaya tidak ada garis sambungan
  for (let i = n - 1; i >= 0; i--) { const sy = i * lj, f = 1 - sy / hh, dx = goyang * f * f, tg = Math.min(lj + 3, hh - sy); c.drawImage(k, 0, sy, k.width, tg, x + dx, y + sy, k.width, tg); }
}
/* gambar tokoh manusia. Titik acuan (posisi) = tengah telapak kaki di lantai, skala = tinggi layar / tinggi rig */
export function gambarTokoh(c, R, P, opsi) {
  if (!R) return;
  const { x, y, skala, cermin = false, wajah = 'biasa', goyangRambut = 0, tali = 0, lagKepala = 0 } = opsi;
  if (R.jenis === 'kucing') return gambarKucing(c, R, P, opsi);
  c.save(); c.translate(x, y - (P.angkat || 0) * skala); c.scale(skala * (cermin ? -1 : 1), skala); c.translate(-R.cx, -(R.telapak ?? R.rg.bawah));
  const rg = R.rg, L = R.lebar, G = R.garis, bob = P.bob || 0;
  // titik badan setelah napas/langkah dan kemiringan (poros di pinggul)
  const pinggulY = (rg.pinggulL[1] + rg.pinggulR[1]) / 2, poros = [R.cx, pinggulY];
  const putar = (p) => { const dx = p[0] - poros[0], dy = p[1] - poros[1], co = Math.cos(P.miring || 0), si = Math.sin(P.miring || 0); return [poros[0] + dx * co - dy * si, poros[1] + dx * si + dy * co + bob]; };
  // kaki
  const kaki = (sisi) => {
    const hip = putar(sisi < 0 ? rg.pinggulL : rg.pinggulR), matakaki = sisi < 0 ? rg.mataL : rg.mataR, kk = sisi < 0 ? P.kakiL : P.kakiR;
    const target = kk ? [matakaki[0] + kk.x, matakaki[1] + kk.y] : matakaki;
    const s = ik(hip, target, R.panjang.paha, R.panjang.betis, (opsi.arah || 1));
    const ujungK = ujung(s.siku, s.s2, R.panjang.betis);
    return { hip, lutut: s.siku, ujungK, sudutBetis: s.s2 };
  };
  const kL = kaki(-1), kR = kaki(1);
  if (!R.rok) {
    for (const k of [kL, kR]) anggota(c, [[k.hip, k.lutut, L.paha, L.paha * 0.95, R.warna.paha], [k.lutut, k.ujungK, L.paha * 0.95, L.betis, R.warna.betis]], G);
  }
  for (const [k, sp, s] of [[kL, R.sepatuL, -1], [kR, R.sepatuR, 1]]) {
    const istirahat = Math.atan2((s < 0 ? rg.mataL : rg.mataR)[0] - (s < 0 ? rg.lututL : rg.lututR)[0], (s < 0 ? rg.mataL : rg.mataR)[1] - (s < 0 ? rg.lututL : rg.lututR)[1]);
    const pos = R.rok ? [sp.poros[0] + ((s < 0 ? P.kakiL : P.kakiR)?.x || 0), sp.poros[1] + ((s < 0 ? P.kakiL : P.kakiR)?.y || 0)] : k.ujungK;
    gambarRaster(c, sp.c, sp.poros, pos, R.rok ? 0 : -(k.sudutBetis - istirahat) * 0.6, sp.x, sp.y);
  }
  // badan
  c.save(); c.translate(0, bob); c.translate(poros[0], poros[1]); c.rotate(P.miring || 0);
  if (R.rok && (P.kakiL || P.kakiR)) { const sw = ((P.kakiL?.x || 0) - (P.kakiR?.x || 0)) / R.h * 0.35; c.transform(1, 0, sw, 1, 0, 0); }
  c.translate(-poros[0], -poros[1]); c.drawImage(R.badan.c, R.badan.x, R.badan.y);
  if (R.tali) {
    const ly = rg.leher[1] + R.h * 0.045, pj = R.h * 0.075;
    for (const s of [-1, 1]) { const ax = R.cx + s * R.h * 0.032, sud = tali * 0.5 + s * 0.04, bx = ax + Math.sin(sud) * pj, by = ly + Math.cos(sud) * pj;
      c.lineCap = 'round'; c.strokeStyle = GARIS; c.lineWidth = G * 2.6; c.beginPath(); c.moveTo(ax, ly); c.lineTo(bx, by); c.stroke(); c.strokeStyle = '#F7E9D2'; c.lineWidth = G * 1.1; c.stroke();
      c.fillStyle = GARIS; c.beginPath(); c.arc(bx, by, G * 1.5, 0, Math.PI * 2); c.fill(); }
  }
  c.restore();
  // lengan
  for (const s of [-1, 1]) {
    const bahu = putar(s < 0 ? rg.bahuL : rg.bahuR), ist = s < 0 ? R.istirahat.L : R.istirahat.R, istB = s < 0 ? R.istirahat.bL : R.istirahat.bR;
    const buka = (s < 0 ? P.bukaL : P.bukaR) || 0, ayun = (s < 0 ? P.ayunL : P.ayunR) || 0, sk = (s < 0 ? P.sikuL : P.sikuR) || 0;
    const sA = ist + s * buka + ayun + (P.miring || 0), siku = ujung(bahu, sA, R.panjang.atas), sB = sA + (istB - ist) + sk;
    const pgl = ujung(siku, sB, R.panjang.bawah);
    if (R.warnaBaju && R.ujungBaju > 0.05 && R.ujungBaju < 0.98) { // lengan baju: kulit dulu, lalu lengan baju sedikit lebih lebar di atasnya, dengan garis ujung lengan baju
      const ub = R.ujungBaju, pS = ub < 1 ? [lerp(bahu[0], siku[0], ub), lerp(bahu[1], siku[1], ub)] : siku, wB = L.lenganA * 1.12;
      const ruas = [[bahu, siku, L.lenganA * 0.92, L.lenganA * 0.88, R.warna.lenganB], [siku, pgl, L.lenganA * 0.88, L.lenganB, R.warna.lenganB], [bahu, pS, wB, wB * 0.98, R.warnaBaju]];
      anggota(c, ruas, G);
      { const sd = Math.atan2(siku[1] - bahu[1], siku[0] - bahu[0]), nx = -Math.sin(sd) * wB / 2, ny = Math.cos(sd) * wB / 2; c.strokeStyle = GARIS; c.lineWidth = G * 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(pS[0] + nx, pS[1] + ny); c.lineTo(pS[0] - nx, pS[1] - ny); c.stroke(); }
    } else anggota(c, [[bahu, siku, L.lenganA, L.lenganA * 0.97, R.warna.lenganA], [siku, pgl, L.lenganA * 0.97, L.lenganB, R.warna.lenganB]], G);
    const tg = s < 0 ? R.tanganL : R.tanganR;
    c.save(); c.translate(pgl[0], pgl[1]); c.rotate(-(sB - istB)); c.drawImage(tg.c, tg.ox - tg.poros[0], tg.oy - tg.poros[1]); c.restore();
  }
  // kepala
  const leher = putar(rg.leher), k = R.kepala[wajah] || R.kepala.biasa;
  if (k) {
    c.save(); c.translate(leher[0], leher[1] + lagKepala); c.rotate((P.kepalaMiring || 0) + (P.miring || 0) * 0.5); c.translate(-rg.leher[0], -rg.leher[1]);
    gambarKepala(c, k, R.kx, R.ky, goyangRambut); c.restore();
  }
  c.restore();
}
function gambarKucing(c, R, P, opsi) {
  const { x, y, skala, cermin = false, wajah = 'santai', jalan = 0, t = 0 } = opsi;
  const pilih = jalan > 0 && R.sp.jalan ? 'jalan' : (R.sp[wajah] ? wajah : R.sp.duduk ? 'duduk' : Object.keys(R.sp)[0]);
  const im = R.sp[pilih]; if (!im) return;
  const napas = 1 + Math.sin(t * 2 * Math.PI / 2.6) * 0.012, lompat = jalan > 0 ? Math.abs(Math.sin(t * Math.PI * 3)) * R.tinggi * 0.03 : 0;
  c.save(); c.translate(x, y - lompat * skala); c.scale(skala * (cermin ? -1 : 1) * (2 - napas), skala * napas);
  c.drawImage(im, -R.cx, -R.bawah); c.restore();
}
/* tinggi tokoh dalam piksel rig (untuk skala) */
export const tinggiRig = R => R ? (R.jenis === 'kucing' ? R.tinggi : R.h) : 1;

/* ---------- sendi otomatis dari gambar pose A ----------
   v1.1.8: titik sendi dibaca dari bentuk tokoh itu sendiri (bukan perbandingan baku dari Dodo), supaya tokoh anak atau
   tokoh berkepala besar mendapat lengan yang panjangnya sesuai gambarnya. Lengan dikenali sebagai bagian terluar yang
   terpisah dari badan di tiap baris; ujung bawahnya = ujung telapak. */
export function rangkaDariGambar(d, W, H) {
  const A = (x, y) => d[(y * W + x) * 4 + 3] > 100;
  let t = H, b = -1, x0 = W, x1 = -1;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (A(x, y)) { if (y < t) t = y; if (y > b) b = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
  if (b < 0) return null;
  const h = b - t, gapMin = Math.max(2, h * 0.004);
  const runs = y => { const out = []; let s = -1, e = -1; for (let x = Math.max(0, x0 - 2); x <= Math.min(W - 1, x1 + 2); x++) if (A(x, y)) { if (s < 0) s = x; else if (x - e - 1 > gapMin) { out.push([s, e]); s = x; } e = x; } if (s >= 0) out.push([s, e]); return out.filter(r => r[1] - r[0] > 2); };
  const Y = f => Math.round(t + f * h);
  let sx = 0, n = 0; for (let y = Y(0.55); y < Y(0.75); y += 4) for (let x = x0; x <= x1; x += 2) if (A(x, y)) { sx += x; n++; }
  const cx = n ? sx / n : (x0 + x1) / 2;
  const lebar = y => { const r = runs(y); return r.length ? r[r.length - 1][1] - r[0][0] : 0; };
  let leherY = Y(0.3375), min = Infinity, maksKepala = 0;
  for (let y = Y(0.1); y < Y(0.25); y += 3) maksKepala = Math.max(maksKepala, lebar(y));
  for (let y = Y(0.25); y < Y(0.45); y += 3) { const l = lebar(y); if (l < min) { min = l; if (l < maksKepala * 0.7) leherY = y; } }
  // bahu: baris pertama di bawah leher yang jauh lebih lebar dari leher
  let bahuY = leherY + h * 0.06; for (let y = leherY; y < leherY + h * 0.15; y += 2) if (lebar(y) > Math.max(min * 1.7, h * 0.16)) { bahuY = y; break; }
  const sisi = s => {
    // baris-baris di mana bagian terluar sisi ini terpisah dari badan (lengan menggantung sedikit menjauh)
    const pisah = [];
    for (let y = Math.round(bahuY + h * 0.06); y < Y(0.86); y += 2) { const r = runs(y); if (r.length < 2) continue; const luar = s < 0 ? r[0] : r[r.length - 1]; if ((s < 0 ? luar[1] < cx - h * 0.03 : luar[0] > cx + h * 0.03) && luar[1] - luar[0] < h * 0.13) pisah.push({ y, r: luar }); }
    if (pisah.length < 8) return null;
    // ambil blok terpanjang yang menyambung (abaikan rok/kaki yang terpisah di bawah)
    let blok = [], cur = [pisah[0]]; for (let i = 1; i < pisah.length; i++) { if (pisah[i].y - pisah[i - 1].y <= 6) cur.push(pisah[i]); else { if (cur.length > blok.length) blok = cur; cur = [pisah[i]]; } } if (cur.length > blok.length) blok = cur;
    if (blok.length < 8 || blok[0].y > bahuY + h * 0.25) return null;
    const lebarLengan = blok.slice(0, Math.max(3, Math.floor(blok.length * 0.4))).map(p => p.r[1] - p.r[0]).sort((a, c) => a - c)[Math.floor(blok.length * 0.2)] || h * 0.05;
    const bawahTangan = blok[blok.length - 1].y, pglY = bawahTangan - Math.max(lebarLengan * 1.25, h * 0.045);
    const di = y => { const p = blok.reduce((m, q) => Math.abs(q.y - y) < Math.abs(m.y - y) ? q : m, blok[0]); return (p.r[0] + p.r[1]) / 2; };
    const pgl = [di(pglY), pglY];
    const rBahu = runs(Math.round(bahuY + lebarLengan * 0.6)), tepi = rBahu.length ? (s < 0 ? rBahu[0][0] : rBahu[rBahu.length - 1][1]) : pgl[0] + s * lebarLengan * 0.2;
    const bahu = [tepi - s * lebarLengan * 0.6, bahuY + lebarLengan * 0.45];
    const sikuY = (bahu[1] + pgl[1]) / 2, siku = [blok[0].y <= sikuY ? di(sikuY) : (bahu[0] + pgl[0]) / 2, sikuY];
    return { bahu, siku, pgl, lebarLengan };
  };
  const L = sisi(-1), R = sisi(1);
  if (!L || !R) return null;
  // kaki: pusat tiap sepatu di dekat dasar; lutut dari dua kaki yang terpisah bila terlihat
  const kakiDi = (y, def) => { const r = runs(y).filter(q => q[1] > cx - h * 0.2 && q[0] < cx + h * 0.2); if (r.length >= 2) return [(r[0][0] + r[0][1]) / 2, (r[r.length - 1][0] + r[r.length - 1][1]) / 2]; return def; };
  const [mxL, mxR] = kakiDi(Y(0.9), [cx - h * 0.077, cx + h * 0.077]), [lxL, lxR] = kakiDi(Y(0.8), [(cx - h * 0.054 + mxL) / 2, (cx + h * 0.054 + mxR) / 2]);
  return {
    cx, atas: t, bawah: b, leher: [cx, leherY], otomatis: 2,
    bahuL: L.bahu, bahuR: R.bahu, sikuL: L.siku, sikuR: R.siku, pglL: L.pgl, pglR: R.pgl,
    pinggulL: [cx - h * 0.054, Y(0.687)], pinggulR: [cx + h * 0.054, Y(0.687)], lututL: [lxL, Y(0.8)], lututR: [lxR, Y(0.8)], mataL: [mxL, Y(0.917)], mataR: [mxR, Y(0.917)]
  };
}
/* apakah rig ini hasil hitungan otomatis lama (perbandingan baku), bukan geseran tangan Bapak */
export function rigOtomatisLama(rg) {
  if (!rg || rg.otomatis || rg.manual || !rg.bahuL) return false; const h = rg.bawah - rg.atas;
  const dekat = (p, fx, fy) => Math.abs(p[0] - (rg.cx + fx * h)) < 2 && Math.abs(p[1] - (rg.atas + fy * h)) < 2;
  return dekat(rg.bahuL, -0.124, 0.412) && dekat(rg.pglR, 0.157, 0.646) && dekat(rg.lututL, -0.069, 0.8);
}
/* garis telapak: baris terbawah yang benar-benar sepatu (bukan bayangan tipis di bawah kaki) */
export function cariTelapak(d, W, H, rg) {
  const h = rg.bawah - rg.atas, a = Math.max(0, Math.round(rg.cx - h * 0.25)), z = Math.min(W - 1, Math.round(rg.cx + h * 0.25));
  for (let y = Math.min(H - 1, Math.round(rg.bawah)); y > rg.bawah - h * 0.08; y--) {
    let n = 0; for (let x = a; x <= z; x++) { const i = (y * W + x) * 4; if (d[i + 3] > 200 && !(d[i + 1] > d[i] + 25 && d[i + 1] > d[i + 2] + 25)) n++; }
    if (n > h * 0.05) return y;
  }
  return rg.bawah;
}
