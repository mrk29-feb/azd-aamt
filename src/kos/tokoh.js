/* Studio Kos · tokoh gabungan: kepala komik (raster, wajah ditukar untuk mulut/kedip/ekspresi) + badan komik (raster).
   v1.2 "gerak aman": saat berdiri, bicara, atau tokoh berok/daster/sarung bergeser, seluruh badan memakai gambar asli
   (kaki lurus, tidak ada sambungan). Lengan vektor hanya muncul untuk dua pose tangan (tunjuk setinggi dada, dua tangan
   terbuka kaget), dan kaki vektor hanya saat tokoh bercelana melangkah. Kucing (Pak RT) memakai paket sprite sendiri. */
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
    lenganB: sampelWarna(d, W, H, lerp(rg.sikuL[0], rg.pglL[0], 0.78), lerp(rg.sikuL[1], rg.pglL[1], 0.78), 3) || sampelWarna(d, W, H, ...tengah(rg.sikuL, rg.pglL)) || '#E8A47C',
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
    // warna lengan baju diambil di tengah lengan baju (bukan jahitan/list di bahu); bila mirip warna dada, pakai warna dada
    if (warnaBaju && ujungBaju > 0.25) { const m = contoh(Math.min(0.5, ujungBaju * 0.5)); if (m && beda(m, kulit) > 55) warnaBaju = m; }
    const dada = sampelWarna(d, W, H, lerp(rg.cx, rg.bahuL[0], 0.45), (rg.bahuL[1] + rg.bahuR[1]) / 2 + (rg.bawah - rg.atas) * 0.07, 4);
    if (warnaBaju && dada && beda(warnaBaju, dada) < 60) warnaBaju = dada;
    if (warnaBaju && dada && ujungBaju >= 0.98 && beda(warna.lenganA, dada) < 60) warna.lenganA = dada;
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
    // warna kain di sebelah tangan (rok, daster, celana) tidak ikut diambil, supaya tangan tidak membawa potongan baju
    const kulitT = warna.lenganB.match(/\d+/g).map(Number), kain = [sampelWarna(d, W, H, p[0] - s * tR * 1.3, p[1] + tR * 0.6, 4), sampelWarna(d, W, H, cx, pinggulY + h * 0.08, 4)].filter(Boolean).map(w => w.match(/\d+/g).map(Number)).filter(k => Math.hypot(k[0] - kulitT[0], k[1] - kulitT[1], k[2] - kulitT[2]) > 60 && Math.max(...k) > 95); // kain gelap tidak dipakai (mirip garis tepi)
    const kainKah = i => { const r = dd[i * 4], g = dd[i * 4 + 1], b = dd[i * 4 + 2]; return kain.some(k => Math.hypot(r - k[0], g - k[1], b - k[2]) < 60); };
    /* telusuri dari telapak: boleh menyeberang garis tepi gelap setebal paling banyak K piksel (garis antara tangan dan barang
       bawaan), tapi tidak boleh menyusuri garis tepi panjang (misalnya tepi rok/daster) */
    const K = Math.max(3, Math.round(G0 * 1.8)), gelapT = n => Math.max(dd[n * 4], dd[n * 4 + 1], dd[n * 4 + 2]) < 125, lari = new Uint8Array(kw * kh).fill(255);
    if (mulai >= 0) { tumpuk.push(mulai); tanda[mulai] = 1; lari[mulai] = 0; while (tumpuk.length) { const q = tumpuk.pop(), xx = q % kw, yy = (q - xx) / kw; for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = xx + ex, ny = yy + ey; if (nx < 0 || ny < 0 || nx >= kw || ny >= kh) continue; const n = ny * kw + nx; if (dd[n * 4 + 3] <= 25 || kainKah(n)) continue; const lr = gelapT(n) ? lari[q] + 1 : 0; if (lr > K || lr >= lari[n]) continue; lari[n] = lr; tanda[n] = 1; tumpuk.push(n); } } }
    for (let i = 0; i < kw * kh; i++) { const ex = ((i % kw) - sx) / R2, ey = (Math.floor(i / kw) - sy - tR * 0.4) / (R2 * 1.05); if (ex * ex + ey * ey > 1) tanda[i] = 0; if (!tanda[i]) dd[i * 4 + 3] = 0; else { const xx = ox + (i % kw), yy = oy + Math.floor(i / kw); if (xx >= 0 && yy >= 0 && xx < W && yy < H) topeng[yy * W + xx] |= s < 0 ? 1 : 2; } }
    // dibatasi elips besar di sekitar telapak (barang bawaan muat, bagian badan yang jauh tidak)
    kx.putImageData(id, 0, 0);
    let isi = 0; for (let i = 0; i < kw * kh; i++) if (tanda[i]) isi++;
    return { c: k, ox, oy, poros: p, isi };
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
  /* v1.2: badan utuh (gambar asli dari bawah dagu sampai telapak) untuk berdiri/bicara/bergeser, dan badan tanpa lengan
     kiri/kanan/keduanya untuk pose tangan. Bekas potongan diberi garis tepi supaya tidak terlihat sobek, lubang kecil
     bekas tangan yang menempel di paha ditambal warna di sebelahnya. */
  const yB = Math.min(H, Math.round(rg.bawah + 4)), utuh = { c: potong(pose, 0, y0, W, yB - y0), x: 0, y: y0 };
  const batasLengan = pglY + h * 0.03, tebal = Math.max(2, Math.round(G0 * 0.9));
  /* lengan dikenali dari gambarnya: piksel yang tersambung ke garis bahu-pergelangan tanpa melewati garis tepi gelap,
     tidak lebih dalam dari batas aman di badan; garis tepi lengan dan tepi halusnya ikut terbawa */
  const sendiL = [rg.bahuL, rg.bahuR], bawaan = { L: tL.isi > tR * tR * 3.8, R: tRk.isi > tR * tR * 3.8 }; // tangan memegang barang besar (keranjang, helm, buku)
  const tLengan = new Uint8Array(W * H), gelapKah = i => Math.max(d[i], d[i + 1], d[i + 2]) < 90;
  for (const s of [-1, 1]) {
    const bit = s < 0 ? 1 : 2, bh = s < 0 ? rg.bahuL : rg.bahuR, sk = s < 0 ? rg.sikuL : rg.sikuR, pg = s < 0 ? rg.pglL : rg.pglR, yA = Math.round(bh[1] - lenganA * 0.75), yZ = Math.round(batasLengan);
    const dalam = yy => garisBantu(s, yy) - s * lenganA * 0.35, boleh = (xx, yy) => yy >= yA && yy < yZ && (s < 0 ? xx < dalam(yy) : xx > dalam(yy));
    const tumpuk = [];
    for (let f = 0.12; f <= 1; f += 0.02) { const pt = f < 0.5 ? [lerp(bh[0], sk[0], f * 2), lerp(bh[1], sk[1], f * 2)] : [lerp(sk[0], pg[0], f * 2 - 1), lerp(sk[1], pg[1], f * 2 - 1)]; const xx = Math.round(pt[0]), yy = Math.round(pt[1]); if (xx >= 0 && yy >= 0 && xx < W && yy < H) { const q = yy * W + xx; if (!tLengan[q] && d[q * 4 + 3] > 90 && !gelapKah(q * 4) && boleh(xx, yy)) { tLengan[q] |= bit; tumpuk.push(q); } } }
    while (tumpuk.length) { const q = tumpuk.pop(), xx = q % W, yy = (q - xx) / W; for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = xx + ex, ny = yy + ey; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx; if (tLengan[n] & bit || d[n * 4 + 3] <= 90 || gelapKah(n * 4) || !boleh(nx, ny)) continue; tLengan[n] |= bit; tumpuk.push(n); } }
    // garis tepi lengan + tepi halus (anti-alias) ikut
    let tepi = []; for (let q = 0; q < W * H; q++) { if (topeng[q] & bit) tLengan[q] |= bit; if (tLengan[q] & bit) tepi.push(q); } // tangan ikut jadi titik awal
    for (let n = 0; n < Math.round(G0 * 1.3) + 1 && tepi.length; n++) { const lanjut = []; for (const q of tepi) { const xx = q % W; for (const n2 of [xx > 0 ? q - 1 : -1, xx < W - 1 ? q + 1 : -1, q - W, q + W]) { if (n2 < 0 || n2 >= W * H || tLengan[n2] & bit || d[n2 * 4 + 3] < 8) continue; if (d[n2 * 4 + 3] > 90 && !gelapKah(n2 * 4)) continue; tLengan[n2] |= bit; lanjut.push(n2); } } tepi = lanjut; }
    /* batasi ke selubung lengan: dekat garis bahu-siku-pergelangan atau dekat telapak (garis rok/baju di sebelahnya tidak ikut),
       dan di atas sendi bahu hanya setengah lingkaran selebar lengan (sisa lengan baju di bahu tetap milik badan) */
    const dSeg = (x, y, p, q) => { const vx = q[0] - p[0], vy = q[1] - p[1], t2 = Math.max(0, Math.min(1, ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - p[0] - vx * t2, y - p[1] - vy * t2); };
    const pusatT = [pg[0] + s * tR * 0.1, pg[1] + tR * 0.75], rT = tR * 1.4, rS = lenganA * 0.62 + G0 * 2.5, bebasS = !bawaan[s < 0 ? 'L' : 'R'];
    let w0 = -1, w1 = -1; const by = Math.round(bh[1]); for (let xx = 0; xx < W; xx++) if (tLengan[by * W + xx] & bit) { if (w0 < 0) w0 = xx; w1 = xx; }
    const pcx = w0 >= 0 ? (w0 + w1) / 2 : bh[0], rr = w0 >= 0 ? (w1 - w0) / 2 + G0 : rS;
    sendiL[s < 0 ? 0 : 1] = [pcx, by];
    /* bagian tipis (garis rok/baju yang menjulur dari tangan) dibuang dengan "opening": kikis selebar r lalu tumbuhkan lagi.
       Lengan dan telapak jauh lebih lebar dari garis, jadi tetap utuh; garis tepinya ikut kembali saat ditumbuhkan. */
    const r0 = Math.max(2, Math.round(G0 * 0.8)), lb = W + 1, ii = new Int32Array(lb * (H + 1)), jj = new Int32Array(lb * (H + 1));
    const milik = q => ((tLengan[q] | topeng[q]) & bit) && d[q * 4 + 3] > 60;
    for (let yy = 0; yy < H; yy++) { let run = 0; for (let xx = 0; xx < W; xx++) { run += milik(yy * W + xx) ? 1 : 0; ii[(yy + 1) * lb + xx + 1] = ii[yy * lb + xx + 1] + run; } }
    const kotak = (A, xx, yy, r) => { const xa = Math.max(0, xx - r), ya = Math.max(0, yy - r), xb = Math.min(W, xx + r + 1), yb = Math.min(H, yy + r + 1); return [A[yb * lb + xb] - A[ya * lb + xb] - A[yb * lb + xa] + A[ya * lb + xa], (xb - xa) * (yb - ya)]; };
    for (let yy = 0; yy < H; yy++) { let run = 0; for (let xx = 0; xx < W; xx++) { let e = 0; if (milik(yy * W + xx)) { const [n, luas] = kotak(ii, xx, yy, r0); e = n >= luas ? 1 : 0; } run += e; jj[(yy + 1) * lb + xx + 1] = jj[yy * lb + xx + 1] + run; } }
    for (let q = 0; q < W * H; q++) { if (!((tLengan[q] | topeng[q]) & bit)) continue; const xx = q % W, yy = (q - xx) / W;
      let di = yy < by ? Math.hypot(xx - pcx, yy - by) <= rr : true;
      if (di && kotak(jj, xx, yy, r0 + Math.round(G0 * 1.2) + 2)[0] === 0) di = false;
      if (!di) { tLengan[q] &= ~bit; if (bebasS) topeng[q] &= ~bit; } }
  }
  const lepas = m => { // m: 1 = tanpa lengan kiri, 2 = tanpa kanan, 3 = keduanya
    const hh = yB - y0, k = kanvas(W, hh), kk = k.getContext('2d'), id = kk.createImageData(W, hh), o = id.data, buang = new Uint8Array(W * hh);
    const sendi = [rg.bahuL, rg.bahuR], lg = m === 3 ? [kk.createImageData(W, hh), kk.createImageData(W, hh)] : null; // potongan lengan kiri/kanan dari gambar asli
    for (let yy = Math.max(0, y0); yy < yB; yy++) {
      for (let xx = 0; xx < W; xx++) {
        const i = (yy * W + xx) * 4; if (d[i + 3] < 8) continue; const j = (yy - y0) * W + xx, a = (tLengan[yy * W + xx] | topeng[yy * W + xx]) & m;
        if (a) {
          buang[j] = d[i + 3] > 90 ? 1 : 0;
          if (lg) { const q = ((a & 1) ? lg[0] : lg[1]).data; q[j * 4] = d[i]; q[j * 4 + 1] = d[i + 1]; q[j * 4 + 2] = d[i + 2]; q[j * 4 + 3] = d[i + 3]; }
          continue;
        }
        o[j * 4] = d[i]; o[j * 4 + 1] = d[i + 1]; o[j * 4 + 2] = d[i + 2]; o[j * 4 + 3] = d[i + 3];
      }
    }
    /* tepi badan/rok yang tadinya tertutup tangan: garis tepinya disambung lurus dari baris bersih di atas dan di bawah tangan,
       lalu bagian yang kosong diisi warna kain di sebelah dalamnya (rok tidak tergigit bekas tangan) */
    for (const sd of [-1, 1]) {
      if (!rok || !(m & (sd < 0 ? 1 : 2))) continue; // hanya rok/daster/sarung: tepi kain yang tertutup tangan disambung
      const pg = sd < 0 ? rg.pglL : rg.pglR, yA = Math.max(0, Math.round(pg[1] - tR * 0.5 - y0)), yZ = Math.min(hh - 1, Math.round(pg[1] + tR * 3.2 - y0)), xMin = Math.round(cx - h * 0.4), xMax = Math.round(cx + h * 0.4);
      const tepiX = yy => { if (sd < 0) { for (let xx = Math.max(0, xMin); xx < cx; xx++) if (o[(yy * W + xx) * 4 + 3] > 200) return xx; } else { for (let xx = Math.min(W - 1, xMax); xx > cx; xx--) if (o[(yy * W + xx) * 4 + 3] > 200) return xx; } return null; };
      const kotor = yy => { for (let xx = sd < 0 ? Math.max(0, xMin) : Math.round(cx); sd < 0 ? xx < cx : xx <= Math.min(W - 1, xMax); xx++) if (buang[yy * W + xx]) return true; return false; };
      let y = yA; while (y <= yZ) {
        if (!kotor(y)) { y++; continue; }
        let a = y - 1; while (a >= 0 && kotor(a)) a--; let b = y; while (b < hh && kotor(b)) b++;
        const ea = a >= 0 ? tepiX(a) : null, eb = b < hh ? tepiX(b) : null;
        for (let yy = y; yy < Math.min(b, hh); yy++) {
          const tgt = ea !== null && eb !== null ? lerp(ea, eb, (yy - a) / (b - a)) : (ea ?? eb); if (tgt === null) continue;
          const now = tepiX(yy); if (now === null) continue;
          const isi = o.slice(((yy * W) + Math.round(now - sd * G0 * 3)) * 4, ((yy * W) + Math.round(now - sd * G0 * 3)) * 4 + 4); if (isi[3] < 200) continue;
          for (let xx = Math.round(now); (sd < 0 ? xx >= Math.round(tgt) : xx <= Math.round(tgt)) && Math.abs(xx - now) < tR * 0.9; xx += sd) { const jj = yy * W + xx; if (!buang[jj]) continue; o[jj * 4] = isi[0]; o[jj * 4 + 1] = isi[1]; o[jj * 4 + 2] = isi[2]; o[jj * 4 + 3] = 255; buang[jj] = 0; }
        }
        y = b;
      }
    }
    /* sisa tipis badan di bekas lengan (pita sempit antara badan dan bekas lengan) dibuang dengan opening di sisi yang dipotong,
       lalu tepinya diberi garis lagi; jari tangan di sisi yang tidak dipotong tidak tersentuh */
    { const r = Math.max(2, Math.round(G0 * 1.3)), ya = Math.max(0, Math.round(bahuY - y0)), yz = Math.min(hh, Math.round(pglY + tR * 3.5 - y0)), lb = W + 1;
      const A = new Int32Array(lb * (hh + 1)), E = new Int32Array(lb * (hh + 1)), isi = j => o[j * 4 + 3] > 40;
      for (let yy = 0; yy < hh; yy++) { let run = 0; for (let xx = 0; xx < W; xx++) { run += isi(yy * W + xx) ? 1 : 0; A[(yy + 1) * lb + xx + 1] = A[yy * lb + xx + 1] + run; } }
      const kotak = (T, xx, yy, rr) => { const xa = Math.max(0, xx - rr), y1 = Math.max(0, yy - rr), xb = Math.min(W, xx + rr + 1), yb = Math.min(hh, yy + rr + 1); return [T[yb * lb + xb] - T[y1 * lb + xb] - T[yb * lb + xa] + T[y1 * lb + xa], (xb - xa) * (yb - y1)]; };
      for (let yy = 0; yy < hh; yy++) { let run = 0; for (let xx = 0; xx < W; xx++) { let e = 0; if (isi(yy * W + xx)) { const [n, luas] = kotak(A, xx, yy, r); e = n >= luas ? 1 : 0; } run += e; E[(yy + 1) * lb + xx + 1] = E[yy * lb + xx + 1] + run; } }
      for (let yy = ya; yy < yz; yy++) for (let xx = 0; xx < W; xx++) {
        if (!((m & 1) && xx < cx - h * 0.04) && !((m & 2) && xx > cx + h * 0.04)) continue;
        const j = yy * W + xx; if (!isi(j) || kotak(E, xx, yy, r)[0] > 0) continue; o[j * 4 + 3] = 0; buang[j] = d[(j + y0 * W) * 4 + 3] > 90 ? 1 : 0;
      } }
    // serpihan kecil yang terlepas dari badan (sisa garis tangan) dibuang
    { const ya = Math.max(0, Math.round(bahuY - y0)), yz = Math.min(hh, Math.round(pglY + tR * 4 - y0)), lihat = new Uint8Array(W * hh), batas = (G0 * 4) ** 2;
      for (let j0 = ya * W; j0 < yz * W; j0++) { if (lihat[j0] || o[j0 * 4 + 3] <= 40) continue; const kel = [j0], tp = [j0]; lihat[j0] = 1; let besar = false;
        while (tp.length) { const q = tp.pop(), xx = q % W; for (const n2 of [xx > 0 ? q - 1 : -1, xx < W - 1 ? q + 1 : -1, q - W, q + W]) { if (n2 < 0 || n2 >= W * hh || lihat[n2] || o[n2 * 4 + 3] <= 40) continue; lihat[n2] = 1; tp.push(n2); if (!besar) { kel.push(n2); if (kel.length > batas) besar = true; } } }
        if (!besar) for (const q of kel) { o[q * 4 + 3] = 0; buang[q] = 0; } } }
    // tambal lubang: piksel bekas tangan yang diapit badan kiri-kanan pada baris yang sama
    for (let yy = 0; yy < hh; yy++) {
      let a = -1; for (let xx = 0; xx < W; xx++) { const j = yy * W + xx; if (o[j * 4 + 3] > 200) { if (a >= 0 && xx - a > 1 && xx - a < h * 0.08) { let semua = true; for (let q = a + 1; q < xx; q++) if (!buang[yy * W + q]) { semua = false; break; } if (semua) for (let q = a + 1; q < xx; q++) { const jj = yy * W + q, src = (xx - q < q - a ? j : yy * W + a) * 4; o[jj * 4] = o[src]; o[jj * 4 + 1] = o[src + 1]; o[jj * 4 + 2] = o[src + 2]; o[jj * 4 + 3] = 255; buang[jj] = 0; } } a = xx; } }
    }
    // garis tepi di bekas potongan (hanya di piksel yang dulu terisi, jadi tidak keluar dari bentuk aslinya)
    let tepi = []; for (let j = 0; j < W * hh; j++) if (buang[j]) { const xx = j % W; if ((xx > 0 && o[(j - 1) * 4 + 3] > 200) || (xx < W - 1 && o[(j + 1) * 4 + 3] > 200) || (j >= W && o[(j - W) * 4 + 3] > 200) || (j + W < W * hh && o[(j + W) * 4 + 3] > 200)) tepi.push(j); }
    const gr = [46, 28, 36];
    for (let n = 0; n < tebal && tepi.length; n++) {
      for (const j of tepi) { o[j * 4] = gr[0]; o[j * 4 + 1] = gr[1]; o[j * 4 + 2] = gr[2]; o[j * 4 + 3] = 255; buang[j] = 0; }
      const lanjut = []; for (const j of tepi) { const xx = j % W; for (const q of [xx > 0 ? j - 1 : -1, xx < W - 1 ? j + 1 : -1, j - W, j + W]) if (q >= 0 && q < W * hh && buang[q]) { buang[q] = 0; lanjut.push(q); } } tepi = lanjut;
    }
    kk.putImageData(id, 0, 0);
    const hasil = { c: k, x: 0, y: y0 };
    if (lg) hasil.sendi = sendiL;
    if (lg) hasil.lengan = lg.map((q, n) => {
      /* ujung atas lengan dibulatkan di sekitar sendi bahu (supaya saat berputar tidak ada sudut kotak), lalu tepi potongannya
         diberi garis seperti garis gambar asli */
      const qd = q.data;
      // buang garis tipis yang ikut terbawa (sisa garis tepi baju/rok): piksel gelap tanpa isi lengan/tangan di dekatnya
      { const rw = Math.max(3, Math.round(G0 * 2)), ii = new Int32Array((W + 1) * (hh + 1));
        for (let yy = 0; yy < hh; yy++) { let run = 0; for (let xx = 0; xx < W; xx++) { const j = (yy * W + xx) * 4; run += qd[j + 3] > 120 && Math.max(qd[j], qd[j + 1], qd[j + 2]) >= 125 ? 1 : 0; ii[(yy + 1) * (W + 1) + xx + 1] = ii[yy * (W + 1) + xx + 1] + run; } }
        const jumlah = (xa, ya, xb, yb) => { xa = Math.max(0, xa); ya = Math.max(0, ya); xb = Math.min(W, xb); yb = Math.min(hh, yb); return ii[yb * (W + 1) + xb] - ii[ya * (W + 1) + xb] - ii[yb * (W + 1) + xa] + ii[ya * (W + 1) + xa]; };
        for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < W; xx++) { const j = (yy * W + xx) * 4; if (qd[j + 3] && Math.max(qd[j], qd[j + 1], qd[j + 2]) < 125 && jumlah(xx - rw, yy - rw, xx + rw + 1, yy + rw + 1) < 3) qd[j + 3] = 0; } }
      let tp = []; const isi = j => qd[j * 4 + 3] > 200, asli = j => d[(j + y0 * W) * 4 + 3] > 90;
      for (let j = 0; j < W * hh; j++) if (isi(j)) { const xx = j % W; for (const q2 of [xx > 0 ? j - 1 : -1, xx < W - 1 ? j + 1 : -1, j - W, j + W]) if (q2 >= 0 && q2 < W * hh && !isi(q2) && asli(q2) && qd[q2 * 4 + 3] < 60) { tp.push(j); break; } }
      const sudah = new Uint8Array(W * hh);
      for (let t2 = 0; t2 < tebal && tp.length; t2++) { const lanjut = []; for (const j of tp) { if (sudah[j]) continue; sudah[j] = 1; qd[j * 4] = 46; qd[j * 4 + 1] = 28; qd[j * 4 + 2] = 36; qd[j * 4 + 3] = 255; const xx = j % W; for (const q2 of [xx > 0 ? j - 1 : -1, xx < W - 1 ? j + 1 : -1, j - W, j + W]) if (q2 >= 0 && q2 < W * hh && !sudah[q2] && isi(q2)) lanjut.push(q2); } tp = lanjut; }
      const c2 = kanvas(W, hh); c2.getContext('2d').putImageData(q, 0, 0); return c2;
    });
    return hasil;
  };
  const badanLepas = { 1: lepas(1), 2: lepas(2), 3: lepas(3) };
  /* tokoh bercelana: potongan untuk melangkah ala boneka kertas (kaki kiri/kanan berayun dari pinggul, lengan berayun dari bahu),
     semuanya dari gambar asli supaya warna, garis, dan sepatu tidak pernah pecah */
  let langkah = null;
  if (!rok) {
    const b3 = badanLepas[3], hh = yB - y0, yS = Math.round(pinggulY + h * 0.035 - y0), bulu = Math.max(2, Math.round(h * 0.012));
    const atas = kanvas(W, yS), ax = atas.getContext('2d'); ax.drawImage(utuh.c, 0, 0);
    { const g = ax.createLinearGradient(0, yS - bulu, 0, yS); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ax.globalCompositeOperation = 'destination-out'; ax.fillStyle = g; ax.fillRect(0, yS - bulu, W, bulu); ax.globalCompositeOperation = 'source-over'; }
    const kakiK = s => { const kk = kanvas(W, hh - yS + bulu), kx = kk.getContext('2d'); kx.beginPath(); if (s < 0) kx.rect(0, 0, cx, kk.height); else kx.rect(cx, 0, W - cx, kk.height); kx.clip(); kx.drawImage(b3.c, 0, yS - bulu, W, kk.height, 0, 0, W, kk.height); return { c: kk, y: y0 + yS - bulu }; };
    const tengahK = kanvas(Math.round(h * 0.09), Math.round(h * 0.1)); tengahK.getContext('2d').drawImage(b3.c, Math.round(cx - h * 0.045), yS - bulu, tengahK.width, tengahK.height, 0, 0, tengahK.width, tengahK.height);
    langkah = { atas: { c: atas, y: y0 }, kakiL: kakiK(-1), kakiR: kakiK(1), tengah: { c: tengahK, x: Math.round(cx - h * 0.045), y: y0 + yS - bulu } };
  }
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
    badan, utuh, badanLepas, langkah, lengan: badanLepas[3].lengan, sendi: badanLepas[3].sendi, bawaan, kepala, kx: kx0, ky: ky0, tanganL: tL, tanganR: tRk, sepatuL: sepatu(-1), sepatuR: sepatu(1),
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

/* pose dasar dari aksi + waktu. Kembalikan objek pose dalam satuan piksel rig.
   v1.2 gerak aman: hanya tiga keadaan lengan (di samping badan, satu tangan menunjuk setinggi dada, dua tangan sedikit
   terbuka saat kaget). Tidak ada tangan di atas kepala. Saat diam kaki tidak bergerak sama sekali; hidupnya dari napas,
   kepala yang sedikit miring, kedip, dan mulut. Tokoh berok/daster/sarung tidak melangkah: bergeser dengan ayun kecil. */
export function hitungPose(R, o) {
  const { aksi = 'diam', t = 0, arah = 1, bicara = 0 } = o, jalan = Math.max(0, Math.min(1, o.jalan || 0));
  const h = R.h, P = { bob: 0, miring: 0, goyang: 0, napas: 0, kepalaMiring: 0, angkat: 0, lenganL: 0, lenganR: 0, kakiL: 0, kakiR: 0, jalan: 0 };
  let x = 0; for (const ch of String(R.id || '')) x = (x * 31 + ch.charCodeAt(0)) | 0; const ph = (x & 255) / 40;
  P.napas = Math.sin(t * 2 * Math.PI / 3.4 + ph); // skala tegak badan ±0,4% dengan poros di telapak
  P.kepalaMiring = Math.sin(t * 0.37 + ph) * 0.012;
  const bebas = s => !(s < 0 ? R.bawaan?.L : R.bawaan?.R);
  if (jalan > 0) {
    const f = (o.fase || 0) * 2 * Math.PI;
    if (!R.rok) { // celana: kaki berayun dari pinggul (ala boneka kertas), lengan berayun berlawanan; mengecil ke nol saat berhenti
      // tampak depan: kaki kiri dan kanan bergantian terangkat sedikit dan condong ke arah jalan; lengan berayun searah
      const sf = Math.sin(f); P.kakiL = arah * 0.07 * jalan * Math.max(0, sf); P.kakiR = arah * 0.07 * jalan * Math.max(0, -sf);
      P.angkatL = Math.max(0, sf) * h * 0.028 * jalan; P.angkatR = Math.max(0, -sf) * h * 0.028 * jalan;
      P.bob = -Math.abs(sf) * h * 0.006 * jalan; P.miring = arah * 1.5 * jalan * Math.PI / 180; P.jalan = jalan;
    } else { // berok/daster/sarung: meluncur, badan sedikit terayun, kaki tidak pernah terbelah
      P.goyang = Math.sin(f) * 0.02 * jalan; P.bob = -Math.abs(Math.sin(f)) * h * 0.007 * jalan; P.miring = arah * 1.2 * jalan * Math.PI / 180;
    }
    return P;
  }
  if (aksi === 'tunjuk') { // satu tangan lurus setinggi dada; jangkauan dibatasi ruang ke tokoh sebelah
    const s = o.arahTunjuk || arah;
    if (bebas(s)) { const ruang = o.ruang ?? 9, L = (R.panjang?.atas || h * 0.15) + (R.panjang?.bawah || h * 0.15), jangkau = Math.max(0, ruang * h - h * 0.17 - h * 0.06);
      const sudut = Math.max(0.6, Math.min(1.2, Math.asin(Math.min(1, jangkau / L)))); if (s > 0) P.lenganR = sudut; else P.lenganL = sudut; }
  }
  if (aksi === 'angkat_tangan' || aksi === 'lompat' || aksi === 'kaget') { if (bebas(-1)) P.lenganL = 0.4; if (bebas(1)) P.lenganR = 0.4; } // dua tangan sedikit terbuka
  if (aksi === 'lompat') { const u = (t % 1.6) / 1.6; P.angkat = u < 0.4 ? Math.sin(u / 0.4 * Math.PI) * h * 0.05 : 0; }
  if (aksi === 'mengintip') { const s = o.arahTunjuk || arah; P.miring = s * 5 * Math.PI / 180; P.kepalaMiring = s * 5 * Math.PI / 180; }
  if (aksi === 'bicara' || bicara > 0) { P.kepalaMiring += Math.sin(t * 1.1) * 0.018; P.bob += Math.sin(t * 1.7) * h * 0.0015; } // bicara: kepala dan badan sedikit hidup, tangan diam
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
/* gambar tokoh manusia. Titik acuan (posisi) = tengah telapak kaki di lantai, skala = tinggi layar / tinggi rig.
   Semua bagian (badan, lengan, kaki) adalah potongan gambar asli yang hanya diputar pada sendinya; tidak ada lengan/kaki vektor. */
export function gambarTokoh(c, R, P, opsi) {
  if (!R) return;
  if (R.jenis === 'kucing') return gambarKucing(c, R, P, opsi);
  const { x, y, skala, cermin = false, wajah = 'biasa', goyangRambut = 0, tali = 0, lagKepala = 0 } = opsi;
  const rg = R.rg, kaki = R.telapak ?? rg.bawah, aL = P.lenganL || 0, aR = P.lenganR || 0, melangkah = (P.jalan || 0) > 0.03 && R.langkah;
  c.save(); c.translate(x, y - (P.angkat || 0) * skala); c.scale(skala * (cermin ? -1 : 1), skala);
  c.rotate((P.miring || 0) + (P.goyang || 0)); c.scale(1, 1 + (P.napas || 0) * 0.004); c.translate(0, P.bob || 0);
  c.translate(-R.cx, -kaki);
  const putarDi = (img, px, py, sudut, ox, oy) => { c.save(); c.translate(px, py); c.rotate(sudut); c.translate(-px, -py); c.drawImage(img, ox, oy); c.restore(); };
  const lenganGerak = Math.abs(aL) > 0.01 || Math.abs(aR) > 0.01;
  if (melangkah) {
    const L = R.langkah, pgL = rg.pinggulL, pgR = rg.pinggulR;
    c.drawImage(L.tengah.c, L.tengah.x, L.tengah.y);
    putarDi(L.kakiL.c, pgL[0], pgL[1], -(P.kakiL || 0), 0, L.kakiL.y - (P.angkatL || 0));
    putarDi(L.kakiR.c, pgR[0], pgR[1], -(P.kakiR || 0), 0, L.kakiR.y - (P.angkatR || 0));
    // lengan diam (gambar asli) di depan kaki, lalu badan atas dari gambar asli menutup pangkal kaki dan lengan
    if (R.lengan) { c.drawImage(R.lengan[0], 0, R.utuh.y); c.drawImage(R.lengan[1], 0, R.utuh.y); }
    c.drawImage(L.atas.c, 0, L.atas.y);
  } else {
    const m = (Math.abs(aL) > 0.01 ? 1 : 0) | (Math.abs(aR) > 0.01 ? 2 : 0), src = m ? R.badanLepas[m] : R.utuh;
    c.drawImage(src.c, src.x, src.y);
  }
  // lengan yang bergerak: potongan gambar asli berputar pada bahu, di depan badan (sudut positif = menjauh dari badan)
  if (lenganGerak && R.lengan) {
    const [sL, sR] = R.sendi || [rg.bahuL, rg.bahuR];
    if (Math.abs(aL) > 0.01) putarDi(R.lengan[0], sL[0], sL[1], aL, 0, R.utuh.y);
    if (Math.abs(aR) > 0.01) putarDi(R.lengan[1], sR[0], sR[1], -aR, 0, R.utuh.y);
  }
  if (R.tali) {
    const G = R.garis, ly = rg.leher[1] + R.h * 0.045, pj = R.h * 0.075;
    for (const s of [-1, 1]) { const ax = R.cx + s * R.h * 0.032, sud = tali * 0.5 + s * 0.04, bx = ax + Math.sin(sud) * pj, by = ly + Math.cos(sud) * pj;
      c.lineCap = 'round'; c.strokeStyle = GARIS; c.lineWidth = G * 2.6; c.beginPath(); c.moveTo(ax, ly); c.lineTo(bx, by); c.stroke(); c.strokeStyle = '#F7E9D2'; c.lineWidth = G * 1.1; c.stroke();
      c.fillStyle = GARIS; c.beginPath(); c.arc(bx, by, G * 1.5, 0, Math.PI * 2); c.fill(); }
  }
  const k = R.kepala[wajah] || R.kepala.biasa;
  if (k) { c.save(); c.translate(rg.leher[0], rg.leher[1] + lagKepala); c.rotate(P.kepalaMiring || 0); c.translate(-rg.leher[0], -rg.leher[1]); gambarKepala(c, k, R.kx, R.ky, goyangRambut); c.restore(); }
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
