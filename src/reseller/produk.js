/* Pabrik Reseller: resep produk (satuan, paket, 26 in 1, sampler gratis), PDF, sampul 1024 px, mockup, teks jualan, dan kit reseller.
   Harga hanya ada di teks jualan milik pemilik toko, tidak pernah di gambar. Bahan untuk reseller tidak memuat kredit pembuat. */
window.KTT = window.KTT || {};
(function () {
  'use strict';
  const R = KTT.R, T = R.T;
  const P = (R.produk = {});

  P.akun = () => (KTT.merek && KTT.merek.akun) || '@littlefindsbylia';
  P.urlIG = () => 'https://instagram.com/' + P.akun().replace(/^@/, '');
  P.toko = () => (KTT.merek && KTT.merek.toko) || 'little finds by Lia';

  /* ---------- harga (disimpan di browser, hanya untuk teks jualan) ---------- */
  P.hargaBawaan = { v: 2, satuan: 12000, paket: 25000, kombo: 39000, standar: 49000, toko: 79000, perintis: 49000, musim: 15000, musimJual: 29000, musimToko: 19000, usdSatuan: 3, usdPaket: 7, usdKombo: 15, usdMusim: 4, komisi: 20 };
  P.harga = Object.assign({}, P.hargaBawaan);
  try { // daftar harga lama (sebelum versi 2) diganti; harga dolar yang sudah diatur tetap dipakai
    const s = JSON.parse(localStorage.getItem('ktt-reseller-harga') || '{}');
    if (s.v === 2) Object.assign(P.harga, s); else ['usdSatuan', 'usdPaket', 'usdKombo'].forEach(k => { if (s[k]) P.harga[k] = s[k]; });
  } catch (e) { /* abaikan */ }
  P.simpanHarga = baru => { Object.assign(P.harga, baru); try { localStorage.setItem('ktt-reseller-harga', JSON.stringify(P.harga)); } catch (e) { /* abaikan */ } };
  P.rupiah = v => 'Rp' + String(Math.round(+v || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  P.dolar = v => '$' + (+v || 0).toFixed(2).replace(/\.00$/, '');

  /* ---------- resep ---------- */
  P.urutPaket = ['rumah', 'sekolah', 'otak'];
  P.formatPaket = k => R.daftarFormat.filter(f => f.paket === k);
  P.daftarResep = function (r) {
    if (r.jenis === 'satuan') return [R.formatK[r.format]].filter(Boolean);
    if (r.jenis === 'paket') return P.formatPaket(r.paket);
    if (r.jenis === 'kombo') return P.urutPaket.flatMap(P.formatPaket);
    return [];
  };
  P.formatUmum = () => R.daftarFormat.filter(f => !f.musim);
  P.jumlahKombo = () => P.formatUmum().length;
  // edisi: 'toko' (nama toko pembeli), 'netral' (tanpa kredit apa pun), 'pribadi' (dijual sendiri untuk pemakaian pribadi, ada kredit dan QR)
  P.edisi = r => (r.edisi === 'toko' && r.toko ? 'toko' : r.edisi === 'pribadi' || !r.edisi ? 'pribadi' : 'netral');
  P.isianEdisi = r => { const e = P.edisi(r); return { edisi: e, toko: e === 'toko' ? r.toko : '', ig: e === 'toko' ? r.ig || '' : '', bingkai: +r.bingkai || 0 }; };
  P.jumlahHal = (f, r) => (f.musim ? f.hal : Math.max(4, Math.min(120, +r.hal || f.hal || 40)));
  P.judul = function (r) {
    if (r.jenis === 'satuan') { const f = R.formatK[r.format]; return f ? f.nama : T('Lembar', 'Worksheets'); }
    if (r.jenis === 'paket') { const p = R.paket[r.paket]; return p.musim ? T(`${p.nama.id} ${P.formatPaket(r.paket).length} in 1`, `${p.nama.en} ${P.formatPaket(r.paket).length} in 1`) : p.nama; }
    if (r.jenis === 'kombo') return T(`Paket Lengkap ${P.jumlahKombo()} in 1`, `Complete Bundle ${P.jumlahKombo()} in 1`);
    return T('Paket Gratis Lembar Belajar', 'Free Learning Pack');
  };
  P.usia = function (r) {
    if (r.jenis === 'satuan') { const f = R.formatK[r.format]; return f ? f.usia : '3-10'; }
    if (r.jenis === 'paket') return R.paket[r.paket].usia;
    return '3-10';
  };
  const kunciPaket = r => (r.jenis === 'satuan' ? (R.formatK[r.format] || { paket: 'rumah' }).paket : r.jenis === 'paket' ? r.paket : r.jenis === 'kombo' ? 'kombo' : 'sampler');
  const temaPaket = (r, k) => R.temaEdisi(+r.palet || 0, k, R.paket[k] && R.paket[k].palet);
  P.tema = r => temaPaket(r, kunciPaket(r));
  P.temaF = (f, r) => temaPaket(r, f.paket);
  const kodeBhs = { id: 1, en: 2, dwi: 3 };
  // halaman satu format (berulang sama untuk seed yang sama)
  P.halFormat = function (f, r, urut) {
    const n = P.jumlahHal(f, r);
    return f.buat(n, R.rng((+r.seed || 1) * 31 + urut * 7919 + kodeBhs[r.bhs] * 104729), r.bhs);
  };
  P.opsi = function (f, r, K, kunci) {
    return Object.assign({ bhs: r.bhs, tema: P.temaF(f, r), mode: f.mode, kunci: !!kunci, K, akun: P.akun(), namaAnak: P.namaAnak || '' }, P.isianEdisi(r));
  };
  const D = (v, bhs) => R.datar(v, bhs);
  const teksB = (bhs, id, en) => (bhs === 'en' ? en : bhs === 'dwi' ? `${id} / ${en}` : id);
  const namaBhs = bhs => T(bhs === 'en' ? 'Bahasa Inggris' : bhs === 'dwi' ? 'Dwibahasa (Indonesia dan Inggris)' : 'Bahasa Indonesia', bhs === 'en' ? 'English' : bhs === 'dwi' ? 'Bilingual (Indonesian and English)' : 'Indonesian');

  /* ---------- gambar kecil halaman ---------- */
  P.gambarMini = function (ctx, kanvas, x, y, w, h, sudut, bayang) {
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); if (sudut) ctx.rotate(sudut);
    if (bayang !== false) { ctx.shadowColor = 'rgba(40,40,40,0.22)'; ctx.shadowBlur = Math.max(2, w * 0.06); ctx.shadowOffsetY = w * 0.02; }
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
    ctx.drawImage(kanvas, -w / 2, -h / 2, w, h); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = Math.max(0.2, w * 0.004); ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  };
  P.renderMini = (hal, o, px) => R.renderHal(hal, o, px || 1.3);

  /* ---------- halaman khusus ---------- */
  P.LA = 210 / 297; // rasio halaman
  const LA = P.LA;
  /* ---------- sampul: satu mesin untuk halaman A4/Letter dan gambar 1024 × 1024 ----------
     d: { judul, judul2, sub[], usia, contoh[kanvas], toko, nama, pita, gaya, hias[item] } */
  const teksMuat = (ctx, s, cx, y, lebar, uk, bt, w) => { const u = R.pas(ctx, s, lebar, uk, bt); R.tengah(ctx, s, cx, y, u, bt, w); return u; };
  // judul panjang dipecah dua baris supaya hurufnya tetap besar
  const pecahJudul = (ctx, s, lebar, uk) => { if (R.pas(ctx, s, lebar, uk, 900) > uk * 0.72 || !/\s/.test(s)) return [s]; const k = s.split(' '); let t = null; for (let i = 1; i < k.length; i++) { const a = k.slice(0, i).join(' '), b = k.slice(i).join(' '), m = Math.max(a.length, b.length); if (!t || m < t.m) t = { m, a, b }; } return [t.a, t.b]; };
  const pil = (ctx, s, cx, cy, uk, isi, warna, maks) => { const u = R.pas(ctx, s, (maks || 150) - uk * 2, uk, 800); ctx.save(); ctx.font = R.font(u, 800); const w = ctx.measureText(s).width + uk * 2; ctx.restore(); R.kotak(ctx, cx - w / 2, cy - uk, w, uk * 2, uk, isi); R.tengah(ctx, s, cx, cy + uk * 0.04, u, 800, warna); return w; };
  P.hiasan = function (r) { // benda berwarna yang mengapit gambar utama
    const m = P.musim(r) ? R.paket[r.paket].musim : null, rng = R.rng((+r.seed || 1) * 13 + 5);
    const semua = m ? R.itemMusim(m) : R.item.filter(x => ['buah', 'hewan', 'satwa', 'mainan', 'alam', 'kendaraan', 'sekolah'].includes(x.kat)), warna = semua.filter(x => x.sumber === 'pustaka');
    return rng.kocok(warna.length >= 4 ? warna : semua).slice(0, 4);
  };
  P.gambarSampul = function (ctx, W, H, t, d) {
    const g = (+d.gaya || 0) % 4, u = W / 200, cx = W / 2, tinggi = H / W > 1.2, kuat = t.kuat || t.utama, putih = '#FFFFFF', a2 = t.aksen2;
    const c = d.contoh || [], hias = d.hias || [];
    const item = (i, x, y, s) => { if (!hias[i]) return; ctx.save(); R.bulat(ctx, x, y, s * 0.62, putih); ctx.restore(); R.gambarItem(ctx, hias[i], x - s * 0.42, y - s * 0.42, s * 0.84, s * 0.84, 'warna'); };
    const hal = (i, x, y, w, sd) => { if (c[i]) P.gambarMini(ctx, c[i], x - w / 2, y - w / LA / 2, w, w / LA, sd); };
    const judul = (y, lebar, warna, x, maksUk) => { const br = pecahJudul(ctx, d.judul, lebar, maksUk), uk = Math.min(...br.map(s => R.pas(ctx, s, lebar, maksUk, 900))); br.forEach((s, i) => R.tengah(ctx, s, x, y + i * uk * 1.08, uk, 900, warna)); let yy = y + (br.length - 1) * uk * 1.08 + uk * 0.62; if (d.judul2) { const k = Math.min(uk * 0.5, 8 * u); teksMuat(ctx, d.judul2, x, yy + k * 0.6, lebar, k, 700, warna); yy += k * 1.4; } return yy; };
    const sub = (y, lebar, warna, x) => { (d.sub || []).filter(Boolean).forEach((s, i) => { teksMuat(ctx, s, x, y, lebar, (i ? 5 : 6) * u, 700, warna); y += 8 * u; }); return y; };
    ctx.save();
    if (g === 0) { // Sorot
      ctx.fillStyle = kuat; ctx.fillRect(0, 0, W, H);
      const sy = H * 0.66; ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = putih; for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7; ctx.beginPath(); ctx.moveTo(cx, sy); ctx.lineTo(cx + Math.cos(a) * H * 1.3, sy + Math.sin(a) * H * 1.3); ctx.lineTo(cx + Math.cos(a + 0.224) * H * 1.3, sy + Math.sin(a + 0.224) * H * 1.3); ctx.fill(); } ctx.restore();
      R.bulat(ctx, cx, sy, W * 0.4, a2);
      const w = tinggi ? W * 0.5 : W * 0.4; hal(2, cx + w * 0.62, sy + 8 * u, w * 0.8, 0.2); hal(1, cx - w * 0.62, sy + 8 * u, w * 0.8, -0.2); hal(0, cx, sy + (tinggi ? 6 : 12) * u, w, -0.03);
      item(0, W * 0.12, H * 0.5, 26 * u); item(1, W * 0.89, H * 0.5, 26 * u); item(2, W * 0.12, H * 0.87, 28 * u); item(3, W * 0.88, H * 0.87, 28 * u);
      pil(ctx, d.usia, cx, 15 * u, 5 * u, putih, t.tua); const y = judul(tinggi ? 38 * u : 33 * u, W * 0.86, putih, cx, 21 * u); sub(y + 5 * u, W * 0.8, putih, cx);
    } else if (g === 1) { // Miring
      ctx.fillStyle = a2; ctx.fillRect(0, 0, W, H); ctx.fillStyle = kuat; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H * 0.3); ctx.lineTo(0, H * 0.74); ctx.fill();
      const w = tinggi ? W * 0.58 : W * 0.46; hal(1, W * 0.26, H * 0.79, w * 0.72, -0.2); hal(0, W * 0.62, H * (tinggi ? 0.69 : 0.74), w, 0.1);
      item(0, W * 0.13, H * 0.52, 27 * u); item(1, W * 0.92, H * 0.93, 26 * u); item(2, W * 0.93, H * (tinggi ? 0.42 : 0.44), 24 * u); item(3, W * 0.09, H * 0.94, 24 * u);
      pil(ctx, d.usia, cx, 15 * u, 5 * u, a2, putih); const y = judul(tinggi ? 38 * u : 33 * u, W * 0.86, putih, cx, 21 * u); sub(y + 5 * u, W * 0.8, putih, cx);
    } else if (g === 2) { // Pita besar
      ctx.fillStyle = t.muda; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 40; k++) R.bulat(ctx, ((k * 61) % 200) * u, ((k * 37) % 100) / 100 * H, (1.6 + k % 3) * u, k % 2 ? a2 : putih);
      const w = tinggi ? W * 0.6 : W * 0.42, hy = tinggi ? H * 0.31 : H * 0.3; hal(1, cx - w * 0.68, hy + 6 * u, w * 0.74, -0.16); hal(2, cx + w * 0.68, hy + 6 * u, w * 0.74, 0.16); hal(0, cx, hy, w, 0);
      const ph = 74 * u, py = H - ph - (tinggi ? 34 : 20) * u; ctx.fillStyle = kuat; ctx.beginPath(); ctx.moveTo(0, py + 8 * u); ctx.lineTo(W, py - 4 * u); ctx.lineTo(W, py + ph); ctx.lineTo(0, py + ph + 6 * u); ctx.fill(); ctx.fillStyle = a2; ctx.fillRect(0, H - 6 * u, W, 6 * u);
      const y = judul(py + 24 * u, W * 0.86, putih, cx, 20 * u); sub(y + 4 * u, W * 0.8, putih, cx); pil(ctx, d.usia, cx, py + 2 * u, 5.4 * u, a2, putih);
      item(0, 17 * u, py - 8 * u, 27 * u); item(1, W - 17 * u, py - 18 * u, 27 * u);
    } else { // Blok warna
      const w4 = [kuat, a2, R.campur(a2, '#FFFFFF', 0.45), R.campur(kuat, '#FFFFFF', 0.4)], ty = tinggi ? 92 * u : 74 * u, sw = W / 2, sh = (H - ty) / 2;
      ctx.fillStyle = putih; ctx.fillRect(0, 0, W, H); w4.forEach((k, i) => { ctx.fillStyle = k; ctx.fillRect((i % 2) * sw, ty + Math.floor(i / 2) * sh, sw, sh); });
      item(0, sw * 0.32, ty + sh * 0.32, 34 * u); item(1, W - sw * 0.32, ty + sh * 0.32, 34 * u); item(2, sw * 0.32, H - sh * 0.34, 34 * u); item(3, W - sw * 0.32, H - sh * 0.34, 34 * u);
      const w = tinggi ? W * 0.56 : W * 0.42; hal(0, cx, ty + sh, w, 0.03);
      pil(ctx, d.usia, cx, 13 * u, 5 * u, kuat, putih); const y = judul(tinggi ? 36 * u : 31 * u, W * 0.88, t.tua, cx, 20 * u); sub(y + 4 * u, W * 0.8, R.tinta, cx);
    }
    // nama anak (pesanan custom), nama toko, atau pita keterangan di tepi bawah
    const bawah = d.nama || d.toko || d.pita, by = H - (tinggi ? 20 : 13) * u;
    if (bawah) { const uk = (d.toko || d.nama ? 9 : 5.6) * u, s = R.pas(ctx, bawah, W * 0.9 - uk * 2, uk, 800); ctx.save(); ctx.font = R.font(s, 800); const w = ctx.measureText(bawah).width + uk * 2 + 3 * u; ctx.restore(); R.kotak(ctx, cx - w / 2, by - uk - 1.5 * u, w, uk * 2 + 3 * u, uk + 1.5 * u, putih); pil(ctx, bawah, cx, by, uk, t.tua, putih, W * 0.9); }
    if (d.nama && d.toko) teksMuat(ctx, d.toko, cx, H - 6 * u, W * 0.8, 5 * u, 800, g === 1 || g === 0 ? putih : t.tua);
    ctx.restore();
  };
  P.halSampul = function (r, judul, sub, contoh, catatan) {
    return { polos: true, tanpaKaki: true, nama: false, isi(ctx, box, o) {
      const b = o.bhs === 'en' ? 'en' : 'id', e = P.isianEdisi(r);
      P.gambarSampul(ctx, o.K.w, o.K.h, o.tema, { gaya: r.sampul, judul: D(judul, b), judul2: o.bhs === 'dwi' && judul.en && judul.en !== judul.id ? judul.en : '', sub, usia: D(T(`Usia ${P.usia(r)} tahun`, `Ages ${P.usia(r)}`), b),
        contoh, hias: P.hiasan(r), toko: e.toko, nama: o.namaAnak ? (b === 'en' ? `Belongs to ${o.namaAnak}` : `Milik ${o.namaAnak}`) : '', pita: catatan || '' });
    } };
  };
  P.halIsi = function (r, baris) {
    return { judul: T('Daftar isi', 'Contents'), nama: false, isi(ctx, box, o) {
      let y = box.y + 2; const ng = baris.filter(b => b.grup).length, muat = (box.h - 4 - ng * 14) / Math.max(1, baris.length - ng), dw = o.bhs === 'dwi' && muat >= 12;
      baris.forEach((b, i) => { const rh = Math.min(o.bhs === 'dwi' && dw ? 13 : 10, muat); if (b.grup) { y += 3; R.kotak(ctx, box.x, y, box.w, 8, 3, o.tema.muda); R.tulis(ctx, D(b.grup, o.bhs), box.x + 3, y + 1.6, { uk: 4.2, berat: 800, warna: o.tema.tua }); y += 11; return; }
        R.bulat(ctx, box.x + 4, y + 3, 2.6, o.tema.utama); R.tengah(ctx, b.no || i + 1, box.x + 4, y + 3, 2.8, 800, '#FFFFFF');
        R.tulis(ctx, o.bhs === 'dwi' && !dw ? `${b.nama.id}  /  ${b.nama.en}` : R.tb(b.nama, o.bhs), box.x + 10, y, { uk: o.bhs === 'dwi' && !dw ? 3.8 : 4.4, berat: 800, lebar: box.w * 0.84, ukEn: 3.4, maksBaris: 1 });
        R.tulis(ctx, b.kanan, box.x + box.w, y + 0.4, { uk: 3.8, berat: 600, warna: '#5A6068', rata: 'right' });
        y += rh; R.garis(ctx, box.x, y - 2.5, box.x + box.w, y - 2.5, '#E3E6E8', 0.3); });
    } };
  };
  P.halCara = function (r) {
    const pribadi = P.edisi(r) === 'pribadi';
    const tips = [
      T('Cetak dengan pilihan ukuran asli (100%) di kertas A4 atau Letter, sesuai file yang dipakai.', 'Print at actual size (100%) on A4 or US Letter paper, matching the file you use.'),
      T('Lembar gunting dan kartu lebih awet bila dicetak di kertas tebal atau dilaminasi.', 'Cutting pages and cards last longer on card stock or when laminated.'),
      T('Kerjakan sedikit demi sedikit, cukup 10 sampai 15 menit sehari, lalu beri pujian.', 'Work a little at a time, 10 to 15 minutes a day, and praise the effort.'),
      T('Kunci jawaban ada di bagian akhir setiap file. Lembar boleh dicetak berulang kali.', 'Answer keys are at the end of each file. Pages can be printed again and again.'),
      T('Lembar berwarna bisa dicetak hitam putih bila ingin hemat tinta.', 'Colour pages can be printed in black and white to save ink.')
    ];
    const syarat = pribadi
      ? [T('File ini untuk pemakaian pribadi, keluarga, dan kelas sendiri.', 'This file is for personal, family and single-classroom use.'), T('Mohon tidak menjual ulang, membagikan, atau mengunggah file ini ke tempat lain.', 'Please do not resell, share or upload these files elsewhere.'), T(`Terima kasih sudah mendukung ${P.toko()}.`, `Thank you for supporting ${P.toko()}.`)]
      : [T('Boleh dicetak berulang kali untuk keluarga sendiri dan kelas sendiri.', 'You may print these pages again and again for your own family and classroom.'), T('Selamat belajar dan bermain!', 'Have fun learning and playing!')];
    return { judul: T('Cara memakai', 'How to use'), nama: false, isi(ctx, box, o) {
      let y = box.y + 2;
      tips.forEach((t, i) => { R.bulat(ctx, box.x + 4, y + 3, 2.8, o.tema.utama); R.tengah(ctx, i + 1, box.x + 4, y + 3, 3, 800, '#FFFFFF'); y += R.tulis(ctx, R.tb(t, o.bhs), box.x + 11, y, { uk: 4.4, berat: 600, lebar: box.w - 12, ukEn: 3.5 }) + 5; });
      y += 6; R.kotak(ctx, box.x, y, box.w, 10 + syarat.length * (o.bhs === 'dwi' ? 12 : 8), 6, o.tema.lembut);
      R.tulis(ctx, D(T('Ketentuan pemakaian', 'Terms of use'), o.bhs), box.x + 5, y + 3, { uk: 4.4, berat: 800, warna: o.tema.tua }); y += 11;
      syarat.forEach(s => { y += R.tulis(ctx, R.tb(s, o.bhs), box.x + 5, y, { uk: 4, berat: 600, lebar: box.w - 10, ukEn: 3.3 }) + 2.5; });
    } };
  };
  P.halPemisah = function (judul, sub) {
    return { polos: true, nama: false, isi(ctx, box, o) {
      const cy = box.y + box.h * 0.42; R.kotak(ctx, box.x + 10, cy - 26, box.w - 20, 52, 10, o.tema.lembut);
      R.tengah(ctx, D(judul, o.bhs === 'en' ? 'en' : 'id'), box.x + box.w / 2, cy - 6, 12, 900, o.tema.tua);
      if (o.bhs === 'dwi') R.tengah(ctx, judul.en, box.x + box.w / 2, cy + 6, 6, 700, R.abu);
      if (sub) R.tengah(ctx, sub, box.x + box.w / 2, cy + 16, R.pas(ctx, sub, box.w - 40, 4.4, 700), 700, R.tinta);
    } };
  };
  P.gambarQR = function (ctx, url, x, y, s) {
    if (typeof qrcode === 'undefined') { R.kotak(ctx, x, y, s, s, 1, '#EEE'); return; }
    const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), u = s / n;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - 2, y - 2, s + 4, s + 4); ctx.fillStyle = R.tinta;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) ctx.fillRect(x + b * u, y + a * u, u + 0.02, u + 0.02);
  };
  /* halaman penutup menurut edisi: netral = ucapan saja; toko = nama toko pembeli (QR ke Instagram toko itu bila diisi); pribadi = QR ke akun pemilik */
  P.halPenutup = function (r) {
    const e = P.edisi(r || {});
    return { polos: true, nama: false, isi(ctx, box, o) {
      const cx = box.x + box.w / 2, cy = box.y + box.h * 0.36, b = o.bhs === 'en' ? 'en' : 'id', baris = (v, y, uk, bt, w) => { const s = D(v, b); R.tengah(ctx, s, cx, y, R.pas(ctx, s, box.w - 30, uk, bt), bt, w); };
      R.kotak(ctx, box.x + 8, cy - 48, box.w - 16, 112, 10, o.tema.lembut);
      baris(T('Terima kasih!', 'Thank you!'), cy - 30, 13, 900, o.tema.tua);
      if (e === 'netral') { baris(T('Selamat belajar dan bermain bersama si kecil.', 'Have fun learning and playing together.'), cy - 14, 5, 700, R.tinta);
        const h = R.item.filter(x => x.kat === 'hiasan' || x.kat === 'mainan' || x.kat === 'alam').slice(0, 5); h.forEach((it, i) => R.gambarItem(ctx, it, cx - 70 + i * 28, cy + 8, 26, 26, 'warna')); return; }
      if (e === 'toko') {
        const u = r.ig ? 'https://instagram.com/' + r.ig.replace(/^@/, '') : '';
        baris(T('Sampai jumpa di produk berikutnya dari', 'See you in the next product from'), cy - 15, 4.8, 700, R.tinta); baris(r.toko, u ? cy - 4 : cy + 8, 9, 900, o.tema.tua);
        if (u) { P.gambarQR(ctx, u, cx - 17, cy + 5, 34); R.tengah(ctx, r.ig, cx, cy + 46, 5, 800, o.tema.tua); }
        if (r.no) R.tengah(ctx, `${b === 'en' ? 'Edition No.' : 'Edisi No.'} ${String(r.no).padStart(3, '0')}`, cx, cy + 56, 4, 700, R.abu); return; }
      baris(T('Ambil paket lembar gratis lainnya:', 'Get another free activity pack:'), cy - 14, 5, 700, R.tinta);
      P.gambarQR(ctx, P.urlIG(), cx - 22, cy - 4, 44);
      R.tengah(ctx, P.akun(), cx, cy + 50, 6, 800, o.tema.tua);
    } };
  };

  /* ---------- susun dokumen ---------- */
  // item: { hal, o } siap dirender
  P.dokumenFormat = function (f, r, urut, K, sertaSampul) {
    const hal = P.halFormat(f, r, urut), o = P.opsi(f, r, K, false), ok = P.opsi(f, r, K, true), item = [];
    if (sertaSampul) {
      const contoh = hal.slice(0, 3).map(h => P.renderMini(h, o, 2));
      item.push({ hal: P.halSampul(r, f.nama, [D(namaBhs(r.bhs), r.bhs === 'en' ? 'en' : 'id'), `${hal.length} ${teksB(r.bhs, 'halaman', 'pages')}${r.kunci !== false ? ' + ' + teksB(r.bhs, 'kunci jawaban', 'answer keys') : ''}`], contoh), o });
      item.push({ hal: P.halCara(r), o });
    }
    hal.forEach(h => item.push({ hal: h, o }));
    const kunci = r.kunci !== false ? hal.filter(h => h.adaKunci) : [];
    if (kunci.length) { item.push({ hal: P.halPemisah(T('Kunci jawaban', 'Answer key'), D(f.nama, r.bhs === 'en' ? 'en' : 'id')), o }); kunci.forEach(h => item.push({ hal: h, o: ok })); }
    item.push({ hal: P.halPenutup(r), o });
    return item;
  };
  // pembuka paket: sampul, daftar isi, cara memakai
  P.dokumenPembuka = function (r, daftar, K) {
    const tema = P.tema(r), o = Object.assign({ bhs: r.bhs, tema, mode: 'warna', kunci: false, K, akun: P.akun(), namaAnak: P.namaAnak || '' }, P.isianEdisi(r));
    const contoh = P.contohHal(r, 3).map(x => x.kanvas);
    const nHal = daftar.reduce((a, f) => a + P.jumlahHal(f, r), 0);
    const baris = []; let grup = null;
    daftar.forEach((f, i) => { if (r.jenis === 'kombo' && f.paket !== grup) { grup = f.paket; baris.push({ grup: R.paket[grup].nama }); }
      baris.push({ no: i + 1, nama: f.nama, kanan: `${P.jumlahHal(f, r)} ${teksB(r.bhs === 'dwi' ? 'id' : r.bhs, 'hal', 'pp')}` }); });
    return [
      { hal: P.halSampul(r, P.judul(r), [D(namaBhs(r.bhs), r.bhs === 'en' ? 'en' : 'id'), `${daftar.length} ${teksB(r.bhs, 'jenis kegiatan', 'activity sets')} · ${nHal}${R.paket[r.paket] && R.paket[r.paket].musim && r.jenis === 'paket' ? '' : '+'} ${teksB(r.bhs, 'halaman', 'pages')}`], contoh), o },
      { hal: P.halIsi(r, baris), o },
      { hal: P.halCara(r), o }
    ];
  };

  /* ---------- PDF ---------- */
  const jeda = () => new Promise(ok => setTimeout(ok, 0));
  P.pdf = async function (item, K, dpi, progres, judulMeta, keluaran) {
    const px = (+dpi || 150) / 25.4;
    const pdf = new jspdf.jsPDF({ unit: 'mm', format: [K.w, K.h], orientation: 'portrait', compress: true });
    if (judulMeta) pdf.setProperties({ title: judulMeta });
    for (let i = 0; i < item.length; i++) {
      const it = item[i], o = Object.assign({}, it.o, { nomor: it.hal.polos ? 0 : i + 1 });
      const c = R.renderHal(it.hal, o, px);
      if (i) pdf.addPage([K.w, K.h], 'portrait');
      pdf.addImage(c.toDataURL('image/jpeg', 0.86), 'JPEG', 0, 0, K.w, K.h, undefined, 'FAST');
      c.width = c.height = 1;
      if (progres) progres(i + 1, item.length);
      if (i % 2 === 1) await jeda();
    }
    return pdf.output(keluaran || 'blob');
  };
  const nol = (i) => String(i).padStart(2, '0');
  P.namaAnak = ''; // pesanan custom (diisi dari dashboard, tidak disimpan)
  P.namaFile = (v, bhs) => KTT.slug(D(v, bhs === 'en' ? 'en' : 'id'));
  const daftarKertas = r => (r.kertas === 'keduanya' ? ['a4', 'letter'] : [r.kertas || 'a4']);
  const labelKertas = k => (k === 'letter' ? 'US-Letter' : 'A4');

  P.pngKeZip = (zip, nama, c) => pngKeZip(zip, nama, c); P.kePng = c => kePng(c); P.namaBhs = namaBhs; P.teksB = teksB; P.labelKertas = labelKertas;
  P.musim = r => r.jenis === 'paket' && R.paket[r.paket] && !!R.paket[r.paket].musim;
  // tambahkan semua file produk ke zip (folder opsional)
  P.isiZipProduk = async function (zip, r, lapor) {
    const daftar = P.daftarResep(r), kertas = daftarKertas(r);
    const total = kertas.length * (daftar.length + (daftar.length > 1 ? 1 : 0)); let selesai = 0;
    for (const k of kertas) {
      const K = R.kertas[k], dir = kertas.length > 1 ? zip.folder(labelKertas(k)) : zip;
      if (daftar.length > 1) {
        lapor && lapor(`${labelKertas(k)}: pembuka`, selesai / total);
        dir.file(`00-${teksB(r.bhs === 'dwi' ? 'id' : r.bhs, 'Mulai-di-sini', 'Start-here')}.pdf`, await P.pdf(P.dokumenPembuka(r, daftar, K), K, r.dpi, null, D(P.judul(r), r.bhs), 'arraybuffer')); selesai++;
      }
      for (let i = 0; i < daftar.length; i++) {
        const f = daftar[i], item = P.dokumenFormat(f, r, i, K, true);
        const sub = r.jenis === 'kombo' ? dir.folder(`${P.urutPaket.indexOf(f.paket) + 1}-${P.namaFile(R.paket[f.paket].nama, r.bhs)}`) : dir;
        const nama = (daftar.length > 1 ? nol(i + 1) + '-' : '') + P.namaFile(f.nama, r.bhs) + '.pdf';
        sub.file(nama, await P.pdf(item, K, r.dpi, (a, b) => lapor && lapor(`${labelKertas(k)}: ${D(f.nama, r.bhs === 'en' ? 'en' : 'id')} ${a}/${b}`, (selesai + a / b) / total), D(f.nama, r.bhs), 'arraybuffer'));
        selesai++;
      }
    }
  };
  P.unduhProduk = async function (r, lapor) {
    const daftar = P.daftarResep(r), kertas = daftarKertas(r);
    const dasar = `${P.namaFile(P.judul(r), r.bhs)}-${r.bhs}${P.namaAnak ? '-' + KTT.slug(P.namaAnak) : ''}`;
    if (daftar.length === 1 && kertas.length === 1) {
      const K = R.kertas[kertas[0]];
      const blob = await P.pdf(P.dokumenFormat(daftar[0], r, 0, K, true), K, r.dpi, (a, b) => lapor && lapor(`Halaman ${a}/${b}`, a / b), D(P.judul(r), r.bhs));
      KTT.unduh(blob, `${dasar}-${labelKertas(kertas[0])}.pdf`); return;
    }
    const zip = new JSZip(); await P.isiZipProduk(zip, r, lapor);
    lapor && lapor('Mengemas ZIP...', 1);
    KTT.unduh(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), `${dasar}.zip`);
  };

  /* ---------- sampul 1024 dan mockup (tanpa harga) ---------- */
  const SIS = 200; // kanvas persegi 200 satuan = 1024 px
  function kanvasPersegi(px) { const c = R.kanvas(px || 1024, px || 1024), ctx = c.getContext('2d'); ctx.scale((px || 1024) / SIS, (px || 1024) / SIS); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; return { c, ctx }; }
  // kadar warna sebuah lembar (0 sampai 1): lembar paling berwarna dipakai sebagai gambar utama sampul
  const kadarWarna = kv => { const c = R.kanvas(42, 60), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(kv, 0, 8, 42, 60); const d = x.getImageData(0, 0, 42, 60).data; let n = 0; for (let i = 0; i < d.length; i += 4) { const a = Math.max(d[i], d[i + 1], d[i + 2]), b = Math.min(d[i], d[i + 1], d[i + 2]); if (a - b > 46) n++; } return n / 2520; };
  const simpanan = new Map(); // contoh halaman terakhir, supaya sampul dan mockup tidak menggambar ulang
  P.lupakanContoh = () => simpanan.clear();
  P.contohHal = function (r, n) {
    const kunci = JSON.stringify([r.jenis, r.paket, r.format, r.bhs, r.seed, r.palet, r.bingkai, r.edisi, r.toko, r.ig, R.item.length, P.namaAnak]);
    let semua = simpanan.get(kunci);
    if (!semua) {
      const daftar = r.jenis === 'sampler' ? P.formatSampler().map(k => R.formatK[k]) : P.daftarResep(r), K = R.kertas.a4; semua = [];
      const rc = Object.assign({}, r, { hal: 8 }), per = daftar.length === 1 ? 8 : daftar.length < 6 ? 2 : 1;
      daftar.forEach((f, i) => { const halF = P.halFormat(f, rc, i); for (let j = 0; j < Math.min(per, halF.length); j++) { const h = halF[Math.floor(j * halF.length / per)], kv = P.renderMini(h, P.opsi(f, r, K, false), 2.2); semua.push({ f, hal: h, kanvas: kv, w: kadarWarna(kv) }); } });
      // gambar utama berganti menurut nomor acak, tetapi selalu dari lembar yang paling berwarna
      const kocokAtas = (arr, k) => R.rng((+r.seed || 1) * 7 + 3).kocok(arr.slice(0, k)).concat(arr.slice(k));
      semua.sort((a, b) => b.w - a.w); if (r.jenis !== 'kombo') semua = kocokAtas(semua, Math.min(6, Math.ceil(semua.length * 0.6)));
      // jangan tampilkan dua lembar dari paket yang sama berurutan di Paket Lengkap
      if (r.jenis === 'kombo') { const g = P.urutPaket.map(k => kocokAtas(semua.filter(x => x.f.paket === k), 4)), out = []; while (g.some(a => a.length)) g.forEach(a => { if (a.length) out.push(a.shift()); }); semua = out; }
      if (simpanan.size > 5) simpanan.delete(simpanan.keys().next().value); simpanan.set(kunci, semua);
    }
    const out = semua.slice(0, n); while (out.length < n && semua.length) out.push(semua[out.length % semua.length]);
    const K = R.kertas.a4; let adaK = 0; out.forEach(x => { if (x.kanvasKunci === undefined) x.kanvasKunci = null; if (!adaK && x.hal.adaKunci) { adaK = 1; if (!x.kanvasKunci) x.kanvasKunci = P.renderMini(x.hal, P.opsi(x.f, r, K, true), 2.2); } });
    if (!adaK && n >= 6) { const x = semua.find(v => v.hal.adaKunci); if (x) { if (!x.kanvasKunci) x.kanvasKunci = P.renderMini(x.hal, P.opsi(x.f, r, K, true), 2.2); out[out.length - 1] = x; } }
    return out;
  };
  P.sampul1024 = function (r, contoh, px) {
    const { c, ctx } = kanvasPersegi(px), bhsU = r.bhs === 'en' ? 'en' : 'id', e = P.isianEdisi(r);
    const sub = r.jenis === 'satuan' ? D(T('Lembar kerja siap cetak', 'Printable worksheets'), bhsU) : `${P.daftarResep(r).length || P.formatSampler().length} ${teksB(bhsU, 'jenis kegiatan siap cetak', 'printable activity sets')}`;
    P.gambarSampul(ctx, SIS, SIS, P.tema(r), { gaya: r.sampul, judul: D(P.judul(r), bhsU), sub: [sub + (r.bhs === 'dwi' ? ' · Dwibahasa' : '')], usia: D(T(`Usia ${P.usia(r)} tahun`, `Ages ${P.usia(r)}`), bhsU),
      contoh: (contoh || []).map(x => x.kanvas), hias: P.hiasan(r), toko: e.toko, pita: r.kunci === false ? teksB(bhsU, 'PDF siap cetak', 'Print-ready PDF') : teksB(bhsU, 'Dengan kunci jawaban · PDF siap cetak', 'Answer keys included · Print-ready PDF') });
    return c;
  };
  /* meja belajar tampak atas: kayu, pensil warna, penghapus, rautan. Bila gambar "reseller_meja" ada di Pustaka ilustrasi, gambar itu yang dipakai. */
  P.meja = function (ctx, W, H, t) {
    const img = KTT.L && KTT.L.pustaka && KTT.L.pustaka.ambil('reseller_meja');
    if (img) { const s = Math.max(W / img.width, H / img.height); ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s); return; }
    const u = W / 200, rng = R.rng(77), papan = H / 6;
    for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#D9B48A', '#D3AC80', '#DDBA92'][i % 3]; ctx.fillRect(0, i * papan, W, papan + 1); ctx.save(); ctx.beginPath(); ctx.rect(0, i * papan, W, papan); ctx.clip(); ctx.strokeStyle = 'rgba(120,76,38,0.13)'; ctx.lineWidth = 0.5 * u;
      for (let k = 0; k < 5; k++) { const y = i * papan + rng() * papan, g = 2 * u + rng() * 3 * u; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * 0.3, y - g, W * 0.6, y + g, W, y); ctx.stroke(); } ctx.restore(); ctx.fillStyle = 'rgba(110,68,32,0.35)'; ctx.fillRect(0, i * papan, W, 0.5 * u); }
    const pensil = (x, y, sd, w) => { ctx.save(); ctx.translate(x, y); ctx.rotate(sd); ctx.shadowColor = 'rgba(60,35,15,0.35)'; ctx.shadowBlur = 2 * u; ctx.shadowOffsetY = 1 * u; R.kotak(ctx, 0, -3 * u, 52 * u, 6 * u, 1.4 * u, w); ctx.shadowColor = 'transparent'; ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(0, -1.8 * u, 52 * u, 1.4 * u);
      ctx.fillStyle = '#F2D6AE'; ctx.beginPath(); ctx.moveTo(52 * u, -3 * u); ctx.lineTo(61 * u, 0); ctx.lineTo(52 * u, 3 * u); ctx.fill(); ctx.fillStyle = w; ctx.beginPath(); ctx.moveTo(58 * u, -1 * u); ctx.lineTo(61 * u, 0); ctx.lineTo(58 * u, 1 * u); ctx.fill(); ctx.restore(); };
    [['#E0604B', 0.02, 0.07, -0.5], ['#4F8FCB', 0.93, 0.02, 2.0], ['#E8B84A', 0.98, 0.72, 2.3], ['#5B9E66', 0.02, 0.8, 0.75], [t.utama, 0.01, 0.9, 0.62]].forEach(([w, x, y, s]) => pensil(x * W, y * H, s, w));
    ctx.save(); ctx.translate(W * 0.93, H * 0.93); ctx.rotate(-0.4); ctx.shadowColor = 'rgba(60,35,15,0.35)'; ctx.shadowBlur = 2 * u; R.kotak(ctx, -11 * u, -6 * u, 22 * u, 12 * u, 2 * u, '#FFFFFF'); ctx.shadowColor = 'transparent'; R.kotak(ctx, -11 * u, -6 * u, 12 * u, 12 * u, 2 * u, t.utama); ctx.restore();
  };
  P.mockup = function (r, contoh, jenis) {
    const { c, ctx } = kanvasPersegi(), t = P.tema(r), bhsU = r.bhs === 'en' ? 'en' : 'id';
    P.meja(ctx, SIS, SIS, t);
    const judulM = s => { const uk = R.pas(ctx, s, 150, 8.6, 900); ctx.save(); ctx.font = R.font(uk, 900); const w = ctx.measureText(s).width + 20; ctx.shadowColor = 'rgba(60,35,15,0.3)'; ctx.shadowBlur = 3; R.kotak(ctx, 100 - w / 2, 8, w, 19, 9.5, t.kuat || t.utama); ctx.restore(); R.tengah(ctx, s, 100, 17.8, uk, 900, '#FFFFFF'); };
    if (jenis === 'grid') {
      const mw = 52, mh = mw / LA; contoh.slice(0, 6).forEach((x, i) => P.gambarMini(ctx, x.kanvas, 18 + (i % 3) * 56, 33 + Math.floor(i / 3) * (mh + 6), mw, mh, [-0.025, 0.02, -0.015, 0.02, -0.02, 0.025][i]));
      judulM(teksB(bhsU, 'Lihat isinya', 'Look inside'));
    } else if (jenis === 'kunci') {
      const x = contoh.find(v => v.kanvasKunci) || contoh[0], mw = 90, mh = mw / LA;
      P.gambarMini(ctx, x.kanvas, 10, 42, mw, mh, -0.06); P.gambarMini(ctx, x.kanvasKunci || x.kanvas, 100, 56, mw, mh, 0.05);
      judulM(teksB(bhsU, 'Kunci jawaban sudah termasuk', 'Answer keys included'));
    } else {
      const mw = 86, mh = mw / LA; contoh.slice(1, 3).forEach((x, i) => P.gambarMini(ctx, x.kanvas, i ? 108 : 6, 50 + i * 8, mw, mh, i ? 0.17 : -0.15)); if (contoh[0]) P.gambarMini(ctx, contoh[0].kanvas, 50, 38, 100, 100 / LA, -0.02);
      judulM(D(P.judul(r), bhsU));
      const isi = r.jenis === 'satuan' || r.jenis === 'sampler' ? '' : `${P.daftarResep(r).length} in 1`;
      if (isi) { R.bulat(ctx, 170, 168, 22, '#FFFFFF'); R.bulat(ctx, 170, 168, 20, t.aksen2); R.tengah(ctx, isi, 170, 168, 10, 900, '#FFFFFF'); }
    }
    return c;
  };
  const kePng = c => new Promise(ok => { if (c.toBlob) c.toBlob(ok, 'image/png'); else ok(c.toBuffer('image/png')); });
  const pngKeZip = (zip, nama, c) => zip.file(nama, c.toDataURL('image/png').split(',')[1], { base64: true });

  /* ---------- teks jualan ---------- */
  function daftarIsi(r, bhs) {
    return P.daftarResep(r).map(f => `• ${D(f.nama, bhs)} (${P.jumlahHal(f, r)} ${bhs === 'en' ? 'pages' : 'halaman'}): ${D(f.desk, bhs)}`).join('\n');
  }
  // deskripsi produk siap pakai: tanpa kredit, tanpa harga
  P.teksReseller = function (r) {
    const en = r.bhs === 'en', b = en ? 'en' : 'id', jd = D(P.judul(r), b), d = P.daftarResep(r);
    const nHal = d.reduce((a, f) => a + P.jumlahHal(f, r), 0);
    if (en) return `${jd} | Printable Activity Pack, Ages ${P.usia(r)}

Screen-free learning you can print at home tonight. ${nHal}${P.musim(r) ? '' : '+'} ready-to-print pages${d.length > 1 ? ` in ${d.length} activity sets` : ''}, with answer keys.

WHAT'S INSIDE
${daftarIsi(r, 'en')}

DETAILS
• Language: ${D(namaBhs(r.bhs), 'en')}
• Paper: ${r.kertas === 'keduanya' ? 'A4 and US Letter' : r.kertas === 'letter' ? 'US Letter' : 'A4'}
• Format: PDF, instant download
• Answer keys at the end of every file

HOW TO USE
1. Download the files after payment.
2. Print at actual size (100%).
3. Print again whenever you need more.

This is a digital product. Nothing will be shipped.${P.edisi(r) === 'netral' && !r.contoh ? ' For use at home or in your own classroom.' : ''}`;
    return `${jd} | Lembar Kerja Siap Cetak Usia ${P.usia(r)} Tahun

Belajar tanpa layar yang bisa langsung dicetak di rumah. Isi ${nHal}${P.musim(r) ? '' : '+'} halaman siap cetak${d.length > 1 ? ` dalam ${d.length} jenis kegiatan` : ''}, lengkap dengan kunci jawaban.

ISI PAKET
${daftarIsi(r, 'id')}

SPESIFIKASI
• Bahasa: ${D(namaBhs(r.bhs), 'id')}
• Ukuran kertas: ${r.kertas === 'keduanya' ? 'A4 dan US Letter' : r.kertas === 'letter' ? 'US Letter' : 'A4'}
• Format: PDF, langsung diunduh
• Kunci jawaban di bagian akhir setiap file

CARA PAKAI
1. Unduh file setelah pembayaran.
2. Cetak dengan ukuran asli (100%).
3. Cetak ulang kapan saja saat dibutuhkan.

Ini produk digital. Tidak ada barang fisik yang dikirim.${P.edisi(r) === 'netral' && !r.contoh ? ' Untuk dipakai di rumah atau di kelas sendiri.' : ''}`;
  };
  P.captionReseller = function (r) {
    const en = r.bhs === 'en', jd = D(P.judul(r), en ? 'en' : 'id');
    if (en) return [
      `Looking for screen-free activities? ${jd} is ready to print tonight. Ages ${P.usia(r)}, answer keys included. Link in bio.`,
      `Rainy day? Print, sit together, and learn while you play. ${jd}, instant PDF download. Link in bio.`,
      `Save this for the school holidays: ${jd}. Print as many times as you like at home. Link in bio.`,
      '#printables #worksheetsforkids #homelearning #screenfreeactivities #kidsactivities'
    ].join('\n\n');
    return [
      `Bingung cari kegiatan tanpa gawai untuk si kecil? ${jd} bisa langsung dicetak malam ini. Usia ${P.usia(r)} tahun, lengkap dengan kunci jawaban. Link di bio.`,
      `Hari hujan dan anak bosan? Cetak, duduk bersama, dan belajar sambil bermain. ${jd}, file PDF langsung unduh. Link di bio.`,
      `Simpan untuk liburan sekolah: ${jd}. Bisa dicetak berulang kali di rumah. Link di bio.`,
      '#lembarkerjaanak #worksheetanak #belajardirumah #kegiatananak #printableanak #ibuanak'
    ].join('\n\n');
  };
  // teks jualan milik pemilik toko (boleh memuat harga, tidak pernah masuk gambar)
  P.teksEtsy = function (r) {
    const d = P.daftarResep(r), nHal = d.reduce((a, f) => a + P.jumlahHal(f, r), 0);
    const harga = P.musim(r) ? P.harga.usdMusim : r.jenis === 'satuan' ? P.harga.usdSatuan : r.jenis === 'paket' ? P.harga.usdPaket : P.harga.usdKombo;
    const tag = ['printable worksheets', 'kids activity pack', 'homeschool printable', 'preschool worksheets', 'kindergarten activity', 'screen free activity', 'learning binder', 'busy book printable', 'educational printable', 'kids learning pages', 'answer key included', 'activity book pdf', 'classroom printable'];
    return `TITLE
${D(P.judul(r), 'en')} | Printable Activity Pack for Ages ${P.usia(r)} | ${nHal}+ Pages | ${D(namaBhs(r.bhs), 'en')} | Instant Download PDF

SUGGESTED PRICE
${P.dolar(harga)}

DESCRIPTION
Screen-free learning you can print at home today. ${nHal}+ pages${d.length > 1 ? ` across ${d.length} activity sets` : ''}, with answer keys.

WHAT'S INCLUDED
${daftarIsi(r, 'en')}

DETAILS
• Language: ${D(namaBhs(r.bhs), 'en')}
• Paper: ${r.kertas === 'keduanya' ? 'A4 and US Letter' : r.kertas === 'letter' ? 'US Letter' : 'A4'}
• PDF files, instant download. Nothing will be shipped.

LICENCE
For personal, family and single-classroom use. Please do not resell or share the files.

TAGS (13)
${tag.join(', ')}
`;
  };
  /* ---------- sampler gratis (satu kali, 19 halaman) ---------- */
  P.formatSampler = () => ['busy', 'kartu3', 'playdough', 'gunting', 'fonik', 'membaca', 'berhitung', 'jam', 'uang', 'pra_sd', 'logika', 'sudoku', 'labirin', 'sandi'].filter(k => R.formatK[k]);
  P.halKatalog = function (r, paketK, K) {
    const daftar = P.formatPaket(paketK), pk = R.paket[paketK];
    return { judul: pk.nama, label: `${daftar.length} in 1`, nama: false, petunjuk: T(`Usia ${pk.usia} tahun. ${pk.desk.id}`, `Ages ${pk.usia}. ${pk.desk.en}`), isi(ctx, box, o) {
      const kol = 4, bar = Math.ceil(daftar.length / kol), cw = box.w / kol, ch = box.h / bar, mw = Math.min(cw - 8, (ch - 14) * P.LA), mh = mw / P.LA;
      daftar.forEach((f, i) => { const x = box.x + (i % kol) * cw, y = box.y + Math.floor(i / kol) * ch;
        const h = P.halFormat(f, Object.assign({}, r, { hal: 6 }), i)[0];
        P.gambarMini(ctx, P.renderMini(h, P.opsi(f, r, K, false), 1.2), x + (cw - mw) / 2, y + 1, mw, mh, 0);
        R.label(ctx, f.nama, o.bhs, x + cw / 2, y + mh + 3, cw - 4, 3.6, R.tinta); });
    } };
  };
  P.halTawaran = function () {
    return { judul: T('Mau lebih banyak?', 'Want more?'), nama: false, isi(ctx, box, o) {
      let y = box.y + 2;
      const produk = P.urutPaket.map(k => ({ n: R.paket[k].nama, u: R.paket[k].usia, j: P.formatPaket(k).length })).concat([{ n: T(`Paket Lengkap ${P.jumlahKombo()} in 1`, `Complete Bundle ${P.jumlahKombo()} in 1`), u: '3-10', j: P.jumlahKombo() }]);
      R.tulis(ctx, R.tb(T('Versi lengkap berisi puluhan halaman untuk setiap kegiatan, dengan kunci jawaban:', 'The full versions have dozens of pages for every activity, with answer keys:'), o.bhs), box.x, y, { uk: 4.4, berat: 700, lebar: box.w, ukEn: 3.5 }); y += o.bhs === 'dwi' ? 16 : 12;
      produk.forEach(p => { R.kotak(ctx, box.x, y, box.w, 16, 5, o.tema.lembut); R.tulis(ctx, D(p.n, o.bhs === 'en' ? 'en' : 'id'), box.x + 5, y + 2.6, { uk: 5.2, berat: 800, warna: o.tema.tua });
        R.tulis(ctx, D(T(`Usia ${p.u} tahun · ${p.j} jenis kegiatan`, `Ages ${p.u} · ${p.j} activity sets`), o.bhs), box.x + 5, y + 9.4, { uk: 3.6, berat: 600, warna: '#5A6068' }); y += 19; });
      R.tulis(ctx, R.tb(T('Setiap kegiatan juga tersedia satuan. Pilihan bahasa Indonesia, Inggris, atau dwibahasa, ukuran A4 atau Letter.', 'Every activity is also sold on its own, in Indonesian, English or bilingual, on A4 or Letter paper.'), o.bhs), box.x, y + 2, { uk: 4, berat: 600, lebar: box.w, ukEn: 3.3 });
      y += o.bhs === 'dwi' ? 22 : 16;
      R.kotak(ctx, box.x, y, box.w, 44, 7, null, o.tema.utama, 0.7);
      R.tulis(ctx, D(T('Mau jualan juga?', 'Want to sell them too?'), o.bhs), box.x + 6, y + 5, { uk: 6, berat: 900, warna: o.tema.tua });
      R.tulis(ctx, R.tb(T('Ada lisensi reseller: jual ulang di mana saja, dengan harga berapa saja, lengkap dengan sampul dan teks jualan siap pakai.', 'A resell licence is available: resell anywhere at any price, with ready-made covers and sales texts.'), o.bhs), box.x + 6, y + 15, { uk: 4, berat: 600, lebar: box.w - 60, ukEn: 3.3 });
      P.gambarQR(ctx, P.urlIG(), box.x + box.w - 44, y + 5, 34);
      y += 52; R.tengah(ctx, D(T(`Info dan pemesanan di Instagram ${P.akun()}`, `Details and orders on Instagram ${P.akun()}`), o.bhs), box.x + box.w / 2, y, R.pas(ctx, D(T(`Info dan pemesanan di Instagram ${P.akun()}`, `Details and orders on Instagram ${P.akun()}`), o.bhs), box.w, 4.6, 800), 800, o.tema.tua);
    } };
  };
  P.dokumenSampler = function (r, K) {
    const rs = Object.assign({}, r, { jenis: 'sampler', hal: 8 }), tema = P.tema(rs), o = { bhs: r.bhs, tema, mode: 'warna', kunci: false, K, akun: P.akun() };
    const kunci = P.formatSampler();
    const contoh = kunci.slice(0, 3).map((k, i) => P.renderMini(P.halFormat(R.formatK[k], rs, i)[0], P.opsi(R.formatK[k], rs, K, false), 1.3));
    const item = [{ hal: P.halSampul(rs, P.judul(rs), [D(namaBhs(r.bhs), r.bhs === 'en' ? 'en' : 'id'), teksB(r.bhs === 'dwi' ? 'id' : r.bhs, `Contoh ${P.jumlahKombo()} jenis kegiatan untuk usia 3 sampai 10 tahun`, `Samples of ${P.jumlahKombo()} activity types for ages 3 to 10`)], contoh, D(T('Gratis untuk dicetak di rumah', 'Free to print at home'), r.bhs === 'en' ? 'en' : 'id')), o }];
    P.urutPaket.forEach(k => item.push({ hal: P.halKatalog(rs, k, K), o: Object.assign({}, o, { tema: P.temaF({ paket: k }, rs) }) }));
    kunci.forEach((k, i) => { const f = R.formatK[k], hal = P.halFormat(f, rs, i); item.push({ hal: hal[Math.min(hal.length - 1, 1 + (i % 3))], o: P.opsi(f, rs, K, false) }); });
    item.push({ hal: P.halTawaran(), o });
    return item;
  };
  P.unduhSampler = async function (r, lapor) {
    const kertas = daftarKertas(r), rs = Object.assign({}, r, { jenis: 'sampler' });
    if (kertas.length === 1) { const K = R.kertas[kertas[0]]; KTT.unduh(await P.pdf(P.dokumenSampler(r, K), K, r.dpi, (a, b) => lapor && lapor(`Halaman ${a}/${b}`, a / b), D(P.judul(rs), r.bhs)), `paket-gratis-${r.bhs}-${labelKertas(kertas[0])}.pdf`); return; }
    const zip = new JSZip();
    for (const k of kertas) { const K = R.kertas[k]; zip.file(`paket-gratis-${r.bhs}-${labelKertas(k)}.pdf`, await P.pdf(P.dokumenSampler(r, K), K, r.dpi, (a, b) => lapor && lapor(`${labelKertas(k)}: halaman ${a}/${b}`, a / b), D(P.judul(rs), r.bhs), 'arraybuffer')); }
    pngKeZip(zip, 'sampul-1024x1024.png', P.sampul1024(rs, P.contohHal(rs, 3)));
    KTT.unduh(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), `paket-gratis-${r.bhs}.zip`);
  };
})();
