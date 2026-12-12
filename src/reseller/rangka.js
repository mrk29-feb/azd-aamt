/* Pabrik Reseller: daftar format, pembagi halaman, dan alat bantu kartu/benda yang dipakai semua format. */
window.KTT = window.KTT || {};
(function () {
  'use strict';
  const R = (KTT.R = KTT.R || {});

  R.T = (id, en) => ({ id, en: en == null ? id : en });
  R.daftarFormat = [];
  R.formatK = {};
  R.paket = {};
  /* f: { id, paket, nama{id,en}, usia, mode 'warna'|'garis'|'bw', hal (bawaan), desk{id,en}, isi[] (daftar isi singkat {id,en}),
         bahasaKhusus (true bila isi tiap bahasa berbeda, mis. fonik), buat(n, rng, bhs) -> [hal] } */
  R.daftarkan = function (f) { R.daftarFormat.push(f); R.formatK[f.id] = f; return f; };

  /* bagi n halaman ke beberapa jenis menurut bobot, berurutan per blok.
     jenis: [{ b: bobot, f: (j, jumlahJenisIni) => hal }] */
  R.bagiHal = function (n, jenis) {
    const tot = jenis.reduce((a, j) => a + (j.b || 1), 0);
    let jatah = jenis.map(j => Math.max(n >= jenis.length ? 1 : 0, Math.floor(n * (j.b || 1) / tot)));
    let sisa = n - jatah.reduce((a, b) => a + b, 0), i = 0;
    while (sisa > 0) { jatah[i % jenis.length]++; sisa--; i++; }
    while (sisa < 0) { const k = jatah.indexOf(Math.max(...jatah)); jatah[k]--; sisa++; }
    // jenis dengan batas (mis. bank kartu yang habis) tidak boleh berulang: sisanya dibagi ke jenis lain
    const bebas = jenis.map((j, k) => j.maks == null ? k : -1).filter(k => k >= 0);
    if (bebas.length) {
      let lebih = 0;
      jenis.forEach((j, k) => { if (j.maks != null && jatah[k] > j.maks) { lebih += jatah[k] - j.maks; jatah[k] = j.maks; } });
      for (let m = 0; lebih > 0; m++, lebih--) jatah[bebas[m % bebas.length]]++;
    }
    const out = [];
    jenis.forEach((j, k) => { for (let m = 0; m < jatah[k]; m++) { const h = j.f(m, jatah[k]); if (h) out.push(h); } });
    return out;
  };

  // ambil n benda acak (berbeda bila cukup); filter opsional
  R.ambilItem = function (rng, n, filter) {
    let calon = R.item.filter(filter || (() => true));
    if (!calon.length) calon = R.item.slice();
    const out = [];
    while (out.length < n) { const k = rng.kocok(calon); out.push(...k.slice(0, n - out.length)); }
    return out;
  };
  R.itemLabel = it => ({ id: it.id, en: it.en });
  // dua kategori berbeda yang masing-masing punya >= min benda
  R.duaKategori = function (rng, min) {
    const ada = rng.kocok(R.kategoriAda(min || 4).filter(k => k !== 'bentuk'));
    return ada.length >= 2 ? [ada[0], ada[1]] : [ada[0] || 'benda', 'alam'];
  };

  // kartu dengan garis potong
  R.kartu = function (ctx, x, y, w, h, isi, garis) {
    R.kotak(ctx, x, y, w, h, 2.5, isi || '#FFFFFF', null);
    R.kotak(ctx, x, y, w, h, 2.5, null, garis || '#9AA0A6', 0.3, [1.6, 1.2]);
  };
  // tanda gunting + keterangan di atas area potong
  R.judulPotong = function (ctx, o, x, y, w) {
    R.garis(ctx, x, y, x + w, y, '#9AA0A6', 0.3, [1.6, 1.2]);
    R.gunting(ctx, x + 4, y, 3.4);
    const t = R.datar(R.T('Gunting', 'Cut out'), o.bhs);
    ctx.save(); ctx.font = R.font(2.8, 700); const tw = ctx.measureText(t).width; ctx.restore();
    R.kotak(ctx, x + 9, y - 2.2, tw + 4, 4.4, 2, '#FFFFFF', null);
    ctx.save(); ctx.font = R.font(2.8, 700); ctx.fillStyle = '#80868C'; ctx.textBaseline = 'middle'; ctx.fillText(t, x + 11, y); ctx.restore();
  };
  // garis tulis jawaban kecil
  R.garisJawab = function (ctx, x, y, w) { R.garis(ctx, x, y, x + w, y, '#9AA0A6', 0.35); };
  // titik-titik hitung (dadu)
  R.titikDadu = function (ctx, n, cx, cy, s, warna) {
    const p = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n];
    if (p) { p.forEach(([a, b]) => R.bulat(ctx, cx + a * s * 0.3, cy + b * s * 0.3, s * 0.11, warna || R.tinta)); return; }
    // >6: susun dalam baris berisi 5
    const per = 5, bar = Math.ceil(n / per), r = s * 0.075, jarak = s * 0.19;
    for (let i = 0; i < n; i++) { const k = i % per, b = Math.floor(i / per); R.bulat(ctx, cx + (k - (Math.min(per, n - b * per) - 1) / 2) * jarak, cy + (b - (bar - 1) / 2) * jarak, r, warna || R.tinta); }
  };
  // susun n benda kecil dalam kotak (untuk menghitung)
  R.gambarBanyak = function (ctx, it, n, x, y, w, h, mode) {
    const kol = n <= 3 ? n : n <= 6 ? 3 : n <= 10 ? 5 : n <= 12 ? 4 : 5, bar = Math.ceil(n / kol);
    const s = Math.min(w / kol, h / bar) * 0.86;
    for (let i = 0; i < n; i++) {
      const k = i % kol, b = Math.floor(i / kol), dalamBaris = Math.min(kol, n - b * kol);
      const cx = x + w / 2 + (k - (dalamBaris - 1) / 2) * (w / kol), cy = y + h / 2 + (b - (bar - 1) / 2) * (h / bar);
      R.gambarItem(ctx, it, cx - s / 2, cy - s / 2, s, s, mode);
    }
  };
  R.huruf = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  R.angkaKata = {
    id: ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas', 'dua puluh'],
    en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
  };
  R.namaHari = { id: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] };
  R.namaBulan = { id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  R.hariK = i => R.T(R.namaHari.id[i], R.namaHari.en[i]);
  R.bulanK = i => R.T(R.namaBulan.id[i], R.namaBulan.en[i]);
  // label halaman kecil, mis. "Level 2" / "Hari 5"
  R.lbl = (bhs, id, en) => (bhs === 'en' ? en : id);
})();
